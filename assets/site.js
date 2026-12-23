(() => {
  "use strict";

  // Optional: set your App Store Connect Provider Token (pt) here when ready
  // to enable Apple App Analytics campaign grouping alongside ct=web_<campaign>.
  const APPLE_PROVIDER_TOKEN = "120254183";
  const META_PIXEL_ID = "1172291608527194";
  const POSTHOG_PROJECT_KEY =
    "phc_nw3E8dPiTmwmVVerziHp85xgfcKQVAuuFcrbvm7iGC3L";
  const POSTHOG_API_HOST = "https://us.i.posthog.com";
  const POSTHOG_ASSET_URL = "https://us-assets.i.posthog.com/static/array.js";

  const STORE_BASES = {
    iosEs: "https://apps.apple.com/mx/app/decr%C3%A9talo/id6776760425",
    iosEn:
      "https://apps.apple.com/us/app/decr%C3%A9talo-audio-manifestaci%C3%B3n/id6776760425",
    android: "https://play.google.com/store/apps/details?id=com.decretalo.app",
  };

  function getPageLang() {
    const lang = (document.documentElement.lang || "es").toLowerCase();
    return lang.startsWith("en") ? "en" : "es";
  }

  function buildStoreUrl(platform, campaign, lang) {
    const safeCampaign = String(campaign || "site")
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "_")
      .slice(0, 40);

    if (platform === "ios") {
      const base = lang === "en" ? STORE_BASES.iosEn : STORE_BASES.iosEs;
      const params = new URLSearchParams();
      if (APPLE_PROVIDER_TOKEN) {
        params.set("pt", APPLE_PROVIDER_TOKEN);
      }
      params.set("ct", `web_${safeCampaign}`);
      params.set("mt", "8");
      return `${base}?${params.toString()}`;
    }

    const referrer = [
      "utm_source=decretalo_web",
      "utm_medium=organic_seo",
      `utm_campaign=${safeCampaign}`,
    ].join("&");
    return `${STORE_BASES.android}&referrer=${encodeURIComponent(referrer)}`;
  }

  function decorateStoreLinks() {
    const lang = getPageLang();
    const pageCampaign = document.body?.dataset?.campaign || "site";
    const links = document.querySelectorAll("[data-store-link]");
    links.forEach((link) => {
      const platform = link.getAttribute("data-store-link");
      if (platform !== "ios" && platform !== "android") return;
      const campaign = link.getAttribute("data-campaign") || pageCampaign;
      link.setAttribute("href", buildStoreUrl(platform, campaign, lang));
    });
  }

  function initMobileNav() {
    const toggle = document.querySelector("[data-nav-toggle]");
    const links = document.querySelector("[data-nav-links]");
    if (!toggle || !links) return;

    function closeNav() {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && links.classList.contains("is-open")) {
        closeNav();
        toggle.focus();
      }
    });
  }

  function initStickyMobileBar() {
    if (document.body?.dataset?.noSticky === "true") return;
    const ua = navigator.userAgent || "";
    if (/TikTok|BytedanceWebview|Musical_ly|Aweme/i.test(ua)) return;

    try {
      if (window.sessionStorage?.getItem("decretalo_sticky_dismissed") === "1") {
        return;
      }
    } catch {
      // Ignore storage access errors in private contexts.
    }

    const lang = getPageLang();
    const campaign = document.body?.dataset?.campaign || "site";
    const isAndroid = /Android/i.test(ua);
    const isIOS =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const platform = isAndroid ? "android" : "ios";

    const rootPrefix = document.body?.dataset?.rootPrefix || "./";
    const storeHref = isAndroid || isIOS
      ? buildStoreUrl(platform, `${campaign}_sticky`, lang)
      : `${rootPrefix}${lang === "en" ? "download/" : "descargar/"}`;

    const copy =
      lang === "en"
        ? {
            subtitle: isAndroid
              ? "Free on Google Play"
              : isIOS
                ? "Free on App Store"
                : "iOS & Android",
            cta: "Download",
            close: "Dismiss download banner",
          }
        : {
            subtitle: isAndroid
              ? "Gratis en Google Play"
              : isIOS
                ? "Gratis en App Store"
                : "iOS y Android",
            cta: "Descargar",
            close: "Cerrar barra de descarga",
          };

    const bar = document.createElement("aside");
    bar.className = "sticky-download-bar";
    bar.setAttribute(
      "aria-label",
      lang === "en" ? "Download Decrétalo app" : "Descargar la app Decrétalo"
    );
    bar.innerHTML = `
      <div class="sticky-bar-brand">
        <img src="${rootPrefix}assets/decretalo-logo.png" width="36" height="36" alt="" aria-hidden="true">
        <div class="sticky-bar-copy">
          <strong>Decrétalo</strong>
          <span>${copy.subtitle}</span>
        </div>
      </div>
      <div class="sticky-bar-actions">
        <a class="sticky-bar-cta" href="${storeHref}">${copy.cta}</a>
        <button type="button" class="sticky-bar-close" aria-label="${copy.close}">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
    `;

    document.body.appendChild(bar);

    const closeBtn = bar.querySelector(".sticky-bar-close");
    let dismissed = false;

    function updateVisibility() {
      if (dismissed) return;
      const isMobile = window.matchMedia("(max-width: 720px)").matches;
      const visible = isMobile && window.scrollY > 280;
      bar.classList.toggle("is-visible", visible);
      document.body.classList.toggle("has-sticky-bar", visible);
    }

    closeBtn?.addEventListener("click", () => {
      dismissed = true;
      bar.classList.remove("is-visible");
      document.body.classList.remove("has-sticky-bar");
      try {
        window.sessionStorage?.setItem("decretalo_sticky_dismissed", "1");
      } catch {
        // Ignore storage errors.
      }
    });

    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility, { passive: true });
    updateVisibility();
  }

  function initStudioPreview() {
    const root = document.querySelector("[data-studio-preview]");
    if (!root) return;

    const lang = getPageLang();
    const rootPrefix = document.body?.dataset?.rootPrefix || "./";
    const canvas = root.querySelector("[data-studio-canvas]");
    const captionKicker = root.querySelector("[data-caption-kicker]");
    const captionText = root.querySelector("[data-caption-text]");
    const specPill = root.querySelector("[data-studio-spec]");
    const leftMeta = root.querySelector("[data-canvas-meta-left]");
    const rightMeta = root.querySelector("[data-canvas-meta-right]");
    const voiceMeter = root.querySelector("[data-meter-voice]");
    const entMeter = root.querySelector("[data-meter-entrainment]");
    const playBtn = root.querySelector("[data-studio-play]");
    const playLabel = root.querySelector("[data-studio-play-label]");
    const playIcon = root.querySelector("[data-studio-play-icon]");
    const volumeInput = root.querySelector("[data-studio-volume]");
    const audioStatus = root.querySelector("[data-studio-audio-status]");
    const studioDot = root.querySelector(".studio-dot");

    const PLAY_SVG =
      '<path d="M4.5 2.75 13 8l-8.5 5.25V2.75Z" fill="currentColor"/>';
    const STOP_SVG =
      '<rect x="3.5" y="3.5" width="9" height="9" rx="1.8" fill="currentColor"/>';

    const audioCopy =
      lang === "en"
        ? {
            play: "Play live sample",
            stop: "Stop audio",
            loading: "Loading studio audio…",
            idle: "Real Decrétalo soundbed + live Web Audio DSP",
            unsupported: "Live audio preview unavailable in this browser",
            liveByPreset: {
              ultrasonic: "Live · Theta Drift + 17.5 kHz carrier + 6 Hz Theta",
              audible: "Live · Soft Rain + 2 Hz Delta sleep bed",
              isochronic: "Live · Lunar Hum + 6 Hz Isochronic (no headphones)",
            },
          }
        : {
            play: "Escuchar muestra",
            stop: "Detener audio",
            loading: "Cargando audio de estudio…",
            idle: "Fondo real de Decrétalo + DSP en vivo",
            unsupported: "Audio en vivo no disponible en este navegador",
            liveByPreset: {
              ultrasonic: "En vivo · Theta Drift + portadora 17.5 kHz + 6 Hz",
              audible: "En vivo · Soft Rain + base Delta 2 Hz",
              isochronic: "En vivo · Lunar Hum + pulso 6 Hz (sin audífonos)",
            },
          };

    const scripts =
      lang === "en"
        ? {
            affirmations: {
              kicker: "Synced captions · Affirmations",
              segments: [
                "My voice is calm, clear, and certain. ",
                "Every opportunity aligns effortlessly with my goals. ",
                "I live with ease, focus, and steady abundance.",
              ],
            },
            future: {
              kicker: "Synced captions · Future Self memory",
              segments: [
                "I wake up in the home I once pictured so clearly. ",
                "Looking back, I smile at how naturally everything unfolded. ",
                "This calm certainty is simply my normal life now.",
              ],
            },
          }
        : {
            affirmations: {
              kicker: "Texto sincronizado · Afirmaciones",
              segments: [
                "Mi voz transmite calma, enfoque y certeza. ",
                "Cada oportunidad se alinea con naturalidad hacia mis metas. ",
                "Vivo en paz, claridad y abundancia constante.",
              ],
            },
            future: {
              kicker: "Texto sincronizado · Memoria del Yo Futuro",
              segments: [
                "Despierto con calma en la vida que tanto visualicé. ",
                "Al mirar atrás, sonrío al ver con qué naturalidad se dio todo. ",
                "Esta tranquilidad y abundancia ya son mi día a día.",
              ],
            },
          };

    const dspPresets =
      lang === "en"
        ? {
            ultrasonic: {
              spec: "48 kHz · 256 kbps",
              left: "Carrier: 17.5 kHz Ultrasonic",
              right: "Repeat: 8x · Lossless pass",
              voice: "17.5 kHz",
              entrainment: "6 Hz Theta",
              bedFile: "theta-drift.mp3",
            },
            audible: {
              spec: "48 kHz · -18 dB",
              left: "Audible voice under ambient bed",
              right: "L/R phase offset · 2x repeat",
              voice: "-18.0 dB",
              entrainment: "2 Hz Delta",
              bedFile: "soft-rain-tone.mp3",
            },
            isochronic: {
              spec: "No headphones",
              left: "440 Hz Isochronic pulse · 6 Hz Theta",
              right: "Works over room speakers",
              voice: "-12.0 dB",
              entrainment: "6 Hz Pulse",
              bedFile: "lunar-hum.mp3",
            },
          }
        : {
            ultrasonic: {
              spec: "48 kHz · 256 kbps",
              left: "Portadora: 17.5 kHz Ultrasónica",
              right: "Velocidad: 8x · Render directo",
              voice: "17.5 kHz",
              entrainment: "6 Hz Theta",
              bedFile: "theta-drift.mp3",
            },
            audible: {
              spec: "48 kHz · -18 dB",
              left: "Voz audible bajo música ambiental",
              right: "Desfase estéreo L/R · 2x",
              voice: "-18.0 dB",
              entrainment: "2 Hz Delta",
              bedFile: "soft-rain-tone.mp3",
            },
            isochronic: {
              spec: "Sin audífonos",
              left: "Pulso isocrónico 440 Hz · 6 Hz Theta",
              right: "Funciona en altavoz",
              voice: "-12.0 dB",
              entrainment: "Pulso 6 Hz",
              bedFile: "lunar-hum.mp3",
            },
          };

    let currentScript = "affirmations";
    let currentDsp = "ultrasonic";
    let activeSegment = 0;

    // Live Web Audio preview state (created only on explicit user click)
    let audioCtx = null;
    let masterGain = null;
    let analyser = null;
    let timeData = null;
    let activeGraph = null;
    let isPlaying = false;
    let switchToken = 0;
    const bedBufferCache = new Map();

    function getVolumeScalar() {
      const raw = volumeInput ? Number(volumeInput.value) : 60;
      const clamped = Math.max(0, Math.min(100, Number.isFinite(raw) ? raw : 60));
      return Math.pow(clamped / 100, 1.4);
    }

    function updateAudioUI(statusOverride) {
      if (playBtn) {
        playBtn.setAttribute("aria-pressed", isPlaying ? "true" : "false");
      }
      if (playLabel) {
        playLabel.textContent = isPlaying ? audioCopy.stop : audioCopy.play;
      }
      if (playIcon) {
        playIcon.innerHTML = isPlaying ? STOP_SVG : PLAY_SVG;
      }
      if (studioDot) {
        studioDot.classList.toggle("is-playing", isPlaying);
      }
      if (audioStatus) {
        audioStatus.textContent =
          statusOverride ||
          (isPlaying ? audioCopy.liveByPreset[currentDsp] : audioCopy.idle);
        audioStatus.classList.toggle("is-live", isPlaying && !statusOverride);
      }
    }

    function ensureAudioEngine() {
      if (audioCtx) return audioCtx;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      audioCtx = new AudioCtx();
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.8;
      timeData = new Uint8Array(analyser.fftSize);
      masterGain.connect(analyser);
      analyser.connect(audioCtx.destination);
      return audioCtx;
    }

    async function loadBedBuffer(bedFile) {
      if (!audioCtx || !bedFile) return null;
      if (bedBufferCache.has(bedFile)) return bedBufferCache.get(bedFile);
      try {
        const res = await fetch(`${rootPrefix}assets/audio/${bedFile}`);
        if (!res.ok) return null;
        const raw = await res.arrayBuffer();
        const decoded = await audioCtx.decodeAudioData(raw);
        bedBufferCache.set(bedFile, decoded);
        return decoded;
      } catch {
        return null;
      }
    }

    function teardownGraph(graph, immediate) {
      if (!graph || !audioCtx) return;
      const now = audioCtx.currentTime;
      const fadeSec = immediate ? 0.02 : 0.14;
      try {
        graph.gain.gain.cancelScheduledValues(now);
        graph.gain.gain.setTargetAtTime(0.0001, now, fadeSec / 3);
      } catch {
        // Ignore parameter scheduling errors on closing context.
      }
      const stopAt = now + fadeSec + 0.04;
      graph.nodes.forEach((node) => {
        try {
          if (typeof node.stop === "function") node.stop(stopAt);
        } catch {
          // Node may already have stopped.
        }
      });
      window.setTimeout(() => {
        try {
          graph.gain.disconnect();
        } catch {
          // Ignore disconnect errors.
        }
      }, Math.round((fadeSec + 0.1) * 1000));
    }

    function createStereoBinaural(ctx, dest, baseHz, beatHz, level) {
      const nodes = [];
      const leftOsc = ctx.createOscillator();
      const rightOsc = ctx.createOscillator();
      leftOsc.type = "sine";
      rightOsc.type = "sine";
      leftOsc.frequency.value = baseHz;
      rightOsc.frequency.value = baseHz + beatHz;

      const mixGain = ctx.createGain();
      mixGain.gain.value = level;

      if (typeof ctx.createStereoPanner === "function") {
        const panL = ctx.createStereoPanner();
        const panR = ctx.createStereoPanner();
        panL.pan.value = -1;
        panR.pan.value = 1;
        leftOsc.connect(panL).connect(mixGain);
        rightOsc.connect(panR).connect(mixGain);
      } else {
        const merger = ctx.createChannelMerger(2);
        leftOsc.connect(merger, 0, 0);
        rightOsc.connect(merger, 0, 1);
        merger.connect(mixGain);
      }

      mixGain.connect(dest);
      leftOsc.start();
      rightOsc.start();
      nodes.push(leftOsc, rightOsc);
      return nodes;
    }

    function createIsochronicPulse(ctx, dest, carrierHz, pulseHz, level) {
      const nodes = [];
      const carrier = ctx.createOscillator();
      carrier.type = "sine";
      carrier.frequency.value = carrierHz;

      // Raised-cosine envelope: 0.5 + 0.5 * sin(2*pi*pulseHz*t) => smooth 0..1 pulse
      const envGain = ctx.createGain();
      envGain.gain.value = 0;

      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = pulseHz;

      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = level * 0.5;

      const dcOffset = ctx.createConstantSource();
      dcOffset.offset.value = level * 0.5;

      lfo.connect(lfoDepth).connect(envGain.gain);
      dcOffset.connect(envGain.gain);
      carrier.connect(envGain).connect(dest);

      carrier.start();
      lfo.start();
      dcOffset.start();
      nodes.push(carrier, lfo, dcOffset);
      return nodes;
    }

    function createFallbackPad(ctx, dest) {
      const padGain = ctx.createGain();
      padGain.gain.value = 0.08;
      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      o1.type = "sine";
      o2.type = "sine";
      o1.frequency.value = 130.81;
      o2.frequency.value = 196.0;
      o1.connect(padGain);
      o2.connect(padGain);
      padGain.connect(dest);
      o1.start();
      o2.start();
      return [o1, o2];
    }

    async function mountPresetAudio(presetKey) {
      const token = ++switchToken;
      const ctx = ensureAudioEngine();
      if (!ctx) {
        isPlaying = false;
        updateAudioUI(audioCopy.unsupported);
        return;
      }

      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      const preset = dspPresets[presetKey];
      if (!preset) return;

      if (!bedBufferCache.has(preset.bedFile)) {
        updateAudioUI(audioCopy.loading);
      }
      const bedBuffer = await loadBedBuffer(preset.bedFile);
      if (token !== switchToken || !isPlaying) return;

      const prevGraph = activeGraph;
      const groupGain = ctx.createGain();
      const now = ctx.currentTime;
      groupGain.gain.setValueAtTime(0.0001, now);
      groupGain.connect(masterGain);

      const nodes = [];

      if (bedBuffer) {
        const bedSource = ctx.createBufferSource();
        bedSource.buffer = bedBuffer;
        bedSource.loop = true;
        const bedGain = ctx.createGain();
        bedGain.gain.value = presetKey === "isochronic" ? 0.58 : 0.72;
        bedSource.connect(bedGain).connect(groupGain);
        bedSource.start();
        nodes.push(bedSource);
      } else {
        nodes.push(...createFallbackPad(ctx, groupGain));
      }

      if (presetKey === "ultrasonic") {
        // Volume-capped 17.5 kHz ultrasonic reference carrier (safe amplitude)
        const carrier = ctx.createOscillator();
        carrier.type = "sine";
        carrier.frequency.value = Math.min(17500, ctx.sampleRate * 0.45);
        const carrierGain = ctx.createGain();
        carrierGain.gain.value = 0.045;
        carrier.connect(carrierGain).connect(groupGain);
        carrier.start();
        nodes.push(carrier);
        nodes.push(...createStereoBinaural(ctx, groupGain, 200, 6, 0.045));
      } else if (presetKey === "audible") {
        nodes.push(...createStereoBinaural(ctx, groupGain, 200, 2, 0.055));
      } else if (presetKey === "isochronic") {
        nodes.push(...createIsochronicPulse(ctx, groupGain, 440, 6, 0.075));
      }

      activeGraph = { gain: groupGain, nodes };
      groupGain.gain.setTargetAtTime(1.0, now, 0.05);
      masterGain.gain.setTargetAtTime(
        Math.max(0.0001, getVolumeScalar() * 0.85),
        now,
        0.04
      );

      if (prevGraph) {
        teardownGraph(prevGraph, false);
      }

      updateAudioUI();
      startIfAllowed();
    }

    function stopStudioAudio(immediate) {
      switchToken++;
      isPlaying = false;
      if (activeGraph) {
        teardownGraph(activeGraph, immediate);
        activeGraph = null;
      }
      if (masterGain && audioCtx) {
        masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.03);
      }
      updateAudioUI();
    }

    function renderCaption() {
      const data = scripts[currentScript];
      if (!data || !captionText) return;
      if (captionKicker) captionKicker.textContent = data.kicker;
      captionText.innerHTML = data.segments
        .map((seg, idx) =>
          idx === activeSegment
            ? `<span class="caption-active">${seg}</span>`
            : seg
        )
        .join("");
    }

    function applyDspUI() {
      const preset = dspPresets[currentDsp];
      if (!preset) return;
      if (specPill) specPill.textContent = preset.spec;
      if (leftMeta) leftMeta.textContent = preset.left;
      if (rightMeta) rightMeta.textContent = preset.right;
      if (voiceMeter) voiceMeter.textContent = preset.voice;
      if (entMeter) entMeter.textContent = preset.entrainment;
    }

    root.querySelectorAll("[data-script-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentScript = btn.getAttribute("data-script-btn") || "affirmations";
        activeSegment = 0;
        root.querySelectorAll("[data-script-btn]").forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        renderCaption();
      });
    });

    root.querySelectorAll("[data-dsp-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentDsp = btn.getAttribute("data-dsp-btn") || "ultrasonic";
        root.querySelectorAll("[data-dsp-btn]").forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        applyDspUI();
        drawFrame(phase);
        if (isPlaying) {
          mountPresetAudio(currentDsp);
        }
      });
    });

    playBtn?.addEventListener("click", () => {
      if (isPlaying) {
        stopStudioAudio(false);
      } else {
        isPlaying = true;
        updateAudioUI(audioCopy.loading);
        mountPresetAudio(currentDsp);
      }
    });

    volumeInput?.addEventListener("input", () => {
      if (masterGain && audioCtx && isPlaying) {
        masterGain.gain.setTargetAtTime(
          Math.max(0.0001, getVolumeScalar() * 0.85),
          audioCtx.currentTime,
          0.03
        );
      }
    });

    renderCaption();
    applyDspUI();
    updateAudioUI();

    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let phase = 0.8;
    let rafId = null;
    let inView = true;
    let lastCaptionTick = performance.now();

    function drawFrame(t) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(240, Math.round(rect.width));
      const height = Math.max(64, Math.round(rect.height));
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const midY = height / 2;

      // Subtle center guide line
      ctx.strokeStyle = "rgba(247, 243, 238, 0.09)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();

      if (isPlaying && analyser && timeData) {
        analyser.getByteTimeDomainData(timeData);

        // Background preset hint trace
        ctx.strokeStyle = "rgba(182, 174, 201, 0.25)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 3) {
          const nx = x / width;
          const env = Math.sin(nx * Math.PI);
          const y =
            midY +
            Math.sin(nx * (currentDsp === "ultrasonic" ? 64 : 18) - t * 2.2) *
              (height * 0.16) *
              env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Live Web Audio waveform
        ctx.strokeStyle = "#F4B844";
        ctx.lineWidth = 2;
        ctx.beginPath();
        const step = timeData.length / width;
        for (let x = 0; x < width; x++) {
          const sample = (timeData[Math.floor(x * step)] - 128) / 128;
          const boosted = Math.max(-1, Math.min(1, sample * 2.6));
          const y = midY + boosted * (height * 0.42);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (currentDsp === "isochronic") {
        // Distinct rhythmic isochronic pulses + voice envelope
        const bars = 42;
        const step = width / bars;
        for (let i = 0; i < bars; i++) {
          const x = i * step + step * 0.25;
          const pulse = Math.max(0, Math.sin(i * 0.65 - t * 3.2));
          const env = 0.25 + 0.75 * Math.pow(pulse, 2.2);
          const barH = env * (height * 0.72);
          ctx.fillStyle =
            pulse > 0.62
              ? "rgba(244, 184, 68, 0.92)"
              : "rgba(182, 174, 201, 0.34)";
          ctx.fillRect(x, midY - barH / 2, Math.max(2.5, step * 0.45), barH);
        }
      } else if (currentDsp === "ultrasonic") {
        // High-frequency ultrasonic carrier ribbon + warm ambient base
        ctx.strokeStyle = "rgba(182, 174, 201, 0.34)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 2) {
          const nx = x / width;
          const env = Math.sin(nx * Math.PI);
          const y =
            midY +
            Math.sin(nx * 14 - t * 1.4) * (height * 0.16) * env +
            Math.sin(nx * 28 + t * 0.9) * (height * 0.06) * env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.strokeStyle = "#F4B844";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 1.5) {
          const nx = x / width;
          const envelope =
            Math.sin(nx * Math.PI) *
            (0.45 + 0.55 * Math.abs(Math.sin(nx * 9 - t * 1.6)));
          const carrier = Math.sin(nx * 110 - t * 7.5);
          const y = midY + carrier * envelope * (height * 0.36);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else {
        // Audible blend: layered smooth voice & ambient stereo pair
        ctx.strokeStyle = "rgba(182, 174, 201, 0.4)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 2) {
          const nx = x / width;
          const env = Math.sin(nx * Math.PI);
          const y = midY + Math.sin(nx * 12 - t * 1.5) * (height * 0.25) * env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.strokeStyle = "#F4B844";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 2) {
          const nx = x / width;
          const env = Math.sin(nx * Math.PI);
          const y =
            midY +
            (Math.sin(nx * 24 - t * 2.4) * 0.55 +
              Math.sin(nx * 46 + t * 1.7) * 0.35) *
              (height * 0.34) *
              env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.restore();
    }

    function loop(now) {
      if (!inView || document.hidden || (reducedMotion && !isPlaying)) {
        rafId = null;
        return;
      }
      phase += 0.025;
      drawFrame(phase);

      if (now - lastCaptionTick > 2900) {
        lastCaptionTick = now;
        activeSegment = (activeSegment + 1) % 3;
        renderCaption();
      }

      rafId = window.requestAnimationFrame(loop);
    }

    function startIfAllowed() {
      drawFrame(phase);
      if (
        (!reducedMotion || isPlaying) &&
        inView &&
        !document.hidden &&
        rafId === null
      ) {
        lastCaptionTick = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0]?.isIntersecting);
          if (inView) startIfAllowed();
        },
        { threshold: 0.1 }
      );
      observer.observe(root);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (isPlaying) stopStudioAudio(true);
      } else {
        startIfAllowed();
      }
    });

    window.addEventListener("pagehide", () => {
      if (isPlaying) stopStudioAudio(true);
    });

    window.addEventListener("resize", () => drawFrame(phase), {
      passive: true,
    });

    startIfAllowed();
  }

  function initMetaPixel() {
    const hostname = String(window.location?.hostname || "").toLowerCase();
    const isProdHost =
      hostname === "decretalo.app" || hostname === "www.decretalo.app";
    if (!isProdHost || typeof document.createElement !== "function") return;

    if (typeof window.fbq !== "function") {
      const fbq = function () {
        if (fbq.callMethod) {
          fbq.callMethod.apply(fbq, arguments);
        } else {
          fbq.queue.push(arguments);
        }
      };
      if (!window._fbq) window._fbq = fbq;
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = "2.0";
      fbq.queue = [];
      window.fbq = fbq;

      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      const firstScript = document.getElementsByTagName?.("script")?.[0];
      if (firstScript?.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript);
      } else {
        (document.head || document.body)?.appendChild?.(script);
      }
    }

    window.fbq("init", META_PIXEL_ID);
    window.fbq("track", "PageView");

    document.addEventListener("click", (event) => {
      const link = event?.target?.closest?.("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      const isIos = href.includes("apps.apple.com");
      const isAndroid = href.includes("play.google.com");
      if (!isIos && !isAndroid) return;

      let campaign = link.getAttribute("data-campaign");
      if (!campaign) {
        const match = href.match(/[?&]ct=web_([^&]+)/);
        campaign = match
          ? decodeURIComponent(match[1])
          : document.body?.dataset?.campaign || "site";
      }

      window.fbq("trackCustom", isIos ? "AppStoreClick" : "GooglePlayClick", {
        store: isIos ? "ios" : "android",
        campaign,
        lang: getPageLang(),
        page_path: window.location?.pathname || "/",
      });
      if (window.posthog && typeof window.posthog.capture === "function") {
        window.posthog.capture("store_cta_click", {
          store: isIos ? "ios" : "android",
          campaign,
          lang: getPageLang(),
          page_path: window.location?.pathname || "/",
        });
      }
    });
  }

  function initPostHog() {
    const hostname = String(window.location?.hostname || "").toLowerCase();
    const isProdHost =
      hostname === "decretalo.app" || hostname === "www.decretalo.app";
    if (!isProdHost || typeof document.createElement !== "function") return;

    if (!window.posthog || !window.posthog.__SV) {
      const ph = window.posthog || [];
      if (!ph.__SV) {
        ph._i = ph._i || [];
        ph.init = function (token, config, name) {
          function stub(target, method) {
            const parts = method.split(".");
            if (parts.length === 2) {
              target = target[parts[0]] = target[parts[0]] || [];
              method = parts[1];
            }
            target[method] = function () {
              target.push(
                [method].concat(Array.prototype.slice.call(arguments, 0))
              );
            };
          }
          const script = document.createElement("script");
          script.type = "text/javascript";
          script.async = true;
          script.crossOrigin = "anonymous";
          script.src = POSTHOG_ASSET_URL;
          const firstScript = document.getElementsByTagName?.("script")?.[0];
          if (firstScript?.parentNode) {
            firstScript.parentNode.insertBefore(script, firstScript);
          } else {
            (document.head || document.body)?.appendChild?.(script);
          }

          let target = ph;
          if (name !== undefined) {
            target = ph[name] = [];
          } else {
            name = "posthog";
          }
          target.people = target.people || [];
          const methods = [
            "capture",
            "register",
            "register_once",
            "unregister",
            "identify",
            "alias",
            "set_config",
            "people.set",
            "people.set_once",
            "opt_in_capturing",
            "opt_out_capturing",
            "has_opted_out_capturing",
            "reset",
            "startSessionRecording",
            "stopSessionRecording",
          ];
          for (let i = 0; i < methods.length; i++) {
            stub(target, methods[i]);
          }
          ph._i.push([token, config, name]);
        };
        ph.__SV = 1;
      }
      window.posthog = ph;
    }

    window.posthog.init(POSTHOG_PROJECT_KEY, {
      api_host: POSTHOG_API_HOST,
      person_profiles: "identified_only",
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: true,
      session_recording: {
        maskAllInputs: true,
      },
    });

    try {
      const search = new URLSearchParams(window.location?.search || "");
      const pagePath = window.location?.pathname || "/";
      const firstProps = {
        first_landing_path: pagePath,
        page_lang: getPageLang(),
      };
      const lastProps = {};
      const keys = [
        "utm_source",
        "utm_medium",
        "utm_campaign",
        "utm_content",
        "utm_term",
        "fbclid",
        "ttclid",
        "gclid",
      ];
      keys.forEach((k) => {
        const val = (search.get(k) || "").trim();
        if (val) {
          firstProps["first_" + k] = val.slice(0, 200);
          lastProps["last_" + k] = val.slice(0, 200);
        }
      });
      window.posthog.register_once(firstProps);
      if (Object.keys(lastProps).length) {
        window.posthog.register(lastProps);
      }
    } catch (_e) {
      /* ignore URLSearchParams errors */
    }
  }

  function initGuideHubFilters() {
    const hub = document.querySelector("[data-hub-root]");
    if (!hub) return;

    const buttons = Array.from(hub.querySelectorAll("[data-hub-filter]"));
    const sections = Array.from(hub.querySelectorAll("[data-hub-section]"));
    const cards = Array.from(hub.querySelectorAll("[data-hub-cat]"));
    const countEl = hub.querySelector("[data-hub-count]");
    if (!buttons.length || !cards.length) return;

    const lang = getPageLang();

    function applyFilter(filterKey) {
      let visibleTotal = 0;
      const isAll = filterKey === "all";

      cards.forEach((card) => {
        const cats = (card.getAttribute("data-hub-cat") || "").split(/\s+/);
        const match = isAll || cats.includes(filterKey);
        card.hidden = !match;
        if (match) visibleTotal++;
      });

      sections.forEach((section) => {
        const sectionCards = Array.from(
          section.querySelectorAll("[data-hub-cat]")
        );
        const hasVisible = sectionCards.some((card) => !card.hidden);
        section.hidden = !hasVisible;
        section.classList.toggle("is-filtered", !isAll);
      });

      buttons.forEach((btn) => {
        btn.setAttribute(
          "aria-pressed",
          btn.getAttribute("data-hub-filter") === filterKey ? "true" : "false"
        );
      });

      if (countEl) {
        countEl.textContent =
          lang === "en"
            ? `${visibleTotal} ${visibleTotal === 1 ? "resource" : "resources"}`
            : `${visibleTotal} ${visibleTotal === 1 ? "recurso" : "recursos"}`;
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyFilter(btn.getAttribute("data-hub-filter") || "all");
      });
    });

    applyFilter("all");
  }

  function initArticleReadingEnhancements() {
    if (typeof document.createElement !== "function") return;
    const shell = document.querySelector(".article-shell");
    const article = shell?.querySelector("article");
    if (!shell || !article) return;

    const lang = getPageLang();
    const rootPrefix = document.body?.dataset?.rootPrefix || "../../../";

    // 1) Subtle top reading progress hairline inside sticky header
    const header = document.querySelector(".site-header");
    let progressBar = null;
    if (header && typeof header.appendChild === "function") {
      const wrap = document.createElement("div");
      wrap.className = "read-progress";
      wrap.setAttribute("aria-hidden", "true");
      progressBar = document.createElement("span");
      wrap.appendChild(progressBar);
      header.appendChild(wrap);

      let ticking = false;
      const updateProgress = () => {
        ticking = false;
        const max = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const ratio = Math.max(0, Math.min(1, (window.scrollY || 0) / max));
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      };

      const onScroll = () => {
        if (!ticking) {
          ticking = true;
          if (typeof window.requestAnimationFrame === "function") {
            window.requestAnimationFrame(updateProgress);
          } else {
            updateProgress();
          }
        }
      };

      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      updateProgress();
    }

    // 2) Auto-generated "On this page" TOC rail (desktop) + collapsible (mobile)
    const prose = article.querySelector(".prose");
    const headings = prose
      ? Array.from(prose.querySelectorAll("h2")).filter(
          (h) => h.textContent && h.textContent.trim().length > 0
        )
      : [];

    if (headings.length >= 3) {
      const usedIds = new Set();
      const slugify = (text) =>
        text
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 48) || "section";

      const items = headings.map((h, idx) => {
        let id = h.id;
        if (!id) {
          const base = slugify(h.textContent.trim());
          id = base;
          let n = 2;
          while (usedIds.has(id) || document.getElementById?.(id)) {
            id = `${base}-${n++}`;
          }
          h.id = id;
        }
        usedIds.add(id);
        return { id, label: h.textContent.trim(), heading: h, idx };
      });

      const tocTitle = lang === "en" ? "On this page" : "En esta guía";
      const downloadHref = `${rootPrefix}${lang === "en" ? "download/" : "descargar/"}`;

      const aside = document.createElement("aside");
      aside.className = "article-toc";
      aside.setAttribute("aria-label", tocTitle);

      const listHtml = items
        .map(
          (it, idx) =>
            `<li><a href="#${it.id}"${idx === 0 ? ' class="is-active"' : ""}>${it.label
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")}</a></li>`
        )
        .join("");

      const ctaTitle =
        lang === "en" ? "Build it in Decrétalo" : "Ármalo en Decrétalo";
      const ctaBody =
        lang === "en"
          ? "Record your voice, add 48 kHz tones, and loop ad-free overnight."
          : "Graba tu voz, suma ondas a 48 kHz y escúchalo en bucle sin anuncios.";
      const ctaLabel =
        lang === "en" ? "Download app" : "Descargar app";

      aside.innerHTML = `
        <div class="article-toc-inner">
          <p class="article-toc-title">${tocTitle}</p>
          <ul class="article-toc-list">${listHtml}</ul>
          <div class="article-toc-cta">
            <strong>${ctaTitle}</strong>
            <p>${ctaBody}</p>
            <a class="button primary" href="${downloadHref}">${ctaLabel}</a>
          </div>
        </div>
      `;

      const anchorBefore =
        article.querySelector(".tldr-box") || article.querySelector(".article-header");
      if (anchorBefore?.parentNode) {
        anchorBefore.parentNode.insertBefore(aside, anchorBefore.nextSibling);
      }

      // Compute exact CSS grid rows so sticky TOC always ends cleanly above "Keep reading"
      const col1Children = Array.from(article.children).filter(
        (el) =>
          !el.classList.contains("article-toc") &&
          !el.classList.contains("article-toc-mobile") &&
          !el.classList.contains("related-guides") &&
          !(el.classList.contains("section-tight") && el.classList.contains("section-bordered"))
      );
      const endRow = 2 + Math.max(1, col1Children.length);
      aside.style.gridRow = `2 / ${endRow}`;
      const relatedSection =
        article.querySelector(":scope > .related-guides") ||
        article.querySelector(":scope > .section-tight.section-bordered");
      if (relatedSection) {
        relatedSection.style.gridRow = String(endRow);
      }

      if (items.length >= 4 && anchorBefore?.parentNode) {
        const mobileToc = document.createElement("details");
        mobileToc.className = "article-toc-mobile";
        const mobileListHtml = listHtml.replace(' class="is-active"', "");
        mobileToc.innerHTML = `
          <summary>${tocTitle}</summary>
          <ol>${mobileListHtml}</ol>
        `;
        mobileToc.querySelectorAll("a").forEach((link) => {
          link.addEventListener("click", () => {
            mobileToc.open = false;
          });
        });
        aside.parentNode.insertBefore(mobileToc, aside.nextSibling);
      }

      const tocLinks = Array.from(aside.querySelectorAll("a"));
      if ("IntersectionObserver" in window && tocLinks.length) {
        const setActive = (activeId) => {
          tocLinks.forEach((a) => {
            a.classList.toggle(
              "is-active",
              a.getAttribute("href") === `#${activeId}`
            );
          });
        };

        const observer = new IntersectionObserver(
          (entries) => {
            const visible = entries
              .filter((e) => e.isIntersecting)
              .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
            if (visible.length) {
              setActive(visible[0].target.id);
            }
          },
          { rootMargin: "-14% 0px -68% 0px", threshold: 0.01 }
        );

        items.forEach((it) => observer.observe(it.heading));
      }
    }

    // 3) Copy-script action button on every .quote-script cue card
    const quotes = Array.from(article.querySelectorAll(".quote-script"));
    const copyLabel = lang === "en" ? "Copy" : "Copiar";
    const copiedLabel = lang === "en" ? "Copied" : "Copiado";
    const copyIcon =
      '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2H3.5A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    const checkIcon =
      '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.2 8.4 6.5 11.7 12.8 4.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    quotes.forEach((block) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quote-copy-btn";
      btn.setAttribute(
        "aria-label",
        lang === "en" ? "Copy script text" : "Copiar texto del guion"
      );
      btn.innerHTML = `${copyIcon}<span>${copyLabel}</span>`;
      block.classList.add("has-copy");
      block.appendChild(btn);

      let resetTimer = null;
      btn.addEventListener("click", async () => {
        const clone = block.cloneNode(true);
        clone.querySelector(".quote-copy-btn")?.remove();
        // Strip leading header label so user pastes only spoken lines
        const firstStrong = clone.querySelector(":scope > strong:first-child");
        if (firstStrong) firstStrong.remove();
        const firstP = clone.querySelector(":scope > p:first-child");
        if (firstP && firstP.querySelector("strong") && clone.querySelectorAll("p").length > 1) {
          firstP.remove();
        }
        const text = (clone.innerText || clone.textContent || "")
          .replace(/\n{3,}/g, "\n\n")
          .trim();

        let copied = false;
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
            copied = true;
          }
        } catch {
          copied = false;
        }
        if (!copied) {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand("copy");
            copied = true;
          } catch {
            copied = false;
          }
          ta.remove();
        }

        if (copied) {
          btn.classList.add("is-copied");
          btn.innerHTML = `${checkIcon}<span>${copiedLabel}</span>`;
          if (resetTimer) window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(() => {
            btn.classList.remove("is-copied");
            btn.innerHTML = `${copyIcon}<span>${copyLabel}</span>`;
          }, 1800);
        }
      });
    });
  }

  decorateStoreLinks();
  initMobileNav();
  initStickyMobileBar();
  initStudioPreview();
  initGuideHubFilters();
  initArticleReadingEnhancements();
  initMetaPixel();
  initPostHog();
})();
