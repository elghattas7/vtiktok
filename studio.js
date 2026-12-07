// Studio Vidéo TikTok 9:16 intégré (MP4 H.264 + Voix TTS synchronisée + Images IA gratuites)

window.getApiUrl = function (path) {
  try {
    const base = (localStorage.getItem("tiktok_dawah_backend_url") || "").trim().replace(/\/+$/, "");
    if (base && typeof path === "string" && path.startsWith("/")) {
      return base + path;
    }
  } catch {}
  return path;
};

window.TikTokStudio = (function () {
  const THEMES = {
    nightGold: {
      bg1: "#070b18",
      bg2: "#131c36",
      accent: "#e5b84b",
      accentSoft: "rgba(229, 184, 75, 0.22)",
      text: "#ffffff",
      particle: "rgba(229, 184, 75, 0.45)"
    },
    emeraldDawn: {
      bg1: "#041815",
      bg2: "#0a332b",
      accent: "#34d399",
      accentSoft: "rgba(52, 211, 153, 0.20)",
      text: "#f8fffc",
      particle: "rgba(110, 231, 183, 0.42)"
    },
    deepObsidian: {
      bg1: "#07080d",
      bg2: "#141827",
      accent: "#00f2ea",
      accentSoft: "rgba(0, 242, 234, 0.20)",
      text: "#ffffff",
      particle: "rgba(0, 242, 234, 0.42)"
    },
    warmDesert: {
      bg1: "#1a1109",
      bg2: "#332011",
      accent: "#f59e0b",
      accentSoft: "rgba(245, 158, 11, 0.22)",
      text: "#fffbeb",
      particle: "rgba(251, 191, 36, 0.4)"
    }
  };

  let canvas = null;
  let ctx = null;
  let animFrameId = null;
  let isPlaying = false;
  let isRecording = false;
  let startTime = 0;
  let pausedAtSec = 0;
  let serverFfmpegAvailable = false;

  let currentLangBcp47 = "fr-FR";
  let uploadedAudioFile = null;
  let uploadedAudioDuration = 0;

  // Audio généré par synthèse vocale (synchronisé scène par scène)
  let ttsAudioBuffer = null;
  let ttsSceneTimings = null; // [{ start, end, text }]
  let previewAudioSource = null;
  let previewAudioCtx = null;

  // Images IA chargées pour les scènes
  let aiImages = []; // [{ img: HTMLImageElement, url: string, objectUrl?: string, prompt: string }]
  let pollinationsNextAllowedAt = 0;

  // Vidéo IA complète chargée pour le mode "ai_video" (toujours muette : aucune musique de fond)
  let aiVideo = null; // { video: HTMLVideoElement, url: string, objectUrl: string|null, prompt: string, provider: string }

  const particles = Array.from({ length: 28 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 100) / 100,
    r: 1.5 + (i % 4),
    speed: 0.015 + (i % 5) * 0.008,
    phase: i * 0.7
  }));

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    renderFrame(0);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!isPlaying && !isRecording) renderFrame(0);
      }).catch(() => {});
    }
  }

  function setLanguageBcp47(bcp47) {
    currentLangBcp47 = bcp47 || "fr-FR";
  }

  function setServerCapabilities(caps) {
    serverFfmpegAvailable = Boolean(caps && caps.ffmpeg);
  }

  function clearTtsAudio() {
    ttsAudioBuffer = null;
    ttsSceneTimings = null;
  }

  function setAiImages(list) {
    const nextList = Array.isArray(list) ? list : [];
    const keptUrls = new Set(nextList.map((x) => x && x.objectUrl).filter(Boolean));
    for (const prev of aiImages) {
      if (prev && prev.objectUrl && !keptUrls.has(prev.objectUrl)) {
        try { URL.revokeObjectURL(prev.objectUrl); } catch {}
      }
    }
    aiImages = nextList;
    renderFrame(0);
  }

  function getAiImages() {
    return aiImages;
  }

  function clearAiVideo() {
    if (aiVideo) {
      try {
        aiVideo.video.pause();
        aiVideo.video.removeAttribute("src");
        aiVideo.video.load();
      } catch {}
      if (aiVideo.objectUrl) {
        try { URL.revokeObjectURL(aiVideo.objectUrl); } catch {}
      }
      aiVideo = null;
    }
  }

  function setAiVideo(entry) {
    clearAiVideo();
    aiVideo = entry || null;
    if (aiVideo && aiVideo.video) {
      aiVideo.video.muted = true;
      aiVideo.video.defaultMuted = true;
      aiVideo.video.volume = 0;
      aiVideo.video.loop = true;
      aiVideo.video.playsInline = true;
    }
    renderFrame(0);
  }

  function getAiVideo() {
    return aiVideo;
  }

  function setUploadedAudioFile(file) {
    uploadedAudioFile = file || null;
    uploadedAudioDuration = 0;
    if (!file) return Promise.resolve(0);

    const tmpUrl = URL.createObjectURL(file);
    return new Promise((resolve) => {
      const probe = new Audio();
      probe.src = tmpUrl;
      probe.addEventListener("loadedmetadata", () => {
        uploadedAudioDuration = Number.isFinite(probe.duration) ? probe.duration : 0;
        URL.revokeObjectURL(tmpUrl);
        resolve(uploadedAudioDuration);
      });
      probe.addEventListener("error", () => {
        URL.revokeObjectURL(tmpUrl);
        resolve(0);
      });
    });
  }

  function parseScenes(rawText) {
    const lines = (rawText || "")
      .split(/\r?\n+/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      return ["Collez votre script pour prévisualiser votre vidéo TikTok 9:16 MP4."];
    }
    return lines;
  }

  function splitIntoShortScenes(rawText) {
    const normalized = (rawText || "").replace(/\r?\n+/g, " ").trim();
    if (!normalized) return "";
    const parts = normalized
      .split(/(?<=[.!?؟。！？])\s+|(?<=[。！？])/)
      .map((s) => s.trim())
      .filter(Boolean);
    return parts.join("\n");
  }

  function getConfig() {
    const scriptEl = document.getElementById("studioScriptInput");
    const themeEl = document.getElementById("studioThemeSelect");
    const durEl = document.getElementById("studioDurationInput");
    const hookEl = document.getElementById("studioHookBadge");
    const ctaEl = document.getElementById("studioCtaText");
    const rtlEl = document.getElementById("studioRtlToggle");
    const visualModeEl = document.getElementById("studioVisualMode");
    const karaokeEl = document.getElementById("studioKaraokeToggle");
    const crossfadeEl = document.getElementById("studioCrossfadeToggle");
    const pauseEl = document.getElementById("studioPauseInput");

    const rawText = scriptEl ? scriptEl.value : "";
    const scenes = parseScenes(rawText);
    const secPerScene = durEl ? parseFloat(durEl.value) || 3.5 : 3.5;
    const pauseSec = pauseEl ? Math.max(0, Math.min(1.5, parseFloat(pauseEl.value) || 0.35)) : 0.35;

    // Utiliser les durées exactes de la voix si synchronisée avec le même nombre de scènes
    let timings = null;
    let totalDuration = scenes.length * secPerScene;
    if (ttsSceneTimings && ttsSceneTimings.length === scenes.length) {
      timings = ttsSceneTimings;
      totalDuration = timings[timings.length - 1].end;
    } else {
      const isCjk = /^(zh|ja|ko)/i.test(currentLangBcp47 || "");
      let cursor = 0;
      timings = scenes.map((text) => {
        const clean = (text || "").trim();
        const estSpeech = isCjk
          ? clean.replace(/\s+/g, "").length / 4.2
          : clean.split(/\s+/).filter(Boolean).length / 2.25;
        const dur = Math.max(secPerScene, estSpeech + pauseSec);
        const start = cursor;
        cursor += dur;
        return { text, start, end: cursor, words: [] };
      });
      totalDuration = cursor;
    }

    const hasArabic = /[\u0600-\u06FF]/.test(rawText);
    const isRtl = (rtlEl && rtlEl.checked) || hasArabic;

    return {
      scenes,
      timings,
      secPerScene,
      pauseSec,
      totalDuration,
      theme: THEMES[themeEl ? themeEl.value : "nightGold"] || THEMES.nightGold,
      hookBadge: (hookEl ? hookEl.value : "").trim(),
      ctaText: (ctaEl ? ctaEl.value : "").trim(),
      visualMode: visualModeEl ? visualModeEl.value : "ai_multi",
      karaokeEnabled: karaokeEl ? karaokeEl.checked : true,
      crossfadeEnabled: crossfadeEl ? crossfadeEl.checked : true,
      isRtl
    };
  }

  function normalizeAudioBuffer(audioBuf, targetPeak = 0.88) {
    let maxAbs = 0;
    for (let ch = 0; ch < audioBuf.numberOfChannels; ch++) {
      const data = audioBuf.getChannelData(ch);
      for (let i = 0; i < data.length; i++) {
        const v = Math.abs(data[i]);
        if (v > maxAbs) maxAbs = v;
      }
    }
    if (maxAbs < 0.01) return;
    const gain = targetPeak / maxAbs;
    if (Math.abs(gain - 1) < 0.05) return;
    for (let ch = 0; ch < audioBuf.numberOfChannels; ch++) {
      const data = audioBuf.getChannelData(ch);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.max(-0.98, Math.min(0.98, data[i] * gain));
      }
    }
  }

  // Test rapide d'une seule phrase avec la voix sélectionnée (avec repli Web Speech API sur GitHub Pages)
  async function previewSingleSentence(sentence, voiceId, rate = "+0%") {
    stopPlayback();
    const text = sentence || "Bonjour, voici un aperçu de cette voix.";
    try {
      const resp = await fetch(window.getApiUrl("/api/tts"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: [text],
          voice: voiceId,
          rate,
          lang: currentLangBcp47
        })
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      if (!data.ok || !Array.isArray(data.chunks) || !data.chunks[0]) {
        throw new Error(data.error || "Erreur de synthèse vocale.");
      }
      const bin = atob(data.chunks[0]);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      previewAudioCtx = new AudioCtx();
      if (previewAudioCtx.state === "suspended") {
        await previewAudioCtx.resume();
      }
      const buf = await previewAudioCtx.decodeAudioData(bytes.buffer.slice(0));
      normalizeAudioBuffer(buf, 0.88);
      previewAudioSource = previewAudioCtx.createBufferSource();
      previewAudioSource.buffer = buf;
      previewAudioSource.connect(previewAudioCtx.destination);
      previewAudioSource.start(0);
      return { duration: buf.duration, engine: data.engine };
    } catch (err) {
      if ("speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = currentLangBcp47 || "fr-FR";
        utter.rate = rate === "+10%" ? 1.1 : rate === "-10%" ? 0.9 : 1.0;
        window.speechSynthesis.speak(utter);
        return { duration: Math.max(1.5, text.length / 14), engine: "navigateur (Web Speech)" };
      }
      throw err;
    }
  }

  // Synthétise la voix par lots via /api/tts et calcule le timing exact par scène + mots (karaoké)
  async function synthesizeVoiceover(scenes, voiceId, rate = "+0%", pauseOverride = null, onProgress = null) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const decodeCtx = new AudioCtx();
    const decodedBuffers = [];
    const serverWords = [];
    let totalFallbackCount = 0;
    let mainEngine = "edge-tts";

    const batchSize = 8;
    for (let startIdx = 0; startIdx < scenes.length; startIdx += batchSize) {
      const batch = scenes.slice(startIdx, startIdx + batchSize);
      if (onProgress) {
        onProgress(startIdx, scenes.length);
      }
      const resp = await fetch(window.getApiUrl("/api/tts"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: batch,
          voice: voiceId,
          rate,
          lang: currentLangBcp47
        })
      });
      if (!resp.ok) {
        await decodeCtx.close().catch(() => {});
        throw new Error("Impossible de joindre le générateur vocal local (/api/tts). Lancez server.py.");
      }
      const data = await resp.json();
      if (!data.ok || !Array.isArray(data.chunks)) {
        await decodeCtx.close().catch(() => {});
        throw new Error(data.error || "Erreur de synthèse vocale.");
      }
      if (data.engine) mainEngine = data.engine;
      totalFallbackCount += Number(data.fallback_count || 0);

      for (const b64 of data.chunks) {
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const rawBuf = await decodeCtx.decodeAudioData(bytes.buffer.slice(0));
        normalizeAudioBuffer(rawBuf, 0.84);
        decodedBuffers.push(rawBuf);
      }
      const batchWords = Array.isArray(data.words) ? data.words : [];
      for (let k = 0; k < batch.length; k++) {
        serverWords.push(Array.isArray(batchWords[k]) ? batchWords[k] : []);
      }
    }
    if (onProgress) {
      onProgress(scenes.length, scenes.length);
    }

    const sampleRate = decodedBuffers[0].sampleRate;
    const channels = Math.max(...decodedBuffers.map((b) => b.numberOfChannels));
    // Rééchantillonner proprement toute ligne ayant un taux différent (ex: repli Google TTS)
    for (let i = 0; i < decodedBuffers.length; i++) {
      if (decodedBuffers[i].sampleRate !== sampleRate) {
        decodedBuffers[i] = await prepareBroadcastAudioBuffer(decodedBuffers[i], sampleRate, channels, 0);
      }
    }
    const pauseEl = document.getElementById("studioPauseInput");
    const rawPause = pauseOverride !== null ? pauseOverride : (pauseEl ? parseFloat(pauseEl.value) : 0.35);
    const pauseSec = Number.isFinite(rawPause) ? Math.max(0, Math.min(1.5, rawPause)) : 0.35;
    const pauseSamples = Math.floor(pauseSec * sampleRate);

    const timings = [];
    let cursorSample = 0;
    for (let i = 0; i < decodedBuffers.length; i++) {
      const b = decodedBuffers[i];
      const startSec = cursorSample / sampleRate;
      const lenSamples = Math.round((b.length / b.sampleRate) * sampleRate);
      cursorSample += lenSamples + pauseSamples;
      const endSec = cursorSample / sampleRate;
      const rawWords = Array.isArray(serverWords[i]) ? serverWords[i] : [];
      const shiftedWords = rawWords.map((w) => ({
        text: w.text,
        start: startSec + (w.start || 0),
        end: startSec + (w.end || 0)
      }));
      timings.push({ text: scenes[i], start: startSec, end: endSec, words: shiftedWords });
    }

    const merged = decodeCtx.createBuffer(channels, cursorSample, sampleRate);
    let writePos = 0;
    for (const b of decodedBuffers) {
      for (let ch = 0; ch < channels; ch++) {
        const srcCh = b.getChannelData(Math.min(ch, b.numberOfChannels - 1));
        const dstCh = merged.getChannelData(ch);
        dstCh.set(srcCh, writePos);
      }
      writePos += Math.round((b.length / b.sampleRate) * sampleRate) + pauseSamples;
    }

    await decodeCtx.close();
    ttsAudioBuffer = merged;
    ttsSceneTimings = timings;

    return {
      duration: merged.duration,
      timings,
      engine: mainEngine,
      fallbackCount: totalFallbackCount
    };
  }

  function sleepMs(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function waitPollinationsCooldown(onStatus) {
    while (pollinationsNextAllowedAt > Date.now()) {
      const remainingSec = Math.ceil((pollinationsNextAllowedAt - Date.now()) / 1000);
      if (onStatus) {
        onStatus(`⏳ Limite gratuite Pollinations (1 image / 45s) — reprise dans ${remainingSec}s...`);
      }
      await sleepMs(Math.min(1000, Math.max(100, pollinationsNextAllowedAt - Date.now())));
    }
  }

  function decodeBlobToImage(blob, safePrompt, seed, provider = "flux-schnell") {
    const objectUrl = URL.createObjectURL(blob);
    return new Promise((resolve, reject) => {
      const img = new Image();
      const timer = setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Timeout décodage image IA"));
      }, 20000);
      img.onload = () => {
        clearTimeout(timer);
        if (img.naturalWidth < 100 || img.naturalHeight < 100) {
          URL.revokeObjectURL(objectUrl);
          return reject(new Error("Image IA trop petite ou invalide"));
        }
        resolve({ img, url: objectUrl, objectUrl, prompt: safePrompt, seed, provider });
      };
      img.onerror = () => {
        clearTimeout(timer);
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Impossible de décoder l'image IA"));
      };
      img.src = objectUrl;
    });
  }

  // Charge 1 image IA 100% gratuite sans compte :
  // 1. /api/image (FLUX.1-schnell gratuit sans compte → repli Pollinations côté serveur)
  // 2. Repli direct Pollinations vérifié (rejette 402/429 et l'image "Free limit reached")
  async function loadSingleAiImage(promptText, seed, onStatus) {
    const safeConstraint =
      (window.ScriptEngine && window.ScriptEngine.NO_CREATURES_CONSTRAINT) ||
      "strictly no humans, no people, no animals, no birds, no living creatures, unoccupied serene scenery only";
    const safePrompt = (promptText || "").toLowerCase().includes("no humans")
      ? promptText
      : `${promptText}, ${safeConstraint}`;

    const proxyUrl = window.getApiUrl(`/api/image?prompt=${encodeURIComponent(safePrompt)}&width=720&height=1280&seed=${seed}&_t=${Date.now()}`);
    const directUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(safePrompt)}?width=720&height=1280&nologo=true&seed=${seed}`;

    for (let attempt = 0; attempt < 2; attempt++) {
      await waitPollinationsCooldown(onStatus);
      if (onStatus) onStatus("🎨 Génération image IA gratuite sans compte (FLUX.1 / Pollinations)...");

      let resp = null;
      let usedProxy = true;
      try {
        resp = await fetch(proxyUrl);
        if (resp.status === 404 || resp.status === 405) {
          throw new Error("Static host");
        }
      } catch {
        usedProxy = false;
        resp = await fetch(directUrl, { headers: { Accept: "image/jpeg,image/png,image/webp" } });
      }

      if (resp.status === 402 || resp.status === 429) {
        let retrySec = 45;
        const retryHeader = resp.headers.get("Retry-After");
        if (retryHeader) {
          const parsed = parseInt(retryHeader, 10);
          if (Number.isFinite(parsed) && parsed > 0) retrySec = Math.min(90, parsed);
        } else if (usedProxy) {
          try {
            const errJson = await resp.json();
            if (errJson && Number.isFinite(errJson.retry_after)) {
              retrySec = Math.min(90, errJson.retry_after);
            }
          } catch {}
        }
        pollinationsNextAllowedAt = Date.now() + (retrySec + 1) * 1000;
        if (attempt === 0) continue;
        throw new Error(`Limite Pollinations atteinte (attendez ${retrySec}s)`);
      }

      if (!resp.ok && usedProxy) {
        // Dernier repli direct Pollinations si le proxy local a échoué
        await waitPollinationsCooldown(onStatus);
        resp = await fetch(directUrl, { headers: { Accept: "image/jpeg,image/png,image/webp" } });
        usedProxy = false;
        if (resp.status === 402 || resp.status === 429) {
          const retryHeader = parseInt(resp.headers.get("Retry-After") || "45", 10);
          const retrySec = Number.isFinite(retryHeader) && retryHeader > 0 ? Math.min(90, retryHeader) : 45;
          pollinationsNextAllowedAt = Date.now() + (retrySec + 1) * 1000;
          if (attempt === 0) continue;
          throw new Error(`Limite Pollinations atteinte (attendez ${retrySec}s)`);
        }
      }

      if (!resp.ok) {
        throw new Error(`Erreur serveur image (${resp.status})`);
      }

      const ct = (resp.headers.get("Content-Type") || "").toLowerCase();
      if (!ct.startsWith("image/") || resp.headers.get("Retry-After")) {
        pollinationsNextAllowedAt = Date.now() + 46000;
        if (attempt === 0) continue;
        throw new Error("Réponse non image reçue");
      }

      const provider = resp.headers.get("X-AI-Provider") || (usedProxy ? "flux-schnell" : "pollinations");
      if (provider === "pollinations") {
        pollinationsNextAllowedAt = Date.now() + 46000;
      }
      const blob = await resp.blob();
      return decodeBlobToImage(blob, safePrompt, seed, provider);
    }

    throw new Error("Impossible d'obtenir une image IA valide");
  }

  // Convertit une URL vidéo distante en Blob URL locale pour éviter le tainting CORS du Canvas
  async function loadVideoAsCleanUrl(videoSrc) {
    if (!videoSrc) throw new Error("Source vidéo IA vide");
    if (videoSrc.startsWith("data:") || videoSrc.startsWith("blob:")) {
      return { url: videoSrc, objectUrl: null };
    }
    try {
      const resp = await fetch(videoSrc);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const blob = await resp.blob();
      const objUrl = URL.createObjectURL(blob);
      return { url: objUrl, objectUrl: objUrl };
    } catch {
      const proxyResp = await fetch(window.getApiUrl(`/api/video_proxy?url=${encodeURIComponent(videoSrc)}`));
      if (!proxyResp.ok) {
        throw new Error("Impossible de récupérer le flux vidéo IA via le proxy local.");
      }
      const blob = await proxyResp.blob();
      const objUrl = URL.createObjectURL(blob);
      return { url: objUrl, objectUrl: objUrl };
    }
  }

  function waitForVideoReady(videoEl) {
    return new Promise((resolve, reject) => {
      if (videoEl.readyState >= 2 && videoEl.videoWidth > 0) {
        return resolve();
      }
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error("Timeout chargement métadonnées vidéo IA"));
      }, 30000);
      const onReady = () => {
        if (videoEl.videoWidth > 0) {
          cleanup();
          resolve();
        }
      };
      const onErr = () => {
        cleanup();
        reject(new Error("Impossible de décoder la vidéo IA"));
      };
      const cleanup = () => {
        clearTimeout(timer);
        videoEl.removeEventListener("loadeddata", onReady);
        videoEl.removeEventListener("canplay", onReady);
        videoEl.removeEventListener("error", onErr);
      };
      videoEl.addEventListener("loadeddata", onReady);
      videoEl.addEventListener("canplay", onReady);
      videoEl.addEventListener("error", onErr);
    });
  }

  // Génère une vidéo 100% IA gratuitement et sans aucun compte via /api/ai_video (LTX-Video → AnimateDiff-Lightning)
  async function translateToEnglish(text) {
    const clean = (text || "").trim();
    if (!clean) return "";
    if (/^[\x20-\x7E]+$/.test(clean)) return clean;
    try {
      const gtxUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(clean)}`;
      const r = await fetch(gtxUrl);
      if (r.ok) {
        const payload = await r.json();
        const joined = (payload[0] || []).map((seg) => seg[0] || "").join("").trim();
        if (joined) return joined;
      }
    } catch {}
    try {
      const r2 = await fetch(window.getApiUrl("/api/translate"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: [clean], target: "en" })
      });
      if (r2.ok) {
        const d2 = await r2.json();
        if (d2.translated && d2.translated[0]) return d2.translated[0];
      }
    } catch {}
    return "";
  }

  async function generateAiVideoForScript(scenes, sujet, onStatus) {
    if (onStatus) onStatus("Analyse du sujet pour créer la vidéo IA (sans compte)...");
    const englishSubject = await translateToEnglish(sujet);
    const spec = window.ScriptEngine.buildAiVideoPrompt(scenes, sujet, englishSubject);

    const startedAt = Date.now();
    const ticker = setInterval(() => {
      const elapsedSec = Math.round((Date.now() - startedAt) / 1000);
      if (onStatus) {
        onStatus(`Génération vidéo IA gratuite (LTX-Video / AnimateDiff — sans compte)... ${elapsedSec}s`);
      }
    }, 1000);
    if (onStatus) onStatus("Génération vidéo IA gratuite (LTX-Video / AnimateDiff — sans compte)... 0s");

    let resp = null;
    try {
      resp = await fetch(window.getApiUrl("/api/ai_video"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: spec.prompt,
          negative_prompt: spec.negativePrompt,
          seed: Math.floor(Math.random() * 900000) + 1000
        })
      });
    } finally {
      clearInterval(ticker);
    }

    if (!resp.ok) {
      let errMsg = `Erreur serveur vidéo IA (${resp.status})`;
      try {
        const errJson = await resp.json();
        if (errJson && errJson.error) errMsg = errJson.error;
      } catch {}
      throw new Error(errMsg);
    }

    const provider = resp.headers.get("X-AI-Provider") || "ltx-video";
    if (onStatus) onStatus("Préparation du flux vidéo IA (piste audio supprimée)...");
    const blob = await resp.blob();
    if (!blob || blob.size < 1000) {
      throw new Error("Fichier vidéo IA reçu vide");
    }
    const objUrl = URL.createObjectURL(blob);

    const cleanVideo = document.createElement("video");
    cleanVideo.muted = true;
    cleanVideo.defaultMuted = true;
    cleanVideo.volume = 0;
    cleanVideo.loop = true;
    cleanVideo.playsInline = true;
    cleanVideo.preload = "auto";
    cleanVideo.src = objUrl;
    cleanVideo.load();

    try {
      await waitForVideoReady(cleanVideo);
    } catch (err) {
      URL.revokeObjectURL(objUrl);
      throw err;
    }

    const entry = {
      video: cleanVideo,
      url: objUrl,
      objectUrl: objUrl,
      prompt: spec.prompt,
      provider,
      duration: cleanVideo.duration || 4
    };
    setAiVideo(entry);
    return entry;
  }

  // Anime une image fixe (Pexels, FLUX.1 ou locale) en vidéo IA via LTX-Video image-to-video
  async function animateImageToVideo(imgEntry, sujet, onStatus) {
    if (!imgEntry || !imgEntry.img) throw new Error("Aucune image sélectionnée pour l'animation IA.");
    if (onStatus) onStatus("Préparation de l'image pour l'animation vidéo IA (I2V)...");

    const tmpCanvas = document.createElement("canvas");
    tmpCanvas.width = 416;
    tmpCanvas.height = 704;
    const tctx = tmpCanvas.getContext("2d");
    drawImageCoverZoom(tctx, imgEntry.img, tmpCanvas.width, tmpCanvas.height, 1.0, 0, 0);
    const imageBase64 = tmpCanvas.toDataURL("image/jpeg", 0.9);

    const englishSubject = await translateToEnglish(sujet);
    const spec = window.ScriptEngine.buildAiVideoPrompt([], sujet, englishSubject);

    const startedAt = Date.now();
    const ticker = setInterval(() => {
      const elapsedSec = Math.round((Date.now() - startedAt) / 1000);
      if (onStatus) {
        onStatus(`Animation Image → Vidéo IA gratuite (LTX-Video I2V)... ${elapsedSec}s`);
      }
    }, 1000);

    let resp = null;
    try {
      resp = await fetch(window.getApiUrl("/api/ai_video"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: spec.prompt,
          negative_prompt: spec.negativePrompt,
          image_base64: imageBase64,
          seed: Math.floor(Math.random() * 900000) + 1000
        })
      });
    } finally {
      clearInterval(ticker);
    }

    if (!resp.ok) {
      let errMsg = `Erreur serveur I2V (${resp.status})`;
      try {
        const errJson = await resp.json();
        if (errJson && errJson.error) errMsg = errJson.error;
      } catch {}
      throw new Error(errMsg);
    }

    const provider = resp.headers.get("X-AI-Provider") || "ltx-video-i2v";
    const blob = await resp.blob();
    if (!blob || blob.size < 1000) throw new Error("Vidéo I2V reçue vide");
    const objUrl = URL.createObjectURL(blob);

    const cleanVideo = document.createElement("video");
    cleanVideo.muted = true;
    cleanVideo.defaultMuted = true;
    cleanVideo.volume = 0;
    cleanVideo.loop = true;
    cleanVideo.playsInline = true;
    cleanVideo.preload = "auto";
    cleanVideo.src = objUrl;
    cleanVideo.load();

    try {
      await waitForVideoReady(cleanVideo);
    } catch (err) {
      URL.revokeObjectURL(objUrl);
      throw err;
    }

    const entry = {
      video: cleanVideo,
      url: objUrl,
      objectUrl: objUrl,
      prompt: spec.prompt,
      provider,
      duration: cleanVideo.duration || 4
    };
    setAiVideo(entry);
    return entry;
  }

  async function generateAiImagesForScenes(scenes, sujet, mode, onItemReady, onStatus, maxImages = null) {
    const englishSubject = await translateToEnglish(sujet);
    const prompts = window.ScriptEngine.buildImagePromptsForScenes(scenes, sujet, mode, englishSubject, maxImages);
    const baseSeed = Math.floor(Math.random() * 9000000) + 1000;
    const results = new Array(prompts.length);

    for (let i = 0; i < prompts.length; i++) {
      try {
        const item = await loadSingleAiImage(prompts[i], baseSeed + i * 17, (msg) => {
          if (onStatus) onStatus(`Image ${i + 1}/${prompts.length} : ${msg}`);
        });
        results[i] = item;
        if (onItemReady) onItemReady(i, prompts.length, item, results);
      } catch (e) {
        console.warn("Image IA scene", i, "skipped:", e);
        results[i] = null;
        if (onItemReady) onItemReady(i, prompts.length, null, results);
      }
    }

    setAiImages(results);
    return results;
  }

  async function regenerateSingleAiImage(promptText, onStatus) {
    const freshSeed = Math.floor(Math.random() * 9000000) + 1000;
    return loadSingleAiImage(promptText, freshSeed, onStatus);
  }

  function wrapText(context, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let currentLine = "";

    for (const word of words) {
      if (context.measureText(word).width > maxWidth) {
        if (currentLine) {
          lines.push(currentLine);
          currentLine = "";
        }
        let chunk = "";
        for (const ch of word) {
          const testChunk = chunk + ch;
          if (context.measureText(testChunk).width > maxWidth && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk = testChunk;
          }
        }
        currentLine = chunk;
        continue;
      }

      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (context.measureText(testLine).width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  }

  function drawRoundedRect(context, x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.lineTo(x + w - r, y);
    context.quadraticCurveTo(x + w, y, x + w, y + r);
    context.lineTo(x + w, y + h - r);
    context.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    context.lineTo(x + r, y + h);
    context.quadraticCurveTo(x, y + h, x, y + h - r);
    context.lineTo(x, y + r);
    context.quadraticCurveTo(x, y, x + r, y);
    context.closePath();
  }

  function drawGeometricStar(context, cx, cy, outerR, innerR, points, rotation, strokeStyle) {
    context.save();
    context.translate(cx, cy);
    context.rotate(rotation);
    context.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / points;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.closePath();
    context.strokeStyle = strokeStyle;
    context.lineWidth = 2;
    context.stroke();
    context.restore();
  }

  function drawImageCoverZoom(context, media, W, H, zoomFactor, panX = 0, panY = 0) {
    const mediaW = media.videoWidth || media.naturalWidth || media.width || W;
    const mediaH = media.videoHeight || media.naturalHeight || media.height || H;
    const imgRatio = mediaW / mediaH;
    const canvasRatio = W / H;
    let drawW, drawH;
    if (imgRatio > canvasRatio) {
      drawH = H * zoomFactor;
      drawW = drawH * imgRatio;
    } else {
      drawW = W * zoomFactor;
      drawH = drawW / imgRatio;
    }
    const maxShiftX = Math.max(0, (drawW - W) / 2);
    const maxShiftY = Math.max(0, (drawH - H) / 2);
    const dx = (W - drawW) / 2 + panX * maxShiftX;
    const dy = (H - drawH) / 2 + panY * maxShiftY;
    context.drawImage(media, dx, dy, drawW, drawH);
  }

  function renderFrame(elapsedSec) {
    if (!ctx || !canvas) return;
    const W = canvas.width;
    const H = canvas.height;
    const cfg = getConfig();
    const { scenes, timings, totalDuration, theme, hookBadge, ctaText, visualMode, karaokeEnabled, crossfadeEnabled, isRtl } = cfg;

    const clampedElapsed = Math.max(0, Math.min(elapsedSec, totalDuration));
    let sceneIndex = timings.findIndex((t) => clampedElapsed >= t.start && clampedElapsed < t.end);
    if (sceneIndex === -1) sceneIndex = timings.length - 1;

    const currentTiming = timings[sceneIndex];
    const sceneDuration = Math.max(0.5, currentTiming.end - currentTiming.start);
    const sceneLocal = Math.max(0, clampedElapsed - currentTiming.start);
    const sceneProgress = Math.min(1, sceneLocal / sceneDuration);

    // 1. Fond : Vidéo IA complète OU Image IA / Importée (1 globale ou 1 par scène avec crossfade) OU dégradé géométrique de repli
    let drewVisualMedia = false;
    if (visualMode === "ai_video" && aiVideo && aiVideo.video && aiVideo.video.readyState >= 2) {
      drawImageCoverZoom(ctx, aiVideo.video, W, H, 1.01);
      const shade = ctx.createLinearGradient(0, 0, 0, H);
      shade.addColorStop(0, "rgba(4, 7, 15, 0.55)");
      shade.addColorStop(0.5, "rgba(4, 7, 15, 0.38)");
      shade.addColorStop(1, "rgba(4, 7, 15, 0.72)");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, W, H);
      drewVisualMedia = true;
    } else if (aiImages.length > 0) {
      const validImages = aiImages.filter((x) => x && x.img && x.img.complete && x.img.naturalWidth > 0);
      if (validImages.length > 0) {
        const pickImageForScene = (sIdx) => {
          if (visualMode === "ai_single") return validImages[0];
          if (validImages.length >= scenes.length) {
            return aiImages[sIdx] || validImages[sIdx % validImages.length];
          }
          // Répartir équitablement les images sur l'ensemble des scènes (par chapitres)
          const chapterIdx = Math.min(
            validImages.length - 1,
            Math.floor((sIdx / Math.max(1, scenes.length)) * validImages.length)
          );
          return validImages[chapterIdx];
        };

        const imgEntry = pickImageForScene(sceneIndex);

        if (imgEntry && imgEntry.img && imgEntry.img.complete && imgEntry.img.naturalWidth > 0) {
          const prevEntry =
            visualMode !== "ai_single" && sceneIndex > 0 && validImages.length > 1
              ? pickImageForScene(sceneIndex - 1)
              : null;
          const crossfadeSec = 0.45;
          const isCrossfading =
            crossfadeEnabled &&
            prevEntry &&
            prevEntry !== imgEntry &&
            prevEntry.img &&
            prevEntry.img.complete &&
            sceneLocal < crossfadeSec;

          if (isCrossfading) {
            const prevDir = (sceneIndex - 1) % 2 === 0 ? 1 : -1;
            drawImageCoverZoom(ctx, prevEntry.img, W, H, 1.14, prevDir * 0.4, -0.25);
            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1, sceneLocal / crossfadeSec));
          }

          const zoom = 1.04 + 0.10 * sceneProgress;
          const panDir = sceneIndex % 2 === 0 ? 1 : -1;
          const panX = panDir * (sceneProgress - 0.5) * 0.8;
          const panY = (0.5 - sceneProgress) * 0.5;
          drawImageCoverZoom(ctx, imgEntry.img, W, H, zoom, panX, panY);

          if (isCrossfading) {
            ctx.restore();
          }

          // Voile cinématique pour lisibilité parfaite des sous-titres
          const shade = ctx.createLinearGradient(0, 0, 0, H);
          shade.addColorStop(0, "rgba(4, 7, 15, 0.55)");
          shade.addColorStop(0.5, "rgba(4, 7, 15, 0.38)");
          shade.addColorStop(1, "rgba(4, 7, 15, 0.72)");
          ctx.fillStyle = shade;
          ctx.fillRect(0, 0, W, H);
          drewVisualMedia = true;
        }
      }
    }

    if (!drewVisualMedia) {
      const grad = ctx.createLinearGradient(0, 0, W * 0.45, H);
      grad.addColorStop(0, theme.bg1);
      grad.addColorStop(0.5, theme.bg2);
      grad.addColorStop(1, theme.bg1);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      const radial = ctx.createRadialGradient(W / 2, H * 0.44, 40, W / 2, H * 0.44, W * 0.68);
      radial.addColorStop(0, theme.accentSoft);
      radial.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, W, H);

      drawGeometricStar(ctx, W / 2, H * 0.45, 260, 150, 8, elapsedSec * 0.07, "rgba(255,255,255,0.06)");
      drawGeometricStar(ctx, W / 2, H * 0.45, 300, 220, 8, -elapsedSec * 0.05, theme.accentSoft);
    }

    // Particules subtiles par-dessus
    for (const p of particles) {
      const py = ((p.y - elapsedSec * p.speed) % 1 + 1) % 1;
      const px = p.x + Math.sin(elapsedSec * 0.8 + p.phase) * 0.015;
      ctx.beginPath();
      ctx.arc(px * W, py * H, p.r, 0, Math.PI * 2);
      ctx.fillStyle = theme.particle;
      ctx.fill();
    }

    // 2. Barre de progression en haut
    const overallProgress = totalDuration > 0 ? clampedElapsed / totalDuration : 0;
    ctx.fillStyle = "rgba(255,255,255,0.20)";
    ctx.fillRect(40, 44, W - 80, 6);
    ctx.fillStyle = theme.accent;
    ctx.fillRect(40, 44, (W - 80) * overallProgress, 6);

    // 3. Badge Hook en haut
    if (hookBadge) {
      ctx.save();
      ctx.font = "700 28px 'Plus Jakarta Sans', 'Cairo', sans-serif";
      const badgeTextW = Math.min(W - 120, ctx.measureText(hookBadge).width + 56);
      const bx = (W - badgeTextW) / 2;
      const by = 110;
      drawRoundedRect(ctx, bx, by, badgeTextW, 56, 28);
      ctx.fillStyle = "rgba(8, 12, 24, 0.72)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = theme.accent;
      ctx.stroke();

      ctx.fillStyle = theme.accent;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.direction = /[\u0600-\u06FF]/.test(hookBadge) ? "rtl" : "ltr";
      ctx.fillText(hookBadge, W / 2, by + 28, badgeTextW - 30);
      ctx.restore();
    }

    // 4. Texte principal (animation fondu + zoom doux)
    const activeText = scenes[sceneIndex] || "";
    const fadeIn = Math.min(1, sceneLocal / 0.25);
    const fadeOut = sceneProgress > 0.90 ? Math.max(0, (1 - sceneProgress) / 0.10) : 1;
    const alpha = scenes.length > 1 ? Math.min(fadeIn, fadeOut) : 1;
    const scale = 0.96 + 0.04 * fadeIn;

    ctx.save();
    ctx.globalAlpha = Math.max(0.12, alpha);
    ctx.translate(W / 2, H * 0.48);
    ctx.scale(scale, scale);

    const fontSize = activeText.length > 110 ? 36 : activeText.length > 65 ? 42 : 48;
    ctx.font = `800 ${fontSize}px 'Cairo', 'Plus Jakarta Sans', sans-serif`;
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const maxTextWidth = W - 120;
    const lines = wrapText(ctx, activeText, maxTextWidth);
    const lineHeight = fontSize * 1.42;
    const blockHeight = lines.length * lineHeight;
    const boxPadY = 40;
    const boxHeight = Math.max(160, blockHeight + boxPadY * 2);

    drawRoundedRect(ctx, -W / 2 + 44, -boxHeight / 2, W - 88, boxHeight, 28);
    ctx.fillStyle = drewVisualMedia ? "rgba(6, 10, 20, 0.72)" : "rgba(6, 10, 20, 0.58)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.stroke();

    ctx.fillStyle = theme.accent;
    drawRoundedRect(ctx, -60, -boxHeight / 2 - 3, 120, 6, 3);
    ctx.fill();

    ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
    ctx.shadowBlur = 14;
    ctx.fillStyle = theme.text;

    const startY = -blockHeight / 2 + lineHeight / 2;
    const allDisplayWords = activeText.split(/\s+/).filter(Boolean);
    let spokenWordCount = allDisplayWords.length;

    if (karaokeEnabled && allDisplayWords.length > 1) {
      if (currentTiming.words && currentTiming.words.length > 0) {
        let matched = 0;
        for (const w of currentTiming.words) {
          if (clampedElapsed >= w.start) matched += 1;
        }
        const ratio = Math.min(1, matched / currentTiming.words.length);
        spokenWordCount = Math.max(1, Math.ceil(ratio * allDisplayWords.length));
      } else {
        spokenWordCount = Math.max(1, Math.ceil(sceneProgress * allDisplayWords.length));
      }
    }

    let globalWordCursor = 0;
    lines.forEach((line, idx) => {
      const y = startY + idx * lineHeight;
      const lineWords = line.split(/\s+/).filter(Boolean);
      if (!karaokeEnabled || lineWords.length === 0) {
        ctx.fillStyle = theme.text;
        ctx.fillText(line, 0, y);
        globalWordCursor += lineWords.length;
        return;
      }

      const spaceW = ctx.measureText(" ").width;
      const wordWidths = lineWords.map((w) => ctx.measureText(w).width);
      const totalLineW = wordWidths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, lineWords.length - 1);

      ctx.save();
      ctx.textAlign = isRtl ? "right" : "left";
      let xCursor = isRtl ? totalLineW / 2 : -totalLineW / 2;
      lineWords.forEach((word, wIdx) => {
        const wWidth = wordWidths[wIdx];
        const isHighlighted = globalWordCursor < spokenWordCount;
        ctx.fillStyle = isHighlighted ? theme.accent : theme.text;
        ctx.fillText(word, xCursor, y);
        xCursor += isRtl ? -(wWidth + spaceW) : (wWidth + spaceW);
        globalWordCursor += 1;
      });
      ctx.restore();
    });
    ctx.restore();

    // 5. Bandeau CTA en bas
    if (ctaText) {
      ctx.save();
      ctx.font = "700 24px 'Plus Jakarta Sans', 'Cairo', sans-serif";
      const ctaW = W - 120;
      const ctaY = H - 255;
      drawRoundedRect(ctx, 60, ctaY, ctaW, 60, 18);
      ctx.fillStyle = "rgba(8, 12, 24, 0.78)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = theme.accent;
      ctx.stroke();

      ctx.fillStyle = theme.text;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.direction = /[\u0600-\u06FF]/.test(ctaText) ? "rtl" : "ltr";
      ctx.fillText(ctaText, W / 2, ctaY + 30, ctaW - 36);
      ctx.restore();
    }

    const formatClock = (sec) => {
      const s = Math.max(0, Math.floor(sec || 0));
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
    };

    const sceneLabel = document.getElementById("sceneCounterLabel");
    const durLabel = document.getElementById("totalDurationLabel");
    const timeLabel = document.getElementById("previewTimeLabel");
    const seekSlider = document.getElementById("studioSeekSlider");
    if (sceneLabel) sceneLabel.textContent = `Scène ${sceneIndex + 1} / ${scenes.length}`;
    if (durLabel) durLabel.textContent = `Durée : ~${Math.round(totalDuration)}s`;
    if (timeLabel) timeLabel.textContent = `${formatClock(clampedElapsed)} / ${formatClock(totalDuration)}`;
    if (seekSlider && seekSlider.dataset.dragging !== "1" && !isRecording) {
      const sliderVal = totalDuration > 0 ? Math.round((clampedElapsed / totalDuration) * 1000) : 0;
      seekSlider.value = String(Math.max(0, Math.min(1000, sliderVal)));
    }
  }

  function stopPlayback(resetPos = true) {
    isPlaying = false;
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    if (aiVideo && aiVideo.video) {
      try {
        aiVideo.video.pause();
        if (resetPos) aiVideo.video.currentTime = 0;
      } catch {}
    }
    if (previewAudioSource) {
      try { previewAudioSource.stop(); } catch {}
      previewAudioSource = null;
    }
    if (previewAudioCtx) {
      previewAudioCtx.close().catch(() => {});
      previewAudioCtx = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (resetPos) {
      pausedAtSec = 0;
    }
  }

  function pausePreview() {
    if (!isPlaying) return;
    const cfg = getConfig();
    const elapsed = Math.max(0, Math.min(cfg.totalDuration, (performance.now() - startTime) / 1000));
    stopPlayback(false);
    pausedAtSec = elapsed;
    renderFrame(pausedAtSec);
  }

  function playPreview(withAudio = false, fromSec = null) {
    if (isRecording) return;
    const cfg = getConfig();
    const resumeOffset = Math.max(
      0,
      Math.min(Math.max(0, cfg.totalDuration - 0.05), fromSec !== null ? fromSec : pausedAtSec)
    );
    stopPlayback(false);
    pausedAtSec = resumeOffset;
    isPlaying = true;

    if (cfg.visualMode === "ai_video" && aiVideo && aiVideo.video) {
      aiVideo.video.muted = true;
      aiVideo.video.volume = 0;
      const vidDur = aiVideo.video.duration || 4;
      aiVideo.video.currentTime = resumeOffset % vidDur;
      aiVideo.video.play().catch(() => {});
    }

    if (withAudio && ttsAudioBuffer) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      previewAudioCtx = new AudioCtx();
      if (previewAudioCtx.state === "suspended") {
        previewAudioCtx.resume().catch(() => {});
      }
      previewAudioSource = previewAudioCtx.createBufferSource();
      previewAudioSource.buffer = ttsAudioBuffer;
      previewAudioSource.connect(previewAudioCtx.destination);
      if (resumeOffset < ttsAudioBuffer.duration) {
        previewAudioSource.start(0, resumeOffset);
      }
    }

    startTime = performance.now() - resumeOffset * 1000;

    function tick(now) {
      if (!isPlaying) return;
      const elapsed = (now - startTime) / 1000;
      if (elapsed >= cfg.totalDuration) {
        if (withAudio) {
          stopPlayback(true);
          renderFrame(0);
          return;
        }
        startTime = now;
      }
      const cur = (now - startTime) / 1000;
      pausedAtSec = cur;
      renderFrame(cur);
      animFrameId = requestAnimationFrame(tick);
    }
    animFrameId = requestAnimationFrame(tick);
  }

  function seekTo(targetSec) {
    const cfg = getConfig();
    const clamped = Math.max(0, Math.min(cfg.totalDuration, targetSec || 0));
    if (isPlaying) {
      playPreview(true, clamped);
    } else {
      pausedAtSec = clamped;
      renderFrame(clamped);
    }
  }

  async function pickSupportedVideoConfig(width, height, fps) {
    const codecs = [
      "avc1.420028",
      "avc1.4d0028",
      "avc1.640028",
      "avc1.42001f"
    ];
    for (const codec of codecs) {
      const candidate = { codec, width, height, bitrate: 3800000, framerate: fps };
      try {
        const support = await VideoEncoder.isConfigSupported(candidate);
        if (support && support.supported) return candidate;
      } catch {}
    }
    return null;
  }

  async function resolveAudioBufferForExport() {
    if (uploadedAudioFile) {
      try {
        const buf = await uploadedAudioFile.arrayBuffer();
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const tmp = new AudioCtx();
        const decoded = await tmp.decodeAudioData(buf);
        await tmp.close();
        return decoded;
      } catch (e) {
        console.warn("Uploaded audio decode fallback:", e);
      }
    }
    return ttsAudioBuffer;
  }

  function seekVideoTo(videoEl, targetSec) {
    return new Promise((resolve) => {
      if (!videoEl || videoEl.readyState < 2 || !Number.isFinite(videoEl.duration) || videoEl.duration <= 0) {
        return resolve();
      }
      const t = ((targetSec % videoEl.duration) + videoEl.duration) % videoEl.duration;
      if (Math.abs(videoEl.currentTime - t) < 0.008) {
        return resolve();
      }
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        videoEl.removeEventListener("seeked", finish);
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(finish, 350);
      videoEl.addEventListener("seeked", finish);
      videoEl.currentTime = t;
    });
  }

  function hasNonZeroAudio(audioBuf) {
    if (!audioBuf || audioBuf.length === 0) return false;
    for (let ch = 0; ch < audioBuf.numberOfChannels; ch++) {
      const data = audioBuf.getChannelData(ch);
      for (let i = 0; i < data.length; i += 64) {
        if (Math.abs(data[i]) > 0.0005) return true;
      }
    }
    return false;
  }

  // Convertit l'audio en Stéréo 48kHz (standard TikTok) avec alignement durée vidéo
  async function prepareBroadcastAudioBuffer(audioBuf, targetSampleRate = 48000, targetChannels = 2, minDurationSec = 0) {
    if (!audioBuf) return null;
    const dur = Math.max(audioBuf.duration, minDurationSec || 0);
    const targetLength = Math.max(1024, Math.ceil((dur * targetSampleRate) / 1024) * 1024);
    const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (OfflineCtx) {
      const offline = new OfflineCtx(targetChannels, targetLength, targetSampleRate);
      const src = offline.createBufferSource();
      src.buffer = audioBuf;
      src.connect(offline.destination);
      src.start(0);
      const rendered = await offline.startRendering();
      normalizeAudioBuffer(rendered, 0.84);
      return rendered;
    }
    return audioBuf;
  }

  async function pickSupportedAudioConfig(audioBuf, totalSec) {
    if (!audioBuf || typeof window.AudioEncoder === "undefined") return null;
    // TikTok exige AAC-LC Stéréo (2 canaux) à 48000 Hz ou 44100 Hz (ne jamais mettre d'Opus dans un .mp4)
    for (const sr of [48000, 44100]) {
      const prepared = await prepareBroadcastAudioBuffer(audioBuf, sr, 2, totalSec);
      const aacCandidate = {
        codec: "mp4a.40.2",
        numberOfChannels: 2,
        sampleRate: prepared.sampleRate,
        bitrate: 192000,
        aac: { format: "aac" }
      };
      try {
        const support = await AudioEncoder.isConfigSupported(aacCandidate);
        if (support && support.supported) {
          return { muxerCodec: "aac", encoderConfig: aacCandidate, buffer: prepared };
        }
      } catch {}
    }
    return null;
  }

  // EXPORTATION MP4 (H.264 + Audio AAC-LC Stéréo 48kHz voix seule — standard TikTok)
  async function exportMp4(onProgress) {
    if (isRecording) return;
    stopPlayback();
    isRecording = true;

    try {
      const cfg = getConfig();
      const rawAudioBuf = await resolveAudioBufferForExport();
      const audioBuf = hasNonZeroAudio(rawAudioBuf) ? rawAudioBuf : null;
      const totalSec = Math.max(
        cfg.totalDuration,
        audioBuf ? audioBuf.duration : 0
      );
      const fps = 30;
      const totalFrames = Math.max(1, Math.ceil(totalSec * fps));

      // Méthode 1 : WebCodecs (VideoEncoder + AudioEncoder AAC-LC Stéréo) + mp4-muxer
      if (typeof window.VideoEncoder !== "undefined" && window.Mp4Muxer) {
        try {
          const width = canvas.width;
          const height = canvas.height;
          const videoConfig = await pickSupportedVideoConfig(width, height, fps);

          if (videoConfig) {
            const audioChoice = audioBuf ? await pickSupportedAudioConfig(audioBuf, totalSec) : null;
            // Si on a une piste audio mais qu'AudioEncoder ne supporte pas AAC-LC (ex: Firefox), basculer sur MediaRecorder
            if (audioBuf && !audioChoice) {
              throw new Error("AudioEncoder AAC-LC indisponible — repli MediaRecorder avec son");
            }

            const muxerOptions = {
              target: new window.Mp4Muxer.ArrayBufferTarget(),
              video: { codec: "avc", width, height },
              fastStart: "in-memory"
            };
            if (audioChoice) {
              muxerOptions.audio = {
                codec: "aac",
                numberOfChannels: audioChoice.encoderConfig.numberOfChannels,
                sampleRate: audioChoice.encoderConfig.sampleRate
              };
            }

            const muxer = new window.Mp4Muxer.Muxer(muxerOptions);
            let encoderError = null;
            let audioChunksAdded = 0;

            const videoEncoder = new window.VideoEncoder({
              output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
              error: (e) => {
                encoderError = e;
              }
            });
            videoEncoder.configure(videoConfig);

            if (audioChoice) {
              const encBuf = audioChoice.buffer;
              const audioEncoder = new window.AudioEncoder({
                output: (chunk, meta) => {
                  audioChunksAdded += 1;
                  muxer.addAudioChunk(chunk, meta);
                },
                error: (e) => {
                  encoderError = encoderError || e;
                  console.warn("AudioEncoder error:", e);
                }
              });
              audioEncoder.configure(audioChoice.encoderConfig);

              const sampleRate = encBuf.sampleRate;
              const channels = audioChoice.encoderConfig.numberOfChannels;
              const frameSize = 1024; // Taille exacte d'une trame AAC-LC
              const maxSamples = Math.min(encBuf.length, Math.ceil((totalSec * sampleRate) / frameSize) * frameSize);

              for (let offset = 0; offset < maxSamples; offset += frameSize) {
                if (encoderError) throw encoderError;
                const avail = Math.max(0, Math.min(frameSize, encBuf.length - offset));
                const planar = new Float32Array(frameSize * channels);
                for (let ch = 0; ch < channels; ch++) {
                  const src = encBuf.getChannelData(Math.min(ch, encBuf.numberOfChannels - 1));
                  if (avail > 0) {
                    planar.set(src.subarray(offset, offset + avail), ch * frameSize);
                  }
                }
                const audioData = new AudioData({
                  format: "f32-planar",
                  sampleRate,
                  numberOfFrames: frameSize,
                  numberOfChannels: channels,
                  timestamp: Math.round((offset * 1000000) / sampleRate),
                  data: planar
                });
                audioEncoder.encode(audioData);
                audioData.close();
              }
              await audioEncoder.flush();
              if (audioChunksAdded === 0) {
                throw new Error("Aucune trame audio AAC générée");
              }
            }

            const hasAiVideoClip = Boolean(cfg.visualMode === "ai_video" && aiVideo && aiVideo.video && aiVideo.video.readyState >= 2);
            if (hasAiVideoClip) {
              aiVideo.video.pause();
              aiVideo.video.muted = true;
              aiVideo.video.volume = 0;
            }

            for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
              if (encoderError) throw encoderError;
              const currentSec = frameIdx / fps;
              if (hasAiVideoClip) {
                await seekVideoTo(aiVideo.video, currentSec);
              }
              renderFrame(currentSec);

              const videoFrame = new VideoFrame(canvas, {
                timestamp: Math.round((frameIdx * 1000000) / fps)
              });
              videoEncoder.encode(videoFrame, { keyFrame: frameIdx % (fps * 2) === 0 });
              videoFrame.close();

              if (frameIdx % 4 === 0) {
                const pct = Math.min(99, Math.round((frameIdx / totalFrames) * 100));
                if (onProgress) onProgress(pct, currentSec, totalSec);
                await new Promise((r) => setTimeout(r, 0));
              }
            }

            await videoEncoder.flush();
            muxer.finalize();

            const mp4Blob = new Blob([muxer.target.buffer], { type: "video/mp4" });
            if (onProgress) onProgress(100, totalSec, totalSec);
            return {
              blob: mp4Blob,
              ext: "mp4",
              hasAudio: Boolean(audioChoice && audioChunksAdded > 0),
              method: audioChoice ? "MP4 H.264 + AAC Stéréo 48kHz" : "MP4 H.264 (muet)"
            };
          }
        } catch (err) {
          console.warn("WebCodecs MP4 fallback to MediaRecorder:", err);
        }
      }

      // Méthode 2 : Fallback MediaRecorder avec AudioBufferSourceNode Stéréo (Chrome / Brave / Firefox)
      if (typeof MediaRecorder === "undefined" || typeof canvas.captureStream !== "function") {
        throw new Error("Votre navigateur ne supporte pas l'export vidéo HTML5.");
      }
      const canvasStream = canvas.captureStream(30);
      let combinedStream = canvasStream;
      let audioCtx = null;
      let srcNode = null;
      let hasMediaRecorderAudio = false;

      if (audioBuf) {
        try {
          const stereoBuf = await prepareBroadcastAudioBuffer(audioBuf, 48000, 2, 0);
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          audioCtx = new AudioCtx({ sampleRate: 48000 });
          if (audioCtx.state === "suspended") {
            await audioCtx.resume();
          }
          srcNode = audioCtx.createBufferSource();
          srcNode.buffer = stereoBuf;
          const dest = audioCtx.createMediaStreamDestination();
          srcNode.connect(dest);
          const audioTracks = dest.stream.getAudioTracks();
          if (audioTracks.length > 0) {
            combinedStream = new MediaStream([
              ...canvasStream.getVideoTracks(),
              ...audioTracks
            ]);
            hasMediaRecorderAudio = true;
          }
        } catch (e) {
          console.warn("MediaRecorder audio mix fallback:", e);
        }
      }

      const mimeCandidates = [
        "video/mp4;codecs=avc1,mp4a.40.2",
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm"
      ];
      const chosenMime = mimeCandidates.find((m) => {
        try {
          return MediaRecorder.isTypeSupported(m);
        } catch {
          return false;
        }
      }) || "";

      const chunks = [];
      const recOpts = { videoBitsPerSecond: 4000000 };
      if (chosenMime) recOpts.mimeType = chosenMime;
      const recorder = new MediaRecorder(combinedStream, recOpts);

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      const isMp4Out = chosenMime.startsWith("video/mp4");
      const outMime = isMp4Out ? "video/mp4" : (chosenMime || "video/webm");
      const outExt = isMp4Out ? "mp4" : "webm";

      const finishPromise = new Promise((resolve) => {
        recorder.onstop = () => {
          resolve({
            blob: new Blob(chunks, { type: outMime }),
            ext: outExt,
            hasAudio: hasMediaRecorderAudio,
            method: `MediaRecorder (${outExt.toUpperCase()})`
          });
        };
      });

      recorder.start(250);
      if (srcNode) srcNode.start(0);
      if (cfg.visualMode === "ai_video" && aiVideo && aiVideo.video) {
        aiVideo.video.muted = true;
        aiVideo.video.volume = 0;
        aiVideo.video.currentTime = 0;
        aiVideo.video.play().catch(() => {});
      }

      const recStart = performance.now();
      await new Promise((resolve) => {
        let timerId = null;
        let finished = false;
        const step = () => {
          if (finished) return;
          const elapsed = (performance.now() - recStart) / 1000;
          renderFrame(elapsed);
          const pct = Math.min(99, Math.round((elapsed / totalSec) * 100));
          if (onProgress) onProgress(pct, elapsed, totalSec);

          if (elapsed >= totalSec) {
            finished = true;
            if (timerId) clearTimeout(timerId);
            resolve();
            return;
          }
          timerId = setTimeout(() => requestAnimationFrame(step), 25);
        };
        requestAnimationFrame(step);
      });

      if (aiVideo && aiVideo.video) {
        try { aiVideo.video.pause(); } catch {}
      }
      if (srcNode) {
        try { srcNode.stop(); } catch {}
      }
      if (audioCtx) audioCtx.close().catch(() => {});

      recorder.stop();
      let result = await finishPromise;
      // Si MediaRecorder a produit du WebM (ex: Firefox) et que FFmpeg serveur est disponible, remuxer en vrai MP4 TikTok !
      if (result.ext === "webm" && serverFfmpegAvailable) {
        try {
          if (onProgress) onProgress(99, totalSec, totalSec);
          const remuxResp = await fetch(window.getApiUrl("/api/remux_mp4"), {
            method: "POST",
            headers: { "Content-Type": "video/webm" },
            body: result.blob
          });
          if (remuxResp.ok) {
            const mp4Blob = await remuxResp.blob();
            if (mp4Blob && mp4Blob.size > 1000) {
              result = {
                blob: mp4Blob,
                ext: "mp4",
                hasAudio: result.hasAudio,
                method: "FFmpeg MP4 (H.264 + AAC Stéréo)"
              };
            }
          }
        } catch (remuxErr) {
          console.warn("FFmpeg remux fallback to WebM:", remuxErr);
        }
      }
      if (onProgress) onProgress(100, totalSec, totalSec);
      return result;
    } finally {
      isRecording = false;
    }
  }

  function exportCoverPng() {
    if (!canvas) return Promise.reject(new Error("Canvas non initialisé"));
    renderFrame(0.35);
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) return reject(new Error("Impossible d'exporter la couverture PNG"));
        resolve(blob);
      }, "image/png");
    });
  }

  return {
    init,
    setLanguageBcp47,
    setServerCapabilities,
    setUploadedAudioFile,
    clearTtsAudio,
    setAiImages,
    getAiImages,
    setAiVideo,
    getAiVideo,
    clearAiVideo,
    translateToEnglish,
    getConfig,
    previewSingleSentence,
    synthesizeVoiceover,
    generateAiImagesForScenes,
    regenerateSingleAiImage,
    generateAiVideoForScript,
    animateImageToVideo,
    renderFrame,
    playPreview,
    pausePreview,
    seekTo,
    stopPlayback,
    splitIntoShortScenes,
    exportCoverPng,
    exportMp4
  };
})();
