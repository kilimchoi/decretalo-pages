(() => {
  "use strict";

  // Optional: set your App Store Connect Provider Token (pt) here when ready
  // to enable Apple App Analytics campaign grouping alongside ct=web_<campaign>.
  const APPLE_PROVIDER_TOKEN = "";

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
    const canvas = root.querySelector("[data-studio-canvas]");
    const captionKicker = root.querySelector("[data-caption-kicker]");
    const captionText = root.querySelector("[data-caption-text]");
    const specPill = root.querySelector("[data-studio-spec]");
    const leftMeta = root.querySelector("[data-canvas-meta-left]");
    const rightMeta = root.querySelector("[data-canvas-meta-right]");
    const voiceMeter = root.querySelector("[data-meter-voice]");
    const entMeter = root.querySelector("[data-meter-entrainment]");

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
            },
            audible: {
              spec: "48 kHz · -18 dB",
              left: "Audible voice under ambient bed",
              right: "L/R phase offset · 2x repeat",
              voice: "-18.0 dB",
              entrainment: "2 Hz Delta",
            },
            isochronic: {
              spec: "No headphones",
              left: "440 Hz Isochronic pulse · 6 Hz Theta",
              right: "Works over room speakers",
              voice: "-12.0 dB",
              entrainment: "6 Hz Pulse",
            },
          }
        : {
            ultrasonic: {
              spec: "48 kHz · 256 kbps",
              left: "Portadora: 17.5 kHz Ultrasónica",
              right: "Velocidad: 8x · Render directo",
              voice: "17.5 kHz",
              entrainment: "6 Hz Theta",
            },
            audible: {
              spec: "48 kHz · -18 dB",
              left: "Voz audible bajo música ambiental",
              right: "Desfase estéreo L/R · 2x",
              voice: "-18.0 dB",
              entrainment: "2 Hz Delta",
            },
            isochronic: {
              spec: "Sin audífonos",
              left: "Pulso isocrónico 440 Hz · 6 Hz Theta",
              right: "Funciona en altavoz",
              voice: "-12.0 dB",
              entrainment: "Pulso 6 Hz",
            },
          };

    let currentScript = "affirmations";
    let currentDsp = "ultrasonic";
    let activeSegment = 0;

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
      });
    });

    renderCaption();
    applyDspUI();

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

      if (currentDsp === "isochronic") {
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
      if (!inView || document.hidden || reducedMotion) {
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
      if (!reducedMotion && inView && !document.hidden && rafId === null) {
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
      if (!document.hidden) startIfAllowed();
    });

    window.addEventListener("resize", () => drawFrame(phase), {
      passive: true,
    });

    startIfAllowed();
  }

  decorateStoreLinks();
  initMobileNav();
  initStickyMobileBar();
  initStudioPreview();
})();
