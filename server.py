"""Serveur local gratuit et sans clé API ni compte pour TikTok Da'wah Studio.
Sert les fichiers statiques HTML/CSS/JS et fournit :
- POST /api/tts : synthèse vocale neurale multilingue (edge-tts + repli Google TTS)
- POST /api/translate : traduction multilingue gratuite sans clé API
- GET /api/image : génération d'images IA 100% gratuite sans compte (FLUX.1-schnell -> Pollinations)
- POST /api/ai_video : génération de vidéos IA 100% gratuite sans compte (LTX-Video -> AnimateDiff-Lightning)
"""

import asyncio
import base64
import ipaddress
import json
import os
import random
import re
import shutil
import socket
import subprocess
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

NO_CREATURES_SUFFIX = (
    "strictly no humans, no people, no person, no faces, no human silhouettes, "
    "no animals, no birds, no wildlife, no living creatures, unoccupied serene scenery only"
)
DEFAULT_NEGATIVE_PROMPT = (
    "humans, people, person, man, woman, child, crowd, face, body, hands, human silhouette, "
    "animals, birds, dove, eagle, cat, horse, fish, insects, wildlife, living creatures, "
    "background music, musical instruments, text, watermark, logo, blurry, distorted"
)

PEXELS_FORBIDDEN_WORDS = (
    "person", "people", "human", "humans", "man", "men", "woman", "women", "girl", "boy",
    "child", "children", "baby", "crowd", "portrait", "face", "hand", "hands", "silhouette",
    "animal", "animals", "bird", "birds", "dog", "cat", "horse", "camel", "eagle", "dove",
    "pigeon", "seagull", "fish", "butterfly", "insect", "wildlife", "sheep", "cow", "lion"
)

PEXELS_CURATED_BANK = [
    {"id": "29837922", "title": "Lumière dorée — Fenêtre de mosquée", "categories": ["quran", "jesus", "monotheism", "justice"]},
    {"id": "30489953", "title": "Galerie d'arches illuminées", "categories": ["jesus", "monotheism", "justice", "converts"]},
    {"id": "30159436", "title": "Intérieur majestueux de grande mosquée", "categories": ["quran", "monotheism", "jesus"]},
    {"id": "18463902", "title": "Intérieur paisible de mosquée", "categories": ["quran", "jesus", "justice"]},
    {"id": "13172370", "title": "Couloir voûté de mosquée", "categories": ["jesus", "justice", "monotheism"]},
    {"id": "15286461", "title": "Arches de grande mosquée", "categories": ["quran", "monotheism", "justice"]},
    {"id": "17252875", "title": "Architecture traditionnelle de mosquée", "categories": ["quran", "jesus", "converts"]},
    {"id": "29955437", "title": "Livre ancien et lumière de lanterne", "categories": ["quran", "converts", "justice"]},
    {"id": "30852329", "title": "Lanterne vintage et livres anciens", "categories": ["quran", "converts"]},
    {"id": "10026361", "title": "Lampe à huile et livre ouvert", "categories": ["converts", "quran", "justice"]},
    {"id": "33679464", "title": "Livre ouvert à la lueur d'une bougie", "categories": ["quran", "converts"]},
    {"id": "30173050", "title": "Nature morte — Livres anciens et lanterne", "categories": ["quran", "converts"]},
    {"id": "29010900", "title": "Livres anciens et lanterne lumineuse", "categories": ["converts", "justice"]},
    {"id": "18511677", "title": "Livre ouvert et lanterne d'automne", "categories": ["converts", "quran"]},
    {"id": "5412243", "title": "Étagère ancienne avec livres et lanterne", "categories": ["quran", "converts"]},
    {"id": "29831131", "title": "Désert étoilé sous la nuit claire", "categories": ["monotheism", "jesus", "justice"]},
    {"id": "30799480", "title": "Ciel étoilé au-dessus du désert", "categories": ["monotheism", "converts"]},
    {"id": "7521360", "title": "Nuit étoilée dans le désert", "categories": ["monotheism", "justice"]},
    {"id": "30080644", "title": "Montagnes désertiques sous les étoiles", "categories": ["monotheism", "jesus"]},
    {"id": "14986877", "title": "Branches d'olivier au coucher du soleil", "categories": ["jesus", "mary", "monotheism"]},
    {"id": "206359", "title": "Lac calme de montagne à l'heure dorée", "categories": ["monotheism", "mary", "justice"]},
    {"id": "30491959", "title": "Montagnes et lac paisible au lever du jour", "categories": ["monotheism", "mary", "justice"]},
    {"id": "210186", "title": "Reflet doré sur eau calme et montagnes", "categories": ["monotheism", "justice", "mary"]},
]


def is_pexels_alt_safe(alt_text: str) -> bool:
    lower = (alt_text or "").lower()
    return not any(re.search(rf"\b{re.escape(w)}\b", lower) for w in PEXELS_FORBIDDEN_WORDS)


def build_pexels_photo_entry(photo_id: str, title: str = "", credit: str = "Pexels") -> dict:
    pid = str(photo_id).strip()
    return {
        "id": pid,
        "title": title or f"Pexels #{pid}",
        "provider": "pexels",
        "thumb_url": f"https://images.pexels.com/photos/{pid}/pexels-photo-{pid}.jpeg?auto=compress&cs=tinysrgb&w=400",
        "preview_url": f"https://images.pexels.com/photos/{pid}/pexels-photo-{pid}.jpeg?auto=compress&cs=tinysrgb&w=720",
        "download_url": f"/api/pexels/download?id={pid}&w=1080&download=1",
        "page_url": f"https://www.pexels.com/photo/{pid}/",
        "credit": credit,
    }


def search_pexels_photos(query: str, category: str = "monotheism", api_key: str = "", page: int = 1, exclude_ids=None) -> dict:
    clean_q = (query or "mosque architecture golden light").strip()
    clean_key = (api_key or "").strip()
    search_url = f"https://www.pexels.com/search/{urllib.parse.quote(clean_q)}/"
    page_num = max(1, int(page or 1))
    excluded = {str(x).strip() for x in (exclude_ids or []) if x}

    if clean_key:
        for try_page in [page_num, ((page_num) % 5) + 1]:
            api_url = (
                "https://api.pexels.com/v1/search"
                f"?query={urllib.parse.quote(clean_q)}&orientation=portrait&per_page=30&page={try_page}"
            )
            try:
                req = urllib.request.Request(
                    api_url,
                    headers={"Authorization": clean_key, "User-Agent": "TikTokStudio/1.0"},
                )
                with urllib.request.urlopen(req, timeout=15) as resp:
                    payload = json.loads(resp.read().decode("utf-8"))
                photos = []
                for p in payload.get("photos") or []:
                    alt = p.get("alt") or ""
                    if not is_pexels_alt_safe(alt):
                        continue
                    pid = str(p.get("id") or "")
                    src = p.get("src") or {}
                    if pid.isdigit():
                        entry = build_pexels_photo_entry(
                            pid,
                            alt[:60] or f"Pexels #{pid}",
                            f"Photo : {p.get('photographer')} (Pexels)" if p.get("photographer") else "Pexels",
                        )
                        if src.get("medium"):
                            entry["thumb_url"] = src["medium"]
                        if src.get("portrait") or src.get("large"):
                            entry["preview_url"] = src.get("portrait") or src.get("large")
                        photos.append(entry)
                fresh = [ph for ph in photos if ph["id"] not in excluded]
                chosen = fresh if fresh else photos
                if chosen:
                    random.shuffle(chosen)
                    return {"ok": True, "source": "pexels-api", "query": clean_q, "page": try_page, "search_url": search_url, "photos": chosen[:10]}
            except Exception:
                pass

    cat = (category or "monotheism").lower()
    unseen_cat = [x for x in PEXELS_CURATED_BANK if cat in x["categories"] and x["id"] not in excluded]
    unseen_other = [x for x in PEXELS_CURATED_BANK if cat not in x["categories"] and x["id"] not in excluded]
    seen_pool = [x for x in PEXELS_CURATED_BANK if x["id"] in excluded]

    random.shuffle(unseen_cat)
    random.shuffle(unseen_other)
    random.shuffle(seen_pool)

    ordered = (unseen_cat + unseen_other + seen_pool)[:8]
    photos = [build_pexels_photo_entry(x["id"], x["title"]) for x in ordered]
    return {"ok": True, "source": "pexels-curated", "query": clean_q, "page": page_num, "search_url": search_url, "photos": photos}


def call_gradio_space(call_url: str, data_list: list, timeout_sec: int = 110):
    """Appelle un Space Hugging Face Gradio (/call/...) sans compte ni clé API et lit le flux SSE."""
    post_req = urllib.request.Request(
        call_url,
        data=json.dumps({"data": data_list}).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"},
    )
    with urllib.request.urlopen(post_req, timeout=20) as resp:
        res = json.loads(resp.read().decode("utf-8"))
    event_id = res.get("event_id")
    if not event_id:
        raise RuntimeError("Aucun event_id renvoyé par le service IA")

    stream_url = f"{call_url}/{urllib.parse.quote(event_id)}"
    stream_req = urllib.request.Request(stream_url, headers={"User-Agent": "Mozilla/5.0"})
    event_name = ""
    with urllib.request.urlopen(stream_req, timeout=timeout_sec) as sresp:
        for raw_line in sresp:
            line = raw_line.decode("utf-8", "ignore").strip()
            if line.startswith("event:"):
                event_name = line[6:].strip()
            elif line.startswith("data:"):
                payload_str = line[5:].strip()
                if event_name == "complete":
                    return json.loads(payload_str)
                if event_name == "error":
                    raise RuntimeError(f"Erreur Space IA: {payload_str[:220]}")
    raise RuntimeError("Réponse Space IA incomplète")


def download_public_media(media_url: str, timeout_sec: int = 60) -> tuple[bytes, str]:
    if not is_safe_public_https_url(media_url):
        raise RuntimeError("URL média distante non autorisée")
    req = urllib.request.Request(media_url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
        return resp.read(), resp.headers.get("Content-Type", "application/octet-stream")


def generate_free_ai_image(prompt: str, seed: int, width: int, height: int) -> tuple[bytes, str, str]:
    """Génère une image 100% gratuitement sans compte : FLUX.1-schnell -> repli Pollinations."""
    flux_err = None
    try:
        out = call_gradio_space(
            "https://black-forest-labs-flux-1-schnell.hf.space/gradio_api/call/infer",
            [prompt, int(seed), True, int(width), int(height), 4],
            timeout_sec=75,
        )
        item = out[0] if isinstance(out, list) and out else None
        media_url = item.get("url") if isinstance(item, dict) else None
        if media_url:
            img_bytes, ct = download_public_media(media_url, timeout_sec=45)
            return img_bytes, (ct if ct.startswith("image/") else "image/webp"), "flux-schnell"
    except Exception as exc:
        flux_err = exc

    remote_url = (
        f"https://image.pollinations.ai/prompt/{urllib.parse.quote(prompt)}"
        f"?width={int(width)}&height={int(height)}&nologo=true&seed={int(seed)}"
    )
    req = urllib.request.Request(
        remote_url,
        headers={"User-Agent": "Mozilla/5.0", "Accept": "image/jpeg,image/png,image/webp"},
    )
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            ct = resp.headers.get("Content-Type", "image/jpeg")
            if not ct.lower().startswith("image/") or resp.headers.get("Retry-After"):
                raise urllib.error.HTTPError(remote_url, 429, "Rate limited", resp.headers, None)
            return resp.read(), ct, "pollinations"
    except urllib.error.HTTPError:
        raise
    except Exception as exc:
        raise RuntimeError(f"FLUX ({flux_err}) & Pollinations ({exc}) indisponibles")


def upload_bytes_to_gradio(base_space_url: str, filename: str, file_bytes: bytes, content_type: str = "image/jpeg") -> str:
    """Upload un fichier binaire vers un Space Gradio (/gradio_api/upload) et retourne le chemin serveur."""
    boundary = f"----TikTokStudioBoundary{random.randint(100000, 999999)}"
    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="files"; filename="{filename}"\r\n'
        f"Content-Type: {content_type}\r\n\r\n"
    ).encode("utf-8") + file_bytes + f"\r\n--{boundary}--\r\n".encode("utf-8")
    req = urllib.request.Request(
        f"{base_space_url.rstrip('/')}/gradio_api/upload",
        data=body,
        headers={
            "Content-Type": f"multipart/form-data; boundary={boundary}",
            "User-Agent": "Mozilla/5.0",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        uploaded = json.loads(resp.read().decode("utf-8"))
    if isinstance(uploaded, list) and uploaded:
        return uploaded[0]
    raise RuntimeError("Upload Gradio échoué")


def generate_free_ai_image_to_video(
    image_bytes: bytes,
    prompt: str,
    negative_prompt: str,
    seed: int,
    content_type: str = "image/jpeg",
) -> tuple[bytes, str, str]:
    """Anime une image fixe en vidéo MP4 (9:16) gratuitement via LTX-Video image_to_video."""
    base_url = "https://lightricks-ltx-video-distilled.hf.space"
    ext = "png" if "png" in content_type.lower() else "jpg"
    server_path = upload_bytes_to_gradio(base_url, f"input.{ext}", image_bytes, content_type)
    out = call_gradio_space(
        f"{base_url}/gradio_api/call/image_to_video",
        [
            prompt,
            negative_prompt or DEFAULT_NEGATIVE_PROMPT,
            {"path": server_path, "meta": {"_type": "gradio.FileData"}},
            None,
            704,
            416,
            "image-to-video",
            4,
            9,
            int(seed),
            True,
            1,
            True,
        ],
        timeout_sec=120,
    )
    first = out[0] if isinstance(out, list) and out else None
    vid_obj = first.get("video") if isinstance(first, dict) else None
    vid_url = vid_obj.get("url") if isinstance(vid_obj, dict) else None
    if not vid_url:
        raise RuntimeError("Aucune URL vidéo renvoyée par LTX-Video I2V")
    vid_bytes, ct = download_public_media(vid_url, timeout_sec=60)
    return vid_bytes, (ct if ct.startswith("video/") else "video/mp4"), "ltx-video-i2v"


WIKIMEDIA_SORT_MODES = (
    "relevance",
    "create_timestamp_desc",
    "last_edit_desc",
    "incoming_links_desc",
    "just_match",
)
STOCK_TITLE_BLACKLIST = re.compile(
    r"\b(logo|map|flag|coat of arms|diagram|icon|stamp|poster|coin|banknote|screenshot|statue|painting|sculpture|drawing|illustration)\b",
    re.I,
)


def search_wikimedia_photos(query: str, limit: int = 8, page: int = 1, sort: str = "relevance", exclude_ids=None) -> dict:
    """Recherche des photos libres de droits sur Wikimedia Commons (100% sans clé API), filtrées sans humains/animaux."""
    clean_q = (query or "mosque architecture").strip()
    page_num = max(1, int(page or 1))
    offset = (page_num - 1) * 20
    sort_mode = sort if sort in WIKIMEDIA_SORT_MODES else "relevance"
    excluded = {str(x).strip() for x in (exclude_ids or []) if x}
    api_url = (
        "https://commons.wikimedia.org/w/api.php"
        "?action=query&generator=search&gsrnamespace=6"
        f"&gsrsearch={urllib.parse.quote(clean_q + ' filetype:bitmap')}"
        f"&gsrsort={urllib.parse.quote(sort_mode)}"
        f"&gsrlimit=25&gsroffset={offset}"
        "&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=1080&format=json"
    )
    req = urllib.request.Request(
        api_url,
        headers={"User-Agent": "TikTokDawahStudio/1.0 (contact: local-studio@example.org) Python-urllib/3"},
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    pages = (payload.get("query") or {}).get("pages") or {}
    photos = []
    for page_id, page_obj in sorted(pages.items(), key=lambda kv: kv[1].get("index", 0)):
        pid_str = f"wm-{page_id}"
        if pid_str in excluded:
            continue
        infos = page_obj.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        mime = (info.get("mime") or "").lower()
        if mime not in ("image/jpeg", "image/png", "image/webp"):
            continue
        if (info.get("width") or 0) < 700 or (info.get("height") or 0) < 500:
            continue
        title = (page_obj.get("title") or "").replace("File:", "")
        meta = info.get("extmetadata") or {}
        desc = (meta.get("ImageDescription") or {}).get("value") or ""
        plain_desc = re.sub(r"<[^>]+>", " ", f"{title} {desc}")
        if not is_pexels_alt_safe(plain_desc) or STOCK_TITLE_BLACKLIST.search(plain_desc):
            continue
        preview_url = info.get("thumburl") or info.get("url")
        full_url = info.get("url") or preview_url
        if not preview_url:
            continue
        thumb_url = re.sub(r"/\d+px-", "/480px-", preview_url) if "/thumb/" in preview_url else preview_url
        photos.append({
            "id": pid_str,
            "title": re.sub(r"\.[a-z0-9]{2,5}$", "", title, flags=re.I)[:60],
            "provider": "wikimedia",
            "thumb_url": thumb_url,
            "preview_url": preview_url,
            "download_url": preview_url or full_url,
            "page_url": info.get("descriptionurl") or full_url,
        })
        if len(photos) >= limit:
            break
    return {"ok": True, "source": "wikimedia", "query": clean_q, "page": page_num, "sort": sort_mode, "photos": photos}


def generate_free_ai_video(prompt: str, negative_prompt: str, seed: int) -> tuple[bytes, str, str]:
    """Génère une vidéo MP4 100% gratuitement sans compte : LTX-Video (9:16) -> AnimateDiff-Lightning."""
    errors = []

    # 1. Lightricks LTX-Video Distilled (format vertical 9:16, supporte negative_prompt)
    try:
        out = call_gradio_space(
            "https://lightricks-ltx-video-distilled.hf.space/gradio_api/call/text_to_video",
            [
                prompt,
                negative_prompt or DEFAULT_NEGATIVE_PROMPT,
                None,
                None,
                704,
                416,
                "text-to-video",
                4,
                9,
                int(seed),
                True,
                1,
                True,
            ],
            timeout_sec=120,
        )
        first = out[0] if isinstance(out, list) and out else None
        vid_obj = first.get("video") if isinstance(first, dict) else None
        vid_url = vid_obj.get("url") if isinstance(vid_obj, dict) else None
        if vid_url:
            vid_bytes, ct = download_public_media(vid_url, timeout_sec=60)
            return vid_bytes, (ct if ct.startswith("video/") else "video/mp4"), "ltx-video"
    except Exception as exc:
        errors.append(f"LTX-Video: {exc}")

    # 2. ByteDance AnimateDiff-Lightning (repli rapide sans compte)
    try:
        out = call_gradio_space(
            "https://bytedance-animatediff-lightning.hf.space/call/generate_image",
            [prompt, "epiCRealism", "guoyww/animatediff-motion-lora-zoom-in", 4],
            timeout_sec=110,
        )
        first = out[0] if isinstance(out, list) and out else None
        vid_obj = first.get("video") if isinstance(first, dict) else None
        vid_url = vid_obj.get("url") if isinstance(vid_obj, dict) else None
        if vid_url:
            vid_bytes, ct = download_public_media(vid_url, timeout_sec=60)
            return vid_bytes, (ct if ct.startswith("video/") else "video/mp4"), "animatediff-lightning"
    except Exception as exc:
        errors.append(f"AnimateDiff: {exc}")

    raise RuntimeError(" | ".join(errors) or "Aucun moteur vidéo gratuit disponible")


def is_safe_public_https_url(url: str) -> bool:
    """Vérifie que l'URL cible est bien en HTTPS vers un hôte public."""
    try:
        parsed = urllib.parse.urlparse(url)
        if parsed.scheme != "https" or not parsed.hostname:
            return False
        host = parsed.hostname.lower()
        if host in ("localhost", "127.0.0.1", "::1"):
            return False
        infos = socket.getaddrinfo(host, None)
        for info in infos:
            ip = ipaddress.ip_address(info[4][0])
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast or ip.is_reserved:
                return False
        return True
    except Exception:
        return False

try:
    import edge_tts
    HAS_EDGE_TTS = True
except ImportError:
    HAS_EDGE_TTS = False

FFMPEG_EXE = shutil.which("ffmpeg")
if not FFMPEG_EXE:
    try:
        import imageio_ffmpeg
        FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        FFMPEG_EXE = None

PORT = int(os.environ.get("PORT", "8765"))
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))


def google_tts_fallback(text: str, lang_code: str) -> bytes:
    """Télécharge l'audio MP3 depuis l'endpoint public Google Translate TTS."""
    tl = lang_code.split("-")[0] if lang_code and not lang_code.lower().startswith("zh") else (lang_code or "en")
    # Découper si > 180 caractères
    words = text.split()
    segments = []
    cur = ""
    for w in words:
        if len(cur) + len(w) + 1 > 180:
            if cur:
                segments.append(cur)
            cur = w
        else:
            cur = f"{cur} {w}".strip()
    if cur:
        segments.append(cur)
    if not segments:
        segments = [text[:180]]

    audio_bytes = bytearray()
    for seg in segments:
        url = (
            "https://translate.google.com/translate_tts"
            f"?ie=UTF-8&q={urllib.parse.quote(seg)}&tl={urllib.parse.quote(tl)}&client=tw-ob"
        )
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=15) as resp:
            audio_bytes.extend(resp.read())
    return bytes(audio_bytes)


async def edge_tts_line(text: str, voice: str, rate: str, lang_code: str, sem: asyncio.Semaphore | None = None) -> tuple[bytes, list, str]:
    """Synthétise une ligne en MP3 avec edge-tts + timestamps WordBoundary, avec 1 retry puis repli Google TTS."""
    if HAS_EDGE_TTS and voice:
        for attempt in range(2):
            try:
                async def _run_edge():
                    communicate = edge_tts.Communicate(text, voice, rate=rate or "+0%", boundary="WordBoundary")
                    buf = bytearray()
                    words = []
                    async for chunk in communicate.stream():
                        ctype = chunk.get("type")
                        if ctype == "audio":
                            buf.extend(chunk["data"])
                        elif ctype == "WordBoundary":
                            offset_s = (chunk.get("offset") or 0) / 10_000_000.0
                            dur_s = (chunk.get("duration") or 0) / 10_000_000.0
                            w_text = (chunk.get("text") or "").strip()
                            if w_text:
                                words.append({"text": w_text, "start": round(offset_s, 3), "end": round(offset_s + dur_s, 3)})
                    return bytes(buf), words

                if sem is not None:
                    async with sem:
                        audio_bytes, words = await _run_edge()
                else:
                    audio_bytes, words = await _run_edge()
                if len(audio_bytes) > 0:
                    return audio_bytes, words, "edge-tts"
            except Exception:
                if attempt == 0:
                    await asyncio.sleep(0.35)
                    continue
    return google_tts_fallback(text, lang_code), [], "google-tts"


async def synthesize_lines(lines, voice: str, rate: str, lang_code: str):
    sem = asyncio.Semaphore(4)
    tasks = [edge_tts_line(line, voice, rate, lang_code, sem=sem) for line in lines]
    return await asyncio.gather(*tasks)


def translate_lines(lines, target_lang="ar"):
    tl = (target_lang or "ar").strip()
    if not re.match(r"^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,4})?$", tl):
        tl = "ar"
    results = []
    for line in lines:
        clean = (line or "").strip()
        if not clean:
            results.append("")
            continue
        url = (
            "https://translate.googleapis.com/translate_a/single"
            f"?client=gtx&sl=auto&tl={urllib.parse.quote(tl)}&dt=t&q={urllib.parse.quote(clean)}"
        )
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=12) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        translated_parts = [seg[0] for seg in (payload[0] or []) if seg and seg[0]]
        results.append("".join(translated_parts))
    return results


class StudioHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Expose-Headers", "X-AI-Provider")
        if self.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def send_json(self, code: int, obj: dict):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/health":
            self.send_json(200, {"ok": True, "edge_tts": HAS_EDGE_TTS, "ffmpeg": bool(FFMPEG_EXE)})
            return

        if parsed.path == "/api/image":
            qs = urllib.parse.parse_qs(parsed.query)
            prompt = qs.get("prompt", ["serene golden sunlight mosque architecture"])[0]
            if "no humans" not in prompt.lower():
                prompt = f"{prompt}, {NO_CREATURES_SUFFIX}"
            try:
                seed = int(qs.get("seed", ["42"])[0])
            except Exception:
                seed = random.randint(1, 99999)
            try:
                width = max(256, min(1280, int(qs.get("width", ["720"])[0])))
                height = max(256, min(1280, int(qs.get("height", ["1280"])[0])))
            except Exception:
                width, height = 720, 1280

            try:
                img_data, ct, provider = generate_free_ai_image(prompt, seed, width, height)
                self.send_response(200)
                self.send_header("Content-Type", ct)
                self.send_header("X-AI-Provider", provider)
                self.send_header("Content-Length", str(len(img_data)))
                self.end_headers()
                self.wfile.write(img_data)
            except urllib.error.HTTPError as exc:
                if exc.code in (402, 429):
                    retry_raw = exc.headers.get("Retry-After", "45") if exc.headers else "45"
                    try:
                        retry_sec = max(5, min(90, int(float(retry_raw))))
                    except Exception:
                        retry_sec = 45
                    self.send_json(
                        429,
                        {
                            "ok": False,
                            "rate_limited": True,
                            "retry_after": retry_sec,
                            "error": f"Limite gratuite Pollinations atteinte (prochaine image dans {retry_sec}s)",
                        },
                    )
                else:
                    self.send_json(502, {"ok": False, "error": f"HTTP {exc.code}: {exc.reason}"})
            except Exception as exc:
                self.send_json(502, {"ok": False, "error": str(exc)})
            return

        if parsed.path == "/api/pexels/download":
            qs = urllib.parse.parse_qs(parsed.query)
            pid = (qs.get("id", [""])[0] or "").strip()
            if not re.match(r"^\d{3,12}$", pid):
                self.send_json(400, {"ok": False, "error": "Identifiant photo Pexels invalide"})
                return
            try:
                w = max(300, min(2000, int(qs.get("w", ["1080"])[0])))
            except Exception:
                w = 1080
            is_download = qs.get("download", ["0"])[0] == "1"
            cdn_url = f"https://images.pexels.com/photos/{pid}/pexels-photo-{pid}.jpeg?auto=compress&cs=tinysrgb&w={w}"
            try:
                req = urllib.request.Request(cdn_url, headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=30) as resp:
                    img_data = resp.read()
                    ct = resp.headers.get("Content-Type", "image/jpeg")
                self.send_response(200)
                self.send_header("Content-Type", ct)
                if is_download:
                    self.send_header("Content-Disposition", f'attachment; filename="pexels-{pid}.jpg"')
                self.send_header("Content-Length", str(len(img_data)))
                self.end_headers()
                self.wfile.write(img_data)
            except Exception as exc:
                self.send_json(502, {"ok": False, "error": str(exc)})
            return

        if parsed.path == "/api/image_proxy":
            qs = urllib.parse.parse_qs(parsed.query)
            remote_url = (qs.get("url", [""])[0] or "").strip()
            if not is_safe_public_https_url(remote_url):
                self.send_json(400, {"ok": False, "error": "URL image invalide ou non autorisée"})
                return
            try:
                img_data = b""
                ct = "image/jpeg"
                last_exc = None
                for attempt in range(2):
                    try:
                        req = urllib.request.Request(
                            remote_url,
                            headers={
                                "User-Agent": "TikTokDawahStudio/1.0 (contact: local-studio@example.org) Python-urllib/3",
                                "Accept": "image/*,*/*;q=0.8",
                            },
                        )
                        with urllib.request.urlopen(req, timeout=25) as resp:
                            img_data = resp.read()
                            ct = resp.headers.get("Content-Type", "image/jpeg")
                        last_exc = None
                        break
                    except urllib.error.HTTPError as he:
                        last_exc = he
                        if he.code == 429 and attempt == 0:
                            time.sleep(0.8)
                            continue
                        raise
                if last_exc:
                    raise last_exc
                if not ct.lower().startswith("image/"):
                    self.send_json(502, {"ok": False, "error": f"Type non image: {ct}"})
                    return
                self.send_response(200)
                self.send_header("Content-Type", ct)
                self.send_header("Content-Length", str(len(img_data)))
                self.end_headers()
                self.wfile.write(img_data)
            except Exception as exc:
                self.send_json(502, {"ok": False, "error": str(exc)})
            return

        if parsed.path == "/api/video_proxy":
            qs = urllib.parse.parse_qs(parsed.query)
            remote_url = (qs.get("url", [""])[0] or "").strip()
            if not is_safe_public_https_url(remote_url):
                self.send_json(400, {"ok": False, "error": "URL vidéo invalide ou non autorisée"})
                return
            try:
                req = urllib.request.Request(remote_url, headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=90) as resp:
                    vid_data = resp.read()
                    ct = resp.headers.get("Content-Type", "video/mp4")
                self.send_response(200)
                self.send_header("Content-Type", ct)
                self.send_header("Content-Length", str(len(vid_data)))
                self.end_headers()
                self.wfile.write(vid_data)
            except Exception as exc:
                self.send_json(502, {"ok": False, "error": str(exc)})
            return

        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        length = int(self.headers.get("Content-Length", "0") or 0)

        if parsed.path == "/api/remux_mp4":
            if not FFMPEG_EXE:
                self.send_json(501, {"ok": False, "error": "FFmpeg non disponible sur le serveur"})
                return
            if length <= 0 or length > 200 * 1024 * 1024:
                self.send_json(400, {"ok": False, "error": "Taille vidéo invalide (max 200 Mo)"})
                return
            raw_video = self.rfile.read(length)
            try:
                with tempfile.TemporaryDirectory() as tmpdir:
                    in_path = os.path.join(tmpdir, "input.webm")
                    out_path = os.path.join(tmpdir, "output.mp4")
                    with open(in_path, "wb") as f:
                        f.write(raw_video)
                    cmd = [
                        FFMPEG_EXE, "-y", "-i", in_path,
                        "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
                        "-movflags", "+faststart",
                        out_path,
                    ]
                    proc = subprocess.run(cmd, capture_output=True, timeout=240)
                    if proc.returncode != 0 or not os.path.exists(out_path):
                        err_msg = proc.stderr.decode("utf-8", "ignore")[-300:]
                        raise RuntimeError(f"Échec conversion FFmpeg : {err_msg}")
                    with open(out_path, "rb") as f:
                        mp4_bytes = f.read()
                self.send_response(200)
                self.send_header("Content-Type", "video/mp4")
                self.send_header("Content-Length", str(len(mp4_bytes)))
                self.end_headers()
                self.wfile.write(mp4_bytes)
            except Exception as exc:
                self.send_json(502, {"ok": False, "error": str(exc)})
            return

        raw = self.rfile.read(length) if length > 0 else b"{}"
        try:
            data = json.loads(raw.decode("utf-8"))
        except Exception:
            self.send_json(400, {"ok": False, "error": "JSON invalide"})
            return

        if parsed.path == "/api/tts":
            lines = data.get("lines") or []
            if not isinstance(lines, list) or not lines:
                self.send_json(400, {"ok": False, "error": "Aucune ligne à lire"})
                return
            voice = data.get("voice", "fr-FR-HenriNeural")
            rate = data.get("rate", "+0%")
            lang_code = data.get("lang", "fr-FR")
            try:
                results = asyncio.run(synthesize_lines(lines, voice, rate, lang_code))
                encoded = [base64.b64encode(b).decode("ascii") for b, _, _ in results]
                words_list = [w for _, w, _ in results]
                fallback_count = sum(1 for _, _, eng in results if eng != "edge-tts")
                self.send_json(
                    200,
                    {
                        "ok": True,
                        "engine": "edge-tts" if (HAS_EDGE_TTS and fallback_count < len(results)) else "google-tts",
                        "fallback_count": fallback_count,
                        "chunks": encoded,
                        "words": words_list,
                    },
                )
            except Exception as exc:
                self.send_json(500, {"ok": False, "error": str(exc)})
            return

        if parsed.path == "/api/pexels/search":
            query = (data.get("query") or "").strip()
            category = (data.get("category") or "monotheism").strip()
            api_key = (data.get("api_key") or "").strip()
            page = data.get("page", 1)
            exclude_ids = data.get("exclude_ids") or []
            try:
                result = search_pexels_photos(query, category, api_key, page=page, exclude_ids=exclude_ids)
                self.send_json(200, result)
            except Exception as exc:
                self.send_json(500, {"ok": False, "error": str(exc)})
            return

        if parsed.path == "/api/wikimedia/search":
            query = (data.get("query") or "").strip()
            limit = int(data.get("limit") or 8)
            page = int(data.get("page") or 1)
            sort = (data.get("sort") or "relevance").strip()
            exclude_ids = data.get("exclude_ids") or []
            try:
                result = search_wikimedia_photos(query, limit=limit, page=page, sort=sort, exclude_ids=exclude_ids)
                self.send_json(200, result)
            except Exception as exc:
                self.send_json(502, {"ok": False, "error": str(exc)})
            return

        if parsed.path == "/api/ai_video":
            prompt = (data.get("prompt") or "Golden sunbeams shining through serene ancient mosque stone arches").strip()
            if "no humans" not in prompt.lower():
                prompt = f"{prompt}, {NO_CREATURES_SUFFIX}"
            negative_prompt = (data.get("negative_prompt") or DEFAULT_NEGATIVE_PROMPT).strip()
            image_b64 = (data.get("image_base64") or "").strip()
            image_url = (data.get("image_url") or "").strip()
            try:
                seed = int(data.get("seed") or random.randint(1, 999999))
            except Exception:
                seed = random.randint(1, 999999)
            try:
                img_bytes = None
                img_ct = "image/jpeg"
                if image_b64:
                    if "," in image_b64 and image_b64.startswith("data:"):
                        header, b64_part = image_b64.split(",", 1)
                        if "png" in header.lower():
                            img_ct = "image/png"
                        img_bytes = base64.b64decode(b64_part)
                    else:
                        img_bytes = base64.b64decode(image_b64)
                elif image_url and is_safe_public_https_url(image_url):
                    img_bytes, img_ct = download_public_media(image_url, timeout_sec=30)

                if img_bytes:
                    try:
                        vid_data, ct, provider = generate_free_ai_image_to_video(img_bytes, prompt, negative_prompt, seed, img_ct)
                    except Exception:
                        vid_data, ct, provider = generate_free_ai_video(prompt, negative_prompt, seed)
                else:
                    vid_data, ct, provider = generate_free_ai_video(prompt, negative_prompt, seed)
                self.send_response(200)
                self.send_header("Content-Type", ct)
                self.send_header("X-AI-Provider", provider)
                self.send_header("Content-Length", str(len(vid_data)))
                self.end_headers()
                self.wfile.write(vid_data)
            except Exception as exc:
                self.send_json(502, {"ok": False, "error": str(exc)})
            return

        if parsed.path == "/api/translate":
            lines = data.get("lines") or []
            target = data.get("target", "ar")
            try:
                translated = translate_lines(lines, target)
                self.send_json(200, {"ok": True, "translated": translated})
            except Exception as exc:
                self.send_json(500, {"ok": False, "error": str(exc)})
            return

        if parsed.path == "/api/generate_script":
            langue = (data.get("langue") or "Français").strip()
            sujet = (data.get("sujet") or "").strip()
            public_cible = (data.get("public_cible") or "").strip()
            structure_title = (data.get("structure_title") or "").strip()
            structure_flow = (data.get("structure_flow") or "Hook -> Value -> CTA").strip()
            hook_only = bool(data.get("hook_only"))
            try:
                result = generate_free_ai_script(langue, sujet, public_cible, structure_title, structure_flow, hook_only=hook_only)
                if not result.get("hookBadge") and not result.get("lines"):
                    raise RuntimeError("Réponse IA vide")
                self.send_json(200, {"ok": True, **result})
            except Exception as exc:
                self.send_json(502, {"ok": False, "error": str(exc)})
            return

        self.send_json(404, {"ok": False, "error": "Endpoint inconnu"})


def _call_pollinations_chat(messages: list[dict], timeout_sec: int = 45) -> str:
    payload = {"messages": messages, "model": "openai", "private": True}
    req = urllib.request.Request(
        "https://text.pollinations.ai/",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"},
    )
    with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
        return resp.read().decode("utf-8", "ignore").strip()


def _estimate_spoken_seconds(lines: list[str], langue: str) -> float:
    joined = " ".join(lines)
    is_cjk = any(k in (langue or "").lower() for k in ("mandarin", "chinois", "japonais", "coréen", "coreen"))
    speech_sec = (len(re.sub(r"\s+", "", joined)) / 4.2) if is_cjk else (len(joined.split()) / 2.25)
    pause_sec = max(0, len(lines) - 1) * 0.35
    return speech_sec + pause_sec


def _parse_hook_and_lines(raw_text: str) -> tuple[str, list[str]]:
    hook_badge = ""
    body_lines = []
    for raw_line in raw_text.splitlines():
        trimmed = raw_line.strip()
        if not trimmed or trimmed == "---":
            continue
        m_hook = re.match(r"^(?:HOOK|BANDEAU|TITLE)\s*:\s*(.+)$", trimmed, flags=re.I)
        if m_hook and not hook_badge:
            hook_badge = m_hook.group(1).strip().strip('"').strip("'")[:60]
            continue
        clean = re.sub(
            r"^\s*(?:[-*•]|\d+[.)]|\[[^\]]+\]|(?:Hook|CTA|Myth|Fact|Proof|Conclusion|Step\s*\d+|Sc[eè]ne\s*\d+)\s*:)\s*",
            "",
            trimmed,
            flags=re.I,
        ).strip()
        if clean and len(clean) > 3 and not clean.startswith("```"):
            body_lines.append(clean)
    return hook_badge, body_lines


def generate_free_ai_script(
    langue: str,
    sujet: str,
    public_cible: str,
    structure_title: str,
    structure_flow: str,
    hook_only: bool = False,
) -> dict:
    """Génère un bandeau Hook + un script vocal long (>= 90s) gratuitement via Pollinations Text API."""
    if hook_only:
        hook_raw = _call_pollinations_chat([
            {
                "role": "system",
                "content": (
                    "Write ONLY one catchy 3 to 6 word top banner hook (with 1 relevant emoji) for a respectful Da'wah TikTok video, "
                    "in the requested language. Return ONLY the banner text, nothing else."
                ),
            },
            {
                "role": "user",
                "content": (
                    f"Language: {langue}\n"
                    f"Topic (adapt naturally into {langue}): {sujet}\n"
                    f"Audience: {public_cible}\n"
                    f"Structure: {structure_title}"
                ),
            },
        ], timeout_sec=25)
        hook_line = next((l.strip().strip('"') for l in hook_raw.splitlines() if l.strip()), "")
        hook_line = re.sub(r"^(?:HOOK|BANDEAU)\s*:\s*", "", hook_line, flags=re.I).strip()[:60]
        return {"hookBadge": hook_line, "lines": []}

    system_prompt = (
        "You are an expert respectful Da'wah TikTok scriptwriter. "
        "Your script MUST be LONG enough to last AT LEAST 90 to 110 seconds when spoken aloud at natural pace "
        "(write 22 to 28 distinct spoken sentences, totaling at least 260 to 330 words — or 480 to 620 characters for Chinese/Japanese/Korean). "
        "Output EXACTLY in this format:\n"
        "HOOK: <short 3 to 6 word catchy top banner hook in the requested language with 1 relevant emoji>\n"
        "---\n"
        "<22 to 28 spoken voiceover sentences, ONE sentence per line>\n\n"
        "Rules for the spoken lines:\n"
        "- Write ONLY spoken sentences in the requested language, no scene numbers, no labels (no Hook:, Body:, CTA:), no markdown, no emojis in script lines.\n"
        "- Follow every step of the narrative structure thoroughly with rich storytelling, clear logical explanations, historical/spiritual context, and emotional resonance.\n"
        "- Do NOT quote Quran verses verbatim; instead paraphrase respectfully (e.g., 'In the Quran, God informs us...').\n"
        "- Never attack or mock any belief. End the final 1-2 lines with a warm invitation to follow and send a direct message to learn more about Islam."
    )
    user_prompt = (
        f"Language: {langue}\n"
        f"Topic (in Arabic, translate and explore deeply in {langue}): {sujet}\n"
        f"Target audience: {public_cible}\n"
        f"Narrative structure: {structure_title} ({structure_flow})\n"
        "Generate the HOOK line, then '---', then 22 to 28 rich spoken sentences (>= 260 words total so the video exceeds 90 seconds)."
    )
    raw_text = _call_pollinations_chat(
        [{"role": "system", "content": system_prompt}, {"role": "user", "content": user_prompt}],
        timeout_sec=45,
    )
    hook_badge, lines = _parse_hook_and_lines(raw_text)

    # Si l'IA a généré un texte trop court (< 90s), demander un approfondissement fluide
    if lines and _estimate_spoken_seconds(lines, langue) < 90:
        try:
            ext_prompt = (
                f"The script so far in {langue} is too short for a 90-second video. "
                f"Write 10 to 14 MORE detailed spoken sentences in {langue} on the topic '{sujet}' for '{public_cible}' "
                "that deepen the explanation, add concrete reflection, and conclude with a warm invitation to follow and message. "
                "Return ONLY the new sentences, one per line, no labels, no numbering."
            )
            ext_raw = _call_pollinations_chat([
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
                {"role": "assistant", "content": raw_text},
                {"role": "user", "content": ext_prompt},
            ], timeout_sec=35)
            _, extra_lines = _parse_hook_and_lines(ext_raw)
            if extra_lines:
                lines.extend(extra_lines)
        except Exception:
            pass

    return {"hookBadge": hook_badge, "lines": lines[:34]}


if __name__ == "__main__":
    host = os.environ.get("HOST") or ("0.0.0.0" if os.environ.get("PORT") else "127.0.0.1")
    server = ThreadingHTTPServer((host, PORT), StudioHandler)
    print(f"TikTok Da'wah Studio server running on http://{host}:{PORT} (edge_tts={HAS_EDGE_TTS})")
    server.serve_forever()
