(() => {
  "use strict";

  const MAX_ULTRASONIC_GAIN = 0.16;
  const MAX_AUDIBLE_CHECK_GAIN = 0.10;
  const MAX_BRAINWAVE_TONE_GAIN = 0.12;
  const FREQUENCIES = [8000, 14000, 16000, 17500, 19000];
  const SWEEP_START_HZ = 8000;
  const SWEEP_END_HZ = 19000;
  const SWEEP_DURATION_SEC = 9;

  const BANDS = {
    delta: { hz: 2, labelEs: "Delta 2 Hz · Sueño profundo", labelEn: "Delta 2 Hz · Deep sleep" },
    theta: { hz: 6, labelEs: "Theta 6 Hz · SATS y visualización", labelEn: "Theta 6 Hz · SATS & visualization" },
    alpha: { hz: 10, labelEs: "Alpha 10 Hz · Enfoque en calma", labelEn: "Alpha 10 Hz · Calm waking focus" },
  };
  const BEDS = {
    none: null,
    "theta-drift": "theta-drift.mp3",
    "soft-rain": "soft-rain-tone.mp3",
    "lunar-hum": "lunar-hum.mp3",
  };

  function getLang() {
    const lang = (document.documentElement.lang || "es").toLowerCase();
    return lang.startsWith("en") ? "en" : "es";
  }

  function computeUltrasonicGain(sliderPct, freqHz = 17500) {
    const clamped = Math.max(0, Math.min(100, Number(sliderPct) || 0));
    const norm = clamped / 100;
    const cap = freqHz <= 10000 ? MAX_AUDIBLE_CHECK_GAIN : MAX_ULTRASONIC_GAIN;
    return Math.min(cap, Math.pow(norm, 1.15) * cap);
  }

  function formatKHz(hz) {
    const khz = hz / 1000;
    return Number.isInteger(khz) ? `${khz} kHz` : `${khz.toFixed(1)} kHz`;
  }

  function computeDiagnostic(results, lang) {
    const entries = Object.entries(results || {});
    const isEn = lang === "en";

    if (entries.length === 0) {
      return isEn
        ? {
            title: "Start at 8 kHz to verify sound, then step up",
            body: "Press Play at 8 kHz (clearly audible on every speaker and headphone), then test 14 kHz, 16 kHz, and 17.5 kHz — or hit Sweep 8→19 kHz to hear your exact cutoff.",
          }
        : {
            title: "Empieza en 8 kHz para comprobar audio y sube paso a paso",
            body: "Pulsa Reproducir en 8 kHz (audible en cualquier bocina o audífono) y luego prueba 14 kHz, 16 kHz y 17.5 kHz — o usa Barrido 8→19 kHz para oír tu corte exacto.",
          };
    }

    const heard19 = results[19000] === "heard";
    const heard175 = results[17500] === "heard";
    const heard16 = results[16000] === "heard";
    const heard14 = results[14000] === "heard";
    const heard8 = results[8000] === "heard";
    const silent19 = results[19000] === "silent";
    const silent175 = results[17500] === "silent";
    const silent16 = results[16000] === "silent";
    const silent14 = results[14000] === "silent";
    const silent8 = results[8000] === "silent";

    if (silent8 && !heard14 && !heard16 && !heard175 && !heard19) {
      return isEn
        ? {
            title: "Check system volume or mute switch",
            body: "8 kHz sits well inside normal human hearing on every laptop, phone speaker, and earbud. If 8 kHz sounded silent, verify your browser tab isn't muted and raise device volume gently before testing 14–19 kHz.",
          }
        : {
            title: "Revisa el volumen o silencio de tu dispositivo",
            body: "Los 8 kHz están dentro del rango audible de cualquier bocina, laptop o audífono. Si 8 kHz sonó en silencio, verifica que la pestaña o tu equipo no estén silenciados y sube el volumen suavemente antes de probar 14–19 kHz.",
          };
    }

    if (heard19) {
      return isEn
        ? {
            title: "Full ultrasonic pass-through confirmed (19 kHz)",
            body: "Both your playback chain and hearing reach 19 kHz cleanly. In Decrétalo, choose 16 kHz (widest voice band) or 17.5 kHz at a gentle volume — 19 kHz is only a headroom check here, since it leaves too little bandwidth below ~20.5 kHz for clear speech — or pick audible voice masking (-18 dB to -22 dB) for zero high tones. Avoid YouTube/MP3 streams, which often cut off around 16 kHz.",
          }
        : {
            title: "Cadena ultrasónica completa confirmada (19 kHz)",
            body: "Tus audífonos y tu oído perciben hasta 19 kHz con claridad. En Decrétalo conviene elegir 16 kHz (banda de voz más amplia) o 17.5 kHz a volumen bajo — 19 kHz solo prueba el techo del equipo aquí, porque deja poco margen bajo ~20.5 kHz para voz clara — o usar mezcla audible suavizada (-18 dB a -22 dB) si prefieres cero agudos. Evita bajar subliminales de YouTube/MP3 porque suelen recortar cerca de 16 kHz.",
          };
    }

    if (heard175) {
      return isEn
        ? {
            title: "Ultrasonic 17.5 kHz hardware confirmed",
            body: silent19
              ? "Your headphones reproduce 17.5 kHz cleanly while 19 kHz sits above your conscious threshold. Inside Decrétalo, use 17.5 kHz or 16 kHz (48 kHz / 256 kbps AAC) at a gentle volume tucked under an ambient bed — Decrétalo skips 19 kHz because it leaves too little room below ~20.5 kHz for clear speech."
              : "Your device passes 17.5 kHz clearly, proving your headphones beat the ~16 kHz ceiling of MP3 and standard YouTube AAC. You can test 19 kHz next as a hardware headroom check, then use 16 kHz or 17.5 kHz inside Decrétalo.",
          }
        : {
            title: "Hardware ultrasónico de 17.5 kHz confirmado",
            body: silent19
              ? "Tus audífonos reproducen 17.5 kHz mientras los 19 kHz quedan sobre tu umbral consciente. En Decrétalo usa 17.5 kHz o 16 kHz (48 kHz / 256 kbps AAC) a volumen cómodo bajo un fondo ambiental suave — la app no ofrece 19 kHz porque deja poco margen bajo ~20.5 kHz para voz clara."
              : "Tu equipo reproduce 17.5 kHz con claridad, superando el recorte típico de ~16 kHz de MP3 y del audio AAC estándar de YouTube. Puedes probar 19 kHz para medir tu techo de hardware y usar 16 o 17.5 kHz en Decrétalo.",
          };
    }

    if ((heard8 || heard14 || heard16) && (silent175 || silent19 || silent16)) {
      return isEn
        ? {
            title: "Natural roll-off above 16 kHz — pick your mix by hardware",
            body: "Hearing lower tones while 16–19 kHz sounds silent is completely normal for adult ears — and also happens when Bluetooth earbuds (SBC) or laptop/phone speakers low-pass high treble. On wired headphones, Decrétalo's 17.5 kHz ultrasonic mode works silently; on Bluetooth earbuds or speakers, choose Audible Soft Blend (-18 dB to -22 dB + L/R phase offset) so every affirmation arrives intact.",
          }
        : {
            title: "Caída natural sobre 16 kHz — elige según tus audífonos",
            body: "Escuchar tonos más bajos mientras 16–19 kHz suenan en silencio es totalmente normal en oídos adultos, y también ocurre cuando audífonos Bluetooth (SBC) o bocinas recortan agudos. Con audífonos de cable puedes usar 17.5 kHz en Decrétalo; si escuchas por Bluetooth o altavoz, usa Mezcla Audible Suave (-18 dB a -22 dB con desfase L/R) para que tu voz llegue íntegra.",
          };
    }

    if (silent14 && !heard8) {
      return isEn
        ? {
            title: "Try the 8 kHz Sound Check first",
            body: "Many adults and laptop/phone speakers naturally roll off by 14 kHz. Tap 8 kHz to verify audio output first, and for reliable playback on any earbud or speaker use Decrétalo's Audible Soft Blend (-18 dB to -22 dB) paired with 440 Hz Isochronic Tones.",
          }
        : {
            title: "Prueba primero el tono de 8 kHz",
            body: "Muchos adultos y altavoces ya atenúan fuerte en 14 kHz. Toca 8 kHz para confirmar la salida de audio primero; para resultados fiables en cualquier auricular o bocina, usa Mezcla Audible Suave (-18 dB a -22 dB) y Tonos Isocrónicos (440 Hz) en Decrétalo.",
          };
    }

    if (heard8 && !heard14 && !heard16 && !silent14) {
      return isEn
        ? {
            title: "Audio output confirmed at 8 kHz",
            body: "Your speakers/headphones are working cleanly. Now tap 14 kHz, 16 kHz, and 17.5 kHz — or press Sweep 8→19 kHz — to find where your hearing or hardware rolls off.",
          }
        : {
            title: "Salida de audio confirmada en 8 kHz",
            body: "Tus bocinas o audífonos funcionan perfecto. Ahora toca 14 kHz, 16 kHz y 17.5 kHz — o pulsa Barrido 8→19 kHz — para encontrar exactamente dónde cae tu oído o tu equipo.",
          };
    }

    return isEn
      ? {
          title: `Baseline recorded (${formatKHz(Number(entries[entries.length - 1][0]))})`,
          body: "Now step up to 17.5 kHz and 19 kHz to pinpoint where your headphones or hearing roll off — we'll update your recommended Decrétalo Studio setting immediately.",
        }
      : {
          title: `Referencia registrada (${formatKHz(Number(entries[entries.length - 1][0]))})`,
          body: "Ahora sube a 17.5 kHz y 19 kHz para detectar dónde cae la respuesta de tus audífonos o tu oído; actualizaremos tu recomendación de Decrétalo al instante.",
        };
  }

  function initFrequencyLab() {
    const root = document.querySelector("[data-frequency-lab]");
    if (!root) return;

    const lang = getLang();
    const isEn = lang === "en";
    const rootPrefix = document.body?.dataset?.rootPrefix || "../../";

    const PLAY_SVG =
      '<path d="M4.5 2.75 13 8l-8.5 5.25V2.75Z" fill="currentColor"/>';
    const STOP_SVG =
      '<rect x="3.5" y="3.5" width="9" height="9" rx="1.8" fill="currentColor"/>';

    const copy = isEn
      ? {
          playTone: "Play test tone",
          stopTone: "Stop tone",
          sweepStart: "Sweep 8→19 kHz",
          sweepStop: "Stop sweep",
          playBrain: "Play brainwave mix",
          stopBrain: "Stop audio",
          idlePill: "Idle · Click Play",
          livePill: "Generating live",
          sweepingPill: (hz) => `Sweeping · ${formatKHz(hz)}`,
          loadingBed: "Loading soundbed…",
          heard: "Heard",
          silent: "Silent",
          untested: "Tap to test",
          diagQuestion: (hz) => `Can you hear the ${formatKHz(hz)} tone right now?`,
          rateDefault: "Sample rate: 48.0 kHz (pending playback)",
          rateLive: (sr) => {
            const khz = (sr / 1000).toFixed(1);
            const nyq = (sr / 2000).toFixed(1);
            return sr < 46000
              ? `Active output: ${khz} kHz (Nyquist ${nyq} kHz · narrow headroom)`
              : `Active output: ${khz} kHz · Nyquist ${nyq} kHz`;
          },
          noteIdle:
            "Tip: 8 kHz is clearly audible to verify sound first — 17.5 kHz and 19 kHz are silent to most adults and Bluetooth earbuds even while the amber FFT peak is live.",
          noteLive: (hz) => {
            if (hz <= 10000) {
              return "Audible sound check playing (8 kHz) — you should hear a crisp steady tone. Now step up to 14 → 16 → 17.5 kHz.";
            }
            if (hz < 17000) {
              return `Generating ${formatKHz(hz)} live (see amber FFT spike above). If it feels faint or silent, mark your result below.`;
            }
            return `Ultrasonic ${formatKHz(hz)} active on FFT (see amber peak above). Hearing total silence here is normal for most adults & Bluetooth earbuds — mark “No, silent” below to see why.`;
          },
          noteSweep: (hz) =>
            `Sweeping live (${formatKHz(hz)}): listen for the exact moment the pitch fades out as the amber peak crosses the 16 kHz cutoff.`,
          brainSummary: (mode, bandKey) => {
            const band = BANDS[bandKey];
            if (mode === "isochronic") {
              return `440 Hz carrier pulsing at ${band.hz} Hz · Works over speakers (no headphones)`;
            }
            return `Left 200 Hz / Right ${200 + band.hz} Hz → ${band.hz} Hz beat · Requires stereo headphones`;
          },
          unsupported: "Web Audio API is unavailable in this browser.",
        }
      : {
          playTone: "Reproducir tono",
          stopTone: "Detener tono",
          sweepStart: "Barrido 8→19 kHz",
          sweepStop: "Detener barrido",
          playBrain: "Escuchar mezcla",
          stopBrain: "Detener audio",
          idlePill: "En pausa · Pulsa reproducir",
          livePill: "Emitiendo en vivo",
          sweepingPill: (hz) => `Barrido · ${formatKHz(hz)}`,
          loadingBed: "Cargando fondo…",
          heard: "Lo escucho",
          silent: "Silencio",
          untested: "Sin probar",
          diagQuestion: (hz) => `¿Logras percibir el tono de ${formatKHz(hz)} ahora mismo?`,
          rateDefault: "Muestreo esperado: 48.0 kHz (al iniciar)",
          rateLive: (sr) => {
            const khz = (sr / 1000).toFixed(1);
            const nyq = (sr / 2000).toFixed(1);
            return sr < 46000
              ? `Salida real: ${khz} kHz (Nyquist ${nyq} kHz · margen reducido)`
              : `Salida real: ${khz} kHz · Nyquist ${nyq} kHz`;
          },
          noteIdle:
            "Consejo: 8 kHz es claramente audible para comprobar tu audio primero — 17.5 y 19 kHz suenan en silencio para la mayoría de adultos y audífonos Bluetooth aunque veas el pico dorado en el FFT.",
          noteLive: (hz) => {
            if (hz <= 10000) {
              return "Comprobación audible activa (8 kHz) — deberías escuchar un tono agudo claro. Ahora sube a 14 → 16 → 17.5 kHz.";
            }
            if (hz < 17000) {
              return `Emitiendo ${formatKHz(hz)} en vivo (mira el pico dorado arriba). Marca abajo si logras percibirlo.`;
            }
            return `Portadora ultrasónica ${formatKHz(hz)} activa en el FFT (mira el pico dorado). Escuchar silencio total aquí es normal en adultos y Bluetooth — marca “No, silencio total” abajo.`;
          },
          noteSweep: (hz) =>
            `Barrido en vivo (${formatKHz(hz)}): nota el punto exacto en que el agudo desaparece al cruzar el corte de 16 kHz.`,
          brainSummary: (mode, bandKey) => {
            const band = BANDS[bandKey];
            if (mode === "isochronic") {
              return `Portadora 440 Hz pulsando a ${band.hz} Hz · Funciona en altavoz sin audífonos`;
            }
            return `Izq. 200 Hz / Der. ${200 + band.hz} Hz → pulso ${band.hz} Hz · Requiere audífonos estéreo`;
          },
          unsupported: "Web Audio API no está disponible en este navegador.",
        };

    // Panel 1 DOM refs (Ultrasonic Hardware Test)
    const ultraCanvas = root.querySelector("[data-ultra-canvas]");
    const ultraPill = root.querySelector("[data-ultra-pill]");
    const ultraRate = root.querySelector("[data-ultra-rate]");
    const ultraPlayBtn = root.querySelector("[data-ultra-play]");
    const ultraPlayLabel = root.querySelector("[data-ultra-play-label]");
    const ultraPlayIcon = root.querySelector("[data-ultra-play-icon]");
    const ultraSweepBtn = root.querySelector("[data-ultra-sweep]");
    const ultraVolInput = root.querySelector("[data-ultra-volume]");
    const ultraVolLabel = root.querySelector("[data-ultra-volume-label]");
    const ultraNote = root.querySelector("[data-ultra-note]");
    const freqButtons = Array.from(root.querySelectorAll("[data-ultra-freq]"));
    const diagQuestion = root.querySelector("[data-diag-question]");
    const diagButtons = Array.from(root.querySelectorAll("[data-diag-answer]"));
    const diagResetBtn = root.querySelector("[data-diag-reset]");
    const diagTitle = root.querySelector("[data-diag-title]");
    const diagBody = root.querySelector("[data-diag-body]");

    // Panel 2 DOM refs (Brainwave + Soundbed Lab)
    const brainCanvas = root.querySelector("[data-brain-canvas]");
    const brainPill = root.querySelector("[data-brain-pill]");
    const brainSummary = root.querySelector("[data-brain-summary]");
    const brainPlayBtn = root.querySelector("[data-brain-play]");
    const brainPlayLabel = root.querySelector("[data-brain-play-label]");
    const brainPlayIcon = root.querySelector("[data-brain-play-icon]");
    const brainVolInput = root.querySelector("[data-brain-volume]");
    const brainVolLabel = root.querySelector("[data-brain-volume-label]");
    const modeButtons = Array.from(root.querySelectorAll("[data-brain-mode]"));
    const bandButtons = Array.from(root.querySelectorAll("[data-brain-band]"));
    const bedButtons = Array.from(root.querySelectorAll("[data-brain-bed]"));

    // Shared AudioContext (lazy-created on user click)
    let audioCtx = null;
    const bedCache = new Map();

    // Panel 1 state — default to 8 kHz audible Sound Check so pressing Play always produces immediate confirmation
    let selectedFreq = 8000;
    let ultraPlaying = false;
    let ultraSweeping = false;
    let sweepStartedAt = 0;
    let sweepEndHz = SWEEP_END_HZ;
    let sweepTimerId = null;
    let ultraOsc = null;
    let ultraGain = null;
    let ultraAnalyser = null;
    let ultraBins = null;
    let ultraToken = 0;
    const diagResults = {};

    // Panel 2 state
    let brainMode = "isochronic";
    let brainBand = "theta";
    let brainBed = "theta-drift";
    let brainPlaying = false;
    let brainMasterGain = null;
    let brainAnalyser = null;
    let brainTimeData = null;
    let brainActiveNodes = [];
    let brainToken = 0;

    let rafId = null;
    let idlePhase = 0;

    function ensureContext() {
      if (audioCtx) return audioCtx;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
      if (ultraRate) {
        ultraRate.textContent = copy.rateLive(audioCtx.sampleRate);
      }
      return audioCtx;
    }

    function ensureUltraAnalyser(ctx) {
      if (ultraAnalyser) return ultraAnalyser;
      ultraAnalyser = ctx.createAnalyser();
      ultraAnalyser.fftSize = 4096;
      ultraAnalyser.minDecibels = -95;
      ultraAnalyser.maxDecibels = -10;
      ultraAnalyser.smoothingTimeConstant = 0.65;
      ultraBins = new Uint8Array(ultraAnalyser.frequencyBinCount);
      ultraAnalyser.connect(ctx.destination);
      return ultraAnalyser;
    }

    function getLiveDisplayFreq() {
      if (ultraSweeping && audioCtx) {
        const elapsed = Math.max(0, audioCtx.currentTime - sweepStartedAt);
        const progress = Math.min(1, elapsed / SWEEP_DURATION_SEC);
        return SWEEP_START_HZ * Math.pow(sweepEndHz / SWEEP_START_HZ, progress);
      }
      return selectedFreq;
    }

    async function loadBedBuffer(bedKey) {
      const file = BEDS[bedKey];
      if (!file || !audioCtx) return null;
      if (bedCache.has(bedKey)) return bedCache.get(bedKey);
      try {
        const res = await fetch(`${rootPrefix}assets/audio/${file}`);
        if (!res.ok) return null;
        const raw = await res.arrayBuffer();
        const decoded = await audioCtx.decodeAudioData(raw);
        bedCache.set(bedKey, decoded);
        return decoded;
      } catch {
        return null;
      }
    }

    function updateDiagnosticUI() {
      if (diagQuestion) {
        diagQuestion.textContent = copy.diagQuestion(selectedFreq);
      }
      freqButtons.forEach((btn) => {
        const hz = Number(btn.getAttribute("data-ultra-freq"));
        const badge = btn.querySelector("[data-freq-badge]");
        const status = diagResults[hz];
        if (!badge) return;
        badge.classList.remove("is-heard", "is-silent");
        if (status === "heard") {
          badge.textContent = copy.heard;
          badge.classList.add("is-heard");
        } else if (status === "silent") {
          badge.textContent = copy.silent;
          badge.classList.add("is-silent");
        } else {
          badge.textContent = copy.untested;
        }
      });

      const rec = computeDiagnostic(diagResults, lang);
      if (diagTitle) diagTitle.textContent = rec.title;
      if (diagBody) diagBody.textContent = rec.body;
    }

    function updateUltraUI(errorText) {
      const steadyPlaying = ultraPlaying && !ultraSweeping;
      if (ultraPlayBtn) {
        ultraPlayBtn.setAttribute("aria-pressed", steadyPlaying ? "true" : "false");
      }
      if (ultraPlayLabel) {
        ultraPlayLabel.textContent = steadyPlaying ? copy.stopTone : copy.playTone;
      }
      if (ultraPlayIcon) {
        ultraPlayIcon.innerHTML = steadyPlaying ? STOP_SVG : PLAY_SVG;
      }
      if (ultraSweepBtn) {
        ultraSweepBtn.setAttribute("aria-pressed", ultraSweeping ? "true" : "false");
        ultraSweepBtn.textContent = ultraSweeping ? copy.sweepStop : copy.sweepStart;
      }

      const activeHz = getLiveDisplayFreq();
      if (ultraPill) {
        ultraPill.textContent =
          errorText ||
          (ultraSweeping
            ? copy.sweepingPill(activeHz)
            : ultraPlaying
              ? `${copy.livePill} · ${formatKHz(selectedFreq)}`
              : copy.idlePill);
        ultraPill.classList.toggle("is-live", ultraPlaying && !errorText);
      }
      if (ultraNote) {
        ultraNote.textContent =
          errorText ||
          (ultraSweeping
            ? copy.noteSweep(activeHz)
            : ultraPlaying
              ? copy.noteLive(selectedFreq)
              : copy.noteIdle);
        ultraNote.classList.toggle("is-live", ultraPlaying && !errorText);
      }
      if (ultraVolLabel && ultraVolInput) {
        ultraVolLabel.textContent = `${ultraVolInput.value}%`;
      }
    }

    function updateBrainUI(statusOverride) {
      if (brainPlayBtn) {
        brainPlayBtn.setAttribute("aria-pressed", brainPlaying ? "true" : "false");
      }
      if (brainPlayLabel) {
        brainPlayLabel.textContent = brainPlaying ? copy.stopBrain : copy.playBrain;
      }
      if (brainPlayIcon) {
        brainPlayIcon.innerHTML = brainPlaying ? STOP_SVG : PLAY_SVG;
      }
      if (brainPill) {
        brainPill.textContent =
          statusOverride ||
          (brainPlaying
            ? `${copy.livePill} · ${BANDS[brainBand].hz} Hz`
            : copy.idlePill);
        brainPill.classList.toggle("is-live", brainPlaying && !statusOverride);
      }
      if (brainSummary) {
        brainSummary.textContent = copy.brainSummary(brainMode, brainBand);
      }
      if (brainVolLabel && brainVolInput) {
        brainVolLabel.textContent = `${brainVolInput.value}%`;
      }
    }

    function stopUltrasonic(immediate) {
      ultraToken++;
      ultraPlaying = false;
      ultraSweeping = false;
      if (sweepTimerId !== null) {
        window.clearTimeout(sweepTimerId);
        sweepTimerId = null;
      }
      if (ultraOsc && ultraGain && audioCtx) {
        const now = audioCtx.currentTime;
        const oscRef = ultraOsc;
        const gainRef = ultraGain;
        ultraOsc = null;
        ultraGain = null;
        try {
          gainRef.gain.cancelScheduledValues(now);
          gainRef.gain.setValueAtTime(Math.max(0.0001, gainRef.gain.value), now);
          gainRef.gain.linearRampToValueAtTime(0.0001, now + (immediate ? 0.02 : 0.06));
          oscRef.stop(now + (immediate ? 0.03 : 0.08));
        } catch {
          // Ignore stop errors.
        }
        window.setTimeout(() => {
          try {
            gainRef.disconnect();
          } catch {
            // Ignore disconnect errors.
          }
        }, 140);
      }
      updateUltraUI();
      drawAllCanvases();
    }

    function startUltrasonic(isSweep) {
      // Mutex: stop Panel 2 and any previous Panel 1 tone before starting
      if (brainPlaying) stopBrainwave(true);
      if (ultraPlaying) stopUltrasonic(true);

      const token = ++ultraToken;
      const ctx = ensureContext();
      if (!ctx) {
        updateUltraUI(copy.unsupported);
        return;
      }

      // Trigger resume synchronously inside the click gesture (never await before creating/starting nodes)
      const resumePromise =
        ctx.state === "suspended" ? ctx.resume().catch(() => {}) : null;

      if (ultraRate) {
        ultraRate.textContent = copy.rateLive(ctx.sampleRate);
      }

      const analyser = ensureUltraAnalyser(ctx);
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "sine";

      const maxSafeHz = ctx.sampleRate * 0.48;
      const targetVolPct = ultraVolInput ? ultraVolInput.value : 60;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);

      if (isSweep) {
        sweepStartedAt = now;
        sweepEndHz = Math.min(SWEEP_END_HZ, maxSafeHz);
        osc.frequency.setValueAtTime(SWEEP_START_HZ, now);
        osc.frequency.exponentialRampToValueAtTime(sweepEndHz, now + SWEEP_DURATION_SEC);

        const startGain = Math.max(0.0001, computeUltrasonicGain(targetVolPct, SWEEP_START_HZ));
        const highGain = Math.max(0.0001, computeUltrasonicGain(targetVolPct, 16000));
        gain.gain.linearRampToValueAtTime(startGain, now + 0.06);
        gain.gain.linearRampToValueAtTime(highGain, now + 2.5);
        gain.gain.setValueAtTime(highGain, now + SWEEP_DURATION_SEC - 0.12);
        gain.gain.linearRampToValueAtTime(0.0001, now + SWEEP_DURATION_SEC);

        sweepTimerId = window.setTimeout(() => {
          if (token === ultraToken && ultraSweeping) {
            stopUltrasonic(true);
          }
        }, Math.round((SWEEP_DURATION_SEC + 0.08) * 1000));
      } else {
        const safeHz = Math.min(selectedFreq, maxSafeHz);
        osc.frequency.setValueAtTime(safeHz, now);
        const targetGain = Math.max(0.0001, computeUltrasonicGain(targetVolPct, selectedFreq));
        gain.gain.linearRampToValueAtTime(targetGain, now + 0.05);
      }

      osc.connect(gain);
      gain.connect(analyser);
      osc.start(now);

      ultraOsc = osc;
      ultraGain = gain;
      ultraPlaying = true;
      ultraSweeping = Boolean(isSweep);
      updateUltraUI();
      ensureRaf();

      // If the AudioContext was suspended when clicked, re-anchor gain/sweep once running
      if (resumePromise) {
        resumePromise.then(() => {
          if (token !== ultraToken || !ultraPlaying || !ultraGain || !ultraOsc) return;
          if (ultraRate) {
            ultraRate.textContent = copy.rateLive(ctx.sampleRate);
          }
          const t = ctx.currentTime;
          if (ultraSweeping) {
            sweepStartedAt = t;
            ultraOsc.frequency.cancelScheduledValues(t);
            ultraOsc.frequency.setValueAtTime(SWEEP_START_HZ, t);
            ultraOsc.frequency.exponentialRampToValueAtTime(sweepEndHz, t + SWEEP_DURATION_SEC);
          } else {
            const targetGain = Math.max(
              0.0001,
              computeUltrasonicGain(ultraVolInput ? ultraVolInput.value : 60, selectedFreq)
            );
            ultraGain.gain.cancelScheduledValues(t);
            ultraGain.gain.setValueAtTime(Math.max(0.0001, ultraGain.gain.value), t);
            ultraGain.gain.linearRampToValueAtTime(targetGain, t + 0.04);
          }
        });
      }
    }

    function teardownBrainNodes(immediate) {
      if (!audioCtx || brainActiveNodes.length === 0) {
        brainActiveNodes = [];
        return;
      }
      const now = audioCtx.currentTime;
      const nodes = brainActiveNodes;
      brainActiveNodes = [];
      const stopAt = now + (immediate ? 0.03 : 0.14);
      nodes.forEach((node) => {
        try {
          if (typeof node.stop === "function") node.stop(stopAt);
        } catch {
          // Ignore already stopped nodes.
        }
      });
    }

    function stopBrainwave(immediate) {
      brainToken++;
      brainPlaying = false;
      if (brainMasterGain && audioCtx) {
        const now = audioCtx.currentTime;
        try {
          brainMasterGain.gain.cancelScheduledValues(now);
          brainMasterGain.gain.setTargetAtTime(0.0001, now, immediate ? 0.01 : 0.035);
        } catch {
          // Ignore parameter errors.
        }
      }
      teardownBrainNodes(immediate);
      updateBrainUI();
      drawAllCanvases();
    }

    async function mountBrainwaveAudio() {
      const token = ++brainToken;
      if (ultraPlaying) stopUltrasonic(true);

      const ctx = ensureContext();
      if (!ctx) {
        brainPlaying = false;
        updateBrainUI(copy.unsupported);
        return;
      }
      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      if (!brainMasterGain) {
        brainMasterGain = ctx.createGain();
        brainMasterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        brainAnalyser = ctx.createAnalyser();
        brainAnalyser.fftSize = 1024;
        brainAnalyser.smoothingTimeConstant = 0.78;
        brainTimeData = new Uint8Array(brainAnalyser.fftSize);
        brainMasterGain.connect(brainAnalyser);
        brainAnalyser.connect(ctx.destination);
      }

      let bedBuffer = null;
      if (brainBed !== "none") {
        if (!bedCache.has(brainBed)) {
          updateBrainUI(copy.loadingBed);
        }
        bedBuffer = await loadBedBuffer(brainBed);
      }
      if (token !== brainToken || !brainPlaying) return;

      // Cleanly fade out previous group if switching live
      teardownBrainNodes(true);

      const now = ctx.currentTime;
      const groupGain = ctx.createGain();
      groupGain.gain.setValueAtTime(0.0001, now);
      groupGain.connect(brainMasterGain);

      const nodes = [];
      const bandHz = BANDS[brainBand].hz;

      if (brainMode === "isochronic") {
        const carrier = ctx.createOscillator();
        carrier.type = "sine";
        carrier.frequency.setValueAtTime(440, now);

        const envGain = ctx.createGain();
        envGain.gain.setValueAtTime(0, now);

        const lfo = ctx.createOscillator();
        lfo.type = "sine";
        lfo.frequency.setValueAtTime(bandHz, now);

        const lfoScale = ctx.createGain();
        lfoScale.gain.setValueAtTime(MAX_BRAINWAVE_TONE_GAIN * 0.5, now);

        const dc = ctx.createConstantSource();
        dc.offset.setValueAtTime(MAX_BRAINWAVE_TONE_GAIN * 0.5, now);

        lfo.connect(lfoScale);
        lfoScale.connect(envGain.gain);
        dc.connect(envGain.gain);
        carrier.connect(envGain);
        envGain.connect(groupGain);

        carrier.start(now);
        lfo.start(now);
        dc.start(now);
        nodes.push(carrier, lfo, dc);
      } else {
        const leftOsc = ctx.createOscillator();
        const rightOsc = ctx.createOscillator();
        leftOsc.type = "sine";
        rightOsc.type = "sine";
        leftOsc.frequency.setValueAtTime(200, now);
        rightOsc.frequency.setValueAtTime(200 + bandHz, now);

        const mix = ctx.createGain();
        mix.gain.setValueAtTime(MAX_BRAINWAVE_TONE_GAIN, now);

        if (typeof ctx.createStereoPanner === "function") {
          const panL = ctx.createStereoPanner();
          const panR = ctx.createStereoPanner();
          panL.pan.setValueAtTime(-1, now);
          panR.pan.setValueAtTime(1, now);
          leftOsc.connect(panL);
          panL.connect(mix);
          rightOsc.connect(panR);
          panR.connect(mix);
        } else {
          const merger = ctx.createChannelMerger(2);
          leftOsc.connect(merger, 0, 0);
          rightOsc.connect(merger, 0, 1);
          merger.connect(mix);
        }
        mix.connect(groupGain);
        leftOsc.start(now);
        rightOsc.start(now);
        nodes.push(leftOsc, rightOsc);
      }

      if (bedBuffer) {
        const bedSrc = ctx.createBufferSource();
        bedSrc.buffer = bedBuffer;
        bedSrc.loop = true;
        const bedGain = ctx.createGain();
        bedGain.gain.setValueAtTime(0.55, now);
        bedSrc.connect(bedGain);
        bedGain.connect(groupGain);
        bedSrc.start(now);
        nodes.push(bedSrc);
      }

      brainActiveNodes = nodes;
      const volPct = brainVolInput ? Number(brainVolInput.value) : 55;
      const volScalar = Math.pow(Math.max(0, Math.min(100, volPct)) / 100, 1.4);
      groupGain.gain.setTargetAtTime(1.0, now, 0.04);
      brainMasterGain.gain.setTargetAtTime(Math.max(0.0001, volScalar * 0.9), now, 0.04);

      updateBrainUI();
      ensureRaf();
    }

    function drawSpectrumCanvas() {
      if (!ultraCanvas || !ultraCanvas.getContext) return;
      const ctx = ultraCanvas.getContext("2d");
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = ultraCanvas.getBoundingClientRect();
      const width = Math.max(260, Math.round(rect.width));
      const height = Math.max(140, Math.round(rect.height));
      if (ultraCanvas.width !== width * dpr || ultraCanvas.height !== height * dpr) {
        ultraCanvas.width = width * dpr;
        ultraCanvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const padTop = 16;
      const padBottom = 24;
      const plotH = height - padTop - padBottom;
      const nyquist = audioCtx ? audioCtx.sampleRate / 2 : 24000;
      const xForHz = (hz) => Math.max(0, Math.min(width, (hz / nyquist) * width));

      // Shaded 16–19 kHz Decrétalo preserved ultrasonic band
      const x16 = xForHz(16000);
      const x19 = xForHz(19000);
      ctx.fillStyle = "rgba(244, 184, 68, 0.11)";
      ctx.fillRect(x16, padTop, Math.max(4, x19 - x16), plotH);

      // Horizontal baseline
      ctx.strokeStyle = "rgba(247, 243, 238, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, padTop + plotH);
      ctx.lineTo(width, padTop + plotH);
      ctx.stroke();

      // Frequency grid lines & labels
      const ticks = [0, 4000, 8000, 12000, 16000, 19000, Math.round(nyquist / 1000) * 1000];
      ctx.font = '500 10px "Instrument Sans", sans-serif';
      ticks.forEach((hz) => {
        if (hz > nyquist) return;
        const x = xForHz(hz);
        ctx.strokeStyle = "rgba(247, 243, 238, 0.06)";
        ctx.beginPath();
        ctx.moveTo(x, padTop);
        ctx.lineTo(x, padTop + plotH);
        ctx.stroke();

        ctx.fillStyle = hz === 16000 ? "#E5484D" : hz === 19000 ? "#F4B844" : "#9289A8";
        const label = `${Math.round(hz / 1000)}k`;
        const textX = hz === 0 ? 4 : x >= width - 22 ? width - 24 : x - 8;
        ctx.fillText(label, textX, height - 7);
      });

      // Dashed crimson 16 kHz YouTube / MP3 cutoff line
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(229, 72, 77, 0.85)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x16, padTop);
      ctx.lineTo(x16, padTop + plotH);
      ctx.stroke();
      ctx.restore();

      const liveFreq = Math.min(getLiveDisplayFreq(), nyquist);
      const targetX = xForHz(liveFreq);

      if (ultraPlaying && ultraAnalyser && ultraBins) {
        ultraAnalyser.getByteFrequencyData(ultraBins);
        const binCount = ultraBins.length;
        const stepPx = 2;

        // Compute max bin magnitude per pixel bucket so narrow pure-sine peaks never skip between pixels
        const sampleColumnMag = (x) => {
          const b0 = Math.max(0, Math.min(binCount - 1, Math.floor((x / width) * binCount)));
          const b1 = Math.max(
            b0,
            Math.min(binCount - 1, Math.ceil(((x + stepPx) / width) * binCount))
          );
          let maxVal = 0;
          for (let b = b0; b <= b1; b++) {
            if (ultraBins[b] > maxVal) maxVal = ultraBins[b];
          }
          return maxVal / 255;
        };

        ctx.beginPath();
        ctx.moveTo(0, padTop + plotH);
        for (let x = 0; x <= width; x += stepPx) {
          const mag = sampleColumnMag(x);
          const y = padTop + plotH - mag * (plotH - 6);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, padTop + plotH);
        ctx.closePath();
        ctx.fillStyle = "rgba(244, 184, 68, 0.22)";
        ctx.fill();

        ctx.strokeStyle = "#F4B844";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let x = 0; x <= width; x += stepPx) {
          const mag = sampleColumnMag(x);
          const y = padTop + plotH - mag * (plotH - 6);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Highlight active carrier peak dot + live kHz badge using local max around target bin
        const centerBin = Math.round((liveFreq / nyquist) * (binCount - 1));
        let localPeak = 0;
        for (let b = Math.max(0, centerBin - 3); b <= Math.min(binCount - 1, centerBin + 3); b++) {
          if (ultraBins[b] > localPeak) localPeak = ultraBins[b];
        }
        const peakMag = Math.max(0.28, localPeak / 255);
        const peakY = padTop + plotH - peakMag * (plotH - 6);
        ctx.fillStyle = "#F4B844";
        ctx.beginPath();
        ctx.arc(targetX, peakY, 4.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '600 11px "Instrument Sans", sans-serif';
        const tag = formatKHz(liveFreq);
        const tagW = ctx.measureText(tag).width;
        const tagX = Math.min(width - tagW - 8, Math.max(8, targetX - tagW / 2));
        ctx.fillText(tag, tagX, Math.max(12, peakY - 9));
      } else {
        // Static annotated target marker while idle
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = "rgba(244, 184, 68, 0.75)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(targetX, padTop + 18);
        ctx.lineTo(targetX, padTop + plotH);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = "#F4B844";
        ctx.beginPath();
        ctx.arc(targetX, padTop + 18, 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '600 11px "Instrument Sans", sans-serif';
        const tag = formatKHz(selectedFreq);
        const tagW = ctx.measureText(tag).width;
        const tagX = Math.min(width - tagW - 8, Math.max(8, targetX - tagW / 2));
        ctx.fillText(tag, tagX, padTop + 10);
      }

      ctx.restore();
    }

    function drawBrainCanvas() {
      if (!brainCanvas || !brainCanvas.getContext) return;
      const ctx = brainCanvas.getContext("2d");
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = brainCanvas.getBoundingClientRect();
      const width = Math.max(260, Math.round(rect.width));
      const height = Math.max(120, Math.round(rect.height));
      if (brainCanvas.width !== width * dpr || brainCanvas.height !== height * dpr) {
        brainCanvas.width = width * dpr;
        brainCanvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const midY = height / 2;
      ctx.strokeStyle = "rgba(247, 243, 238, 0.09)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();

      if (brainPlaying && brainAnalyser && brainTimeData) {
        brainAnalyser.getByteTimeDomainData(brainTimeData);
        ctx.strokeStyle = "#F4B844";
        ctx.lineWidth = 2;
        ctx.beginPath();
        const step = brainTimeData.length / width;
        for (let x = 0; x < width; x++) {
          const sample = (brainTimeData[Math.floor(x * step)] - 128) / 128;
          const boosted = Math.max(-1, Math.min(1, sample * 2.4));
          const y = midY + boosted * (height * 0.42);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else {
        // Informative idle reference waveform matching selected mode + band
        const bandHz = BANDS[brainBand].hz;
        const cycles = bandHz === 2 ? 2 : bandHz === 6 ? 4 : 6;
        if (brainMode === "isochronic") {
          ctx.strokeStyle = "rgba(244, 184, 68, 0.85)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let x = 0; x <= width; x += 1.5) {
            const nx = x / width;
            const env = 0.5 + 0.5 * Math.sin(nx * Math.PI * 2 * cycles - idlePhase);
            const carrier = Math.sin(nx * 140);
            const y = midY + carrier * env * (height * 0.36);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        } else {
          // Left channel (muted) + Right channel (amber) showing stereo offset
          ctx.strokeStyle = "rgba(182, 174, 201, 0.45)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let x = 0; x <= width; x += 2) {
            const nx = x / width;
            const y = midY + Math.sin(nx * 24) * (height * 0.28);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          ctx.strokeStyle = "#F4B844";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let x = 0; x <= width; x += 2) {
            const nx = x / width;
            const y = midY + Math.sin(nx * (24 + cycles * 0.65)) * (height * 0.28);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      ctx.restore();
    }

    function drawAllCanvases() {
      drawSpectrumCanvas();
      drawBrainCanvas();
    }

    function tick() {
      if (!ultraPlaying && !brainPlaying) {
        rafId = null;
        return;
      }
      idlePhase += 0.04;
      if (ultraSweeping) {
        updateUltraUI();
      }
      drawAllCanvases();
      rafId = window.requestAnimationFrame(tick);
    }

    function ensureRaf() {
      if (rafId === null && typeof window.requestAnimationFrame === "function") {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    // Panel 1 bindings
    freqButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedFreq = Number(btn.getAttribute("data-ultra-freq")) || 8000;
        freqButtons.forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        if (ultraSweeping) {
          startUltrasonic(false);
        } else if (ultraPlaying && ultraOsc && ultraGain && audioCtx) {
          const now = audioCtx.currentTime;
          const safeHz = Math.min(selectedFreq, audioCtx.sampleRate * 0.48);
          ultraOsc.frequency.cancelScheduledValues(now);
          ultraOsc.frequency.setTargetAtTime(safeHz, now, 0.015);
          const nextGain = Math.max(
            0.0001,
            computeUltrasonicGain(ultraVolInput ? ultraVolInput.value : 60, selectedFreq)
          );
          ultraGain.gain.cancelScheduledValues(now);
          ultraGain.gain.setTargetAtTime(nextGain, now, 0.02);
        }
        updateUltraUI();
        updateDiagnosticUI();
        drawSpectrumCanvas();
      });
    });

    ultraPlayBtn?.addEventListener("click", () => {
      if (ultraPlaying && !ultraSweeping) {
        stopUltrasonic(false);
      } else {
        startUltrasonic(false);
      }
    });

    ultraSweepBtn?.addEventListener("click", () => {
      if (ultraSweeping) {
        stopUltrasonic(false);
      } else {
        startUltrasonic(true);
      }
    });

    ultraVolInput?.addEventListener("input", () => {
      if (ultraVolLabel) ultraVolLabel.textContent = `${ultraVolInput.value}%`;
      if (ultraPlaying && ultraGain && audioCtx) {
        const refHz = ultraSweeping ? 16000 : selectedFreq;
        const target = computeUltrasonicGain(ultraVolInput.value, refHz);
        ultraGain.gain.cancelScheduledValues(audioCtx.currentTime);
        ultraGain.gain.setTargetAtTime(Math.max(0.0001, target), audioCtx.currentTime, 0.025);
      }
    });

    diagButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const answer = btn.getAttribute("data-diag-answer");
        if (answer !== "heard" && answer !== "silent") return;
        diagResults[selectedFreq] = answer;
        updateDiagnosticUI();
      });
    });

    diagResetBtn?.addEventListener("click", () => {
      FREQUENCIES.forEach((hz) => delete diagResults[hz]);
      updateDiagnosticUI();
    });

    // Panel 2 bindings
    modeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        brainMode = btn.getAttribute("data-brain-mode") || "isochronic";
        modeButtons.forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        updateBrainUI();
        drawBrainCanvas();
        if (brainPlaying) mountBrainwaveAudio();
      });
    });

    bandButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-brain-band");
        if (!BANDS[next]) return;
        brainBand = next;
        bandButtons.forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        updateBrainUI();
        drawBrainCanvas();
        if (brainPlaying) mountBrainwaveAudio();
      });
    });

    bedButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-brain-bed");
        if (!(next in BEDS)) return;
        brainBed = next;
        bedButtons.forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        if (brainPlaying) mountBrainwaveAudio();
      });
    });

    brainPlayBtn?.addEventListener("click", () => {
      if (brainPlaying) {
        stopBrainwave(false);
      } else {
        brainPlaying = true;
        updateBrainUI();
        mountBrainwaveAudio();
      }
    });

    brainVolInput?.addEventListener("input", () => {
      if (brainVolLabel) brainVolLabel.textContent = `${brainVolInput.value}%`;
      if (brainPlaying && brainMasterGain && audioCtx) {
        const volScalar = Math.pow(
          Math.max(0, Math.min(100, Number(brainVolInput.value) || 0)) / 100,
          1.4
        );
        brainMasterGain.gain.setTargetAtTime(
          Math.max(0.0001, volScalar * 0.9),
          audioCtx.currentTime,
          0.03
        );
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (ultraPlaying) stopUltrasonic(true);
        if (brainPlaying) stopBrainwave(true);
      }
    });

    window.addEventListener("pagehide", () => {
      if (ultraPlaying) stopUltrasonic(true);
      if (brainPlaying) stopBrainwave(true);
    });

    window.addEventListener("resize", drawAllCanvases, { passive: true });

    if (ultraRate) ultraRate.textContent = copy.rateDefault;
    updateUltraUI();
    updateBrainUI();
    updateDiagnosticUI();
    drawAllCanvases();
  }

  window.DecretaloFrequencyLab = {
    MAX_ULTRASONIC_GAIN,
    MAX_AUDIBLE_CHECK_GAIN,
    computeUltrasonicGain,
    computeDiagnostic,
  };

  initFrequencyLab();
})();
