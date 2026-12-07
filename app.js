// Application principale : 4 variables, génération IA automatique (≥ 90s + hook), traduction arabe, voix & banques d'images

(function () {
  const DATA = window.TIKTOK_DATA;
  const STORAGE_PEXELS_KEY = "tiktok_dawah_pexels_api_key_v1";
  const STORAGE_DRAFT_KEY = "tiktok_dawah_draft_v1";

  const state = {
    langue: DATA.langues[0].name,
    langueObj: DATA.langues[0],
    publicCible: DATA.langues[0].defaultPublic,
    sujet: DATA.sujets[0],
    structure: DATA.structures[0],
    userEditedStudioScript: false,
    hasUploadedAudio: false,
    serverAvailable: false,
    hasFfmpeg: false
  };

  const els = {
    langueSelect: document.getElementById("langueSelect"),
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

    // Studio MP4 + Traduction arabe + Voix + Images IA
    resetDraftBtn: document.getElementById("resetDraftBtn"),
    studioScriptInput: document.getElementById("studioScriptInput"),
    scriptLiveMeta: document.getElementById("scriptLiveMeta"),
    aiScriptStatus: document.getElementById("aiScriptStatus"),
    arabicTranslationOutput: document.getElementById("arabicTranslationOutput"),
    translateArabicBtn: document.getElementById("translateArabicBtn"),
    studioAiGenerateScriptBtn: document.getElementById("studioAiGenerateScriptBtn"),
    studioSplitBtn: document.getElementById("studioSplitBtn"),
    studioVoiceSelect: document.getElementById("studioVoiceSelect"),
    studioVoiceRate: document.getElementById("studioVoiceRate"),
    studioVisualMode: document.getElementById("studioVisualMode"),
    aiImageCountSelect: document.getElementById("aiImageCountSelect"),
    studioThemeSelect: document.getElementById("studioThemeSelect"),
    studioDurationInput: document.getElementById("studioDurationInput"),
    durationValLabel: document.getElementById("durationValLabel"),
    studioPauseInput: document.getElementById("studioPauseInput"),
    pauseValLabel: document.getElementById("pauseValLabel"),
    studioHookBadge: document.getElementById("studioHookBadge"),
    generateAiHookBtn: document.getElementById("generateAiHookBtn"),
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
    studioPauseBtn: document.getElementById("studioPauseBtn"),
    studioSpeakBtn: document.getElementById("studioSpeakBtn"),
    studioStopBtn: document.getElementById("studioStopBtn"),
    studioSeekSlider: document.getElementById("studioSeekSlider"),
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

  // Téléchargement compatible Chrome, Brave et Firefox (lien attaché au DOM)
  function triggerBlobDownload(blobOrUrl, filename) {
    const isBlob = blobOrUrl instanceof Blob;
    const url = isBlob ? URL.createObjectURL(blobOrUrl) : blobOrUrl;
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (isBlob) {
      setTimeout(() => URL.revokeObjectURL(url), 6000);
    }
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

  // Remplit le sélecteur de voix adapté à la langue choisie
  function populateVoicesForLanguage() {
    let voices = state.langueObj && state.langueObj.voices ? state.langueObj.voices : null;
    if (!voices) {
      voices = [
        { id: "ar-SA-HamedNeural", label: "Hamed (Homme • Arabe)" },
        { id: "ar-SA-ZariyahNeural", label: "Zariyah (Femme • Arabe)" },
        { id: "en-US-AndrewNeural", label: "Andrew (Homme • Anglais)" },
        { id: "fr-FR-HenriNeural", label: "Henri (Homme • Français)" }
      ];
    }

    if (els.studioVoiceSelect) {
      els.studioVoiceSelect.innerHTML = "";
      voices.forEach((v) => {
        const opt = document.createElement("option");
        opt.value = v.id;
        opt.textContent = v.label;
        els.studioVoiceSelect.appendChild(opt);
      });
    }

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

  let draftSaveTimer = null;
  function saveDraft() {
    clearTimeout(draftSaveTimer);
    draftSaveTimer = setTimeout(() => {
      try {
        const draft = {
          langue: state.langue,
          publicCible: state.publicCible,
          sujet: state.sujet,
          structureId: state.structure && state.structure.id,
          scriptText: els.studioScriptInput ? els.studioScriptInput.value : "",
          arabicText: els.arabicTranslationOutput ? els.arabicTranslationOutput.value : "",
          hookBadge: els.studioHookBadge ? els.studioHookBadge.value : "",
          ctaText: els.studioCtaText ? els.studioCtaText.value : "",
          theme: els.studioThemeSelect ? els.studioThemeSelect.value : "nightGold",
          voiceId: els.studioVoiceSelect ? els.studioVoiceSelect.value : "",
          voiceRate: els.studioVoiceRate ? els.studioVoiceRate.value : "+0%",
          visualMode: els.studioVisualMode ? els.studioVisualMode.value : "ai_multi",
          aiImageCount: els.aiImageCountSelect ? els.aiImageCountSelect.value : "6",
          userEditedStudioScript: state.userEditedStudioScript
        };
        localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(draft));
      } catch {}
    }, 300);
  }

  function restoreDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_DRAFT_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (!d || !d.scriptText || !d.scriptText.trim()) return false;
      if (d.langue) {
        state.langue = d.langue;
        state.langueObj = DATA.langues.find((l) => l.name === d.langue) || null;
      }
      if (d.publicCible) state.publicCible = d.publicCible;
      if (d.sujet) state.sujet = d.sujet;
      if (d.structureId) {
        state.structure = DATA.structures.find((s) => s.id === Number(d.structureId)) || state.structure;
      }
      state.userEditedStudioScript = Boolean(d.userEditedStudioScript);
      syncAllControls();
      if (d.theme && els.studioThemeSelect) els.studioThemeSelect.value = d.theme;
      if (d.voiceId && els.studioVoiceSelect) els.studioVoiceSelect.value = d.voiceId;
      if (d.voiceRate && els.studioVoiceRate) els.studioVoiceRate.value = d.voiceRate;
      if (d.visualMode && els.studioVisualMode) els.studioVisualMode.value = d.visualMode;
      if (d.aiImageCount && els.aiImageCountSelect) els.aiImageCountSelect.value = d.aiImageCount;
      syncUploadPanel();
      els.studioScriptInput.value = d.scriptText;
      els.arabicTranslationOutput.value = d.arabicText || "";
      if (d.hookBadge) els.studioHookBadge.value = d.hookBadge;
      if (d.ctaText) els.studioCtaText.value = d.ctaText;
      updateScriptLiveMeta();
      setAiStatus("💾 Brouillon restauré");
      window.TikTokStudio.renderFrame(0);
      return true;
    } catch {
      return false;
    }
  }

  function updateScriptLiveMeta() {
    if (!els.scriptLiveMeta || !els.studioScriptInput) return;
    const raw = els.studioScriptInput.value || "";
    const lines = raw.split(/\r?\n+/).map((l) => l.trim()).filter(Boolean);
    const words = raw.trim().split(/\s+/).filter(Boolean).length;
    const estSec = Math.round(window.ScriptEngine.estimateSpeechSeconds(lines, state.langue));
    const badge = estSec >= 90 ? "✅ ≥ 90s (OK TikTok)" : "⚠️ < 90s (ajoutez des phrases)";
    els.scriptLiveMeta.classList.toggle("is-ok", estSec >= 90);
    els.scriptLiveMeta.classList.toggle("is-short", estSec > 0 && estSec < 90);
    els.scriptLiveMeta.textContent = `${lines.length} scène(s) • ${words} mot(s) • durée vocale estimée ~${estSec}s — ${badge}`;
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

  let aiGenSeq = 0;
  let aiAbortController = null;
  let autoAiDebounceTimer = null;

  function setAiStatus(text) {
    if (els.aiScriptStatus) {
      els.aiScriptStatus.textContent = text || "";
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
    els.studioHookBadge.value = generated.hookBadge;
    els.studioCtaText.value = generated.ctaText;
    updateCaptionAndHashtags();
    updateScriptLiveMeta();
    window.TikTokStudio.clearTtsAudio();
    window.TikTokStudio.renderFrame(0);
    saveDraft();
    return generated;
  }

  function parseHookAndLinesClient(rawText) {
    let hookBadge = "";
    const lines = [];
    for (const rawLine of String(rawText || "").split(/\r?\n/)) {
      const trimmed = rawLine.trim();
      if (!trimmed || trimmed === "---") continue;
      const mHook = trimmed.match(/^(?:HOOK|BANDEAU|TITLE)\s*:\s*(.+)$/i);
      if (mHook && !hookBadge) {
        hookBadge = mHook[1].trim().replace(/^["']|["']$/g, "").slice(0, 60);
        continue;
      }
      const clean = trimmed
        .replace(/^\s*(?:[-*•]|\d+[.)]|\[[^\]]+\]|(?:Hook|CTA|Myth|Fact|Proof|Conclusion|Step\s*\d+|Sc[eè]ne\s*\d+)\s*:)\s*/i, "")
        .trim();
      if (clean && clean.length > 3 && !clean.startsWith("```")) {
        lines.push(clean);
      }
    }
    return { hookBadge, lines };
  }

  async function callPollinationsDirect(messages, signal) {
    const r2 = await fetch("https://text.pollinations.ai/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify({
        messages,
        model: "openai",
        private: true
      })
    });
    if (!r2.ok) throw new Error(`Pollinations HTTP ${r2.status}`);
    return (await r2.text()).trim();
  }

  async function generateAiHookOnly() {
    if (!els.generateAiHookBtn) return;
    const orig = els.generateAiHookBtn.textContent;
    els.generateAiHookBtn.disabled = true;
    els.generateAiHookBtn.textContent = "⏳...";
    try {
      let hookBadge = "";
      try {
        const resp = await fetch(window.getApiUrl("/api/generate_script"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            langue: state.langue,
            sujet: state.sujet,
            public_cible: state.publicCible,
            structure_title: state.structure.title,
            structure_flow: state.structure.flow,
            hook_only: true
          })
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data.ok && data.hookBadge) hookBadge = data.hookBadge;
        }
      } catch {}

      if (!hookBadge) {
        const raw = await callPollinationsDirect([
          {
            role: "system",
            content:
              "Write ONLY one catchy 3 to 6 word top banner hook (with 1 relevant emoji) for a respectful Da'wah TikTok video in the requested language. Return ONLY the banner text."
          },
          {
            role: "user",
            content: `Language: ${state.langue}\nTopic: ${state.sujet}\nAudience: ${state.publicCible}\nStructure: ${state.structure.title}`
          }
        ]);
        hookBadge = raw.split(/\r?\n/)[0].replace(/^(?:HOOK|BANDEAU)\s*:\s*/i, "").replace(/^["']|["']$/g, "").trim().slice(0, 60);
      }

      if (hookBadge) {
        els.studioHookBadge.value = hookBadge;
        window.TikTokStudio.renderFrame(0);
        showToast("✨ Bandeau haut (Hook / Sujet) régénéré par IA !");
      }
    } catch (err) {
      console.warn("AI hook error:", err);
      showToast("⚠️ Impossible de régénérer le bandeau haut pour le moment.");
    } finally {
      els.generateAiHookBtn.disabled = false;
      els.generateAiHookBtn.textContent = orig;
    }
  }

  async function generateAiScriptInApp({ auto = false } = {}) {
    const seq = ++aiGenSeq;
    if (aiAbortController) {
      try { aiAbortController.abort(); } catch {}
    }
    aiAbortController = typeof AbortController !== "undefined" ? new AbortController() : null;
    const signal = aiAbortController ? aiAbortController.signal : undefined;

    const origBtnText = els.studioAiGenerateScriptBtn ? els.studioAiGenerateScriptBtn.textContent : "";
    if (els.studioAiGenerateScriptBtn && !auto) {
      els.studioAiGenerateScriptBtn.disabled = true;
      els.studioAiGenerateScriptBtn.textContent = "⏳ Rédaction IA (≥ 90s)...";
    }
    setAiStatus("⏳ Génération IA du texte (≥ 90s) & bandeau haut...");

    try {
      let lines = null;
      let hookBadge = "";

      try {
        const resp = await fetch(window.getApiUrl("/api/generate_script"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal,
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
            hookBadge = (data.hookBadge || "").trim();
          }
        }
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }

      if (seq !== aiGenSeq) return;

      // Repli direct CORS Pollinations (compatible mode statique sans server.py)
      if (!lines) {
        const sysPrompt =
          "You are an expert respectful Da'wah TikTok scriptwriter. " +
          "Your script MUST be LONG enough to last AT LEAST 90 to 110 seconds when spoken aloud (22 to 28 spoken sentences, at least 260 to 330 words — or 480+ characters for Chinese/Japanese/Korean). " +
          "Output EXACTLY:\n" +
          "HOOK: <short 3 to 6 word catchy top banner hook in the requested language with 1 emoji>\n" +
          "---\n" +
          "<22 to 28 spoken sentences, ONE per line, no scene numbers, no labels, no emojis in script lines. End with a warm invitation to follow and send a message.>";
        const usrPrompt =
          `Language: ${state.langue}\n` +
          `Topic (translate/adapt deeply into ${state.langue}): ${state.sujet}\n` +
          `Audience: ${state.publicCible}\n` +
          `Structure: ${state.structure.title} (${state.structure.flow})`;

        const raw = await callPollinationsDirect(
          [{ role: "system", content: sysPrompt }, { role: "user", content: usrPrompt }],
          signal
        );
        if (seq !== aiGenSeq) return;

        const parsed = parseHookAndLinesClient(raw);
        hookBadge = parsed.hookBadge || hookBadge;
        lines = parsed.lines;

        if (lines.length > 0 && window.ScriptEngine.estimateSpeechSeconds(lines, state.langue) < 90) {
          try {
            const extRaw = await callPollinationsDirect(
              [
                { role: "system", content: sysPrompt },
                { role: "user", content: usrPrompt },
                { role: "assistant", content: raw },
                {
                  role: "user",
                  content: `Write 10 to 14 MORE detailed spoken sentences in ${state.langue} continuing this exact script so the spoken video lasts at least 95 seconds, ending with a warm follow & DM invitation. Return ONLY the new sentences, one per line.`
                }
              ],
              signal
            );
            if (seq !== aiGenSeq) return;
            const extParsed = parseHookAndLinesClient(extRaw);
            if (extParsed.lines.length > 0) {
              lines = [...lines, ...extParsed.lines];
            }
          } catch {}
        }
      }

      if (seq !== aiGenSeq) return;
      if (!lines || lines.length === 0) {
        throw new Error("Réponse IA vide");
      }

      const cleanLines = lines.slice(0, 34);
      state.userEditedStudioScript = false;
      els.studioScriptInput.value = cleanLines.join("\n");
      if (hookBadge) {
        els.studioHookBadge.value = hookBadge;
      }
      const packFallback = window.ScriptEngine.generateAutomaticScript({
        langue: state.langue,
        sujet: state.sujet,
        publicCible: state.publicCible,
        structure: state.structure
      });
      if (!hookBadge) {
        els.studioHookBadge.value = packFallback.hookBadge;
      }
      els.studioCtaText.value = packFallback.ctaText;
      updateCaptionAndHashtags();
      updateScriptLiveMeta();

      window.TikTokStudio.clearTtsAudio();
      window.TikTokStudio.renderFrame(0);
      const estSec = Math.round(window.ScriptEngine.estimateSpeechSeconds(cleanLines, state.langue));
      setAiStatus(`✅ Script IA prêt (~${estSec}s • ${cleanLines.length} scènes)`);
      await translateCurrentScriptToArabic(true);
      saveDraft();
      if (!auto) {
        showToast(`✨ Script IA (~${estSec}s) et bandeau haut générés !`);
      }
    } catch (err) {
      if (err && err.name === "AbortError") return;
      if (seq !== aiGenSeq) return;
      console.warn("AI script fallback:", err);
      state.userEditedStudioScript = false;
      const fb = applyAutoScriptToStudio(true);
      setAiStatus(`⚠️ Modèle local (~${fb ? fb.estimatedSeconds : 92}s • hors-ligne)`);
      if (!auto) {
        showToast("⚠️ IA occupée — texte long structuré (≥ 90s) généré.");
      }
    } finally {
      if (els.studioAiGenerateScriptBtn && !auto) {
        els.studioAiGenerateScriptBtn.disabled = false;
        els.studioAiGenerateScriptBtn.textContent = origBtnText || "✨ Régénérer par IA (≥ 90s)";
      }
    }
  }

  function scheduleAutoAiGeneration(delayMs = 250) {
    clearTimeout(autoAiDebounceTimer);
    // Mettre à jour immédiatement les métadonnées locales + aperçu avant la réponse IA
    applyAutoScriptToStudio(true);
    autoAiDebounceTimer = setTimeout(() => {
      generateAiScriptInApp({ auto: true });
    }, delayMs);
  }

  // Traduit en arabe par lots rapides le texte de "Texte de la vidéo"
  async function translateCurrentScriptToArabic(silent = false) {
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
      const translateBatch = async (batchLines) => {
        const joined = batchLines.join("\n");
        try {
          const gtxUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ar&dt=t&q=${encodeURIComponent(joined)}`;
          const r = await fetch(gtxUrl);
          if (!r.ok) throw new Error("gtx fail");
          const payload = await r.json();
          const fullTranslated = (payload[0] || []).map((seg) => seg[0] || "").join("");
          const splitRes = fullTranslated.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
          if (splitRes.length === batchLines.length) {
            return splitRes;
          }
          // Repli ligne par ligne si le découpage diffère
          if (batchLines.length > 1) {
            const perLine = [];
            for (const single of batchLines) {
              const rS = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ar&dt=t&q=${encodeURIComponent(single)}`);
              const pS = await rS.json();
              perLine.push((pS[0] || []).map((seg) => seg[0] || "").join(""));
            }
            return perLine;
          }
          return [fullTranslated];
        } catch {
          const r2 = await fetch(window.getApiUrl("/api/translate"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lines: batchLines })
          });
          const d2 = await r2.json();
          return d2.translated || batchLines;
        }
      };

      const translatedLines = [];
      let currentBatch = [];
      let currentLen = 0;
      for (const line of lines) {
        if (currentBatch.length > 0 && (currentLen + line.length > 750 || currentBatch.length >= 8)) {
          translatedLines.push(...(await translateBatch(currentBatch)));
          currentBatch = [];
          currentLen = 0;
        }
        currentBatch.push(line);
        currentLen += line.length + 1;
      }
      if (currentBatch.length > 0) {
        translatedLines.push(...(await translateBatch(currentBatch)));
      }

      els.arabicTranslationOutput.value = translatedLines.join("\n");
      if (!silent) showToast("Traduction en arabe mise à jour !");
    } catch (err) {
      console.error(err);
      if (!silent) showToast("Impossible de traduire automatiquement pour le moment.");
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
        : item.provider === "openverse"
        ? `<span style="font-size:0.7em;opacity:0.75;">🔓 Openverse</span>`
        : item.provider === "upload"
        ? `<span style="font-size:0.7em;opacity:0.75;">📁 Local</span>`
        : `<span style="font-size:0.7em;opacity:0.75;">🌐 IA</span>`;
      const canRegenSingle = item.provider !== "upload" && !isStockImage(item);
      card.innerHTML = `
        <img src="${escapeHtml(item.url)}" alt="Image ${idx + 1}" />
        <span>${results.length === 1 ? "Globale" : `Image ${idx + 1}`} ${providerBadge}</span>
        <div class="ai-thumb-actions">
          <button type="button" class="ai-thumb-btn" data-move-left="${idx}" title="Déplacer à gauche">←</button>
          <button type="button" class="ai-thumb-btn" data-move-right="${idx}" title="Déplacer à droite">→</button>
          ${canRegenSingle ? `<button type="button" class="ai-thumb-btn" data-regen-img="${idx}" title="Régénérer uniquement cette image">🔄</button>` : ""}
          <button type="button" class="ai-thumb-btn" data-i2v="${idx}" title="Animer cette image en Vidéo IA (I2V)">🎬</button>
          <button type="button" class="ai-thumb-btn danger" data-remove-img="${idx}" title="Supprimer cette image">✕</button>
        </div>
      `;
      const regenBtn = card.querySelector("[data-regen-img]");
      if (regenBtn) {
        regenBtn.addEventListener("click", async () => {
          regenBtn.disabled = true;
          regenBtn.textContent = "⏳";
          try {
            const newItem = await window.TikTokStudio.regenerateSingleAiImage(item.prompt || state.sujet);
            const arr = [...window.TikTokStudio.getAiImages()];
            arr[idx] = newItem;
            window.TikTokStudio.setAiImages(arr);
            renderAiImagesThumbnails(arr);
            showToast(`🔄 Image ${idx + 1} régénérée !`);
          } catch (err) {
            showToast(`Erreur régénération : ${err.message}`);
            regenBtn.disabled = false;
            regenBtn.textContent = "🔄";
          }
        });
      }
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
          const videoEntry = await window.TikTokStudio.animateImageToVideo(item, state.sujet, (msg) => {
            if (els.exportProgressBox && !els.exportProgressBox.classList.contains("hidden")) {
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

  let pexelsAttempt = 0;
  let wikimediaAttempt = 0;
  let lastStockBatchIds = [];
  const seenStockIds = new Set();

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
      provider: "pexels",
      thumb_url: `https://images.pexels.com/photos/${pid}/pexels-photo-${pid}.jpeg?auto=compress&cs=tinysrgb&w=400`,
      preview_url: `https://images.pexels.com/photos/${pid}/pexels-photo-${pid}.jpeg?auto=compress&cs=tinysrgb&w=720`,
      cdn_preview_url: `https://images.pexels.com/photos/${pid}/pexels-photo-${pid}.jpeg?auto=compress&cs=tinysrgb&w=720`,
      download_url: window.getApiUrl(`/api/pexels/download?id=${pid}&w=1080&download=1`),
      cdn_download_url: `https://images.pexels.com/photos/${pid}/pexels-photo-${pid}.jpeg?auto=compress&cs=tinysrgb&w=1080`
    };
  }

  function isPexelsAltSafeClient(altText) {
    return !/\b(person|people|human|humans|man|men|woman|women|girl|boy|child|children|baby|crowd|portrait|face|hand|hands|silhouette|animal|animals|bird|birds|dog|cat|horse|camel|eagle|dove|pigeon|seagull|fish|butterfly|insect|wildlife|sheep|cow|lion)\b/i.test(altText || "");
  }

  function getCuratedPexelsFallback(category, excludeSet = seenStockIds, count = 8) {
    const cat = (category || "monotheism").toLowerCase();
    const lastSet = new Set(lastStockBatchIds);
    const unseenCat = shuffleArray(PEXELS_CURATED_FALLBACK.filter((x) => x.categories.includes(cat) && !excludeSet.has(x.id)));
    const unseenOther = shuffleArray(PEXELS_CURATED_FALLBACK.filter((x) => !x.categories.includes(cat) && !excludeSet.has(x.id)));
    const notInLast = shuffleArray(PEXELS_CURATED_FALLBACK.filter((x) => excludeSet.has(x.id) && !lastSet.has(x.id)));
    const remaining = shuffleArray(PEXELS_CURATED_FALLBACK.filter((x) => lastSet.has(x.id)));
    return [...unseenCat, ...unseenOther, ...notInLast, ...remaining]
      .slice(0, count)
      .map((x) => buildPexelsPhotoObj(x.id, x.title));
  }

  const CATEGORY_VISUAL_QUERIES = {
    quran: [
      "mosque architecture golden light",
      "arabic calligraphy illuminated manuscript",
      "historic mosque interior arches",
      "ancient leather book lantern",
      "islamic geometric tilework dome",
      "library antique manuscript sunlight",
      "ottoman mosque courtyard marble",
      "crescent moon twilight sky"
    ],
    jesus: [
      "jerusalem old city stone courtyard",
      "olive trees sunrise golden hills",
      "historic stone arches sunlight",
      "desert mountains starry night",
      "ancient olive grove dawn mist",
      "mediterranean limestone courtyard",
      "quiet stone sanctuary light",
      "ancient parchment scroll candle"
    ],
    mary: [
      "white lilies morning light garden",
      "stained glass sunlight stone arch",
      "misty hills cypress trees dawn",
      "lantern historic courtyard twilight",
      "white blossom tranquil garden",
      "serene stone fountain courtyard",
      "golden sunrise peaceful valley",
      "soft light historic archway"
    ],
    monotheism: [
      "milky way desert night sky",
      "mountain sunrise golden clouds",
      "calm ocean horizon sunset",
      "mosque courtyard sunbeams arches",
      "sahara sand dunes twilight",
      "starry sky desert canyon",
      "alpine lake sunrise reflection",
      "dramatic light rays clouds"
    ],
    justice: [
      "symmetrical marble arches sunlight",
      "calm mountain lake reflection",
      "sunlit garden stone doorway",
      "glowing lantern stone terrace",
      "historic courtyard fountain light",
      "golden hour forest sunbeams",
      "tranquil river valley dawn",
      "islamic arch shadow geometry"
    ],
    converts: [
      "open antique book brass lantern",
      "misty cypress path morning light",
      "historic wooden library window",
      "desert oasis sunset palm trees",
      "candlelight open ancient book",
      "sunrise mountain trail mist",
      "quiet arched reading hall",
      "lantern warm light twilight"
    ]
  };

  function buildPexelsQueryForCategory(cat) {
    const bank = CATEGORY_VISUAL_QUERIES[cat] || CATEGORY_VISUAL_QUERIES.monotheism;
    return bank[0];
  }

  async function refreshPexelsQueryFromSubject() {
    if (!els.pexelsQueryInput) return;
    pexelsAttempt = 0;
    wikimediaAttempt = 0;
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

  // ===== Banque de photos libres (Pexels + Wikimedia Commons sans répétition) =====
  const STOCK_PROVIDERS = ["pexels", "wikimedia", "openverse"];
  const isStockImage = (x) => Boolean(x && STOCK_PROVIDERS.includes(x.provider));
  const STOCK_TITLE_BLACKLIST = /\b(logo|map|flag|coat of arms|diagram|icon|stamp|poster|coin|banknote|screenshot|statue|painting|sculpture|drawing|illustration)\b/i;
  const WIKIMEDIA_SORT_MODES = ["relevance", "create_timestamp_desc", "last_edit_desc", "incoming_links_desc", "just_match"];

  function stripHtml(s) {
    return String(s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }

  function uniqueQueries(list) {
    const seen = new Set();
    return list
      .map((q) => (q || "").trim())
      .filter((q) => q && !seen.has(q.toLowerCase()) && seen.add(q.toLowerCase()));
  }

  function stockQueryVariants(query, category, attemptSeed = 0) {
    const words = (query || "").split(/\s+/).filter(Boolean);
    const catBank = CATEGORY_VISUAL_QUERIES[category] || CATEGORY_VISUAL_QUERIES.monotheism;
    const rotatedCatBank = catBank.map((_, i) => catBank[(i + attemptSeed) % catBank.length]);
    return uniqueQueries([
      query,
      words.slice(0, 3).join(" "),
      words.slice(0, 2).join(" "),
      ...rotatedCatBank
    ]);
  }

  function normalizeStockPhoto(rawPhoto, sourceLabel) {
    const id = String(rawPhoto.id || "");
    let provider = rawPhoto.provider || sourceLabel || "pexels";
    if (id.startsWith("wm-")) provider = "wikimedia";
    else if (id.startsWith("ov-")) provider = "openverse";
    else if (provider !== "wikimedia" && provider !== "openverse") provider = "pexels";
    if (provider === "pexels") {
      return { ...buildPexelsPhotoObj(id, rawPhoto.title), ...rawPhoto, provider };
    }
    return { ...rawPhoto, provider };
  }

  function toProxyImageUrl(remoteUrl) {
    if (!state.serverAvailable || !remoteUrl || !/^https:\/\//i.test(remoteUrl)) return null;
    return window.getApiUrl(`/api/image_proxy?url=${encodeURIComponent(remoteUrl)}`);
  }

  function loadExternalImageElement(photo) {
    const id = String(photo.id || "");
    const provider = photo.provider || (id.startsWith("wm-") ? "wikimedia" : "pexels");
    const directCandidates = [];
    if (provider === "pexels") {
      directCandidates.push(
        photo.cdn_preview_url || `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=720`
      );
      if (photo.preview_url) directCandidates.push(photo.preview_url);
    } else {
      directCandidates.push(photo.preview_url, photo.thumb_url, photo.download_url);
    }

    const candidates = [];
    for (const u of directCandidates.filter(Boolean)) {
      candidates.push(u);
      const proxied = toProxyImageUrl(u);
      if (proxied) candidates.push(proxied);
    }
    const urls = [...new Set(candidates)];

    const trySrc = (url) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        const timer = setTimeout(() => reject(new Error("Timeout chargement image")), 22000);
        img.onload = () => {
          clearTimeout(timer);
          if (img.naturalWidth < 100 || img.naturalHeight < 100) {
            return reject(new Error("Image invalide"));
          }
          resolve({
            img,
            url,
            prompt: photo.title || `Photo #${id}`,
            seed: Number(id.replace(/\D/g, "")) || 0,
            provider
          });
        };
        img.onerror = () => {
          clearTimeout(timer);
          reject(new Error("Impossible de charger l'image"));
        };
        img.src = url;
      });

    return urls
      .reduce((p, url) => p.catch(() => trySrc(url)), Promise.reject(new Error("start")))
      .catch(() => {
        throw new Error("Impossible de charger la photo (source indisponible ou bloquée)");
      });
  }

  function loadPexelsImageElement(photo) {
    return loadExternalImageElement(photo);
  }

  async function downloadPexelsPhotoToDisk(photo, btnEl) {
    const id = String(photo.id || "");
    const provider = photo.provider || "pexels";
    const rawUrls =
      provider === "pexels"
        ? [
            photo.cdn_download_url || `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1080`,
            photo.download_url
          ]
        : [photo.download_url, photo.preview_url, photo.thumb_url];
    const urls = [];
    for (const u of rawUrls.filter(Boolean)) {
      urls.push(u);
      const proxied = toProxyImageUrl(u);
      if (proxied) urls.push(proxied);
    }
    const origText = btnEl ? btnEl.textContent : "";
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = "⏳...";
    }
    try {
      let blob = null;
      for (const u of [...new Set(urls)]) {
        try {
          const resp = await fetch(u);
          if (resp.ok) {
            blob = await resp.blob();
            break;
          }
        } catch {}
      }
      if (!blob) {
        if (photo.page_url) {
          window.open(photo.page_url, "_blank", "noopener,noreferrer");
          showToast("Téléchargement direct bloqué : page de la photo ouverte dans un nouvel onglet.");
          return;
        }
        throw new Error("source indisponible");
      }
      const ext = /png/.test(blob.type) ? "png" : /webp/.test(blob.type) ? "webp" : "jpg";
      triggerBlobDownload(blob, `${provider}-${id.replace(/[^a-z0-9-]/gi, "")}.${ext}`);
      showToast(`⬇ Image #${id} téléchargée !${provider !== "pexels" ? " Vérifiez sa licence (infos au survol du titre)." : ""}`);
    } catch (err) {
      showToast(`Erreur téléchargement : ${err.message}`);
    } finally {
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.textContent = origText;
      }
    }
  }

  function renderPexelsPhotos(photos, sourceLabel) {
    if (!els.pexelsResultsStrip) return;
    els.pexelsResultsStrip.innerHTML = "";
    const emptyHtml = `<p class="muted small-note" style="margin:0;">Aucune photo trouvée (sans humains/animaux). Essayez d'autres mots-clés en anglais ou cliquez sur « 🌐 Wikimedia ».</p>`;
    if (!photos || photos.length === 0) {
      els.pexelsResultsStrip.innerHTML = emptyHtml;
      return;
    }
    photos.forEach((rawPhoto) => {
      const photo = normalizeStockPhoto(rawPhoto, sourceLabel);
      const icon = photo.provider === "wikimedia" ? "🌐" : "📷";
      const thumbSrc = /^https?:/i.test(photo.thumb_url || "")
        ? photo.thumb_url
        : `https://images.pexels.com/photos/${photo.id}/pexels-photo-${photo.id}.jpeg?auto=compress&cs=tinysrgb&w=400`;
      const tip = [photo.title, photo.credit].filter(Boolean).join(" — ");
      const card = document.createElement("div");
      card.className = "pexels-card";
      card.innerHTML = `
        <img src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(photo.title)}" loading="lazy" crossorigin="anonymous" />
        <div class="pexels-card-title" title="${escapeHtml(tip)}">${icon} ${escapeHtml(photo.title)}</div>
        <div class="pexels-card-actions">
          <button type="button" class="btn btn-secondary" data-dl-pexels="${escapeHtml(photo.id)}" title="Télécharger cette image sur votre ordinateur">⬇ Télécharger</button>
          <button type="button" class="btn btn-primary" data-use-pexels="${escapeHtml(photo.id)}" title="Utiliser cette image dans la vidéo">🎬 Utiliser</button>
        </div>
      `;
      const imgEl = card.querySelector("img");
      let triedProxy = false;
      imgEl.addEventListener("error", () => {
        if (!triedProxy) {
          const proxied = toProxyImageUrl(thumbSrc);
          if (proxied) {
            triedProxy = true;
            imgEl.src = proxied;
            return;
          }
        }
        card.remove();
        if (!els.pexelsResultsStrip.querySelector(".pexels-card")) {
          els.pexelsResultsStrip.innerHTML = emptyHtml;
        }
      });
      const dlBtn = card.querySelector("[data-dl-pexels]");
      dlBtn.addEventListener("click", () => downloadPexelsPhotoToDisk(photo, dlBtn));

      card.querySelector("[data-use-pexels]").addEventListener("click", async () => {
        try {
          if (els.studioVisualMode.value !== "pexels") {
            els.studioVisualMode.value = "pexels";
            syncUploadPanel();
          }
          const loaded = await loadExternalImageElement(photo);
          const existing = window.TikTokStudio.getAiImages().filter(isStockImage);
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

  // --- Sources de photos ---
  async function fetchPexelsApiPhotos(query, apiKey, page) {
    const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&orientation=portrait&per_page=30&page=${page}`;
    let data = null;
    try {
      const resp = await fetch(url, { headers: { Authorization: apiKey } });
      if (resp.status === 401 || resp.status === 403) throw new Error("Clé API Pexels refusée (vérifiez la clé)");
      if (resp.status === 429) throw new Error("Limite Pexels atteinte (réessayez plus tard)");
      if (!resp.ok) throw new Error(`Pexels HTTP ${resp.status}`);
      data = await resp.json();
    } catch (err) {
      if (/Clé API|Limite Pexels/.test(err.message)) throw err;
      const r2 = await fetch(window.getApiUrl("/api/pexels/search"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, category: "monotheism", api_key: apiKey, page, exclude_ids: [...seenStockIds] })
      });
      if (!r2.ok) throw err;
      const d2 = await r2.json();
      if (d2.source !== "pexels-api") throw err;
      return (d2.photos || []).map((p) => ({ ...p, provider: "pexels" }));
    }
    return (data.photos || [])
      .filter((p) => isPexelsAltSafeClient(p.alt || ""))
      .map((p) => {
        const pid = String(p.id);
        const src = p.src || {};
        return {
          id: pid,
          title: (p.alt || `Pexels #${pid}`).slice(0, 60),
          provider: "pexels",
          thumb_url: src.medium || src.small,
          preview_url: src.portrait || src.large,
          cdn_preview_url: src.portrait || src.large,
          download_url: src.large2x || src.original,
          cdn_download_url: src.large2x || src.original,
          page_url: p.url,
          credit: p.photographer ? `Photo : ${p.photographer} (Pexels)` : "Pexels"
        };
      });
  }

  async function fetchWikimediaPhotos(query, page = 1, limit = 15, sortMode = "relevance") {
    const offset = (Math.max(1, page) - 1) * 20;
    const sortParam = WIKIMEDIA_SORT_MODES.includes(sortMode) ? sortMode : "relevance";
    const url =
      "https://commons.wikimedia.org/w/api.php?origin=*&action=query&generator=search&gsrnamespace=6" +
      `&gsrsearch=${encodeURIComponent(query + " filetype:bitmap")}&gsrsort=${encodeURIComponent(sortParam)}&gsrlimit=25&gsroffset=${offset}` +
      "&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=1080&format=json";
    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`Wikimedia HTTP ${resp.status}`);
      const data = await resp.json();
      const pages = (data.query && data.query.pages) || {};
      return Object.entries(pages)
        .sort((a, b) => (a[1].index || 0) - (b[1].index || 0))
        .map(([pid, p]) => {
          const info = (p.imageinfo && p.imageinfo[0]) || {};
          if (!["image/jpeg", "image/png", "image/webp"].includes((info.mime || "").toLowerCase())) return null;
          if ((info.width || 0) < 700 || (info.height || 0) < 500) return null;
          const meta = info.extmetadata || {};
          const title = (p.title || "").replace(/^File:/, "").replace(/\.[a-z0-9]{2,5}$/i, "");
          const desc = stripHtml(meta.ImageDescription && meta.ImageDescription.value).slice(0, 200);
          const text = `${title} ${desc}`;
          if (!isPexelsAltSafeClient(text) || STOCK_TITLE_BLACKLIST.test(text)) return null;
          const preview = info.thumburl || info.url;
          if (!preview) return null;
          const thumb = preview.includes("/thumb/") ? preview.replace(/\/\d+px-/, "/480px-") : preview;
          const artist = stripHtml(meta.Artist && meta.Artist.value).slice(0, 50);
          const lic = stripHtml(meta.LicenseShortName && meta.LicenseShortName.value);
          return {
            id: `wm-${pid}`,
            title: title.slice(0, 60),
            provider: "wikimedia",
            thumb_url: thumb,
            preview_url: preview,
            download_url: preview,
            page_url: info.descriptionurl || info.url,
            credit: ["Wikimedia Commons", artist, lic].filter(Boolean).join(" • ")
          };
        })
        .filter(Boolean)
        .slice(0, limit);
    } catch (directErr) {
      if (!state.serverAvailable) throw directErr;
      const r2 = await fetch(window.getApiUrl("/api/wikimedia/search"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, limit, page, sort: sortParam, exclude_ids: [...seenStockIds] })
      });
      if (!r2.ok) throw directErr;
      const d2 = await r2.json();
      return d2.photos || [];
    }
  }

  // Recherche multi-tri & multi-requêtes sur Wikimedia en excluant les IDs déjà affichés
  async function searchDiverseWikimedia(query, category, attemptNum, desiredCount = 9) {
    const variants = stockQueryVariants(query, category, attemptNum);
    const sortOrder = WIKIMEDIA_SORT_MODES[attemptNum % WIKIMEDIA_SORT_MODES.length];
    const altSort = WIKIMEDIA_SORT_MODES[(attemptNum + 2) % WIKIMEDIA_SORT_MODES.length];
    const pageNum = Math.floor(attemptNum / WIKIMEDIA_SORT_MODES.length) % 3 + 1;

    const collected = [];
    const lastSet = new Set(lastStockBatchIds);

    for (let i = 0; i < variants.length; i++) {
      const q = variants[i];
      const sortToUse = i % 2 === 0 ? sortOrder : altSort;
      const tryPages = pageNum > 1 ? [pageNum, 1] : [1, 2];
      for (const pg of tryPages) {
        try {
          const batch = await fetchWikimediaPhotos(q, pg, 18, sortToUse);
          for (const p of batch) {
            if (!seenStockIds.has(p.id) && !lastSet.has(p.id) && !collected.some((c) => c.id === p.id)) {
              collected.push(p);
            }
          }
          if (collected.length >= desiredCount) {
            return shuffleArray(collected).slice(0, desiredCount);
          }
        } catch {}
      }
    }

    // Si tout a été vu après de très nombreuses régénérations, réinitialiser l'historique des IDs vus sauf le dernier lot
    if (collected.length < 3 && seenStockIds.size > 40) {
      seenStockIds.clear();
      lastStockBatchIds.forEach((id) => seenStockIds.add(id));
      for (const q of variants.slice(0, 4)) {
        try {
          const batch = await fetchWikimediaPhotos(q, 1, 15, altSort);
          for (const p of batch) {
            if (!lastSet.has(p.id) && !collected.some((c) => c.id === p.id)) {
              collected.push(p);
            }
          }
          if (collected.length >= desiredCount) break;
        } catch {}
      }
    }

    return shuffleArray(collected).slice(0, desiredCount);
  }

  async function searchWikimediaNow() {
    if (!els.pexelsQueryInput || !els.pexelsResultsStrip) return [];
    const category = window.ScriptEngine.detectTopicCategory(state.sujet);
    const query = els.pexelsQueryInput.value.trim() || buildPexelsQueryForCategory(category);
    if (els.wikimediaSearchBtn) {
      els.wikimediaSearchBtn.disabled = true;
      els.wikimediaSearchBtn.textContent = "⏳...";
    }
    try {
      wikimediaAttempt += 1;
      const photos = await searchDiverseWikimedia(query, category, wikimediaAttempt, 10);
      lastStockBatchIds = photos.map((p) => String(p.id));
      lastStockBatchIds.forEach((id) => seenStockIds.add(id));
      renderPexelsPhotos(photos, "wikimedia");
      showToast(
        photos.length > 0
          ? `🌐 ${photos.length} nouvelle(s) photo(s) Wikimedia Commons !`
          : "Aucune photo Wikimedia trouvée (ou service injoignable) — essayez d'autres mots-clés en anglais."
      );
      return photos;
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
    const category = window.ScriptEngine.detectTopicCategory(state.sujet);
    const query = els.pexelsQueryInput.value.trim() || buildPexelsQueryForCategory(category);
    const apiKey = els.pexelsApiKeyInput ? els.pexelsApiKeyInput.value.trim() : "";
    if (els.pexelsExternalLink) {
      els.pexelsExternalLink.href = `https://www.pexels.com/search/${encodeURIComponent(query)}/`;
    }
    if (els.pexelsSearchBtn) {
      els.pexelsSearchBtn.disabled = true;
      els.pexelsSearchBtn.textContent = "⏳ Recherche...";
    }
    try {
      pexelsAttempt += 1;
      const lastSet = new Set(lastStockBatchIds);
      let photos = [];
      let source = "mixed";

      // 1. Vraie recherche Pexels si une clé API gratuite est fournie
      if (apiKey) {
        const variants = stockQueryVariants(query, category, pexelsAttempt);
        const targetPage = ((pexelsAttempt - 1) % 6) + 1;
        for (const q of variants.slice(0, 4)) {
          try {
            const found = await fetchPexelsApiPhotos(q, apiKey, targetPage);
            const fresh = found.filter((p) => !seenStockIds.has(String(p.id)) && !lastSet.has(String(p.id)));
            const pick = fresh.length >= 3 ? fresh : found.filter((p) => !lastSet.has(String(p.id)));
            if (pick.length > 0) {
              photos = shuffleArray(pick).slice(0, 10);
              source = "pexels-api";
              break;
            }
          } catch (err) {
            showToast(`⚠️ ${err.message} — banque libre utilisée à la place.`);
            break;
          }
        }
      }

      // 2. Sans clé (ou en complément) : Wikimedia Commons multi-tris + photos Pexels non vues
      if (photos.length === 0) {
        let wmPhotos = [];
        try {
          wmPhotos = await searchDiverseWikimedia(query, category, pexelsAttempt, 7);
        } catch {}
        const pexelsUnseen = getCuratedPexelsFallback(category, seenStockIds, wmPhotos.length > 0 ? 3 : 8)
          .filter((p) => !lastSet.has(String(p.id)));
        photos = shuffleArray([...wmPhotos, ...pexelsUnseen]).slice(0, 10);
        source = wmPhotos.length > 0 ? "free" : "pexels-curated";
      }

      // 3. Dernier secours si tout est vide
      if (photos.length === 0) {
        photos = getCuratedPexelsFallback(category, new Set(lastStockBatchIds), 8);
        source = "pexels-curated";
      }

      photos = photos.map((p) => normalizeStockPhoto(p));
      lastStockBatchIds = photos.map((p) => String(p.id));
      lastStockBatchIds.forEach((id) => seenStockIds.add(id));

      renderPexelsPhotos(photos);
      if (!silent) {
        const msg =
          source === "pexels-api"
            ? `📷 ${photos.length} nouvelle(s) photo(s) Pexels (lot #${pexelsAttempt}) !`
            : source === "free"
            ? `🌐 ${photos.length} nouvelle(s) photo(s) Wikimedia & Pexels (lot #${pexelsAttempt}) !`
            : `📷 ${photos.length} photo(s) Pexels sélectionnée(s) !`;
        showToast(msg);
      }
      return photos;
    } finally {
      if (els.pexelsSearchBtn) {
        els.pexelsSearchBtn.disabled = false;
        els.pexelsSearchBtn.textContent = "🔍 Chercher Pexels / Libres";
      }
    }
  }

  // Cherche des photos puis charge réellement celles qui s'affichent (par petits lots pour éviter les limites 429 Wikimedia)
  async function loadStockImagesForScenes() {
    const photos = await searchPexelsNow(true);
    const cfg = window.TikTokStudio.getConfig();
    const target = Math.max(1, Math.min(cfg.scenes.length, 10));
    const loaded = [];
    for (let i = 0; i < photos.length && loaded.length < target; i += 3) {
      const batch = photos.slice(i, i + 3);
      const settled = await Promise.allSettled(batch.map((p) => loadExternalImageElement(p)));
      for (const r of settled) {
        if (r.status === "fulfilled" && loaded.length < target) {
          loaded.push(r.value);
        }
      }
      if (loaded.length < target && i + 3 < photos.length) {
        await new Promise((r) => setTimeout(r, 150));
      }
    }
    return loaded;
  }

  async function importPexelsUrlOrId() {
    const raw = els.pexelsUrlInput ? els.pexelsUrlInput.value.trim() : "";
    if (!raw) return showToast("Collez un lien pexels.com/photo/... ou un ID numérique.");
    const m = raw.match(/(\d{4,12})\/?(?:\?.*)?$/);
    const pid = m ? m[1] : null;
    if (!pid) return showToast("Lien ou ID Pexels invalide (ex: https://www.pexels.com/photo/...-29837922/).");
    const photo = { ...buildPexelsPhotoObj(pid, `Pexels #${pid}`), provider: "pexels", page_url: `https://www.pexels.com/photo/${pid}/` };
    try {
      const loaded = await loadPexelsImageElement(photo);
      if (els.studioVisualMode.value !== "pexels") {
        els.studioVisualMode.value = "pexels";
        syncUploadPanel();
      }
      const existing = window.TikTokStudio.getAiImages().filter(isStockImage);
      const next = [...existing, loaded];
      window.TikTokStudio.setAiImages(next);
      renderAiImagesThumbnails(next);
      renderPexelsPhotos([photo]);
      els.pexelsUrlInput.value = "";
      showToast(`📷 Photo Pexels #${pid} chargée (prête pour la vidéo et le téléchargement) !`);
    } catch (err) {
      showToast(`Photo Pexels #${pid} introuvable : ${err.message}`);
    }
  }

  // Synchronise l'affichage du panneau upload et du label du bouton selon le mode
  function syncUploadPanel() {
    const mode = els.studioVisualMode.value;
    const isUpload = mode === "upload";
    const isAiVideo = mode === "ai_video";
    const isPexels = mode === "pexels";
    const isAiMulti = mode === "ai_multi";
    if (els.uploadDropZone) {
      els.uploadDropZone.classList.toggle("hidden", !isUpload);
    }
    if (els.aiImageCountSelect) {
      els.aiImageCountSelect.classList.toggle("hidden", !isAiMulti);
    }
    const title = document.querySelector(".ai-images-title");
    if (title) {
      if (isUpload) {
        title.textContent = "📁 1 ou plusieurs images depuis l'ordinateur (sans humains, animaux ni oiseaux) :";
      } else if (isAiVideo) {
        title.textContent = "🎬 Vidéo générée complètement par l'IA (sans humains, animaux, oiseaux ni musique) :";
      } else if (isPexels) {
        title.textContent = "📷 Images Pexels & Wikimedia liées au sujet (sans humains ni animaux) :";
      } else if (mode === "ai_single") {
        title.textContent = "🖼️ 1 seule image IA globale (sans humains, animaux ni oiseaux) :";
      } else {
        title.textContent = "🖼️ Plusieurs images IA (1 par scène • sans humains, animaux ni oiseaux) :";
      }
    }
    if (els.generateAiImagesBtn) {
      if (isUpload) {
        els.generateAiImagesBtn.textContent = "📁 Recharger les images";
      } else if (isAiVideo) {
        els.generateAiImagesBtn.textContent = "🎬 Générer la vidéo IA maintenant";
      } else if (isPexels) {
        els.generateAiImagesBtn.textContent = "📷 Charger de nouvelles photos (Pexels / Wiki)";
      } else if (mode === "ai_single") {
        els.generateAiImagesBtn.textContent = "🎨 Générer l'image IA maintenant";
      } else {
        els.generateAiImagesBtn.textContent = "🎨 Générer les images IA maintenant";
      }
    }
    window.TikTokStudio.setAiImages([]);
    window.TikTokStudio.clearAiVideo();
    if (isUpload) {
      els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">Sélectionnez ou glissez 1 ou plusieurs images (sans humains, animaux ni oiseaux) dans la zone ci-dessus.</p>`;
    } else if (isAiVideo) {
      els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">Cliquez sur « Générer la vidéo IA » pour créer une vidéo complète par IA (sans humains, animaux, oiseaux ni musique).</p>`;
    } else if (isPexels) {
      els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">Cliquez sur « Charger de nouvelles photos » ou sélectionnez « 🎬 Utiliser » ci-dessous.</p>`;
    } else {
      els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">Cliquez sur « Générer » pour créer vos visuels IA (sans humains, animaux ni oiseaux).</p>`;
    }
  }

  async function generateImagesNow(silent = false) {
    const modeRaw = els.studioVisualMode.value;

    // Mode photos libres (Pexels / Wikimedia) liées au sujet
    if (modeRaw === "pexels") {
      const existingStock = window.TikTokStudio.getAiImages().filter(isStockImage);
      // En mode silencieux (pendant l'export), conserver les photos déjà choisies par l'utilisateur;
      // En clic manuel ("Charger de nouvelles photos"), TOUJOURS régénérer un lot différent !
      if (existingStock.length > 0 && silent) {
        return existingStock;
      }
      els.generateAiImagesBtn.disabled = true;
      els.generateAiImagesBtn.textContent = "⏳ Chargement de nouvelles photos...";
      let loaded = [];
      try {
        loaded = await loadStockImagesForScenes();
      } catch (err) {
        console.warn("Stock photos:", err);
      }
      window.TikTokStudio.setAiImages(loaded);
      renderAiImagesThumbnails(loaded);
      els.generateAiImagesBtn.disabled = false;
      els.generateAiImagesBtn.textContent = "📷 Charger de nouvelles photos (Pexels / Wiki)";
      if (loaded.length === 0) {
        showToast("⚠️ Aucune photo n'a pu être chargée. Essayez « 🌐 Wikimedia », une clé Pexels gratuite, ou le mode « 📁 depuis mon ordinateur ».");
      } else if (!silent) {
        showToast(`📷 ${loaded.length} nouvelle(s) image(s) chargée(s) pour la vidéo !`);
      }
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
            if (els.exportProgressBox && !els.exportProgressBox.classList.contains("hidden")) {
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
            if (els.exportProgressBox && !els.exportProgressBox.classList.contains("hidden")) {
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

    // Mode 1 seule image IA ou Plusieurs images IA (plafonnées intelligemment)
    const mode = modeRaw === "ai_single" ? "single" : "multi";
    const rawCountVal = els.aiImageCountSelect ? els.aiImageCountSelect.value : "6";
    const maxImages = mode === "single" ? 1 : (rawCountVal === "all" ? cfg.scenes.length : Math.max(1, parseInt(rawCountVal, 10) || 6));
    const expectedCount = mode === "single" ? 1 : Math.min(cfg.scenes.length, maxImages);

    els.generateAiImagesBtn.disabled = true;
    els.generateAiImagesBtn.textContent = "⏳ Génération IA...";
    els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">🎨 Génération de ${expectedCount} image(s) IA (réparties sur ${cfg.scenes.length} scènes • sans humains, animaux ni oiseaux)…</p>`;

    let results = await window.TikTokStudio.generateAiImagesForScenes(
      cfg.scenes,
      state.sujet,
      mode,
      (idx, total, item, allItems) => {
        els.generateAiImagesBtn.textContent = `⏳ Image ${idx + 1}/${total}...`;
        // Affichage progressif des vignettes déjà prêtes
        const readyList = (allItems || []).filter(Boolean);
        if (readyList.length > 0) {
          window.TikTokStudio.setAiImages(readyList);
          renderAiImagesThumbnails(readyList);
        }
      },
      (statusMsg) => {
        if (!window.TikTokStudio.getAiImages().length) {
          els.aiImagesStrip.innerHTML = `<p class="muted small-note" style="margin:0;">${escapeHtml(statusMsg)}</p>`;
        }
        if (els.exportProgressBox && !els.exportProgressBox.classList.contains("hidden")) {
          els.exportStatusText.textContent = statusMsg;
        }
      },
      maxImages
    );

    // Si aucun service d'image IA ne répond, repli automatique sur des photos libres liées au sujet
    if (!results.some(Boolean)) {
      showToast("⚠️ Génération d'images IA indisponible — repli sur des photos libres (Wikimedia / Pexels).");
      try {
        const stock = await loadStockImagesForScenes();
        if (stock.length > 0) {
          results = mode === "single" ? stock.slice(0, 1) : stock;
          window.TikTokStudio.setAiImages(results);
        }
      } catch (err) {
        console.warn("Repli photos libres échoué:", err);
      }
    }
    const cleanResults = results.filter(Boolean);
    window.TikTokStudio.setAiImages(cleanResults);
    renderAiImagesThumbnails(cleanResults);
    els.generateAiImagesBtn.disabled = false;
    els.generateAiImagesBtn.textContent = mode === "single" ? "🎨 Régénérer l'image IA" : "🎨 Régénérer les images IA";
    if (!silent) {
      const fluxCount = cleanResults.filter((r) => r && r.provider === "flux-schnell").length;
      const total = cleanResults.length;
      const label = fluxCount > 0 ? `⚡ ${fluxCount} FLUX.1 + ${total - fluxCount} Pollinations` : `🌐 ${total} Pollinations`;
      showToast(`${total} image(s) IA prête(s) sans compte (sans humains/animaux) — ${label}`);
    }
    return cleanResults;
  }

  function updateLanguageContext() {
    if (state.langueObj) {
      window.TikTokStudio.setLanguageBcp47(state.langueObj.bcp47);
    }
    updateCaptionAndHashtags();
    updateScriptLiveMeta();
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
    updateLanguageContext();
  }

  function bindEvents() {
    if (els.studioVoiceSelect) {
      els.studioVoiceSelect.addEventListener("change", () => {
        window.TikTokStudio.clearTtsAudio();
      });
    }

    if (els.studioVisualMode) {
      els.studioVisualMode.addEventListener("change", () => {
        syncUploadPanel();
        window.TikTokStudio.renderFrame(0);
      });
    }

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
          const imageFiles = Array.from(dt.files).filter((f) => f.type.startsWith("image/"));
          try {
            const dT = new DataTransfer();
            imageFiles.forEach((f) => dT.items.add(f));
            els.uploadImagesInput.files = dT.files;
          } catch {}
          if (els.studioVisualMode.value !== "upload") {
            els.studioVisualMode.value = "upload";
            syncUploadPanel();
          }
          if (els.uploadImagesInput.files && els.uploadImagesInput.files.length > 0) {
            await generateImagesNow(false);
          } else if (imageFiles.length > 0) {
            const results = (await loadUploadedImages(imageFiles)).filter(Boolean);
            window.TikTokStudio.setAiImages(results);
            renderAiImagesThumbnails(results);
            showToast(`📁 ${results.length} image(s) chargée(s) !`);
          }
        }
      });
    }

    // V1 : Langue -> régénération IA automatique (texte ≥ 90s + bandeau haut)
    els.langueSelect.addEventListener("change", () => {
      state.langue = els.langueSelect.value;
      state.langueObj = DATA.langues.find((l) => l.name === state.langue) || null;
      if (els.autoLinkPublic.checked && state.langueObj) {
        state.publicCible = state.langueObj.defaultPublic;
        populatePublics();
      }
      populateVoicesForLanguage();
      state.userEditedStudioScript = false;
      updateLanguageContext();
      scheduleAutoAiGeneration(250);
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
      updateLanguageContext();
      scheduleAutoAiGeneration(200);
      showToast(`Langue définie : ${val}`);
    });

    // V3 : Public cible -> régénération IA automatique
    els.publicSelect.addEventListener("change", () => {
      state.publicCible = els.publicSelect.value;
      state.userEditedStudioScript = false;
      updateLanguageContext();
      scheduleAutoAiGeneration(250);
    });

    els.applyCustomPublicBtn.addEventListener("click", () => {
      const val = els.customPublicInput.value.trim();
      if (!val) return;
      state.publicCible = val;
      els.autoLinkPublic.checked = false;
      populatePublics();
      els.customPublicInput.value = "";
      state.userEditedStudioScript = false;
      updateLanguageContext();
      scheduleAutoAiGeneration(200);
      showToast("Public personnalisé appliqué !");
    });

    // V2 : Sujet -> régénération IA automatique + rafraîchissement banque Pexels/Wikimedia
    els.sujetSearch.addEventListener("input", () => {
      const prevSujet = state.sujet;
      populateSujets(els.sujetSearch.value);
      if (state.sujet !== prevSujet) {
        state.userEditedStudioScript = false;
        updateLanguageContext();
        scheduleAutoAiGeneration(650);
        refreshPexelsQueryFromSubject().then(() => searchPexelsNow(true)).catch(() => {});
      }
    });

    els.sujetSelect.addEventListener("change", () => {
      state.sujet = els.sujetSelect.value;
      state.userEditedStudioScript = false;
      if (els.studioVisualMode.value !== "upload") {
        window.TikTokStudio.setAiImages([]);
        window.TikTokStudio.clearAiVideo();
      }
      updateLanguageContext();
      scheduleAutoAiGeneration(250);
      refreshPexelsQueryFromSubject().then(() => searchPexelsNow(true)).catch(() => {});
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
      updateLanguageContext();
      scheduleAutoAiGeneration(200);
      refreshPexelsQueryFromSubject().then(() => searchPexelsNow(true)).catch(() => {});
      showToast("Sujet personnalisé appliqué !");
    });

    // V4 : Structure -> régénération IA automatique
    els.structureSearch.addEventListener("input", () => {
      const prevId = state.structure.id;
      populateStructures(els.structureSearch.value);
      if (state.structure.id !== prevId) {
        state.userEditedStudioScript = false;
        updateLanguageContext();
        scheduleAutoAiGeneration(650);
      }
    });

    els.structureSelect.addEventListener("change", () => {
      const id = Number(els.structureSelect.value);
      state.structure = DATA.structures.find((s) => s.id === id) || DATA.structures[0];
      renderStructureFlow();
      state.userEditedStudioScript = false;
      updateLanguageContext();
      scheduleAutoAiGeneration(250);
    });

    if (els.resetDraftBtn) {
      els.resetDraftBtn.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_DRAFT_KEY);
        state.userEditedStudioScript = false;
        scheduleAutoAiGeneration(50);
        showToast("🗑️ Brouillon réinitialisé — régénération IA en cours...");
      });
    }

    // Boutons IA (Script ≥ 90s + Bandeau Hook)
    if (els.studioAiGenerateScriptBtn) {
      els.studioAiGenerateScriptBtn.addEventListener("click", () => generateAiScriptInApp({ auto: false }));
    }
    if (els.generateAiHookBtn) {
      els.generateAiHookBtn.addEventListener("click", generateAiHookOnly);
    }

    if (els.copyCaptionBtn) {
      els.copyCaptionBtn.addEventListener("click", () => {
        const val = els.ttCaptionOutput ? els.ttCaptionOutput.value.trim() : "";
        if (!val) return showToast("Aucune légende disponible.");
        copyToClipboard(val, "Légende & Hashtags TikTok copiés !");
      });
    }

    els.translateArabicBtn.addEventListener("click", () => translateCurrentScriptToArabic(false));

    let translateTimer = null;
    els.studioScriptInput.addEventListener("input", () => {
      state.userEditedStudioScript = true;
      updateScriptLiveMeta();
      saveDraft();
      window.TikTokStudio.clearTtsAudio();
      window.TikTokStudio.renderFrame(0);
      clearTimeout(translateTimer);
      translateTimer = setTimeout(() => {
        translateCurrentScriptToArabic(true).then(saveDraft).catch(() => {});
      }, 900);
    });

    els.studioSplitBtn.addEventListener("click", () => {
      state.userEditedStudioScript = true;
      els.studioScriptInput.value = window.TikTokStudio.splitIntoShortScenes(els.studioScriptInput.value);
      updateScriptLiveMeta();
      saveDraft();
      window.TikTokStudio.clearTtsAudio();
      window.TikTokStudio.renderFrame(0);
      translateCurrentScriptToArabic(false);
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
        pexelsAttempt = 0;
        wikimediaAttempt = 0;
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
      els.studioCrossfadeToggle,
      els.studioVoiceSelect,
      els.studioVoiceRate,
      els.studioVisualMode,
      els.aiImageCountSelect
    ].filter(Boolean).forEach((el) => {
      el.addEventListener("input", () => {
        window.TikTokStudio.renderFrame(0);
        saveDraft();
      });
      el.addEventListener("change", () => {
        window.TikTokStudio.renderFrame(0);
        saveDraft();
      });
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

    const getSelectedVoiceRate = () => (els.studioVoiceRate ? els.studioVoiceRate.value : "+0%");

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
            getSelectedVoiceRate()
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
          const safeLang = state.langue.toLowerCase().replace(/[^a-z0-9]+/g, "-");
          triggerBlobDownload(blob, `cover-tiktok-${safeLang}-${Date.now()}.png`);
          showToast("🖼️ Miniature couverture TikTok (9:16 .png) téléchargée !");
        } catch (err) {
          showToast(`Erreur export miniature : ${err.message}`);
        }
      });
    }

    // Synthèse + Écoute de la voix sélectionnée (avec progression par lots)
    els.studioSpeakBtn.addEventListener("click", async () => {
      const cfg = window.TikTokStudio.getConfig();
      els.studioSpeakBtn.disabled = true;
      els.studioSpeakBtn.textContent = "⏳ Voix 0/" + cfg.scenes.length + "...";
      try {
        const res = await window.TikTokStudio.synthesizeVoiceover(
          cfg.scenes,
          els.studioVoiceSelect.value,
          getSelectedVoiceRate(),
          null,
          (done, total) => {
            els.studioSpeakBtn.textContent = `⏳ Voix ${done}/${total}...`;
          }
        );
        window.TikTokStudio.playPreview(true, 0);
        const fbNote = res.fallbackCount > 0 ? ` (${res.fallbackCount} ligne(s) en repli Google TTS)` : "";
        showToast(`Lecture vocale (${Math.round(res.duration)}s) via ${res.engine}${fbNote} !`);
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

    if (els.studioPauseBtn) {
      els.studioPauseBtn.addEventListener("click", () => {
        window.TikTokStudio.pausePreview();
      });
    }

    els.studioStopBtn.addEventListener("click", () => {
      window.TikTokStudio.stopPlayback(true);
      window.TikTokStudio.renderFrame(0);
    });

    if (els.studioSeekSlider) {
      const startDrag = () => {
        els.studioSeekSlider.dataset.dragging = "1";
      };
      const endDrag = () => {
        delete els.studioSeekSlider.dataset.dragging;
      };
      els.studioSeekSlider.addEventListener("mousedown", startDrag);
      els.studioSeekSlider.addEventListener("touchstart", startDrag, { passive: true });
      els.studioSeekSlider.addEventListener("mouseup", endDrag);
      els.studioSeekSlider.addEventListener("touchend", endDrag);
      els.studioSeekSlider.addEventListener("input", () => {
        const cfg = window.TikTokStudio.getConfig();
        const ratio = Number(els.studioSeekSlider.value) / 1000;
        window.TikTokStudio.seekTo(ratio * cfg.totalDuration);
      });
      els.studioSeekSlider.addEventListener("change", endDrag);
    }

    els.studioExportBtn.addEventListener("click", async () => {
      els.studioExportBtn.disabled = true;
      els.exportProgressBox.classList.remove("hidden");
      els.exportProgressFill.style.width = "0%";
      els.exportStatusText.textContent = "Préparation voix + visuel IA + vidéo...";

      try {
        const cfg = window.TikTokStudio.getConfig();
        if (!state.hasUploadedAudio) {
          els.exportStatusText.textContent = `Synthèse de la voix (0/${cfg.scenes.length} scènes)...`;
          const ttsRes = await window.TikTokStudio.synthesizeVoiceover(
            cfg.scenes,
            els.studioVoiceSelect.value,
            getSelectedVoiceRate(),
            null,
            (done, total) => {
              els.exportStatusText.textContent = `Synthèse de la voix (${done}/${total} scènes)...`;
            }
          );
          if (ttsRes.fallbackCount > 0) {
            showToast(`⚠️ ${ttsRes.fallbackCount} scène(s) ont utilisé le repli Google TTS.`);
          }
        }
        const vMode = els.studioVisualMode.value;
        const needsAiVideo = vMode === "ai_video" && !window.TikTokStudio.getAiVideo() && window.TikTokStudio.getAiImages().length === 0;
        const needsImages = vMode !== "ai_video" && window.TikTokStudio.getAiImages().length === 0;
        if (needsAiVideo || needsImages) {
          els.exportStatusText.textContent =
            vMode === "ai_video"
              ? "Génération de la vidéo IA complète (sans humains/animaux/musique)..."
              : "Chargement / génération des images (sans humains, animaux ni oiseaux)...";
          await generateImagesNow(true);
        }

        const result = await window.TikTokStudio.exportMp4((pct, elapsed, total) => {
          els.exportProgressFill.style.width = `${pct}%`;
          els.exportStatusText.textContent = `Encodage vidéo : ${pct}% (${elapsed.toFixed(1)}s / ${total.toFixed(1)}s)`;
        });

        const safeLang = state.langue.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const outExt = result.ext || "mp4";
        triggerBlobDownload(result.blob, `tiktok-dawah-${safeLang}-${Date.now()}.${outExt}`);

        if (result.hasAudio) {
          els.exportStatusText.textContent = `✅ Vidéo ${outExt.toUpperCase()} (${result.method}) avec son téléchargée !`;
          showToast(`Vidéo TikTok (.${outExt}) avec son téléchargée !`);
        } else {
          els.exportStatusText.textContent = `⚠️ Vidéo ${outExt.toUpperCase()} exportée SANS SON (vérifiez la voix ou server.py).`;
          showToast("⚠️ Attention : vidéo exportée sans piste audio !");
        }
      } catch (err) {
        console.error(err);
        els.exportStatusText.textContent = `Erreur : ${err.message}`;
        showToast("Erreur lors de la génération vidéo.");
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
          state.serverAvailable = true;
          state.hasFfmpeg = Boolean(data.ffmpeg);
          window.TikTokStudio.setServerCapabilities(data);
          const customBase = (localStorage.getItem("tiktok_dawah_backend_url") || "").trim();
          const ffNote = state.hasFfmpeg ? " + FFmpeg" : "";
          els.serverStatusPill.textContent = data.edge_tts
            ? (customBase ? `🟢 Serveur Render connecté (Voix + IA${ffNote})` : `🟢 Serveur actif (Voix + IA${ffNote})`)
            : `🟡 Serveur actif (Google TTS${ffNote})`;
          els.serverStatusPill.title = customBase
            ? `Connecté à ${customBase} (cliquez pour modifier)`
            : "Serveur Python actif (cliquez pour configurer une URL Render distante)";
          return;
        }
      }
    } catch {}
    state.serverAvailable = false;
    state.hasFfmpeg = false;
    window.TikTokStudio.setServerCapabilities({ ffmpeg: false });
    els.serverStatusPill.textContent = "🌐 Mode Statique (Cliquer = lier Render)";
    els.serverStatusPill.title =
      "Mode statique : cliquez ici pour coller l'URL de votre serveur Python Render (ex: https://tiktok-dawah-studio.onrender.com)";
  }

  async function init() {
    window.TikTokStudio.init(els.tiktokCanvas);
    syncAllControls();
    bindEvents();
    syncUploadPanel();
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
    await checkServerHealth();
    const hadDraft = restoreDraft();
    if (!hadDraft) {
      scheduleAutoAiGeneration(50);
    }
    refreshPexelsQueryFromSubject().then(() => searchPexelsNow(true)).catch(() => {});
    window.TikTokStudio.renderFrame(0);
  }

  init();
})();
