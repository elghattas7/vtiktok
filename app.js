// Application principale : 4 variables, traduction arabe, voix synchronisée, images IA gratuites & MP4 automatique

(function () {
  const DATA = window.TIKTOK_DATA;
  const STORAGE_TEMPLATE_KEY = "tiktok_dawah_prompt_template_v2";
  const STORAGE_HISTORY_KEY = "tiktok_dawah_history_v1";
  const STORAGE_PEXELS_KEY = "tiktok_dawah_pexels_api_key_v1";

  const state = {
    langue: DATA.langues[0].name,
    langueObj: DATA.langues[0],
    publicCible: DATA.langues[0].defaultPublic,
    sujet: DATA.sujets[0],
    structure: DATA.structures[0],
    template: localStorage.getItem(STORAGE_TEMPLATE_KEY) || DATA.defaultPromptTemplate,
    history: JSON.parse(localStorage.getItem(STORAGE_HISTORY_KEY) || "[]"),
    lastGeneratedMp4Url: null,
    userEditedStudioScript: false,
    hasUploadedAudio: false
  };

  const els = {
    langueSelect: document.getElementById("langueSelect"),
    langueBadge: document.getElementById("langueBadge"),
    customLangueInput: document.getElementById("customLangueInput"),
    applyCustomLangueBtn: document.getElementById("applyCustomLangueBtn"),

    publicSelect: document.getElementById("publicSelect"),
    autoLinkPublic: document.getElementById("autoLinkPublic"),
    customPublicInput: document.getElementById("customPublicInput"),
    applyCustomPublicBtn: document.getElementById("applyCustomPublicBtn"),

    sujetSearch: document.getElementById("sujetSearch"),
    sujetSelect: document.getElementById("sujetSelect"),
    sujetCount: document.getElementById("sujetCount"),
    customSujetInput: document.getElementById("customSujetInput"),
    applyCustomSujetBtn: document.getElementById("applyCustomSujetBtn"),

    structureSearch: document.getElementById("structureSearch"),
    structureSelect: document.getElementById("structureSelect"),
    structureCount: document.getElementById("structureCount"),
    structureFlowPreview: document.getElementById("structureFlowPreview"),

    activeSummaryPills: document.getElementById("activeSummaryPills"),
    generatedPrompt: document.getElementById("generatedPrompt"),
    promptStats: document.getElementById("promptStats"),
    copyPromptBtn: document.getElementById("copyPromptBtn"),
    downloadPromptBtn: document.getElementById("downloadPromptBtn"),
    toggleTemplateBtn: document.getElementById("toggleTemplateBtn"),
    templateEditorBox: document.getElementById("templateEditorBox"),
    templateTextarea: document.getElementById("templateTextarea"),
    resetTemplateBtn: document.getElementById("resetTemplateBtn"),
    aiWritersContainer: document.getElementById("aiWritersContainer"),

    randomComboBtn: document.getElementById("randomComboBtn"),
    quickAutoMp4Btn: document.getElementById("quickAutoMp4Btn"),
    saveComboBtn: document.getElementById("saveComboBtn"),
    toggleHistoryBtn: document.getElementById("toggleHistoryBtn"),
    closeHistoryBtn: document.getElementById("closeHistoryBtn"),
    clearHistoryBtn: document.getElementById("clearHistoryBtn"),
    historyDrawer: document.getElementById("historyDrawer"),
    historyList: document.getElementById("historyList"),
    historyCount: document.getElementById("historyCount"),

    // Pipeline automatique & réglages rapides
    runAutoMp4Btn: document.getElementById("runAutoMp4Btn"),
    quickVoiceSelect: document.getElementById("quickVoiceSelect"),
    quickVisualMode: document.getElementById("quickVisualMode"),
    quickVoiceRate: document.getElementById("quickVoiceRate"),
    autoStepsTracker: document.getElementById("autoStepsTracker"),
    autoProgressBox: document.getElementById("autoProgressBox"),
    autoProgressFill: document.getElementById("autoProgressFill"),
    autoStatusText: document.getElementById("autoStatusText"),
    autoResultBox: document.getElementById("autoResultBox"),
    autoResultVideo: document.getElementById("autoResultVideo"),
    autoResultTitle: document.getElementById("autoResultTitle"),
    autoResultMeta: document.getElementById("autoResultMeta"),
    autoResultDownloadLink: document.getElementById("autoResultDownloadLink"),
    autoOpenCapcutBtn: document.getElementById("autoOpenCapcutBtn"),

    sharedSpokenScript: document.getElementById("sharedSpokenScript"),
    loadSampleBtn: document.getElementById("loadSampleBtn"),
    copySpokenBtn: document.getElementById("copySpokenBtn"),
    bestPlatformContainer: document.getElementById("bestPlatformContainer"),

    // Studio MP4 + Traduction arabe + Voix + Images IA
    studioScriptInput: document.getElementById("studioScriptInput"),
    arabicTranslationOutput: document.getElementById("arabicTranslationOutput"),
    translateArabicBtn: document.getElementById("translateArabicBtn"),
    studioAutoGenerateScriptBtn: document.getElementById("studioAutoGenerateScriptBtn"),
    studioAiGenerateScriptBtn: document.getElementById("studioAiGenerateScriptBtn"),
    studioSplitBtn: document.getElementById("studioSplitBtn"),
    studioVoiceSelect: document.getElementById("studioVoiceSelect"),
    studioVisualMode: document.getElementById("studioVisualMode"),
    studioThemeSelect: document.getElementById("studioThemeSelect"),
    studioDurationInput: document.getElementById("studioDurationInput"),
    durationValLabel: document.getElementById("durationValLabel"),
    studioPauseInput: document.getElementById("studioPauseInput"),
    pauseValLabel: document.getElementById("pauseValLabel"),
    studioHookBadge: document.getElementById("studioHookBadge"),
    studioCtaText: document.getElementById("studioCtaText"),
    generateAiImagesBtn: document.getElementById("generateAiImagesBtn"),
    aiImagesStrip: document.getElementById("aiImagesStrip"),
    pexelsPanel: document.getElementById("pexelsPanel"),
    pexelsExternalLink: document.getElementById("pexelsExternalLink"),
    pexelsQueryInput: document.getElementById("pexelsQueryInput"),
    pexelsSearchBtn: document.getElementById("pexelsSearchBtn"),
    wikimediaSearchBtn: document.getElementById("wikimediaSearchBtn"),
    pexelsUrlInput: document.getElementById("pexelsUrlInput"),
    pexelsImportUrlBtn: document.getElementById("pexelsImportUrlBtn"),
    pexelsApiKeyInput: document.getElementById("pexelsApiKeyInput"),
    pexelsResultsStrip: document.getElementById("pexelsResultsStrip"),
    uploadDropZone: document.getElementById("uploadDropZone"),
    uploadImagesInput: document.getElementById("uploadImagesInput"),
    studioAudioInput: document.getElementById("studioAudioInput"),
    audioStatusLabel: document.getElementById("audioStatusLabel"),
    studioSafeZoneToggle: document.getElementById("studioSafeZoneToggle"),
    studioRtlToggle: document.getElementById("studioRtlToggle"),
    studioKaraokeToggle: document.getElementById("studioKaraokeToggle"),
    studioCrossfadeToggle: document.getElementById("studioCrossfadeToggle"),
    tiktokUiOverlay: document.getElementById("tiktokUiOverlay"),
    ttCaptionPreview: document.getElementById("ttCaptionPreview"),
    ttCaptionOutput: document.getElementById("ttCaptionOutput"),
    copyCaptionBtn: document.getElementById("copyCaptionBtn"),
    studioTestVoiceBtn: document.getElementById("studioTestVoiceBtn"),
    studioPlayBtn: document.getElementById("studioPlayBtn"),
    studioSpeakBtn: document.getElementById("studioSpeakBtn"),
    studioStopBtn: document.getElementById("studioStopBtn"),
    exportCoverBtn: document.getElementById("exportCoverBtn"),
    studioExportBtn: document.getElementById("studioExportBtn"),
    serverStatusPill: document.getElementById("serverStatusPill"),
    exportProgressBox: document.getElementById("exportProgressBox"),
    exportProgressFill: document.getElementById("exportProgressFill"),
    exportStatusText: document.getElementById("exportStatusText"),
    tiktokCanvas: document.getElementById("tiktokCanvas"),
    toastContainer: document.getElementById("toastContainer")
  };

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3400);
  }

  async function copyToClipboard(text, successMsg = "Copié dans le presse-papiers !") {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return true;
    } catch {
      const tmp = document.createElement("textarea");
      tmp.value = text;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand("copy");
      tmp.remove();
      showToast(successMsg);
      return true;
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function populateLangues() {
    els.langueSelect.innerHTML = "";
    DATA.langues.forEach((l) => {
      const opt = document.createElement("option");
      opt.value = l.name;
      opt.textContent = `${l.id}. ${l.flag} ${l.name} (${l.nativeName})`;
      els.langueSelect.appendChild(opt);
    });
    els.langueSelect.value = state.langue;
  }

  // Remplit les deux sélecteurs de voix adaptés à la langue choisie
  function populateVoicesForLanguage() {
    let voices = state.langueObj && state.langueObj.voices ? state.langueObj.voices : null;
    if (!voices) {
      // Langue personnalisée : proposer les voix arabes/anglaises/françaises
      voices = [
        { id: "ar-SA-HamedNeural", label: "Hamed (Homme • Arabe)" },
        { id: "ar-SA-ZariyahNeural", label: "Zariyah (Femme • Arabe)" },
        { id: "en-US-AndrewNeural", label: "Andrew (Homme • Anglais)" },
        { id: "fr-FR-HenriNeural", label: "Henri (Homme • Français)" }
      ];
    }

    [els.studioVoiceSelect, els.quickVoiceSelect].forEach((sel) => {
      sel.innerHTML = "";
      voices.forEach((v) => {
        const opt = document.createElement("option");
        opt.value = v.id;
        opt.textContent = v.label;
        sel.appendChild(opt);
      });
    });

    window.TikTokStudio.clearTtsAudio();
  }

  function populatePublics() {
    els.publicSelect.innerHTML = "";
    const unique = [...new Set(DATA.publics)];
    if (!unique.includes(state.publicCible)) {
      unique.unshift(state.publicCible);
    }
    unique.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p;
      opt.textContent = p;
      els.publicSelect.appendChild(opt);
    });
    els.publicSelect.value = state.publicCible;
  }

  function populateSujets(filter = "") {
    const q = filter.trim().toLowerCase();
    const list = DATA.sujets
      .map((text, idx) => ({ idx: idx + 1, text }))
      .filter((item) => !q || item.text.toLowerCase().includes(q));

    els.sujetSelect.innerHTML = "";
    list.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item.text;
      opt.textContent = `${item.idx}. ${item.text}`;
      els.sujetSelect.appendChild(opt);
    });

    if (state.sujet && !list.some((x) => x.text === state.sujet) && !q) {
      const customOpt = document.createElement("option");
      customOpt.value = state.sujet;
      customOpt.textContent = `★ ${state.sujet}`;
      els.sujetSelect.prepend(customOpt);
    }

    if (list.length > 0) {
      if (list.some((x) => x.text === state.sujet)) {
        els.sujetSelect.value = state.sujet;
      } else if (q) {
        els.sujetSelect.value = list[0].text;
        state.sujet = list[0].text;
      }
    }
    els.sujetCount.textContent = list.length;
  }

  function populateStructures(filter = "") {
    const q = filter.trim().toLowerCase();
    const list = DATA.structures.filter(
      (s) =>
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.flow.toLowerCase().includes(q)
    );

    els.structureSelect.innerHTML = "";
    list.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = String(s.id);
      opt.textContent = `${s.id}. ${s.title}`;
      els.structureSelect.appendChild(opt);
    });

    if (list.length > 0) {
      if (list.some((s) => s.id === state.structure.id)) {
        els.structureSelect.value = String(state.structure.id);
      } else {
        els.structureSelect.value = String(list[0].id);
        state.structure = list[0];
      }
    }
    els.structureCount.textContent = list.length;
    renderStructureFlow();
  }

  function renderStructureFlow() {
    const steps = state.structure.flow.split("→").map((s) => s.trim());
    els.structureFlowPreview.innerHTML = "";
    steps.forEach((step, i) => {
      const chip = document.createElement("span");
      chip.className = "flow-chip";
      chip.textContent = step;
      els.structureFlowPreview.appendChild(chip);

      if (i < steps.length - 1) {
        const arrow = document.createElement("span");
        arrow.className = "flow-arrow";
        arrow.textContent = "←";
        els.structureFlowPreview.appendChild(arrow);
      }
    });
  }

  function buildPrompt() {
    const structureStr = `${state.structure.title} (${state.structure.flow})`;
    return state.template
      .replace(/\[\s*sujet\s*\]/gi, state.sujet)
      .replace(/\[\s*public\s*\]/gi, state.publicCible)
      .replace(/\[\s*langue\s*\]/gi, state.langue)
      .replace(/\[\s*structure\s*\]/gi, structureStr);
  }

  function updateCaptionAndHashtags() {
    if (!window.ScriptEngine || !window.ScriptEngine.generateCaptionAndHashtags) return;
    const cap = window.ScriptEngine.generateCaptionAndHashtags({
      langue: state.langue,
      sujet: state.sujet
    });
    if (els.ttCaptionPreview) {
      els.ttCaptionPreview.textContent = cap.hashtags;
    }
    if (els.ttCaptionOutput) {
      els.ttCaptionOutput.value = cap.fullCaption;
    }
  }

  function applyAutoScriptToStudio(force = false) {
    if (state.userEditedStudioScript && !force) {
      updateCaptionAndHashtags();
      return;
    }
    const generated = window.ScriptEngine.generateAutomaticScript({
      langue: state.langue,
      sujet: state.sujet,
      publicCible: state.publicCible,
      structure: state.structure
    });

    els.studioScriptInput.value = generated.text;
    els.arabicTranslationOutput.value = generated.arabicText;
    els.sharedSpokenScript.value = generated.text;
    els.studioHookBadge.value = generated.hookBadge;
    els.studioCtaText.value = generated.ctaText;
    updateCaptionAndHashtags();
    window.TikTokStudio.clearTtsAudio();
    window.TikTokStudio.renderFrame(0);
    return generated;
  }

  async function generateAiScriptInApp() {
    if (!els.studioAiGenerateScriptBtn) return;
    const orig = els.studioAiGenerateScriptBtn.textContent;
    els.studioAiGenerateScriptBtn.disabled = true;
    els.studioAiGenerateScriptBtn.textContent = "⏳ Rédaction IA...";
    try {
      let lines = null;
      try {
        const resp = await fetch(window.getApiUrl("/api/generate_script"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            langue: state.langue,
            sujet: state.sujet,
            public_cible: state.publicCible,
            structure_title: state.structure.title,
            structure_flow: state.structure.flow
          })
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data.ok && Array.isArray(data.lines) && data.lines.length > 0) {
            lines = data.lines;
          }
        }
      } catch {}

      // Repli direct CORS Pollinations (compatible GitHub Pages sans server.py)
      if (!lines) {
        const r2 = await fetch("https://text.pollinations.ai/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [
              {
                role: "system",
                content:
                  "You are an expert respectful Da'wah TikTok scriptwriter. Write ONLY the spoken voiceover sentences in the requested language, ONE short sentence per line. No labels, no scene numbers, no emojis."
              },
              {
                role: "user",
                content: `Language: ${state.langue}\nTopic: ${state.sujet}\nAudience: ${state.publicCible}\nStructure: ${state.structure.title} (${state.structure.flow})\nWrite 5 to 7 short spoken sentences.`
              }
            ],
            model: "openai",
            private: true
          })
        });
        if (r2.ok) {
          const raw = await r2.text();
          const parsed = raw
            .split(/\r?\n+/)
            .map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)]|\[[^\]]+\])\s*/, "").trim())
            .filter((l) => l.length > 3)
            .slice(0, 10);
          if (parsed.length > 0) lines = parsed;
        }
      }

      if (!lines || lines.length === 0) {
        throw new Error("Réponse IA vide");
      }
      state.userEditedStudioScript = true;
      els.studioScriptInput.value = lines.join("\n");
      els.sharedSpokenScript.value = els.studioScriptInput.value;
      window.TikTokStudio.clearTtsAudio();
      window.TikTokStudio.renderFrame(0);
      await translateCurrentScriptToArabic();
      showToast(`✨ Script IA unique généré (${lines.length} scènes) !`);
    } catch (err) {
      console.warn("AI script fallback:", err);
      state.userEditedStudioScript = false;
      applyAutoScriptToStudio(true);
      showToast("⚠️ IA texte occupée — script structuré local généré.");
    } finally {
      els.studioAiGenerateScriptBtn.disabled = false;
      els.studioAiGenerateScriptBtn.textContent = orig;
    }
  }

  // Traduit en arabe un texte personnalisé modifié dans "Texte de la vidéo"
  async function translateCurrentScriptToArabic() {
    const lines = els.studioScriptInput.value
      .split(/\r?\n+/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      els.arabicTranslationOutput.value = "";
      return;
    }

    els.translateArabicBtn.disabled = true;
    els.translateArabicBtn.textContent = "⏳ Traduction...";
    try {
      // Appel direct CORS-compatible (client=gtx) avec repli /api/translate local
      const translatedLines = [];
      for (const line of lines) {
        try {
          const gtxUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ar&dt=t&q=${encodeURIComponent(line)}`;
          const r = await fetch(gtxUrl);
          if (!r.ok) throw new Error("gtx fail");
          const payload = await r.json();
          const joined = (payload[0] || []).map((seg) => seg[0] || "").join("");
          translatedLines.push(joined);
        } catch {
          const r2 = await fetch(window.getApiUrl("/api/translate"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lines: [line] })
          });
          const d2 = await r2.json();
          translatedLines.push((d2.translated && d2.translated[0]) || line);
        }
      }
      els.arabicTranslationOutput.value = translatedLines.join("\n");
      showToast("Traduction en arabe mise à jour !");
    } catch (err) {
      console.error(err);
      showToast("Impossible de traduire automatiquement pour le moment.");
    } finally {
      els.translateArabicBtn.disabled = false;
      els.translateArabicBtn.textContent = "🔄 Traduire en Arabe";
    }
  }

  function renderAiImagesThumbnails(results) {
    els.aiImagesStrip.innerHTML = "";
    const valid = results.filter((r) => r && r.img);
    if (valid.length === 0) {
      els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">Aucune image chargée (le fond géométrique sera utilisé).</p>`;
      return;
    }
    results.forEach((item, idx) => {
      if (!item || !item.img) return;
      const card = document.createElement("div");
      card.className = "ai-thumb-card";
      const providerBadge = item.provider === "flux-schnell"
        ? `<span style="font-size:0.7em;opacity:0.75;">⚡ FLUX.1</span>`
        : item.provider === "pexels"
        ? `<span style="font-size:0.7em;opacity:0.75;">📷 Pexels</span>`
        : item.provider === "wikimedia"
        ? `<span style="font-size:0.7em;opacity:0.75;">🌐 Wiki</span>`
        : item.provider === "upload"
        ? `<span style="font-size:0.7em;opacity:0.75;">📁 Local</span>`
        : `<span style="font-size:0.7em;opacity:0.75;">🌐 IA</span>`;
      card.innerHTML = `
        <img src="${escapeHtml(item.url)}" alt="Scène ${idx + 1}" />
        <span>${results.length === 1 ? "Globale" : `Scène ${idx + 1}`} ${providerBadge}</span>
        <div class="ai-thumb-actions">
          <button type="button" class="ai-thumb-btn" data-move-left="${idx}" title="Déplacer à gauche">←</button>
          <button type="button" class="ai-thumb-btn" data-move-right="${idx}" title="Déplacer à droite">→</button>
          <button type="button" class="ai-thumb-btn" data-i2v="${idx}" title="Animer cette image en Vidéo IA (I2V)">🎬</button>
          <button type="button" class="ai-thumb-btn danger" data-remove-img="${idx}" title="Supprimer cette scène">✕</button>
        </div>
      `;
      card.querySelector("[data-move-left]").addEventListener("click", () => {
        if (idx <= 0) return;
        const arr = [...window.TikTokStudio.getAiImages()];
        [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
        window.TikTokStudio.setAiImages(arr);
        renderAiImagesThumbnails(arr);
      });
      card.querySelector("[data-move-right]").addEventListener("click", () => {
        const arr = [...window.TikTokStudio.getAiImages()];
        if (idx >= arr.length - 1) return;
        [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
        window.TikTokStudio.setAiImages(arr);
        renderAiImagesThumbnails(arr);
      });
      card.querySelector("[data-remove-img]").addEventListener("click", () => {
        const arr = [...window.TikTokStudio.getAiImages()];
        arr.splice(idx, 1);
        window.TikTokStudio.setAiImages(arr);
        renderAiImagesThumbnails(arr);
      });
      card.querySelector("[data-i2v]").addEventListener("click", async () => {
        const btn = card.querySelector("[data-i2v]");
        btn.disabled = true;
        btn.textContent = "⏳";
        try {
          els.studioVisualMode.value = "ai_video";
          els.quickVisualMode.value = "ai_video";
          const videoEntry = await window.TikTokStudio.animateImageToVideo(item, state.sujet, (msg) => {
            if (!els.exportProgressBox.classList.contains("hidden")) {
              els.exportStatusText.textContent = msg;
            }
          });
          renderAiVideoThumbnail(videoEntry);
          showToast("🎬 Image animée en vidéo IA (LTX-Video I2V) !");
        } catch (err) {
          showToast(`Erreur I2V : ${err.message}`);
          btn.disabled = false;
          btn.textContent = "🎬";
        }
      });
      els.aiImagesStrip.appendChild(card);
    });
  }

  // Charge des images depuis des fichiers locaux → format { img, url, prompt, seed, provider }
  function loadUploadedImages(files) {
    return Promise.all(
      Array.from(files).map((file, i) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            const img = new Image();
            img.onload = () =>
              resolve({ img, url: e.target.result, prompt: file.name, seed: i, provider: "upload" });
            img.onerror = () => resolve(null);
            img.src = e.target.result;
          };
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(file);
        })
      )
    );
  }

  function renderAiVideoThumbnail(videoEntry) {
    els.aiImagesStrip.innerHTML = "";
    if (!videoEntry || !videoEntry.url) {
      els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">Aucune vidéo IA chargée.</p>`;
      return;
    }
    const card = document.createElement("div");
    card.className = "ai-thumb-card";
    card.style.flex = "0 0 118px";
    const providerLabel = videoEntry.provider === "animatediff-lightning" ? "AnimateDiff" : "LTX-Video";
    card.innerHTML = `
      <video src="${escapeHtml(videoEntry.url)}" muted loop autoplay playsinline></video>
      <span>🎬 ${providerLabel} <span style="font-size:0.7em;opacity:0.75;">(sans compte/humains/musique)</span></span>
    `;
    els.aiImagesStrip.appendChild(card);
  }

  const PEXELS_CURATED_FALLBACK = [
    { id: "29837922", title: "Lumière dorée — Fenêtre de mosquée", categories: ["quran", "jesus", "monotheism", "justice"] },
    { id: "30489953", title: "Galerie d'arches illuminées", categories: ["jesus", "monotheism", "justice", "converts"] },
    { id: "30159436", title: "Intérieur majestueux de grande mosquée", categories: ["quran", "monotheism", "jesus"] },
    { id: "18463902", title: "Intérieur paisible de mosquée", categories: ["quran", "jesus", "justice"] },
    { id: "13172370", title: "Couloir voûté de mosquée", categories: ["jesus", "justice", "monotheism"] },
    { id: "15286461", title: "Arches de grande mosquée", categories: ["quran", "monotheism", "justice"] },
    { id: "17252875", title: "Architecture traditionnelle de mosquée", categories: ["quran", "jesus", "converts"] },
    { id: "29955437", title: "Livre ancien et lumière de lanterne", categories: ["quran", "converts", "justice"] },
    { id: "30852329", title: "Lanterne vintage et livres anciens", categories: ["quran", "converts"] },
    { id: "10026361", title: "Lampe à huile et livre ouvert", categories: ["converts", "quran", "justice"] },
    { id: "33679464", title: "Livre ouvert à la lueur d'une bougie", categories: ["quran", "converts"] },
    { id: "30173050", title: "Nature morte — Livres anciens et lanterne", categories: ["quran", "converts"] },
    { id: "29010900", title: "Livres anciens et lanterne lumineuse", categories: ["converts", "justice"] },
    { id: "18511677", title: "Livre ouvert et lanterne d'automne", categories: ["converts", "quran"] },
    { id: "5412243", title: "Étagère ancienne avec livres et lanterne", categories: ["quran", "converts"] },
    { id: "29831131", title: "Désert étoilé sous la nuit claire", categories: ["monotheism", "jesus", "justice"] },
    { id: "30799480", title: "Ciel étoilé au-dessus du désert", categories: ["monotheism", "converts"] },
    { id: "7521360", title: "Nuit étoilée dans le désert", categories: ["monotheism", "justice"] },
    { id: "30080644", title: "Montagnes désertiques sous les étoiles", categories: ["monotheism", "jesus"] },
    { id: "14986877", title: "Branches d'olivier au coucher du soleil", categories: ["jesus", "mary", "monotheism"] },
    { id: "206359", title: "Lac calme de montagne à l'heure dorée", categories: ["monotheism", "mary", "justice"] },
    { id: "30491959", title: "Montagnes et lac paisible au lever du jour", categories: ["monotheism", "mary", "justice"] },
    { id: "210186", title: "Reflet doré sur eau calme et montagnes", categories: ["monotheism", "justice", "mary"] }
  ];

  let pexelsPageCounter = 0;
  let lastPexelsBatchIds = [];
  const seenPexelsIds = new Set();

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildPexelsPhotoObj(id, title = "") {
    const pid = String(id).trim();
    return {
      id: pid,
      title: title || `Pexels #${pid}`,
      thumb_url: `https://images.pexels.com/photos/${pid}/pexels-photo-${pid}.jpeg?auto=compress&cs=tinysrgb&w=400`,
      preview_url: window.getApiUrl(`/api/pexels/download?id=${pid}&w=720`),
      cdn_preview_url: `https://images.pexels.com/photos/${pid}/pexels-photo-${pid}.jpeg?auto=compress&cs=tinysrgb&w=720`,
      download_url: window.getApiUrl(`/api/pexels/download?id=${pid}&w=1080&download=1`),
      cdn_download_url: `https://images.pexels.com/photos/${pid}/pexels-photo-${pid}.jpeg?auto=compress&cs=tinysrgb&w=1080`
    };
  }

  function isPexelsAltSafeClient(altText) {
    return !/\b(person|people|human|humans|man|men|woman|women|girl|boy|child|children|baby|crowd|portrait|face|hand|hands|silhouette|animal|animals|bird|birds|dog|cat|horse|camel|eagle|dove|pigeon|seagull|fish|butterfly|insect|wildlife|sheep|cow|lion)\b/i.test(altText || "");
  }

  function getCuratedPexelsFallback(category, excludeIds = []) {
    const cat = (category || "monotheism").toLowerCase();
    const excl = new Set((excludeIds || []).map(String));
    const unseenCat = shuffleArray(PEXELS_CURATED_FALLBACK.filter((x) => x.categories.includes(cat) && !excl.has(x.id)));
    const unseenOther = shuffleArray(PEXELS_CURATED_FALLBACK.filter((x) => !x.categories.includes(cat) && !excl.has(x.id)));
    const seenPool = shuffleArray(PEXELS_CURATED_FALLBACK.filter((x) => excl.has(x.id)));
    return [...unseenCat, ...unseenOther, ...seenPool].slice(0, 7).map((x) => buildPexelsPhotoObj(x.id, x.title));
  }

  function buildPexelsQueryForCategory(cat) {
    const map = {
      quran: "mosque calligraphy ancient book golden light",
      jesus: "jerusalem ancient courtyard olive trees dawn",
      mary: "white lilies tranquil garden stone arches",
      monotheism: "desert night sky milky way mountain sunrise",
      justice: "golden light marble arches calm mountain lake",
      converts: "vintage open book lantern library sunrise"
    };
    return map[cat] || map.monotheism;
  }

  async function refreshPexelsQueryFromSubject() {
    if (!els.pexelsQueryInput) return;
    pexelsPageCounter = 0;
    seenPexelsIds.clear();
    lastPexelsBatchIds = [];
    const cat = window.ScriptEngine.detectTopicCategory(state.sujet);
    let q = buildPexelsQueryForCategory(cat);
    try {
      const en = await window.TikTokStudio.translateToEnglish(state.sujet);
      if (en) {
        const cleaned = en
          .replace(/[^\w\s]/g, " ")
          .replace(/\b(why|how|what|does|do|is|are|the|in|of|to|and|or|more|than|two|billion|muslims|muslim|christian|christians|people|person|human|humans|god|islam|quran|jesus|mary|about|their|who|when|for|with|without|from|that|this|first|time|ever|any|can|all|between)\b/gi, " ")
          .replace(/\s+/g, " ")
          .trim();
        if (cleaned.length >= 4) {
          q = `${cleaned.split(" ").slice(0, 4).join(" ")} ${buildPexelsQueryForCategory(cat).split(" ").slice(0, 2).join(" ")}`.trim();
        }
      }
    } catch {}
    els.pexelsQueryInput.value = q;
    if (els.pexelsExternalLink) {
      els.pexelsExternalLink.href = `https://www.pexels.com/search/${encodeURIComponent(q)}/`;
    }
  }

  function loadExternalImageElement(photo) {
    const provider = photo.provider || (String(photo.id || "").startsWith("wm-") ? "wikimedia" : "pexels");
    const cdnUrl = provider === "wikimedia"
      ? (photo.preview_url || photo.thumb_url)
      : (photo.cdn_preview_url || `https://images.pexels.com/photos/${photo.id}/pexels-photo-${photo.id}.jpeg?auto=compress&cs=tinysrgb&w=720`);
    const trySrc = (url) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        const timer = setTimeout(() => reject(new Error("Timeout chargement image")), 25000);
        img.onload = () => {
          clearTimeout(timer);
          resolve({
            img,
            url,
            prompt: photo.title || `Photo #${photo.id}`,
            seed: Number(photo.id) || 0,
            provider
          });
        };
        img.onerror = () => {
          clearTimeout(timer);
          reject(new Error("Impossible de charger l'image"));
        };
        img.src = url;
      });

    return trySrc(cdnUrl).catch(() => {
      if (photo.preview_url && photo.preview_url !== cdnUrl) {
        return trySrc(photo.preview_url);
      }
      throw new Error("Impossible de charger la photo");
    });
  }

  function loadPexelsImageElement(photo) {
    return loadExternalImageElement(photo);
  }

  async function downloadPexelsPhotoToDisk(photo, btnEl) {
    const isWiki = photo.provider === "wikimedia" || String(photo.id || "").startsWith("wm-");
    const cdnUrl = isWiki
      ? (photo.download_url || photo.preview_url)
      : (photo.cdn_download_url || `https://images.pexels.com/photos/${photo.id}/pexels-photo-${photo.id}.jpeg?auto=compress&cs=tinysrgb&w=1080`);
    const localUrl = isWiki
      ? (photo.preview_url || photo.download_url)
      : (photo.download_url || `/api/pexels/download?id=${photo.id}&w=1080&download=1`);
    const origText = btnEl ? btnEl.textContent : "";
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = "⏳...";
    }
    try {
      let resp = null;
      try {
        resp = await fetch(cdnUrl);
        if (!resp.ok) throw new Error("CDN fail");
      } catch {
        resp = await fetch(localUrl);
      }
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const blob = await resp.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objUrl;
      a.download = `pexels-${photo.id}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objUrl), 5000);
      showToast(`⬇ Image Pexels #${photo.id} téléchargée !`);
    } catch (err) {
      showToast(`Erreur téléchargement Pexels : ${err.message}`);
    } finally {
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.textContent = origText;
      }
    }
  }

  function renderPexelsPhotos(photos, sourceLabel = "pexels") {
    if (!els.pexelsResultsStrip) return;
    els.pexelsResultsStrip.innerHTML = "";
    if (!photos || photos.length === 0) {
      els.pexelsResultsStrip.innerHTML = `<p class="muted small-note" style="margin:0;">Aucune photo trouvée (sans humains/animaux).</p>`;
      return;
    }
    photos.forEach((rawPhoto) => {
      const isWiki = sourceLabel === "wikimedia" || String(rawPhoto.id || "").startsWith("wm-");
      const photo = isWiki
        ? { ...rawPhoto, provider: "wikimedia" }
        : {
            ...buildPexelsPhotoObj(rawPhoto.id, rawPhoto.title),
            ...rawPhoto,
            provider: "pexels"
          };
      const thumbSrc = isWiki
        ? (photo.thumb_url || photo.preview_url)
        : `https://images.pexels.com/photos/${photo.id}/pexels-photo-${photo.id}.jpeg?auto=compress&cs=tinysrgb&w=400`;
      const card = document.createElement("div");
      card.className = "pexels-card";
      card.innerHTML = `
        <img src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(photo.title)}" loading="lazy" />
        <div class="pexels-card-title" title="${escapeHtml(photo.title)}">${isWiki ? "🌐 " : ""}${escapeHtml(photo.title)}</div>
        <div class="pexels-card-actions">
          <button type="button" class="btn btn-secondary" data-dl-pexels="${escapeHtml(photo.id)}" title="Télécharger cette image sur votre ordinateur">⬇ Télécharger</button>
          <button type="button" class="btn btn-primary" data-use-pexels="${escapeHtml(photo.id)}" title="Utiliser cette image dans la vidéo">🎬 Utiliser</button>
        </div>
      `;
      const dlBtn = card.querySelector("[data-dl-pexels]");
      dlBtn.addEventListener("click", () => downloadPexelsPhotoToDisk(photo, dlBtn));

      card.querySelector("[data-use-pexels]").addEventListener("click", async () => {
        try {
          if (els.studioVisualMode.value !== "pexels") {
            els.studioVisualMode.value = "pexels";
            els.quickVisualMode.value = "pexels";
            syncUploadPanel();
          }
          const loaded = await loadExternalImageElement(photo);
          const existing = window.TikTokStudio.getAiImages().filter((x) => x && (x.provider === "pexels" || x.provider === "wikimedia"));
          const next = existing.some((x) => x.url === loaded.url) ? existing : [...existing, loaded];
          window.TikTokStudio.setAiImages(next);
          renderAiImagesThumbnails(next);
          showToast(`📷 Image ajoutée à la vidéo (${next.length} image(s)) !`);
        } catch (err) {
          showToast(err.message);
        }
      });
      els.pexelsResultsStrip.appendChild(card);
    });
  }

  async function searchWikimediaNow() {
    if (!els.pexelsQueryInput || !els.pexelsResultsStrip) return [];
    const query = els.pexelsQueryInput.value.trim() || buildPexelsQueryForCategory(window.ScriptEngine.detectTopicCategory(state.sujet));
    if (els.wikimediaSearchBtn) {
      els.wikimediaSearchBtn.disabled = true;
      els.wikimediaSearchBtn.textContent = "⏳...";
    }
    try {
      let photos = null;
      try {
        const resp = await fetch(window.getApiUrl("/api/wikimedia/search"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, limit: 8 })
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data && Array.isArray(data.photos)) photos = data.photos;
        }
      } catch {}

      if (!photos) {
        const apiUrl = `https://commons.wikimedia.org/w/api.php?origin=*&action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query + " filetype:bitmap")}&gsrlimit=12&prop=imageinfo&iiprop=url|mime&iiurlwidth=720&format=json`;
        const r2 = await fetch(apiUrl);
        if (r2.ok) {
          const d2 = await r2.json();
          const pages = (d2.query && d2.query.pages) || {};
          photos = Object.entries(pages)
            .map(([pid, p]) => {
              const info = (p.imageinfo && p.imageinfo[0]) || {};
              const title = (p.title || "").replace("File:", "");
              if (!isPexelsAltSafeClient(title) || !info.thumburl) return null;
              return {
                id: `wm-${pid}`,
                title: title.replace(/\.[a-z0-9]{2,5}$/i, "").slice(0, 60),
                thumb_url: info.thumburl,
                preview_url: info.thumburl,
                download_url: info.url || info.thumburl,
                provider: "wikimedia"
              };
            })
            .filter(Boolean)
            .slice(0, 8);
        }
      }

      renderPexelsPhotos(photos || [], "wikimedia");
      showToast(photos && photos.length > 0 ? `🌐 ${photos.length} photo(s) Wikimedia Commons trouvée(s) !` : "Aucune photo Wikimedia trouvée pour ces mots-clés.");
      return photos || [];
    } catch (err) {
      showToast(`Erreur Wikimedia : ${err.message}`);
      return [];
    } finally {
      if (els.wikimediaSearchBtn) {
        els.wikimediaSearchBtn.disabled = false;
        els.wikimediaSearchBtn.textContent = "🌐 Wikimedia";
      }
    }
  }

  async function searchPexelsNow(silent = false) {
    if (!els.pexelsQueryInput || !els.pexelsResultsStrip) return [];
    const query = els.pexelsQueryInput.value.trim() || buildPexelsQueryForCategory(window.ScriptEngine.detectTopicCategory(state.sujet));
    const category = window.ScriptEngine.detectTopicCategory(state.sujet);
    const apiKey = els.pexelsApiKeyInput ? els.pexelsApiKeyInput.value.trim() : "";
    if (els.pexelsExternalLink) {
      els.pexelsExternalLink.href = `https://www.pexels.com/search/${encodeURIComponent(query)}/`;
    }
    if (els.pexelsSearchBtn) {
      els.pexelsSearchBtn.disabled = true;
      els.pexelsSearchBtn.textContent = "⏳ Recherche...";
    }
    try {
      pexelsPageCounter += 1;
      // Si presque toute la sélection locale a déjà été vue, réinitialiser en gardant le lot précédent exclu
      if (!apiKey && seenPexelsIds.size >= PEXELS_CURATED_FALLBACK.length - 4) {
        seenPexelsIds.clear();
        lastPexelsBatchIds.forEach((id) => seenPexelsIds.add(id));
      }
      const excludeList = [...seenPexelsIds];

      let photos = null;
      let source = "pexels-curated";

      // 1. Essayer le backend local /api/pexels/search
      try {
        const resp = await fetch(window.getApiUrl("/api/pexels/search"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query,
            category,
            api_key: apiKey,
            page: pexelsPageCounter,
            exclude_ids: excludeList
          })
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data && Array.isArray(data.photos) && data.photos.length > 0) {
            photos = data.photos;
            source = data.source || "pexels-curated";
          }
        }
      } catch {}

      // 2. Repli direct client si le serveur local n'a pas été redémarré
      if (!photos && apiKey) {
        try {
          const apiResp = await fetch(
            `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&orientation=portrait&per_page=15&page=${pexelsPageCounter}`,
            { headers: { Authorization: apiKey } }
          );
          if (apiResp.ok) {
            const apiData = await apiResp.json();
            const filtered = (apiData.photos || [])
              .filter((p) => isPexelsAltSafeClient(p.alt || ""))
              .map((p) => buildPexelsPhotoObj(p.id, (p.alt || "").slice(0, 60)));
            const fresh = filtered.filter((ph) => !seenPexelsIds.has(ph.id));
            const picked = fresh.length >= 3 ? fresh : filtered;
            if (picked.length > 0) {
              photos = shuffleArray(picked).slice(0, 8);
              source = "pexels-api";
            }
          }
        } catch {}
      }

      if (!photos) {
        photos = getCuratedPexelsFallback(category, excludeList);
        source = "pexels-curated";
      }

      lastPexelsBatchIds = photos.map((p) => String(p.id));
      lastPexelsBatchIds.forEach((id) => seenPexelsIds.add(id));

      renderPexelsPhotos(photos);
      if (!silent) {
        const msg = source === "pexels-api"
          ? `📷 ${photos.length} nouvelles photo(s) Pexels (page ${pexelsPageCounter}) via votre clé API !`
          : `📷 ${photos.length} nouvelles photo(s) Pexels liées au sujet prêtes à télécharger ou utiliser !`;
        showToast(msg);
      }
      return photos;
    } finally {
      if (els.pexelsSearchBtn) {
        els.pexelsSearchBtn.disabled = false;
        els.pexelsSearchBtn.textContent = "🔍 Chercher Pexels";
      }
    }
  }

  async function importPexelsUrlOrId() {
    const raw = els.pexelsUrlInput ? els.pexelsUrlInput.value.trim() : "";
    if (!raw) return showToast("Collez un lien pexels.com/photo/... ou un ID numérique.");
    const m = raw.match(/(\d{4,12})\/?(?:\?.*)?$/);
    const pid = m ? m[1] : null;
    if (!pid) return showToast("Lien ou ID Pexels invalide (ex: https://www.pexels.com/photo/...-29837922/).");
    const photo = buildPexelsPhotoObj(pid, `Pexels #${pid}`);
    try {
      const loaded = await loadPexelsImageElement(photo);
      if (els.studioVisualMode.value !== "pexels") {
        els.studioVisualMode.value = "pexels";
        els.quickVisualMode.value = "pexels";
        syncUploadPanel();
      }
      const existing = window.TikTokStudio.getAiImages().filter((x) => x && x.provider === "pexels");
      const next = [...existing, loaded];
      window.TikTokStudio.setAiImages(next);
      renderAiImagesThumbnails(next);
      renderPexelsPhotos([photo]);
      els.pexelsUrlInput.value = "";
      showToast(`📷 Photo Pexels #${pid} chargée (prête pour la vidéo et le téléchargement) !`);
    } catch (err) {
      showToast(err.message);
    }
  }

  // Synchronise l'affichage du panneau upload et du label du bouton selon le mode
  function syncUploadPanel() {
    const mode = els.studioVisualMode.value;
    const isUpload = mode === "upload";
    const isAiVideo = mode === "ai_video";
    const isPexels = mode === "pexels";
    if (els.uploadDropZone) {
      els.uploadDropZone.classList.toggle("hidden", !isUpload);
    }
    // Adapter le titre du panneau visuel
    const title = document.querySelector(".ai-images-title");
    if (title) {
      if (isUpload) {
        title.textContent = "📁 1 ou plusieurs images depuis l'ordinateur (sans humains, animaux ni oiseaux) :";
      } else if (isAiVideo) {
        title.textContent = "🎬 Vidéo générée complètement par l'IA (sans humains, animaux, oiseaux ni musique) :";
      } else if (isPexels) {
        title.textContent = "📷 Images Pexels liées au sujet (téléchargement direct & vidéo • sans humains/animaux) :";
      } else if (mode === "ai_single") {
        title.textContent = "🖼️ 1 seule image IA globale (sans humains, animaux ni oiseaux) :";
      } else {
        title.textContent = "🖼️ Plusieurs images IA (1 par scène • sans humains, animaux ni oiseaux) :";
      }
    }
    // Adapter le label du bouton
    if (els.generateAiImagesBtn) {
      if (isUpload) {
        els.generateAiImagesBtn.textContent = "📁 Recharger les images";
      } else if (isAiVideo) {
        els.generateAiImagesBtn.textContent = "🎬 Générer la vidéo IA maintenant";
      } else if (isPexels) {
        els.generateAiImagesBtn.textContent = "📷 Charger images Pexels (sujet)";
      } else if (mode === "ai_single") {
        els.generateAiImagesBtn.textContent = "🎨 Générer l'image IA maintenant";
      } else {
        els.generateAiImagesBtn.textContent = "🎨 Générer les images IA maintenant";
      }
    }
    // Effacer les médias existants si on bascule de mode
    window.TikTokStudio.setAiImages([]);
    window.TikTokStudio.clearAiVideo();
    if (isUpload) {
      els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">Sélectionnez ou glissez 1 ou plusieurs images (sans humains, animaux ni oiseaux) dans la zone ci-dessus.</p>`;
    } else if (isAiVideo) {
      els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">Cliquez sur « Générer la vidéo IA » ou lancez la génération MP4 automatique pour créer une vidéo complète par IA (sans humains, animaux, oiseaux ni musique).</p>`;
    } else if (isPexels) {
      els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">Cliquez sur « Charger images Pexels » ou sélectionnez « 🎬 Utiliser » sur une photo Pexels ci-dessous.</p>`;
    } else {
      els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">Cliquez sur « Générer » ou lancez la génération MP4 automatique (sans humains, animaux ni oiseaux).</p>`;
    }
  }

  async function generateImagesNow(silent = false) {
    const modeRaw = els.studioVisualMode.value;

    // Mode Pexels : charger les photos Pexels liées au sujet
    if (modeRaw === "pexels") {
      const existingPexels = window.TikTokStudio.getAiImages().filter((x) => x && x.provider === "pexels");
      if (existingPexels.length > 0 && silent) {
        return existingPexels;
      }
      els.generateAiImagesBtn.disabled = true;
      els.generateAiImagesBtn.textContent = "⏳ Chargement Pexels...";
      const photos = await searchPexelsNow(true);
      const cfg = window.TikTokStudio.getConfig();
      const targetCount = Math.min(photos.length, Math.max(1, cfg.scenes.length));
      const loaded = [];
      for (let i = 0; i < targetCount; i++) {
        try {
          loaded.push(await loadPexelsImageElement(photos[i]));
        } catch {}
      }
      window.TikTokStudio.setAiImages(loaded);
      renderAiImagesThumbnails(loaded);
      els.generateAiImagesBtn.disabled = false;
      els.generateAiImagesBtn.textContent = "📷 Charger images Pexels (sujet)";
      if (!silent) showToast(`📷 ${loaded.length} image(s) Pexels chargée(s) pour la vidéo !`);
      return loaded;
    }

    // Mode upload : charger depuis l'ordinateur (1 ou plusieurs images)
    if (modeRaw === "upload") {
      const files = els.uploadImagesInput ? els.uploadImagesInput.files : null;
      if (!files || files.length === 0) {
        if (!silent) showToast("📁 Sélectionnez d'abord 1 ou plusieurs images depuis votre ordinateur.");
        return window.TikTokStudio.getAiImages();
      }
      els.generateAiImagesBtn.disabled = true;
      els.generateAiImagesBtn.textContent = "⏳ Chargement...";
      els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">📁 Chargement de ${files.length} image(s) depuis l'ordinateur…</p>`;
      const results = (await loadUploadedImages(files)).filter(Boolean);
      window.TikTokStudio.setAiImages(results);
      renderAiImagesThumbnails(results);
      els.generateAiImagesBtn.disabled = false;
      els.generateAiImagesBtn.textContent = "📁 Recharger les images";
      if (!silent) showToast(`📁 ${results.length} image(s) chargée(s) depuis l'ordinateur !`);
      return results;
    }

    const cfg = window.TikTokStudio.getConfig();

    // Mode Vidéo générée complètement par l'IA (100% gratuit sans compte : LTX-Video / AnimateDiff)
    if (modeRaw === "ai_video") {
      els.generateAiImagesBtn.disabled = true;
      els.generateAiImagesBtn.textContent = "⏳ Vidéo IA en cours...";
      els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">🎬 Génération vidéo complète par IA sans compte (LTX-Video / AnimateDiff)… Patientez quelques instants.</p>`;

      try {
        const videoEntry = await window.TikTokStudio.generateAiVideoForScript(
          cfg.scenes,
          state.sujet,
          (msg) => {
            els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">🎬 ${escapeHtml(msg)}</p>`;
            if (!els.autoProgressBox.classList.contains("hidden")) {
              els.autoStatusText.textContent = `Étape 2/4 : ${msg}`;
            }
            if (!els.exportProgressBox.classList.contains("hidden")) {
              els.exportStatusText.textContent = msg;
            }
          }
        );
        renderAiVideoThumbnail(videoEntry);
        els.generateAiImagesBtn.disabled = false;
        els.generateAiImagesBtn.textContent = "🎬 Régénérer la vidéo IA";
        if (!silent) showToast("🎬 Vidéo IA générée (100% gratuit sans compte, sans humains/animaux/musique) !");
        return [videoEntry];
      } catch (err) {
        const reason = (err && err.message) || "Service vidéo IA momentanément saturé";
        console.warn("Vidéo IA directe indisponible, repli sur scènes IA animées:", err);
        showToast(`⚠️ Vidéo IA directe occupée (${reason}) — repli sur scènes IA animées.`);
        els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">⚠️ Vidéo IA directe occupée (${escapeHtml(reason)}). Génération de plusieurs scènes IA animées en rapport avec le sujet…</p>`;
        const fallbackResults = await window.TikTokStudio.generateAiImagesForScenes(
          cfg.scenes,
          state.sujet,
          "multi",
          (idx, total) => {
            els.generateAiImagesBtn.textContent = `⏳ Repli scène ${idx + 1}/${total}...`;
          },
          (statusMsg) => {
            els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">⚠️ Repli scènes IA animées • ${escapeHtml(statusMsg)}</p>`;
            if (!els.autoProgressBox.classList.contains("hidden")) {
              els.autoStatusText.textContent = `Étape 2/4 (repli scènes IA) : ${statusMsg}`;
            }
            if (!els.exportProgressBox.classList.contains("hidden")) {
              els.exportStatusText.textContent = `Repli scènes IA : ${statusMsg}`;
            }
          }
        );
        renderAiImagesThumbnails(fallbackResults);
        els.generateAiImagesBtn.disabled = false;
        els.generateAiImagesBtn.textContent = "🎬 Régénérer la vidéo IA";
        return fallbackResults;
      }
    }

    // Mode 1 seule image IA ou Plusieurs images IA
    const mode = modeRaw === "ai_single" ? "single" : "multi";
    const expectedCount = mode === "single" ? 1 : cfg.scenes.length;

    els.generateAiImagesBtn.disabled = true;
    els.generateAiImagesBtn.textContent = "⏳ Génération IA...";
    els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">🎨 Génération de ${expectedCount} image(s) IA sans humains, animaux ni oiseaux…</p>`;

    const collected = [];
    const results = await window.TikTokStudio.generateAiImagesForScenes(
      cfg.scenes,
      state.sujet,
      mode,
      (idx, total, item) => {
        if (item) collected[idx] = item;
        els.generateAiImagesBtn.textContent = `⏳ Image ${idx + 1}/${total}...`;
      },
      (statusMsg) => {
        els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">${escapeHtml(statusMsg)}</p>`;
        if (!els.autoProgressBox.classList.contains("hidden")) {
          els.autoStatusText.textContent = `Étape 2/4 : ${statusMsg}`;
        }
        if (!els.exportProgressBox.classList.contains("hidden")) {
          els.exportStatusText.textContent = statusMsg;
        }
      }
    );

    renderAiImagesThumbnails(results);
    els.generateAiImagesBtn.disabled = false;
    els.generateAiImagesBtn.textContent = mode === "single" ? "🎨 Régénérer l'image IA" : "🎨 Régénérer les images IA";
    if (!silent) {
      const fluxCount = results.filter((r) => r && r.provider === "flux-schnell").length;
      const total = results.filter(Boolean).length;
      const label = fluxCount > 0 ? `⚡ ${fluxCount} FLUX.1 + ${total - fluxCount} Pollinations` : `🌐 ${total} Pollinations`;
      showToast(`${total} image(s) IA prête(s) sans compte (sans humains/animaux) — ${label}`);
    }
    return results;
  }

  function updatePromptView() {
    const finalPrompt = buildPrompt();
    els.generatedPrompt.value = finalPrompt;
    els.langueBadge.textContent = state.langue;

    const chars = finalPrompt.length;
    const words = finalPrompt.trim().split(/\s+/).filter(Boolean).length;
    els.promptStats.textContent = `${chars} caractères • ${words} mots`;

    els.activeSummaryPills.innerHTML = `
      <span class="summary-pill"><strong>V1 Langue :</strong> ${escapeHtml(state.langue)}</span>
      <span class="summary-pill"><strong>V3 Public :</strong> ${escapeHtml(state.publicCible)}</span>
      <span class="summary-pill"><strong>V4 Structure :</strong> ${escapeHtml(state.structure.title)}</span>
    `;

    if (state.langueObj) {
      window.TikTokStudio.setLanguageBcp47(state.langueObj.bcp47);
    }
    applyAutoScriptToStudio(false);
  }

  function renderAiWriters() {
    els.aiWritersContainer.innerHTML = "";
    DATA.aiScriptWriters.forEach((ai) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-sm btn-secondary";
      btn.title = ai.description;
      btn.innerHTML = `<span style="color:${ai.color}">●</span> ${escapeHtml(ai.name)}`;
      btn.addEventListener("click", async () => {
        const prompt = els.generatedPrompt.value;
        await copyToClipboard(prompt, `Prompt copié ! Ouverture de ${ai.name}...`);
        const url = ai.buildUrl(prompt);
        window.open(url, "_blank", "noopener,noreferrer");
      });
      els.aiWritersContainer.appendChild(btn);
    });
  }

  function renderBestPlatform() {
    const p = DATA.bestPlatform;
    els.bestPlatformContainer.innerHTML = `
      <div>
        <div class="best-hero-header">
          <div>
            <span class="best-hero-badge">${escapeHtml(p.badge)}</span>
            <div class="best-hero-title-row" style="margin-top:8px;">
              <h3>${escapeHtml(p.name)}</h3>
              <span class="mp4-tag">Format : MP4 1080p</span>
            </div>
            <p class="best-hero-desc">${escapeHtml(p.whyBest)}</p>
          </div>
          <span class="tier-badge" style="font-size:0.82rem; padding:5px 12px;">${escapeHtml(p.tier)}</span>
        </div>
      </div>

      <div class="best-hero-action">
        <div>
          <span style="font-weight:700; color:#00f2ea;">Prêt en 1 clic :</span>
          <span style="font-size:0.86rem; color:var(--text-muted); margin-left:6px;">Le texte généré est copié automatiquement avant d'ouvrir CapCut.</span>
        </div>
        <button type="button" class="btn btn-primary best-hero-btn" id="openCapcutHeroBtn">
          🚀 Copier le Script &amp; Ouvrir CapCut (Script to Video) ↗
        </button>
      </div>
    `;

    document.getElementById("openCapcutHeroBtn").addEventListener("click", async () => {
      const spoken = els.sharedSpokenScript.value.trim() || els.studioScriptInput.value.trim();
      const textToCopy = spoken || els.generatedPrompt.value;
      await copyToClipboard(textToCopy, "Texte copié ! Collez-le dans CapCut ('Script to Video') puis exportez en MP4.");
      window.open(p.url, "_blank", "noopener,noreferrer");
    });
  }

  function setAutoStepState(activeStep) {
    const cards = els.autoStepsTracker.querySelectorAll(".auto-step");
    cards.forEach((card) => {
      const stepNum = Number(card.dataset.step);
      card.classList.remove("is-active", "is-done");
      if (stepNum < activeStep) card.classList.add("is-done");
      else if (stepNum === activeStep) card.classList.add("is-active");
    });
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // PIPELINE AUTOMATIQUE EN 4 ÉTAPES : Script + Arabe -> Voix + Images IA -> Encodage MP4 -> Téléchargement
  async function runAutomatic4StepMp4Pipeline() {
    if (els.runAutoMp4Btn.disabled) return;
    els.runAutoMp4Btn.disabled = true;
    els.quickAutoMp4Btn.disabled = true;
    els.studioExportBtn.disabled = true;
    els.autoResultBox.classList.add("hidden");
    els.autoProgressBox.classList.remove("hidden");
    els.autoProgressFill.style.width = "5%";

    document.getElementById("step3").scrollIntoView({ behavior: "smooth", block: "start" });

    try {
      // ÉTAPE 1 : Script + Traduction Arabe
      setAutoStepState(1);
      els.autoStatusText.textContent = "Étape 1/4 : Préparation du script et de sa traduction arabe...";
      els.autoProgressFill.style.width = "12%";
      if (!state.userEditedStudioScript || !els.studioScriptInput.value.trim()) {
        applyAutoScriptToStudio(true);
      } else if (!els.arabicTranslationOutput.value.trim()) {
        await translateCurrentScriptToArabic();
      }
      const cfg = window.TikTokStudio.getConfig();
      await sleep(150);

      // ÉTAPE 2 : Génération du Son (Voix lisant le texte) + Images IA gratuites
      setAutoStepState(2);
      els.autoProgressFill.style.width = "24%";

      if (!state.hasUploadedAudio) {
        const selectedVoice = els.studioVoiceSelect.value;
        const rate = els.quickVoiceRate.value;
        els.autoStatusText.textContent = `Étape 2/4 : Génération de la voix (${selectedVoice}) qui lit le texte...`;
        try {
          await window.TikTokStudio.synthesizeVoiceover(cfg.scenes, selectedVoice, rate);
        } catch (voiceErr) {
          console.warn("TTS warning:", voiceErr);
          showToast("Voix serveur indisponible : assurez-vous d'avoir lancé server.py.");
        }
      }

      const visualMode = els.studioVisualMode.value;
      const alreadyHasAiVideo = visualMode === "ai_video" && Boolean(window.TikTokStudio.getAiVideo());
      if (alreadyHasAiVideo) {
        els.autoStatusText.textContent = "Étape 2/4 : Vidéo IA déjà prête, assemblage avec la voix...";
        els.autoProgressFill.style.width = "40%";
      } else {
        if (visualMode === "ai_video") {
          els.autoStatusText.textContent = "Étape 2/4 : Génération vidéo complète par l'IA liée au sujet (sans humains, animaux, oiseaux ni musique)...";
        } else if (visualMode === "ai_single") {
          els.autoStatusText.textContent = "Étape 2/4 : Génération d'1 image IA globale (sans humains, animaux ni oiseaux)...";
        } else if (visualMode === "pexels") {
          els.autoStatusText.textContent = "Étape 2/4 : Chargement des images Pexels liées au sujet (sans humains, animaux ni oiseaux)...";
        } else if (visualMode === "upload") {
          els.autoStatusText.textContent = "Étape 2/4 : Chargement des images locales...";
        } else {
          els.autoStatusText.textContent = "Étape 2/4 : Génération de plusieurs images IA (sans humains, animaux ni oiseaux)...";
        }
        els.autoProgressFill.style.width = "40%";
        await generateImagesNow(true);
      }

      // ÉTAPE 3 : Encodage MP4 H.264 + AAC synchronisé
      setAutoStepState(3);
      const result = await window.TikTokStudio.exportMp4((pct, elapsed, total) => {
        const mappedPct = 42 + Math.round(pct * 0.54);
        els.autoProgressFill.style.width = `${mappedPct}%`;
        els.autoStatusText.textContent = `Étape 3/4 : Encodage MP4 9:16 avec son & images (${pct}% • ${elapsed.toFixed(1)}s / ${total.toFixed(1)}s)...`;
      });

      // ÉTAPE 4 : Téléchargement automatique du fichier .mp4
      setAutoStepState(4);
      els.autoProgressFill.style.width = "100%";
      els.autoStatusText.textContent = "Étape 4/4 : Téléchargement automatique du fichier .mp4 !";

      if (state.lastGeneratedMp4Url) {
        URL.revokeObjectURL(state.lastGeneratedMp4Url);
      }
      const mp4Url = URL.createObjectURL(result.blob);
      state.lastGeneratedMp4Url = mp4Url;

      const safeLang = state.langue.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const filename = `tiktok-dawah-${safeLang}-${Date.now()}.mp4`;

      const dl = document.createElement("a");
      dl.href = mp4Url;
      dl.download = filename;
      dl.click();

      els.autoResultVideo.src = mp4Url;
      els.autoResultDownloadLink.href = mp4Url;
      els.autoResultDownloadLink.download = filename;
      els.autoResultTitle.textContent = `Vidéo MP4 (${state.langue}) avec son prête — ${cfg.scenes.length} scènes`;
      els.autoResultMeta.textContent = `${filename} • ${(result.blob.size / (1024 * 1024)).toFixed(2)} Mo • ${result.method}`;
      els.autoResultBox.classList.remove("hidden");

      setAutoStepState(5);
      els.autoStatusText.textContent = "✅ Terminé ! Votre vidéo MP4 (avec voix et images IA) a été téléchargée.";
      showToast("🎉 Vidéo MP4 avec son téléchargée automatiquement !");
    } catch (err) {
      console.error(err);
      els.autoStatusText.textContent = `Erreur : ${err.message}`;
      showToast("Erreur lors de la génération MP4.");
    } finally {
      els.runAutoMp4Btn.disabled = false;
      els.quickAutoMp4Btn.disabled = false;
      els.studioExportBtn.disabled = false;
    }
  }

  function renderHistory() {
    els.historyCount.textContent = state.history.length;
    els.historyList.innerHTML = "";
    if (state.history.length === 0) {
      els.historyList.innerHTML = `<p class="muted">Aucune combinaison sauvegardée pour l'instant.</p>`;
      return;
    }

    state.history.forEach((item, index) => {
      const div = document.createElement("div");
      div.className = "history-item";
      div.innerHTML = `
        <div class="history-item-title">${escapeHtml(item.langue)} — ${escapeHtml(item.structureTitle)}</div>
        <div class="history-item-sub" dir="auto">${escapeHtml(item.sujet)}</div>
        <div class="history-item-sub">Public : ${escapeHtml(item.publicCible)}</div>
        <div class="row-actions" style="margin-top:4px;">
          <button type="button" class="btn btn-xs btn-secondary" data-load-idx="${index}">Charger</button>
          <button type="button" class="btn btn-xs btn-ghost" data-del-idx="${index}">Supprimer</button>
        </div>
      `;
      div.querySelector("[data-load-idx]").addEventListener("click", () => {
        state.langue = item.langue;
        state.langueObj = DATA.langues.find((l) => l.name === item.langue) || null;
        state.publicCible = item.publicCible;
        state.sujet = item.sujet;
        state.structure = DATA.structures.find((s) => s.id === item.structureId) || DATA.structures[0];
        state.userEditedStudioScript = false;
        syncAllControls();
        showToast("Combinaison chargée !");
      });
      div.querySelector("[data-del-idx]").addEventListener("click", () => {
        state.history.splice(index, 1);
        localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(state.history));
        renderHistory();
      });
      els.historyList.appendChild(div);
    });
  }

  function syncAllControls() {
    populateLangues();
    if (![...els.langueSelect.options].some((o) => o.value === state.langue)) {
      const opt = document.createElement("option");
      opt.value = state.langue;
      opt.textContent = `★ ${state.langue}`;
      els.langueSelect.prepend(opt);
      els.langueSelect.value = state.langue;
    }
    populateVoicesForLanguage();
    populatePublics();
    populateSujets(els.sujetSearch.value);
    populateStructures(els.structureSearch.value);
    updatePromptView();
  }

  function switchTab(tabId) {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const isTarget = btn.dataset.tab === tabId;
      btn.classList.toggle("active", isTarget);
      btn.setAttribute("aria-selected", String(isTarget));
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === tabId);
    });
    if (tabId === "studioTab") {
      window.TikTokStudio.renderFrame(0);
    }
  }

  function bindEvents() {
    // Synchroniser les sélecteurs rapides <-> Studio
    els.quickVoiceSelect.addEventListener("change", () => {
      els.studioVoiceSelect.value = els.quickVoiceSelect.value;
      window.TikTokStudio.clearTtsAudio();
    });
    els.studioVoiceSelect.addEventListener("change", () => {
      els.quickVoiceSelect.value = els.studioVoiceSelect.value;
      window.TikTokStudio.clearTtsAudio();
    });

    els.quickVisualMode.addEventListener("change", () => {
      els.studioVisualMode.value = els.quickVisualMode.value;
      syncUploadPanel();
      window.TikTokStudio.renderFrame(0);
    });
    els.studioVisualMode.addEventListener("change", () => {
      els.quickVisualMode.value = els.studioVisualMode.value;
      syncUploadPanel();
      window.TikTokStudio.renderFrame(0);
    });

    // Chargement automatique dès que l'utilisateur sélectionne des fichiers
    if (els.uploadImagesInput) {
      els.uploadImagesInput.addEventListener("change", async () => {
        if (els.uploadImagesInput.files && els.uploadImagesInput.files.length > 0) {
          await generateImagesNow(false);
        }
      });
    }

    // Drag & drop visuel sur la zone d'upload
    if (els.uploadDropZone) {
      els.uploadDropZone.addEventListener("dragover", (e) => {
        e.preventDefault();
        els.uploadDropZone.classList.add("drag-over");
      });
      els.uploadDropZone.addEventListener("dragleave", () => {
        els.uploadDropZone.classList.remove("drag-over");
      });
      els.uploadDropZone.addEventListener("drop", async (e) => {
        e.preventDefault();
        els.uploadDropZone.classList.remove("drag-over");
        const dt = e.dataTransfer;
        if (dt && dt.files && dt.files.length > 0) {
          // Injecter les fichiers droppés dans l'input file
          const dT = new DataTransfer();
          Array.from(dt.files).forEach((f) => {
            if (f.type.startsWith("image/")) dT.items.add(f);
          });
          els.uploadImagesInput.files = dT.files;
          if (els.studioVisualMode.value !== "upload") {
            els.studioVisualMode.value = "upload";
            els.quickVisualMode.value = "upload";
            syncUploadPanel();
          }
          await generateImagesNow(false);
        }
      });
    }

    els.langueSelect.addEventListener("change", () => {
      state.langue = els.langueSelect.value;
      state.langueObj = DATA.langues.find((l) => l.name === state.langue) || null;
      if (els.autoLinkPublic.checked && state.langueObj) {
        state.publicCible = state.langueObj.defaultPublic;
        populatePublics();
      }
      populateVoicesForLanguage();
      state.userEditedStudioScript = false;
      updatePromptView();
    });

    els.applyCustomLangueBtn.addEventListener("click", () => {
      const val = els.customLangueInput.value.trim();
      if (!val) return;
      state.langue = val;
      state.langueObj = null;
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = `★ ${val}`;
      els.langueSelect.prepend(opt);
      els.langueSelect.value = val;
      els.customLangueInput.value = "";
      populateVoicesForLanguage();
      state.userEditedStudioScript = false;
      updatePromptView();
      showToast(`Langue définie : ${val}`);
    });

    els.publicSelect.addEventListener("change", () => {
      state.publicCible = els.publicSelect.value;
      updatePromptView();
    });

    els.applyCustomPublicBtn.addEventListener("click", () => {
      const val = els.customPublicInput.value.trim();
      if (!val) return;
      state.publicCible = val;
      els.autoLinkPublic.checked = false;
      populatePublics();
      els.customPublicInput.value = "";
      updatePromptView();
      showToast("Public personnalisé appliqué !");
    });

    els.sujetSearch.addEventListener("input", () => {
      populateSujets(els.sujetSearch.value);
      state.userEditedStudioScript = false;
      updatePromptView();
    });

    els.sujetSelect.addEventListener("change", () => {
      state.sujet = els.sujetSelect.value;
      state.userEditedStudioScript = false;
      if (els.studioVisualMode.value !== "upload") {
        window.TikTokStudio.setAiImages([]);
        window.TikTokStudio.clearAiVideo();
      }
      updatePromptView();
      refreshPexelsQueryFromSubject().then(() => searchPexelsNow(true));
    });

    els.applyCustomSujetBtn.addEventListener("click", () => {
      const val = els.customSujetInput.value.trim();
      if (!val) return;
      state.sujet = val;
      els.sujetSearch.value = "";
      populateSujets("");
      els.sujetSelect.value = val;
      els.customSujetInput.value = "";
      state.userEditedStudioScript = false;
      if (els.studioVisualMode.value !== "upload") {
        window.TikTokStudio.setAiImages([]);
        window.TikTokStudio.clearAiVideo();
      }
      updatePromptView();
      refreshPexelsQueryFromSubject().then(() => searchPexelsNow(true));
      showToast("Sujet personnalisé appliqué !");
    });

    els.structureSearch.addEventListener("input", () => {
      populateStructures(els.structureSearch.value);
      updatePromptView();
    });

    els.structureSelect.addEventListener("change", () => {
      const id = Number(els.structureSelect.value);
      state.structure = DATA.structures.find((s) => s.id === id) || DATA.structures[0];
      renderStructureFlow();
      state.userEditedStudioScript = false;
      updatePromptView();
    });

    // Modèle éditable
    els.toggleTemplateBtn.addEventListener("click", () => {
      els.templateEditorBox.classList.toggle("hidden");
      els.templateTextarea.value = state.template;
    });

    els.templateTextarea.addEventListener("input", () => {
      state.template = els.templateTextarea.value;
      localStorage.setItem(STORAGE_TEMPLATE_KEY, state.template);
      updatePromptView();
    });

    els.resetTemplateBtn.addEventListener("click", () => {
      state.template = DATA.defaultPromptTemplate;
      localStorage.removeItem(STORAGE_TEMPLATE_KEY);
      els.templateTextarea.value = state.template;
      updatePromptView();
      showToast("Modèle réinitialisé !");
    });

    els.copyPromptBtn.addEventListener("click", () => {
      copyToClipboard(els.generatedPrompt.value, "Prompt complet copié !");
    });

    els.downloadPromptBtn.addEventListener("click", () => {
      const blob = new Blob([els.generatedPrompt.value], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `prompt-tiktok-${state.langue.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Fichier .txt téléchargé !");
    });

    els.randomComboBtn.addEventListener("click", () => {
      const randLang = DATA.langues[Math.floor(Math.random() * DATA.langues.length)];
      const randSujet = DATA.sujets[Math.floor(Math.random() * DATA.sujets.length)];
      const randStruct = DATA.structures[Math.floor(Math.random() * DATA.structures.length)];

      state.langue = randLang.name;
      state.langueObj = randLang;
      state.publicCible = els.autoLinkPublic.checked
        ? randLang.defaultPublic
        : DATA.publics[Math.floor(Math.random() * DATA.publics.length)];
      state.sujet = randSujet;
      state.structure = randStruct;
      state.userEditedStudioScript = false;

      els.sujetSearch.value = "";
      els.structureSearch.value = "";
      syncAllControls();
      refreshPexelsQueryFromSubject().then(() => searchPexelsNow(true));
      showToast(`Combinaison aléatoire : ${randLang.name} • Structure #${randStruct.id}`);
    });

    els.runAutoMp4Btn.addEventListener("click", runAutomatic4StepMp4Pipeline);
    els.quickAutoMp4Btn.addEventListener("click", runAutomatic4StepMp4Pipeline);

    els.autoOpenCapcutBtn.addEventListener("click", async () => {
      const textToCopy = els.studioScriptInput.value.trim() || els.generatedPrompt.value;
      await copyToClipboard(textToCopy, "Script copié ! Ouverture de CapCut...");
      window.open(DATA.bestPlatform.url, "_blank", "noopener,noreferrer");
    });

    // Historique
    els.saveComboBtn.addEventListener("click", () => {
      state.history.unshift({
        langue: state.langue,
        publicCible: state.publicCible,
        sujet: state.sujet,
        structureId: state.structure.id,
        structureTitle: state.structure.title,
        savedAt: new Date().toISOString()
      });
      state.history = state.history.slice(0, 20);
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(state.history));
      renderHistory();
      showToast("Combinaison sauvegardée dans l'historique !");
    });

    els.toggleHistoryBtn.addEventListener("click", () => els.historyDrawer.classList.toggle("hidden"));
    els.closeHistoryBtn.addEventListener("click", () => els.historyDrawer.classList.add("hidden"));
    els.clearHistoryBtn.addEventListener("click", () => {
      state.history = [];
      localStorage.removeItem(STORAGE_HISTORY_KEY);
      renderHistory();
      showToast("Historique vidé.");
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    els.loadSampleBtn.addEventListener("click", () => {
      applyAutoScriptToStudio(true);
      showToast("Script généré automatiquement depuis les 4 variables !");
    });

    els.copySpokenBtn.addEventListener("click", () => {
      const val = els.sharedSpokenScript.value.trim();
      if (!val) return showToast("Aucun texte disponible.");
      copyToClipboard(val, "Texte parlé copié !");
    });

    // Studio manuel & traduction arabe
    els.studioAutoGenerateScriptBtn.addEventListener("click", () => {
      state.userEditedStudioScript = false;
      applyAutoScriptToStudio(true);
      showToast("Script et traduction arabe régénérés !");
    });

    if (els.studioAiGenerateScriptBtn) {
      els.studioAiGenerateScriptBtn.addEventListener("click", generateAiScriptInApp);
    }

    if (els.copyCaptionBtn) {
      els.copyCaptionBtn.addEventListener("click", () => {
        const val = els.ttCaptionOutput ? els.ttCaptionOutput.value.trim() : "";
        if (!val) return showToast("Aucune légende disponible.");
        copyToClipboard(val, "Légende & Hashtags TikTok copiés !");
      });
    }

    els.translateArabicBtn.addEventListener("click", translateCurrentScriptToArabic);

    let translateTimer = null;
    els.studioScriptInput.addEventListener("input", () => {
      state.userEditedStudioScript = true;
      els.sharedSpokenScript.value = els.studioScriptInput.value;
      window.TikTokStudio.clearTtsAudio();
      window.TikTokStudio.renderFrame(0);
      clearTimeout(translateTimer);
      translateTimer = setTimeout(translateCurrentScriptToArabic, 900);
    });

    els.studioSplitBtn.addEventListener("click", () => {
      state.userEditedStudioScript = true;
      els.studioScriptInput.value = window.TikTokStudio.splitIntoShortScenes(els.studioScriptInput.value);
      window.TikTokStudio.clearTtsAudio();
      window.TikTokStudio.renderFrame(0);
      translateCurrentScriptToArabic();
      showToast("Script découpé en scènes courtes !");
    });

    els.generateAiImagesBtn.addEventListener("click", () => generateImagesNow(false));

    if (els.pexelsSearchBtn) {
      els.pexelsSearchBtn.addEventListener("click", () => searchPexelsNow(false));
    }
    if (els.wikimediaSearchBtn) {
      els.wikimediaSearchBtn.addEventListener("click", searchWikimediaNow);
    }
    if (els.pexelsQueryInput) {
      els.pexelsQueryInput.addEventListener("input", () => {
        pexelsPageCounter = 0;
        seenPexelsIds.clear();
      });
      els.pexelsQueryInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          searchPexelsNow(false);
        }
      });
    }
    if (els.pexelsImportUrlBtn) {
      els.pexelsImportUrlBtn.addEventListener("click", importPexelsUrlOrId);
    }
    if (els.pexelsApiKeyInput) {
      els.pexelsApiKeyInput.value = localStorage.getItem(STORAGE_PEXELS_KEY) || "";
      els.pexelsApiKeyInput.addEventListener("input", () => {
        localStorage.setItem(STORAGE_PEXELS_KEY, els.pexelsApiKeyInput.value.trim());
      });
    }

    [
      els.studioThemeSelect,
      els.studioHookBadge,
      els.studioCtaText,
      els.studioRtlToggle,
      els.studioKaraokeToggle,
      els.studioCrossfadeToggle
    ].filter(Boolean).forEach((el) => {
      el.addEventListener("input", () => window.TikTokStudio.renderFrame(0));
      el.addEventListener("change", () => window.TikTokStudio.renderFrame(0));
    });

    els.studioDurationInput.addEventListener("input", () => {
      els.durationValLabel.textContent = `${els.studioDurationInput.value}s`;
      window.TikTokStudio.renderFrame(0);
    });

    if (els.studioPauseInput) {
      els.studioPauseInput.addEventListener("input", () => {
        if (els.pauseValLabel) els.pauseValLabel.textContent = `${els.studioPauseInput.value}s`;
        window.TikTokStudio.clearTtsAudio();
      });
    }

    els.studioSafeZoneToggle.addEventListener("change", () => {
      els.tiktokUiOverlay.classList.toggle("hidden", !els.studioSafeZoneToggle.checked);
    });

    els.studioAudioInput.addEventListener("change", async () => {
      const file = els.studioAudioInput.files && els.studioAudioInput.files[0];
      if (!file) {
        state.hasUploadedAudio = false;
        await window.TikTokStudio.setUploadedAudioFile(null);
        els.audioStatusLabel.textContent = "Mode actif : Voix neurale seule (aucune musique de fond)";
        return;
      }
      state.hasUploadedAudio = true;
      const dur = await window.TikTokStudio.setUploadedAudioFile(file);
      els.audioStatusLabel.textContent = dur
        ? `Voix off personnalisée : ${file.name} (${Math.round(dur)}s • sans musique)`
        : `Voix off personnalisée : ${file.name}`;
      showToast("Voix off personnalisée chargée !");
    });

    if (els.studioTestVoiceBtn) {
      els.studioTestVoiceBtn.addEventListener("click", async () => {
        const cfg = window.TikTokStudio.getConfig();
        const firstLine = (cfg.scenes && cfg.scenes[0]) || "Bonjour, voici un test de voix.";
        const orig = els.studioTestVoiceBtn.textContent;
        els.studioTestVoiceBtn.disabled = true;
        els.studioTestVoiceBtn.textContent = "⏳ Test...";
        try {
          const res = await window.TikTokStudio.previewSingleSentence(
            firstLine,
            els.studioVoiceSelect.value,
            els.quickVoiceRate.value
          );
          showToast(`🔈 Aperçu voix (${res.duration.toFixed(1)}s) via ${res.engine}`);
        } catch (err) {
          showToast(err.message);
        } finally {
          els.studioTestVoiceBtn.disabled = false;
          els.studioTestVoiceBtn.textContent = orig;
        }
      });
    }

    if (els.exportCoverBtn) {
      els.exportCoverBtn.addEventListener("click", async () => {
        try {
          const blob = await window.TikTokStudio.exportCoverPng();
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          const safeLang = state.langue.toLowerCase().replace(/[^a-z0-9]+/g, "-");
          a.download = `cover-tiktok-${safeLang}-${Date.now()}.png`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 5000);
          showToast("🖼️ Miniature couverture TikTok (9:16 .png) téléchargée !");
        } catch (err) {
          showToast(`Erreur export miniature : ${err.message}`);
        }
      });
    }

    // Synthèse + Écoute de la voix sélectionnée
    els.studioSpeakBtn.addEventListener("click", async () => {
      const cfg = window.TikTokStudio.getConfig();
      els.studioSpeakBtn.disabled = true;
      els.studioSpeakBtn.textContent = "⏳ Génération voix...";
      try {
        const res = await window.TikTokStudio.synthesizeVoiceover(
          cfg.scenes,
          els.studioVoiceSelect.value,
          els.quickVoiceRate.value
        );
        window.TikTokStudio.playPreview(true);
        showToast(`Lecture vocale (${Math.round(res.duration)}s) via ${res.engine} !`);
      } catch (err) {
        console.error(err);
        showToast(err.message);
      } finally {
        els.studioSpeakBtn.disabled = false;
        els.studioSpeakBtn.textContent = "🔊 Générer & Écouter le son";
      }
    });

    els.studioPlayBtn.addEventListener("click", () => {
      window.TikTokStudio.playPreview(true);
    });

    els.studioStopBtn.addEventListener("click", () => {
      window.TikTokStudio.stopPlayback();
      window.TikTokStudio.renderFrame(0);
    });

    els.studioExportBtn.addEventListener("click", async () => {
      els.studioExportBtn.disabled = true;
      els.exportProgressBox.classList.remove("hidden");
      els.exportProgressFill.style.width = "0%";
      els.exportStatusText.textContent = "Préparation voix + visuel IA + MP4...";

      try {
        const cfg = window.TikTokStudio.getConfig();
        if (!state.hasUploadedAudio) {
          els.exportStatusText.textContent = "Synthèse de la voix qui lit le texte...";
          await window.TikTokStudio.synthesizeVoiceover(
            cfg.scenes,
            els.studioVoiceSelect.value,
            els.quickVoiceRate.value
          );
        }
        const vMode = els.studioVisualMode.value;
        const needsAiVideo = vMode === "ai_video" && !window.TikTokStudio.getAiVideo() && window.TikTokStudio.getAiImages().length === 0;
        const needsImages = vMode !== "ai_video" && window.TikTokStudio.getAiImages().length === 0;
        if (needsAiVideo || needsImages) {
          els.exportStatusText.textContent =
            vMode === "ai_video"
              ? "Génération de la vidéo IA complète (sans humains/animaux/musique)..."
              : "Génération des images IA (sans humains, animaux ni oiseaux)...";
          await generateImagesNow(true);
        }

        const result = await window.TikTokStudio.exportMp4((pct, elapsed, total) => {
          els.exportProgressFill.style.width = `${pct}%`;
          els.exportStatusText.textContent = `Encodage MP4 : ${pct}% (${elapsed.toFixed(1)}s / ${total.toFixed(1)}s)`;
        });

        const url = URL.createObjectURL(result.blob);
        const a = document.createElement("a");
        a.href = url;
        const safeLang = state.langue.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        a.download = `tiktok-dawah-${safeLang}-${Date.now()}.mp4`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 6000);

        els.exportStatusText.textContent = `✅ Vidéo MP4 (${result.method}) téléchargée !`;
        showToast("Vidéo TikTok (.mp4) avec son téléchargée !");
      } catch (err) {
        console.error(err);
        els.exportStatusText.textContent = `Erreur : ${err.message}`;
        showToast("Erreur lors de la génération MP4.");
      } finally {
        els.studioExportBtn.disabled = false;
      }
    });
  }

  async function checkServerHealth() {
    if (!els.serverStatusPill) return;
    els.serverStatusPill.style.cursor = "pointer";
    try {
      const resp = await fetch(window.getApiUrl("/api/health"), { cache: "no-store" });
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.ok) {
          const customBase = (localStorage.getItem("tiktok_dawah_backend_url") || "").trim();
          els.serverStatusPill.textContent = data.edge_tts
            ? (customBase ? "🟢 Serveur Render connecté (Voix + IA)" : "🟢 Serveur actif (Voix + IA)")
            : "🟡 Serveur actif (Google TTS)";
          els.serverStatusPill.title = customBase
            ? `Connecté à ${customBase} (cliquez pour modifier)`
            : "Serveur Python actif (cliquez pour configurer une URL Render distante)";
          return;
        }
      }
    } catch {}
    els.serverStatusPill.textContent = "🌐 Mode Statique (Cliquer = lier Render)";
    els.serverStatusPill.title =
      "Mode statique : cliquez ici pour coller l'URL de votre serveur Python Render (ex: https://tiktok-dawah-studio.onrender.com)";
  }

  function init() {
    window.TikTokStudio.init(els.tiktokCanvas);
    syncAllControls();
    applyAutoScriptToStudio(true);
    renderAiWriters();
    renderBestPlatform();
    renderHistory();
    bindEvents();
    syncUploadPanel(); // afficher/cacher la zone upload selon le mode initial
    if (els.serverStatusPill) {
      els.serverStatusPill.addEventListener("click", async () => {
        const current = localStorage.getItem("tiktok_dawah_backend_url") || "";
        const next = window.prompt(
          "URL de votre serveur Python Render (laissez vide pour revenir au serveur local) :",
          current || "https://tiktok-dawah-studio.onrender.com"
        );
        if (next === null) return;
        const clean = next.trim().replace(/\/+$/, "");
        if (clean) {
          localStorage.setItem("tiktok_dawah_backend_url", clean);
        } else {
          localStorage.removeItem("tiktok_dawah_backend_url");
        }
        await checkServerHealth();
      });
    }
    checkServerHealth();
    refreshPexelsQueryFromSubject().then(() => searchPexelsNow(true));
    window.TikTokStudio.renderFrame(0);
  }

  init();
})();
