const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");

function walkHtml(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "tests") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(full, results);
    } else if (entry.name.endsWith(".html")) {
      results.push(full);
    }
  }
  return results;
}

const ALL_HTML = walkHtml(ROOT);
const NOINDEX_REL_PATHS = new Set(["share/index.html", "es/download/index.html"]);
const INDEXABLE_HTML = ALL_HTML.filter(
  (file) => !NOINDEX_REL_PATHS.has(path.relative(ROOT, file))
);

test("every indexable HTML page has required SEO tags, valid JSON-LD, and matching sitemap entry", () => {
  const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
  const sitemapLocs = new Set(
    Array.from(sitemap.matchAll(/<loc>(https:\/\/decretalo\.app[^<]*)<\/loc>/g)).map(
      (m) => m[1]
    )
  );

  assert.ok(INDEXABLE_HTML.length >= 20, `Expected >=20 indexable pages, got ${INDEXABLE_HTML.length}`);

  for (const file of INDEXABLE_HTML) {
    const rel = path.relative(ROOT, file);
    const html = fs.readFileSync(file, "utf8");

    const titleMatch = html.match(/<title>([^<]+)<\/title>/);
    assert.ok(titleMatch && titleMatch[1].trim().length >= 15, `${rel}: missing or short <title>`);

    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/);
    assert.ok(descMatch && descMatch[1].trim().length >= 40, `${rel}: missing or short meta description`);

    const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="(https:\/\/decretalo\.app\/[^"]*)"/);
    assert.ok(canonicalMatch, `${rel}: missing canonical link`);

    const expectedPath =
      rel === "index.html"
        ? "https://decretalo.app/"
        : `https://decretalo.app/${rel.replace(/index\.html$/, "")}`;
    assert.equal(canonicalMatch[1], expectedPath, `${rel}: canonical mismatch`);
    assert.ok(sitemapLocs.has(expectedPath), `${rel}: missing from sitemap.xml (${expectedPath})`);

    const h1Matches = html.match(/<h1\b/g) || [];
    assert.equal(h1Matches.length, 1, `${rel}: expected exactly 1 <h1>, found ${h1Matches.length}`);

    // Validate every JSON-LD block parses cleanly
    for (const ldMatch of html.matchAll(
      /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g
    )) {
      assert.doesNotThrow(() => JSON.parse(ldMatch[1]), `${rel}: invalid JSON-LD`);
    }
  }
});

test("every relative href and src across all HTML pages resolves to an existing file", () => {
  for (const file of ALL_HTML) {
    const rel = path.relative(ROOT, file);
    const dir = path.dirname(file);
    const html = fs.readFileSync(file, "utf8");

    for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const target = match[1];
      if (
        target.startsWith("http://") ||
        target.startsWith("https://") ||
        target.startsWith("mailto:") ||
        target.startsWith("#") ||
        target.startsWith("data:")
      ) {
        continue;
      }

      const cleanTarget = target.split(/[?#]/)[0];
      const resolved = path.resolve(dir, cleanTarget);
      const exists =
        fs.existsSync(resolved) ||
        (cleanTarget.endsWith("/") && fs.existsSync(path.join(resolved, "index.html")));

      assert.ok(
        exists,
        `${rel}: broken relative reference "${target}" -> ${path.relative(ROOT, resolved)}`
      );
    }
  }
});

test("robots.txt points to sitemap.xml and keeps /share/ out of crawl", () => {
  const robots = fs.readFileSync(path.join(ROOT, "robots.txt"), "utf8");
  assert.match(robots, /Sitemap:\s*https:\/\/decretalo\.app\/sitemap\.xml/);
  assert.match(robots, /Disallow:\s*\/share\//);
});

test("site.js decorates iOS and Android store links with campaign attribution", () => {
  const siteScript = fs.readFileSync(path.join(ROOT, "assets", "site.js"), "utf8");
  const iosLink = {
    attrs: { "data-store-link": "ios", "data-campaign": "home_en_hero" },
    getAttribute(name) {
      return this.attrs[name] ?? null;
    },
    setAttribute(name, value) {
      this.attrs[name] = value;
    },
  };
  const androidLink = {
    attrs: { "data-store-link": "android", "data-campaign": "home_en_hero" },
    getAttribute(name) {
      return this.attrs[name] ?? null;
    },
    setAttribute(name, value) {
      this.attrs[name] = value;
    },
  };

  const document = {
    documentElement: { lang: "en" },
    body: { dataset: { campaign: "home_en", noSticky: "true" } },
    querySelector() {
      return null;
    },
    querySelectorAll(sel) {
      return sel === "[data-store-link]" ? [iosLink, androidLink] : [];
    },
    addEventListener() {},
  };

  vm.runInNewContext(siteScript, {
    URLSearchParams,
    encodeURIComponent,
    document,
    navigator: { userAgent: "Mozilla/5.0" },
    window: { addEventListener() {}, matchMedia: () => ({ matches: false }) },
  });

  assert.match(
    iosLink.attrs.href,
    /^https:\/\/apps\.apple\.com\/us\/app\/.*\?pt=120254183&ct=web_home_en_hero&mt=8$/
  );
  assert.match(
    androidLink.attrs.href,
    /^https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.decretalo\.app&referrer=utm_source%3Ddecretalo_web%26utm_medium%3Dorganic_seo%26utm_campaign%3Dhome_en_hero$/
  );
});

test("site.js loads Meta Pixel only on decretalo.app and tracks outbound store clicks", () => {
  const siteScript = fs.readFileSync(path.join(ROOT, "assets", "site.js"), "utf8");

  function runWithHost(hostname, pathname = "/descargar/", lang = "es") {
    const scriptsInserted = [];
    const docListeners = {};
    const document = {
      documentElement: { lang },
      body: { dataset: { campaign: "download_es", noSticky: "true" } },
      head: {
        appendChild(node) {
          scriptsInserted.push(node);
        },
      },
      createElement(tag) {
        return { tag, async: false, src: "" };
      },
      getElementsByTagName() {
        return [];
      },
      querySelector() {
        return null;
      },
      querySelectorAll() {
        return [];
      },
      addEventListener(type, fn) {
        docListeners[type] = fn;
      },
    };
    const win = {
      location: { hostname, pathname },
      addEventListener() {},
      matchMedia: () => ({ matches: false }),
    };

    vm.runInNewContext(siteScript, {
      URLSearchParams,
      encodeURIComponent,
      decodeURIComponent,
      document,
      navigator: { userAgent: "Mozilla/5.0" },
      window: win,
    });

    return { win, scriptsInserted, docListeners };
  }

  const localRun = runWithHost("localhost");
  assert.equal(localRun.scriptsInserted.length, 0, "must not load Meta Pixel on localhost");
  assert.equal(localRun.win.fbq, undefined, "must not define fbq on localhost");

  const prodRun = runWithHost("decretalo.app", "/descargar/", "es");
  const fbScripts = prodRun.scriptsInserted.filter(
    (s) => s.src === "https://connect.facebook.net/en_US/fbevents.js"
  );
  assert.equal(fbScripts.length, 1);
  assert.equal(fbScripts[0].async, true);
  assert.ok(
    prodRun.scriptsInserted.some(
      (s) => s.src === "https://us-assets.i.posthog.com/static/array.js"
    )
  );
  assert.equal(prodRun.win.fbq.queue.length, 2);
  assert.deepEqual(Array.from(prodRun.win.fbq.queue[0]), ["init", "1172291608527194"]);
  assert.deepEqual(Array.from(prodRun.win.fbq.queue[1]), ["track", "PageView"]);

  const iosLink = {
    getAttribute(name) {
      if (name === "href") {
        return "https://apps.apple.com/mx/app/decr%C3%A9talo/id6776760425?pt=120254183&ct=web_download_es&mt=8";
      }
      if (name === "data-campaign") return "download_es";
      return null;
    },
  };
  prodRun.docListeners.click({
    target: {
      closest(sel) {
        return sel === "a[href]" ? iosLink : null;
      },
    },
  });
  assert.deepEqual(JSON.parse(JSON.stringify(Array.from(prodRun.win.fbq.queue[2]))), [
    "trackCustom",
    "AppStoreClick",
    {
      store: "ios",
      campaign: "download_es",
      lang: "es",
      page_path: "/descargar/",
    },
  ]);

  const stickyAndroidLink = {
    getAttribute(name) {
      if (name === "href") {
        return "https://play.google.com/store/apps/details?id=com.decretalo.app&referrer=utm_source%3Ddecretalo_web";
      }
      return null;
    },
  };
  prodRun.docListeners.click({
    target: {
      closest(sel) {
        return sel === "a[href]" ? stickyAndroidLink : null;
      },
    },
  });
  assert.deepEqual(JSON.parse(JSON.stringify(Array.from(prodRun.win.fbq.queue[3]))), [
    "trackCustom",
    "GooglePlayClick",
    {
      store: "android",
      campaign: "download_es",
      lang: "es",
      page_path: "/descargar/",
    },
  ]);
});

test("generator.js renders personalized Spanish and English scripts across goals and styles", () => {
  const genScript = fs.readFileSync(path.join(ROOT, "assets", "generator.js"), "utf8");

  for (const lang of ["es", "en"]) {
    const goalButtons = ["wealth", "self", "sleep", "love", "career", "health"].map(
      (goal) => {
        const listeners = {};
        return {
          goal,
          pressed: goal === "wealth" ? "true" : "false",
          getAttribute(name) {
            return name === "data-gen-goal" ? goal : null;
          },
          setAttribute(name, val) {
            if (name === "aria-pressed") this.pressed = val;
          },
          addEventListener(ev, fn) {
            listeners[ev] = fn;
          },
          click() {
            listeners.click?.();
          },
        };
      }
    );

    const styleButtons = ["affirmations", "future", "robotic"].map((style) => {
      const listeners = {};
      return {
        style,
        pressed: style === "affirmations" ? "true" : "false",
        getAttribute(name) {
          return name === "data-gen-style" ? style : null;
        },
        setAttribute(name, val) {
          if (name === "aria-pressed") this.pressed = val;
        },
        addEventListener(ev, fn) {
          listeners[ev] = fn;
        },
        click() {
          listeners.click?.();
        },
      };
    });

    const inputListeners = { name: null, wish: null };
    const nameInput = {
      value: "Elena",
      addEventListener(ev, fn) {
        inputListeners.name = fn;
      },
    };
    const wishInput = {
      value: lang === "es" ? "mi negocio próspero" : "my thriving studio",
      addEventListener(ev, fn) {
        inputListeners.wish = fn;
      },
    };
    const outputEl = { textContent: "" };
    const statsEl = { textContent: "" };
    const presetEl = { textContent: "" };
    const statusEl = { textContent: "" };
    let shuffleFn = null;

    const root = {
      querySelector(sel) {
        const map = {
          "[data-gen-name]": nameInput,
          "[data-gen-wish]": wishInput,
          "[data-gen-output]": outputEl,
          "[data-gen-stats]": statsEl,
          "[data-gen-preset]": presetEl,
          "[data-gen-status]": statusEl,
          "[data-gen-copy]": { addEventListener() {} },
          "[data-gen-shuffle]": {
            addEventListener(ev, fn) {
              if (ev === "click") shuffleFn = fn;
            },
          },
        };
        return map[sel] ?? null;
      },
      querySelectorAll(sel) {
        if (sel === "[data-gen-goal]") return goalButtons;
        if (sel === "[data-gen-style]") return styleButtons;
        return [];
      },
    };

    vm.runInNewContext(genScript, {
      document: {
        documentElement: { lang },
        querySelector(sel) {
          return sel === "[data-script-generator]" ? root : null;
        },
      },
      navigator: { clipboard: { writeText: async () => {} } },
      window: {},
    });

    for (const g of goalButtons) {
      g.click();
      for (const s of styleButtons) {
        s.click();
        assert.ok(outputEl.textContent.length > 60, `${lang}/${g.goal}/${s.style} script too short`);
        assert.ok(
          outputEl.textContent.includes(wishInput.value),
          `${lang}/${g.goal}/${s.style} should incorporate user wish`
        );
        assert.ok(presetEl.textContent.length > 10, `${lang}/${g.goal} missing preset`);
        const first = outputEl.textContent;
        shuffleFn();
        assert.notEqual(outputEl.textContent, first, `${lang}/${g.goal}/${s.style} shuffle should vary`);
      }
    }
  }
});

test("core download and landing pages render both App Store and Google Play buttons", () => {
  const expectedDualStorePages = [
    "index.html",
    "en/index.html",
    "descargar/index.html",
    "download/index.html",
    "es/creador-de-subliminales/index.html",
    "en/subliminal-maker/index.html",
    "es/generador-de-decretos/index.html",
    "en/affirmation-script-generator/index.html",
    "es/prueba-frecuencias-subliminales/index.html",
    "en/ultrasonic-frequency-test/index.html",
    "en/alternatives/thinkup-and-subliminal-app-alternatives/index.html",
  ];

  for (const rel of expectedDualStorePages) {
    const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
    assert.match(html, /data-store-link="ios"/, `${rel}: missing App Store link`);
    assert.match(html, /data-store-link="android"/, `${rel}: missing Google Play link`);
    assert.match(
      html,
      /https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.decretalo\.app/,
      `${rel}: missing Google Play store URL`
    );
  }
});

test("bundled studio ambient audio loops exist and are non-empty", () => {
  for (const filename of ["theta-drift.mp3", "soft-rain-tone.mp3", "lunar-hum.mp3"]) {
    const full = path.join(ROOT, "assets", "audio", filename);
    assert.ok(fs.existsSync(full), `Missing audio asset: ${filename}`);
    assert.ok(fs.statSync(full).size > 20_000, `Audio asset unexpectedly small: ${filename}`);
  }
});

test("frequency-lab.js enforces ultrasonic gain safety cap, never autoplays, and updates ES/EN diagnostics", () => {
  const labScript = fs.readFileSync(path.join(ROOT, "assets", "frequency-lab.js"), "utf8");

  for (const lang of ["es", "en"]) {
    let audioContextCreated = false;

    const makeBtn = (attrs, extra = {}) => {
      const listeners = {};
      const state = { attrs: { ...attrs }, listeners, ...extra };
      return {
        ...state,
        getAttribute(name) {
          return state.attrs[name] ?? null;
        },
        setAttribute(name, val) {
          state.attrs[name] = String(val);
        },
        addEventListener(ev, fn) {
          listeners[ev] = fn;
        },
        click() {
          listeners.click?.();
        },
        querySelector(sel) {
          return extra.badge && sel === "[data-freq-badge]" ? extra.badge : null;
        },
      };
    };

    const makeBadge = () => ({
      textContent: "",
      classes: new Set(),
      classList: {
        add(...cs) {
          cs.forEach((c) => this._set.add(c));
        },
        remove(...cs) {
          cs.forEach((c) => this._set.delete(c));
        },
        _set: null,
      },
    });

    const freqButtons = [8000, 14000, 16000, 17500, 19000].map((hz) => {
      const badge = makeBadge();
      badge.classList._set = badge.classes;
      return makeBtn(
        { "data-ultra-freq": String(hz), "aria-pressed": hz === 8000 ? "true" : "false" },
        { badge }
      );
    });

    const diagButtons = ["heard", "silent"].map((ans) =>
      makeBtn({ "data-diag-answer": ans })
    );
    const diagResetBtn = makeBtn({});
    const modeButtons = ["isochronic", "binaural"].map((m) =>
      makeBtn({ "data-brain-mode": m, "aria-pressed": m === "isochronic" ? "true" : "false" })
    );
    const bandButtons = ["delta", "theta", "alpha"].map((b) =>
      makeBtn({ "data-brain-band": b, "aria-pressed": b === "theta" ? "true" : "false" })
    );
    const bedButtons = ["none", "theta-drift", "soft-rain", "lunar-hum"].map((b) =>
      makeBtn({ "data-brain-bed": b, "aria-pressed": b === "theta-drift" ? "true" : "false" })
    );

    const diagTitle = { textContent: "" };
    const diagBody = { textContent: "" };
    const diagQuestion = { textContent: "" };
    const brainSummary = { textContent: "" };
    const ultraRate = { textContent: "" };
    const ultraVolLabel = { textContent: "" };
    const brainVolLabel = { textContent: "" };
    const ultraPlayBtn = makeBtn({ "aria-pressed": "false" });
    const ultraSweepBtn = makeBtn({ "aria-pressed": "false" });
    const ultraPill = {
      textContent: "",
      classList: { toggle() {} },
    };
    const ultraNote = {
      textContent: "",
      classList: { toggle() {} },
    };

    const root = {
      querySelector(sel) {
        const map = {
          "[data-ultra-rate]": ultraRate,
          "[data-ultra-play]": ultraPlayBtn,
          "[data-ultra-sweep]": ultraSweepBtn,
          "[data-ultra-pill]": ultraPill,
          "[data-ultra-note]": ultraNote,
          "[data-ultra-volume]": { value: "60", addEventListener() {} },
          "[data-ultra-volume-label]": ultraVolLabel,
          "[data-diag-question]": diagQuestion,
          "[data-diag-reset]": diagResetBtn,
          "[data-diag-title]": diagTitle,
          "[data-diag-body]": diagBody,
          "[data-brain-summary]": brainSummary,
          "[data-brain-volume]": { value: "55", addEventListener() {} },
          "[data-brain-volume-label]": brainVolLabel,
        };
        return map[sel] ?? null;
      },
      querySelectorAll(sel) {
        if (sel === "[data-ultra-freq]") return freqButtons;
        if (sel === "[data-diag-answer]") return diagButtons;
        if (sel === "[data-brain-mode]") return modeButtons;
        if (sel === "[data-brain-band]") return bandButtons;
        if (sel === "[data-brain-bed]") return bedButtons;
        return [];
      },
    };

    let startedOscCount = 0;
    const makeAudioParam = (initial = 0) => ({
      value: initial,
      setValueAtTime(v) {
        this.value = v;
      },
      linearRampToValueAtTime(v) {
        this.value = v;
      },
      exponentialRampToValueAtTime(v) {
        this.value = v;
      },
      setTargetAtTime(v) {
        this.value = v;
      },
      cancelScheduledValues() {},
    });

    const win = {
      AudioContext: function FakeAudioContext() {
        audioContextCreated = true;
        this.sampleRate = 48000;
        this.currentTime = 0;
        this.state = "running";
        this.destination = {};
        this.resume = async () => {};
        this.createAnalyser = () => ({
          fftSize: 4096,
          frequencyBinCount: 2048,
          connect() {},
          getByteFrequencyData() {},
        });
        this.createGain = () => ({
          gain: makeAudioParam(0),
          connect() {},
          disconnect() {},
        });
        this.createOscillator = () => {
          let started = false;
          return {
            type: "sine",
            frequency: makeAudioParam(440),
            connect() {},
            start() {
              started = true;
              startedOscCount++;
            },
            stop() {
              if (!started) {
                throw new Error("InvalidStateError: cannot call stop without calling start first");
              }
            },
          };
        };
      },
      addEventListener() {},
      setTimeout() {
        return 1;
      },
      clearTimeout() {},
    };

    vm.runInNewContext(labScript, {
      Uint8Array,
      document: {
        documentElement: { lang },
        body: { dataset: { rootPrefix: "../../" } },
        hidden: false,
        querySelector(sel) {
          return sel === "[data-frequency-lab]" ? root : null;
        },
        addEventListener() {},
      },
      window: win,
    });

    assert.equal(audioContextCreated, false, `${lang}: must never autoplay/create AudioContext on load`);
    assert.ok(win.DecretaloFrequencyLab, `${lang}: helper should be exposed`);

    // Clicking Play and Sweep must start oscillators before any stop() call
    ultraPlayBtn.click();
    assert.equal(audioContextCreated, true, `${lang}: clicking Play creates AudioContext`);
    assert.equal(ultraPlayBtn.getAttribute("aria-pressed"), "true");
    ultraSweepBtn.click();
    assert.equal(ultraSweepBtn.getAttribute("aria-pressed"), "true", `${lang}: Sweep must activate cleanly`);
    assert.ok(startedOscCount >= 2, `${lang}: Play and Sweep must both start oscillators`);
    ultraSweepBtn.click();
    assert.equal(ultraSweepBtn.getAttribute("aria-pressed"), "false", `${lang}: Sweep stops cleanly`);

    const {
      MAX_ULTRASONIC_GAIN,
      MAX_AUDIBLE_CHECK_GAIN,
      computeUltrasonicGain,
      computeDiagnostic,
    } = win.DecretaloFrequencyLab;
    assert.ok(MAX_ULTRASONIC_GAIN <= 0.16, "ultrasonic gain cap must remain ear-safe");
    assert.ok(MAX_AUDIBLE_CHECK_GAIN <= 0.10, "8 kHz audible check gain cap must remain gentle");
    assert.equal(computeUltrasonicGain(0, 17500), 0);
    assert.ok(computeUltrasonicGain(100, 8000) <= MAX_AUDIBLE_CHECK_GAIN);
    assert.ok(computeUltrasonicGain(100, 17500) <= MAX_ULTRASONIC_GAIN);
    assert.ok(computeUltrasonicGain(500, 17500) <= MAX_ULTRASONIC_GAIN);

    // Silent at default 8 kHz -> prompts mute/system volume check
    diagButtons[1].click();
    assert.match(diagBody.textContent, /8 kHz/, `${lang}: silent 8 kHz should prompt volume/mute check`);

    // Mark 8 kHz heard, then 17.5 kHz silent => Bluetooth/audible recommendation
    diagButtons[0].click();
    freqButtons[3].click();
    diagButtons[1].click();
    assert.match(diagBody.textContent, /-18 dB/i, `${lang}: should recommend audible blend on 17.5 kHz roll-off`);

    // Select 19 kHz -> mark heard => confirms full ultrasonic pass-through
    freqButtons[4].click();
    diagButtons[0].click();
    assert.match(diagTitle.textContent, /19 kHz/, `${lang}: should confirm 19 kHz pass-through`);

    // Reset clears recorded results
    diagResetBtn.click();
    assert.equal(
      diagTitle.textContent,
      computeDiagnostic({}, lang).title,
      `${lang}: reset should restore initial prompt`
    );

    // Switch to Binaural + Delta 2 Hz updates DSP summary readout
    modeButtons[1].click();
    bandButtons[0].click();
    assert.match(brainSummary.textContent, /200 Hz.*202 Hz/, `${lang}: binaural Delta should show 200/202 Hz`);
  }
});

test("vision-movie.js fires Meta Pixel Purchase once per order with eventID dedupe and skips upsell returns", async () => {
  const vmScript = fs.readFileSync(path.join(ROOT, "assets", "vision-movie.js"), "utf8");

  function runReturnScenario({ search, statusPayload, storageSeed = {}, withFbq = true, withPostHog = true }) {
    const store = new Map(Object.entries(storageSeed));
    const calls = [];
    const phCalls = [];
    const rootEl = {
      hidden: true,
      innerHTML: "",
      querySelector() { return null; },
      querySelectorAll() { return []; },
      addEventListener() {},
      contains() { return false; },
    };
    const doc = {
      documentElement: { lang: "en" },
      cookie: "_fbp=fb.1.1700000000000.123456; _fbc=fb.1.1700000000000.AbCdEf",
      body: { style: {}, dataset: {}, setAttribute() {}, removeAttribute() {} },
      getElementById(id) { return id === "vm-app" ? rootEl : null; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      addEventListener() {},
      removeEventListener() {},
      createElement() {
        return {
          id: "", className: "", style: {}, innerHTML: "",
          setAttribute() {}, addEventListener() {}, appendChild() {}, remove() {},
          querySelector() { return null; }, querySelectorAll() { return []; },
        };
      },
    };
    const win = {
      DECRETALO_VISION_API_BASE: "https://decretalo-api.onrender.com",
      location: { search, hash: "", pathname: "/en/vision-movie/", href: "https://decretalo.app/en/vision-movie/" + search },
      localStorage: {
        getItem(k) { return store.has(k) ? store.get(k) : null; },
        setItem(k, v) { store.set(k, String(v)); },
        removeItem(k) { store.delete(k); },
      },
      history: { replaceState() {} },
      crypto: { randomUUID: () => "11111111-2222-4333-8444-555555555555" },
      scrollTo() {},
      setTimeout() { return 1; },
      clearTimeout() {},
      setInterval() { return 1; },
      clearInterval() {},
      requestAnimationFrame() { return 1; },
      cancelAnimationFrame() {},
      addEventListener() {},
      removeEventListener() {},
      matchMedia: () => ({ matches: false }),
    };
    if (withFbq) {
      win.fbq = function (...args) { calls.push(args); };
    }
    if (withPostHog) {
      win.posthog = { capture(...args) { phCalls.push(args); } };
    }

    vm.runInNewContext(vmScript, {
      window: win,
      document: doc,
      navigator: { userAgent: "Mozilla/5.0" },
      URLSearchParams,
      URL: { createObjectURL: () => "blob:mock", revokeObjectURL() {} },
      encodeURIComponent,
      decodeURIComponent,
      setTimeout: win.setTimeout,
      clearTimeout: win.clearTimeout,
      setInterval: win.setInterval,
      clearInterval: win.clearInterval,
      Date,
      Math,
      JSON,
      Promise,
      fetch: async () => ({
        ok: true,
        status: 200,
        json: async () => statusPayload,
      }),
    });

    return new Promise((resolve) => setImmediate(() => resolve({ calls, phCalls, store, rootHtml: rootEl.innerHTML })));
  }

  // 1. Paid Director's Cut order fires Purchase once with matching eventID
  const paidRun = await runReturnScenario({
    search: "?order=aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee&session_id=cs_test_1",
    statusPayload: {
      orderId: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee",
      status: "paid",
      paid: true,
      lang: "en",
      planTier: "collector",
      rushDelivery: false,
    },
  });
  assert.equal(paidRun.calls.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(paidRun.calls[0])), [
    "track",
    "Purchase",
    {
      value: 69.99,
      currency: "USD",
      content_name: "collector",
      content_ids: ["vision_movie_collector"],
      content_type: "product",
      num_items: 1,
    },
    { eventID: "order_aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee" },
  ]);
  assert.equal(paidRun.store.get("vm_fbq_purchase_aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee"), "1");

  // 2. Page reload / repeat poll does NOT double-fire Purchase
  const repeatRun = await runReturnScenario({
    search: "?order=aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee&session_id=cs_test_1",
    statusPayload: { orderId: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee", status: "paid", paid: true, planTier: "collector" },
    storageSeed: { "vm_fbq_purchase_aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee": "1" },
  });
  assert.equal(repeatRun.calls.length, 0);

  // 3. Unpaid / pending status does NOT fire Purchase
  const unpaidRun = await runReturnScenario({
    search: "?order=bbbbbbbb-bbbb-4ccc-8ddd-eeeeeeeeeeee&session_id=cs_test_2",
    statusPayload: { orderId: "bbbbbbbb-bbbb-4ccc-8ddd-eeeeeeeeeeee", status: "awaiting_payment", paid: false, planTier: "director" },
  });
  assert.equal(unpaidRun.calls.length, 0);

  // 4. Upsell return URL does NOT re-fire base Purchase
  const upsellRun = await runReturnScenario({
    search: "?order=cccccccc-bbbb-4ccc-8ddd-eeeeeeeeeeee&session_id=cs_test_3&upsell=express&upsell_session_id=cs_up_1",
    statusPayload: { orderId: "cccccccc-bbbb-4ccc-8ddd-eeeeeeeeeeee", status: "paid", paid: true, planTier: "director", rushDelivery: true },
  });
  assert.equal(upsellRun.calls.length, 0);

  // 5. Missing fbq (localhost / ad blocker) never throws or poisons dedupe storage
  const noFbqRun = await runReturnScenario({
    search: "?order=dddddddd-bbbb-4ccc-8ddd-eeeeeeeeeeee&session_id=cs_test_4",
    statusPayload: { orderId: "dddddddd-bbbb-4ccc-8ddd-eeeeeeeeeeee", status: "paid", paid: true, planTier: "standard" },
    withFbq: false,
  });
  assert.equal(noFbqRun.calls.length, 0);
  assert.equal(noFbqRun.store.get("vm_fbq_purchase_dddddddd-bbbb-4ccc-8ddd-eeeeeeeeeeee"), undefined);

  // 6. Verify static hooks exist for ViewContent, InitiateCheckout, metaAttribution, and PostHog funnel events
  assert.match(vmScript, /trackMetaPixel\(\s*"ViewContent"/);
  assert.match(vmScript, /trackMetaPixel\(\s*"InitiateCheckout"/);
  assert.match(vmScript, /metaAttribution:\s*getMetaAttribution\(\)/);
  assert.deepEqual(JSON.parse(JSON.stringify(paidRun.phCalls)), [
    [
      "vm_purchase_completed",
      {
        order_id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee",
        plan_tier: "collector",
        value_usd: 69.99,
        currency: "USD",
        lang: "en",
      },
    ],
  ]);
  assert.equal(paidRun.store.get("vm_ph_purchase_aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee"), "1");
  assert.equal(unpaidRun.phCalls.length, 0);
  assert.equal(upsellRun.phCalls.length, 0);
  assert.match(vmScript, /trackPostHog\(\s*"vm_step_viewed"/);
  assert.match(vmScript, /trackPostHog\(\s*"vm_preview_requested"/);
  assert.match(vmScript, /trackPostHog\(\s*"vm_preview_stills_ready"/);
  assert.match(vmScript, /trackPostHog\(\s*"vm_preview_stills_failed"/);
  assert.match(vmScript, /trackPostHog\(\s*"vm_preview_video_ready"/);
  assert.match(vmScript, /trackPostHog\(\s*"vm_preview_video_failed"/);
  assert.match(vmScript, /trackPostHog\(\s*"vm_initiate_checkout"/);
  for (const ev of [
    "vm_scene_toggled",
    "vm_scenes_cleared",
    "vm_custom_wish_added",
    "vm_board_uploaded",
    "vm_board_upload_rejected",
    "vm_board_removed",
    "vm_board_extracted",
    "vm_board_chip_toggled",
    "vm_moment_selected",
    "vm_selfie_uploaded",
    "vm_selfie_validated",
    "vm_selfie_removed",
    "vm_guest_photo_uploaded",
    "vm_consent_toggled",
    "vm_people_blocked",
    "vm_style_selected",
    "vm_ending_selected",
    "vm_preview_video_started",
    "vm_reset_clicked",
  ]) {
    assert.match(vmScript, new RegExp(`trackPostHog\\(\\s*"${ev}"`));
  }
  assert.match(vmScript, /data-action="auto-board"/);
  assert.match(vmScript, /function autoBuildStarterBoard\(/);
  assert.match(vmScript, /var FEATURED_SCENES = \[/);
  assert.doesNotMatch(vmScript, /PRESELECTED_SCENES/);
  assert.match(vmScript, /selectedScenes:\s*\[\]/);
  assert.match(vmScript, /sceneOrder:\s*\[\]/);
  assert.match(vmScript, /merged\.selectedScenes = \[\];/);
  assert.match(vmScript, /var INTERLEAVED_SCENES = buildInterleavedScenes\(/);
  assert.match(vmScript, /id="vm-scene-search"/);
  assert.match(vmScript, /id="vm-wish-form"/);
  assert.match(vmScript, /var MAX_WISH_LEN = 32;/);
  assert.match(vmScript, /function addCustomWish\(/);
  assert.match(vmScript, /function isAllowedBoardImage\(/);
  assert.match(vmScript, /function fetchWithTimeout\(/);
  assert.match(vmScript, /result\.data\.status === "skipped"/);
  assert.match(vmScript, /if \(!isZeroTotal\)/);
  assert.match(vmScript, /function foldText\(/);
  assert.match(vmScript, /if \(step === "board_preview"\)/);
  assert.match(vmScript, /action === "remove-board"/);
  assert.match(vmScript, /customWishes:/);
  assert.match(vmScript, /uploadOwn:\s*"Upload my own board"/);
  assert.match(vmScript, /uploadOwn:\s*"Subir mi propio board"/);
  assert.match(vmScript, /data-action="submit-voice"/);
  assert.match(vmScript, /!session\.audioUrl && draft\.audioMode !== "music"/);
  assert.match(vmScript, /function getHeroMomentLabel\(/);
  assert.match(vmScript, /function runBoardExtraction\(/);
  assert.match(vmScript, /function renderVideoWatermarkHtml\(/);
  assert.match(vmScript, /function launchFilmPreview\(/);
  assert.match(vmScript, /function clearUploadBoardState\(/);
  assert.match(vmScript, /function stopStepMedia\(/);
  assert.match(vmScript, /function syncBoardSampleEdits\(/);
  assert.match(vmScript, /function loadUploadContext\(/);
  assert.match(vmScript, /function submitDeferredPhotos\(/);
  assert.match(vmScript, /action === "skip-selfie"/);
  assert.match(vmScript, /action === "unskip-selfie"/);
  assert.match(vmScript, /trackPostHog\("vm_selfie_skipped_for_traits"/);
  assert.match(vmScript, /trackPostHog\("vm_deferred_photos_uploaded"/);
  assert.match(vmScript, /var MAX_HERO_MOMENT_LEN = 64;/);
  assert.doesNotMatch(
    fs.readFileSync(path.join(ROOT, "en", "vision-movie", "index.html"), "utf8"),
    /your board and choices stay inside your own browser/
  );
  assert.match(
    fs.readFileSync(path.join(ROOT, "en", "vision-movie", "index.html"), "utf8"),
    /Uploaded vision boards are saved privately for up to 30 days/
  );
  assert.match(
    fs.readFileSync(path.join(ROOT, "es", "pelicula-de-vision", "index.html"), "utf8"),
    /Los vision boards subidos se guardan de forma privada hasta por 30 días/
  );
  assert.match(vmScript, /var VALID_STEPS = \{/);
  assert.match(vmScript, /result\.status === 429/);
  assert.match(vmScript, /filmSubRateLimited:/);
  assert.match(vmScript, /extractMaxHint:/);
  assert.match(vmScript, /id="vm-moment-form"/);
  assert.match(vmScript, /id="vm-board-goal-form"/);
  assert.match(vmScript, /"builder", "collage", "board_preview", "moment", "people", "style",\s*"film_preview", "voice", "poster", "email", "checkout", "upsells"/);
  assert.doesNotMatch(vmScript, /data-target="preview"/);
  assert.match(vmScript, /if \(merged\.step === "preview"\) merged\.step = "film_preview";/);
  assert.match(vmScript, /if \(draft\.step === "preview" \|\| draft\.step === "film_preview"\) render\(\);/);
  assert.doesNotMatch(vmScript, /if \(draft\.step === "preview"\) render\(\);/);
  assert.doesNotMatch(vmScript, /data-target="ending"/);
  assert.match(vmScript, /if \(merged\.step === "ending"\) merged\.step = "voice";/);
  assert.match(vmScript, /summaryHero:\s*"Centerpiece"/);
  assert.match(vmScript, /summaryHero:\s*"Momento central"/);
  assert.match(vmScript, /stage1Deferred:\s*"Preparing your look/);
  assert.match(vmScript, /stage1Deferred:\s*"Preparando tu look/);
  assert.match(
    vmScript.replace(/^\s*\/\*[\s\S]*?\*\//, ""),
    /if \(step === "collage" && draft\.boardRoute === "upload"\)/
  );
  assert.match(
    vmScript.replace(/^\s*\/\*[\s\S]*?\*\//, ""),
    /f && f\.slot === "hero"/
  );
  assert.doesNotMatch(
    vmScript,
    /#ffb4b6/i,
    "vision-movie.js must not use unreadable pale-pink #ffb4b6 on light paper"
  );
  assert.doesNotMatch(
    vmScript.replace(/^\s*\/\*[\s\S]*?\*\//, ""),
    /Muse Video 2/i,
    "User-facing copy must not mention Muse Video 2"
  );
  assert.match(
    vmScript,
    /be\.status === "loading" \? ' disabled aria-disabled="true"' : ""/
  );
  assert.match(
    vmScript,
    /session\.selfieCheck\.status === "checking"/
  );
  assert.match(
    vmScript,
    /fetchWithTimeout\(API_BASE \+ "\/api\/vision-movie\/board\/extract"/
  );
  assert.match(
    vmScript,
    /fetchWithTimeout\(API_BASE \+ "\/api\/vision-movie\/selfies\/validate"/
  );
  const vmCss = fs.readFileSync(path.join(ROOT, "assets", "vision-movie.css"), "utf8");
  assert.doesNotMatch(vmCss, /--vm-ink-muted/, "vision-movie.css must use --vm-muted (not undefined --vm-ink-muted)");
  assert.doesNotMatch(vmCss, /min-height:\s*148px/, "Do not combine fixed min-height with aspect-ratio:4/3 on 320px style cards");
  assert.match(vmCss, /aspect-ratio:\s*3\s*\/\s*4/);
  assert.match(
    fs.readFileSync(path.join(ROOT, "en", "vision-movie", "index.html"), "utf8"),
    /vision-movie\.css\?v=20270101v3/
  );
  assert.match(
    fs.readFileSync(path.join(ROOT, "es", "pelicula-de-vision", "index.html"), "utf8"),
    /vision-movie\.css\?v=20270101v3/
  );
  assert.match(
    fs.readFileSync(path.join(ROOT, "en", "vision-movie", "index.html"), "utf8"),
    /vision-movie\.js\?v=20270101v8/
  );
  assert.match(
    fs.readFileSync(path.join(ROOT, "es", "pelicula-de-vision", "index.html"), "utf8"),
    /vision-movie\.js\?v=20270101v8/
  );
  assert.match(vmScript, /var FILM_GRADE_FILTERS = \{/);
  assert.match(vmScript, /function ensureFilmGradeSvgDefs\(/);
  assert.match(vmCss, /url\(#vm-grade-kodachrome-vintage\)/);
  assert.doesNotMatch(
    fs.readFileSync(path.join(ROOT, "en", "vision-movie", "index.html"), "utf8"),
    /js\.stripe\.com\/v3\//
  );
  assert.doesNotMatch(
    fs.readFileSync(path.join(ROOT, "es", "pelicula-de-vision", "index.html"), "utf8"),
    /js\.stripe\.com\/v3\//
  );
  assert.match(vmScript, /function ensureStripeJs\(/);
  assert.match(vmScript, /ensureStripeJs\(stripeTimeoutMs\)/);
  assert.match(vmScript, /result\.data\.checkoutUrl \? 4000 : 12000/);
  assert.match(vmScript, /rootMargin: "150px 0px"/);
  assert.match(vmScript, /data-action="trigger-selfie-upload"/);
  assert.match(vmScript, /action === "trigger-selfie-upload"/);
  assert.match(vmScript, /function savePreviewVoiceToS3\(/);
  assert.match(vmScript, /vm_voice_save_error/);
  assert.match(vmScript, /data-action="restore-prev-audio"/);
  assert.match(vmScript, /action === "restore-prev-audio"/);
  assert.match(vmScript, /vm_voice_restored_prev/);
  assert.match(vmScript, /emailInp\.addEventListener\("change", syncEmailValue\)/);
  assert.match(vmScript, /vm_email_blocked/);
  assert.match(vmScript, /id="vm-consent-label"/);
  assert.ok(
    vmScript.indexOf('id="vm-consent-label"') < vmScript.indexOf('class="vm-guests-section"'),
    "18+ consent checkbox must appear above optional guests section on people step"
  );
  assert.match(vmCss, /\.vm-check\.is-attention/);
  assert.match(vmCss, /\.vm-player-actions--restore/);
  assert.match(vmScript, /watchSampleBtn:\s*"Watch full 60s sample \(with voice\)"/);
  assert.match(vmScript, /watchSampleBtn:\s*"Ver ejemplo completo de 60s \(con voz\)"/);
  assert.match(vmScript, /tag:\s*"Recommended"/);
  assert.match(vmScript, /tag:\s*"Recomendada"/);
  assert.match(vmScript, /function openSampleLightbox\(/);
  assert.match(vmScript, /action === "open-sample-film"/);
  assert.match(vmScript, /vm_checkout_sample_opened/);
  assert.match(vmScript, /id="vm-checkout-dock"/);
  assert.ok(
    vmScript.indexOf('id="vm-checkout-dock"') < vmScript.indexOf('<div class="vm-checkout-meta">'),
    "Checkout CTA dock must render before the spec grid meta section"
  );
  assert.match(vmScript, /coDock\.classList\.add\("is-hidden"\)/);
  assert.match(vmScript, /function destroyEmbeddedCheckout\(/);
  assert.match(vmScript, /function clearPendingVoiceSave\(/);
  assert.match(vmScript, /!session\.embeddedCheckout && !document\.getElementById\("vm-embedded-checkout"\)/);
  assert.match(vmScript, /savePreviewVoiceToS3\(session\.audioFile\);[\s\S]{0,160}vm_voice_restored_prev/);
  assert.match(vmScript, /uploadOrderAssets\(orderId,\s*\{\s*onlyPhotos:\s*true\s*\}\)/);
  assert.match(vmScript, /function saveDraft\(d\)\s*\{\s*if \(d && d\.step === "upload_photos"\) return;/);
  assert.match(vmScript, /deliveryAfterPhotos:/);
  assert.match(vmScript, /if \(draft\.step === "checkout" && !session\.embeddedCheckout && !document\.getElementById\("vm-embedded-checkout"\)\) render\(\);/);
  assert.match(vmScript, /id="vm-consent-label"/);
  assert.ok(
    vmScript.indexOf('uploadPageDoneSub') > 0 && !vmScript.includes('vm-notice--accent" role="status"><strong>\' + esc(t.people.uploadPageDoneTitle)'),
    "upload_photos done state must not duplicate uploadPageDoneTitle"
  );
  assert.match(vmCss, /\.vm-checkout-dock/);
  assert.match(vmCss, /\.vm-co-sample-btn/);
  assert.match(vmCss, /\.vm-plan-card\.is-selected \.vm-option__tag/);
  assert.match(vmCss, /\.vm-guide-card--action/);
  assert.match(vmCss, /\.vm-guide-card--muted/);
  assert.match(vmScript, /stored privately for up to 7 days/);
  assert.match(vmScript, /sessionKey:\s*session\.previewSessionKey,\s*images:\s*images/);
  assert.match(vmScript, /function loadSceneRefDataUrl\(/);
  assert.match(vmScript, /heroMomentId:\s*draft\.heroMomentId \|\| ""/);
  assert.match(vmScript, /secondarySceneId:\s*secondarySceneId/);
  assert.match(vmScript, /stillsPayload\.heroSceneImage = heroSceneImage/);
  assert.doesNotMatch(vmScript, /vm-studio-bar__reset/, "Reset must stay out of top-right studio bar");
  assert.match(vmScript, /vm-step-reset-btn/);
  assert.match(vmScript, /function hasResettableProgress\(\)/);
  assert.match(vmScript, /vm_reset_prompt_opened/);
  assert.match(vmScript, /vm_reset_cancelled/);
  assert.match(vmScript, /confirmed_modal:/);
  assert.match(vmScript, /data-action="cancel-reset"/);
  assert.match(vmScript, /data-action="confirm-reset"/);
  assert.match(vmScript, /Pick 6–12 photos for your best board/);
  assert.match(vmScript, /Great set — ready for your board!/);
  assert.match(vmScript, /See my board \(\{n\} picked\)/);
  assert.match(vmScript, /vm-dock-cta--ready/);
  assert.match(vmScript, /vm-dock-nudge/);
  assert.match(vmCss, /\.vm-dock-cta--ready\.is-just-ready/);
  assert.match(vmCss, /\.vm-reset-modal__confirm/);
  assert.match(vmScript, /decretalo_vision_movie_media_v1/);
  assert.match(vmScript, /idbSaveAudio\(session\.audioFile, dur\)/);
  assert.match(vmScript, /idbSaveSelfies\(session\.selfies\)/);
  assert.match(vmScript, /vm_voice_upload_completed/);
  assert.match(vmScript, /vm_voice_upload_error/);
  assert.match(vmScript, /idbClearAllMedia\(\)/);
  const enVmHtml = fs.readFileSync(path.join(ROOT, "en", "vision-movie", "index.html"), "utf8");
  const esVmHtml = fs.readFileSync(path.join(ROOT, "es", "pelicula-de-vision", "index.html"), "utf8");
  assert.match(enVmHtml, /assets\/audio\/vm-demo-blend\.mp3\?v=20261224v1/);
  assert.match(enVmHtml, /<span>0:10<\/span>/);
  assert.match(esVmHtml, /assets\/audio\/vm-demo-es-blend\.mp3\?v=20261226v1/);
  assert.match(esVmHtml, /<span>0:12<\/span>/);
  assert.doesNotMatch(esVmHtml, /La muestra está en inglés/i);
  assert.match(vmScript, /srcEs:\s*"\.\.\/\.\.\/assets\/audio\/vm-demo-es-blend\.mp3\?v=20261226v1"/);
  assert.match(vmScript, /srcEs:\s*"\.\.\/\.\.\/assets\/audio\/vm-demo-es-clear\.mp3\?v=20261226v1"/);
  assert.match(vmScript, /srcEs:\s*"\.\.\/\.\.\/assets\/audio\/vm-demo-es-music\.mp3\?v=20261226v1"/);
  assert.match(vmScript, /lang === "es" && cfg\.srcEs \? cfg\.srcEs : cfg\.src/);
  for (const demoFile of [
    "vm-demo-blend.mp3",
    "vm-demo-clear.mp3",
    "vm-demo-music.mp3",
    "vm-demo-es-blend.mp3",
    "vm-demo-es-clear.mp3",
    "vm-demo-es-music.mp3",
  ]) {
    const stats = fs.statSync(path.join(ROOT, "assets", "audio", demoFile));
    assert.ok(stats.size > 10000, `${demoFile} should be non-empty`);
  }
  assert.match(vmScript, /NEW_YEAR_BONUS_END_MS/);
  assert.match(vmScript, /Free 2027 Vision Book PDF \(\$14\.99 value\)/);
  assert.match(vmScript, /it\.id === "vision_book" && hasFreeBook/);
  assert.match(vmScript, /\/api\/vision-movie\/leads/);
  assert.match(vmScript, /vm_email_submitted/);
  assert.match(vmCss, /\.vm-builder-sticky\s*\{[\s\S]*?position:\s*sticky;[\s\S]*?top:\s*56px;/);
  assert.match(vmScript, /class="vm-builder-sticky/);
  assert.match(vmScript, /data-action="open-wish"/);
  assert.match(vmScript, /data-action="close-wish"/);
  assert.match(vmScript, /data-action="undo-wish"/);
  assert.match(vmScript, /data-action="search-all-categories"/);
  assert.match(vmScript, /class="vm-wish-modal-backdrop"/);
  assert.match(vmScript, /class="vm-empty-card"/);
  assert.match(vmScript, /pickMoreBtn:\s*"Pick \{rem\} more"/);
  assert.match(vmScript, /vm_builder_blocked_cta/);
  assert.match(vmScript, /vm_wish_empty_submit/);
  assert.match(vmScript, /aria-disabled="true"/);
  assert.match(vmScript, /picksProgress:\s*"\{n\}\/6 picked"/);
  assert.doesNotMatch(vmScript, /minHint:\s*"\s*·\s*6 min"/);
  assert.doesNotMatch(vmScript, /vm-wish-toggle/);
  assert.match(vmCss, /\.vm-scene-tile--wish::after\s*\{\s*content:\s*none;/);

  // 7b. Corrupt/duplicate draft JSON recovers cleanly and deduplicates selectedScenes
  const dupDraftRun = await runReturnScenario({
    search: "?start=quiz",
    statusPayload: {},
    storageSeed: {
      decretalo_vision_movie_draft_v1: JSON.stringify({
        step: "ghost_step",
        selectedScenes: ["bogus_1", "travel_paris", "travel_paris"],
        sceneOrder: ["bogus_1", "travel_paris", "travel_paris"],
        customWishes: "bad",
        becoming: "bad",
      }),
    },
  });
  assert.match(dupDraftRun.rootHtml, /1\/6 picked/);
  assert.match(dupDraftRun.rootHtml, /Pick 5 more/);
  const corruptRun = await runReturnScenario({
    search: "?start=quiz",
    statusPayload: {},
    storageSeed: { decretalo_vision_movie_draft_v1: "{not-json" },
  });
  assert.match(corruptRun.rootHtml, /0\/6 picked/);

  // 7. Direct-to-quiz (?start=quiz) lands directly on builder with empty selections
  const quizStartRun = await runReturnScenario({
    search: "?start=quiz&utm_source=meta&utm_content=vid01_tasha_rm15_real",
    statusPayload: {},
  });
  assert.doesNotMatch(quizStartRun.rootHtml, /class="vm-scene-tile"[^>]*aria-pressed="true"/);
  assert.match(quizStartRun.rootHtml, /0\/6 picked/);
  assert.match(quizStartRun.rootHtml, /data-target="collage" aria-disabled="true">/);
  assert.doesNotMatch(quizStartRun.rootHtml, /data-action="clear-scenes"/);

  // 8. Upload-board moment step asks "What is your centerpiece moment?" with custom input + 6 preset picks
  const uploadMomentRun = await runReturnScenario({
    search: "",
    statusPayload: {},
    storageSeed: {
      decretalo_vision_movie_draft_v1: JSON.stringify({
        step: "moment",
        boardRoute: "upload",
        selectedScenes: [],
        sceneOrder: [],
      }),
    },
  });
  assert.match(uploadMomentRun.rootHtml, /What is your centerpiece moment\?/);
  assert.match(uploadMomentRun.rootHtml, /id="vm-moment-form"/);
  assert.match(uploadMomentRun.rootHtml, /id="vm-moment-input"/);
  const uploadMomentCards = uploadMomentRun.rootHtml.match(/data-moment="/g) || [];
  assert.equal(uploadMomentCards.length, 6);
  assert.deepEqual(JSON.parse(JSON.stringify(quizStartRun.phCalls)), [
    [
      "vm_step_viewed",
      {
        step: "builder",
        prev_step: "direct_ad",
        lang: "en",
        plan_tier: "director",
        board_route: "build",
      },
    ],
  ]);
});

test("vision-movie.js preserves checkout/preview step and restores local media on ?start=quiz reload", async () => {
  const vmScript = fs.readFileSync(path.join(ROOT, "assets", "vision-movie.js"), "utf8");
  const vmCss = fs.readFileSync(path.join(ROOT, "assets", "vision-movie.css"), "utf8");

  function makeFakeIdb(seedEntries = {}) {
    const records = new Map(Object.entries(seedEntries));
    const db = {
      objectStoreNames: { contains: () => true },
      transaction() {
        const tx = {
          oncomplete: null,
          onerror: null,
          onabort: null,
          objectStore() {
            return {
              get(key) {
                const req = { result: undefined, onsuccess: null, onerror: null };
                setImmediate(() => {
                  req.result = records.get(key);
                  if (req.onsuccess) req.onsuccess();
                });
                return req;
              },
              put(val, key) {
                records.set(key, val);
                setImmediate(() => { if (tx.oncomplete) tx.oncomplete(); });
              },
              delete(key) {
                records.delete(key);
                setImmediate(() => { if (tx.oncomplete) tx.oncomplete(); });
              },
              clear() {
                records.clear();
                setImmediate(() => { if (tx.oncomplete) tx.oncomplete(); });
              },
            };
          },
        };
        return tx;
      },
    };
    return {
      open() {
        const req = { result: db, onupgradeneeded: null, onsuccess: null, onerror: null, onblocked: null };
        setImmediate(() => { if (req.onsuccess) req.onsuccess(); });
        return req;
      },
    };
  }

  function runReloadScenario({ search, storageSeed = {}, sessionSeed = {}, idbSeed = null }) {
    const store = new Map(Object.entries(storageSeed));
    const sessStore = new Map(Object.entries(sessionSeed));
    const phCalls = [];
    const fetchCalls = [];
    const rootEl = {
      hidden: true,
      innerHTML: "",
      querySelector() { return null; },
      querySelectorAll() { return []; },
      addEventListener() {},
      contains() { return false; },
    };
    const doc = {
      documentElement: { lang: "en" },
      cookie: "",
      body: { style: {}, dataset: {}, setAttribute() {}, removeAttribute() {} },
      getElementById(id) { return id === "vm-app" ? rootEl : null; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      addEventListener() {},
      removeEventListener() {},
      createElement() {
        return {
          id: "", className: "", style: {}, innerHTML: "",
          setAttribute() {}, addEventListener() {}, appendChild() {}, remove() {},
          querySelector() { return null; }, querySelectorAll() { return []; },
        };
      },
    };
    const win = {
      DECRETALO_VISION_API_BASE: "https://decretalo-api.onrender.com",
      location: { search, hash: "", pathname: "/en/vision-movie/", href: "https://decretalo.app/en/vision-movie/" + search },
      localStorage: {
        getItem(k) { return store.has(k) ? store.get(k) : null; },
        setItem(k, v) { store.set(k, String(v)); },
        removeItem(k) { store.delete(k); },
      },
      sessionStorage: {
        getItem(k) { return sessStore.has(k) ? sessStore.get(k) : null; },
        setItem(k, v) { sessStore.set(k, String(v)); },
        removeItem(k) { sessStore.delete(k); },
      },
      indexedDB: idbSeed ? makeFakeIdb(idbSeed) : undefined,
      history: { replaceState() {} },
      crypto: { randomUUID: () => "22222222-2222-4333-8444-555555555555" },
      scrollTo() {},
      setTimeout(fn, ms) {
        if (ms === 0) setImmediate(fn);
        return 1;
      },
      clearTimeout() {},
      setInterval() { return 1; },
      clearInterval() {},
      requestAnimationFrame() { return 1; },
      cancelAnimationFrame() {},
      addEventListener() {},
      removeEventListener() {},
      matchMedia: () => ({ matches: false }),
      posthog: { capture(...args) { phCalls.push(args); } },
    };

    vm.runInNewContext(vmScript, {
      window: win,
      document: doc,
      navigator: { userAgent: "Mozilla/5.0" },
      URLSearchParams,
      URL: { createObjectURL: () => "blob:mock-restored", revokeObjectURL() {} },
      File: class FakeFile {
        constructor(parts, name, opts = {}) {
          this.parts = parts;
          this.name = name;
          this.type = opts.type || "";
          this.lastModified = opts.lastModified || 0;
          this.size = 128;
        }
      },
      encodeURIComponent,
      decodeURIComponent,
      setTimeout: win.setTimeout,
      clearTimeout: win.clearTimeout,
      setInterval: win.setInterval,
      clearInterval: win.clearInterval,
      Date,
      Math,
      JSON,
      Promise,
      fetch: async (url) => {
        fetchCalls.push(url);
        return { ok: false, status: 202, json: async () => ({}), blob: async () => ({}) };
      },
    });

    return new Promise((resolve) => {
      setTimeout(() => resolve({ rootEl, phCalls, fetchCalls, store }), 30);
    });
  }

  // 1. CHK5 reload on checkout with ?start=quiz + active preview task + IndexedDB selfies, pet photo, board
  const now = Date.now();
  const chk5 = await runReloadScenario({
    search: "?start=quiz&utm_source=meta&utm_campaign=vf_viralpov_dec2026",
    storageSeed: {
      decretalo_vision_movie_draft_v1: JSON.stringify({
        step: "checkout",
        boardRoute: "upload",
        selectedScenes: [],
        sceneOrder: [],
        guests: [{ role: "pet", name: "Luna" }],
        audioMode: "music",
        email: "buyer@example.com",
        planTier: "director",
        updatedAt: now - 15_000,
      }),
    },
    sessionSeed: {
      vm_preview_video_v1: JSON.stringify({
        taskId: "task_1234567890_abc",
        key: "en|soft-super-8",
        style: "soft-super-8",
      }),
    },
    idbSeed: {
      selfies: {
        items: [{ blob: { type: "image/jpeg" }, name: "selfie.jpg", type: "image/jpeg", lastModified: now }],
        savedAt: now - 60_000,
      },
      guests: {
        items: { "0": { blob: { type: "image/jpeg" }, name: "pet.jpg", type: "image/jpeg", lastModified: now } },
        savedAt: now - 60_000,
      },
      board: {
        blob: { type: "image/jpeg" }, name: "board.jpg", type: "image/jpeg", lastModified: now, savedAt: now - 60_000,
      },
    },
  });
  assert.match(chk5.rootEl.innerHTML, /Secure checkout · \$49\.99/, "must stay on checkout after ?start=quiz reload");
  assert.match(chk5.rootEl.innerHTML, /Developing…/, "must show live storyboard developing pill on compact ticket while loading");
  assert.doesNotMatch(chk5.rootEl.innerHTML, /Re-upload your guest photo|Add 1 solo selfie|Re-upload your board/, "must restore selfie, guest photo, and board from IndexedDB without missing-file alerts");
  assert.doesNotMatch(chk5.rootEl.innerHTML, /data-action="start-checkout" disabled/, "checkout button must be enabled once local media hydrates");
  assert.ok(chk5.fetchCalls.some((u) => u.includes("/api/vision-movie/preview/video/task_1234567890_abc")), "must resume polling saved preview taskId on reload");
  assert.deepEqual(JSON.parse(JSON.stringify(chk5.phCalls)), [
    [
      "vm_step_viewed",
      {
        step: "checkout",
        prev_step: "direct_ad_resume",
        lang: "en",
        plan_tier: "director",
        board_route: "upload",
      },
    ],
  ]);

  // 2. Stale (>24h) checkout draft with no saved preview task starts fresh on builder
  const stale = await runReloadScenario({
    search: "?start=quiz&utm_source=meta",
    storageSeed: {
      decretalo_vision_movie_draft_v1: JSON.stringify({
        step: "checkout",
        selectedScenes: ["travel_paris"],
        sceneOrder: ["travel_paris"],
        updatedAt: now - (25 * 60 * 60 * 1000),
      }),
    },
  });
  assert.match(stale.rootEl.innerHTML, /1\/6 picked/, "stale >24h draft should route back to builder on fresh ad click");
  assert.equal(stale.phCalls[0][1].prev_step, "direct_ad");

  // 3. Reloading on film_preview with ?start=quiz stays on film_preview in storyboard mode (no /preview/video/ call)
  const prevReload = await runReloadScenario({
    search: "?start=quiz&utm_source=meta",
    storageSeed: {
      decretalo_vision_movie_draft_v1: JSON.stringify({
        step: "film_preview",
        selectedScenes: ["travel_paris"],
        sceneOrder: ["travel_paris"],
        updatedAt: now - 10_000,
      }),
    },
    sessionSeed: {
      vm_preview_video_v1: JSON.stringify({
        taskId: "task_film_preview_99999",
        key: "en|midnight-velvet",
        style: "midnight-velvet",
      }),
    },
  });
  assert.ok(!prevReload.fetchCalls.some((u) => u.includes("/api/vision-movie/preview/video/")), "storyboard mode must not hit /preview/video/ on film_preview reload");
  assert.equal(prevReload.phCalls[0][1].step, "film_preview");
  assert.equal(prevReload.phCalls[0][1].prev_step, "direct_ad_resume");
  assert.match(vmScript, /storyboard:\s*true/);
  assert.match(vmCss, /\.vm-sb-grid/);
  assert.match(vmCss, /\.vm-sb-reel__stage/);

  // 3b. Valid HTTPS storyboard stills in sessionStorage survive reload (EN->ES / refresh) on checkout; data: URLs & expired entries are ignored
  const restoredStills = await runReloadScenario({
    search: "?start=quiz",
    storageSeed: {
      decretalo_vision_movie_draft_v1: JSON.stringify({
        step: "checkout",
        style: "kodachrome-vintage",
        selectedScenes: ["travel_paris"],
        sceneOrder: ["travel_paris"],
        updatedAt: now - 5_000,
      }),
    },
    sessionSeed: {
      vm_preview_stills_v1: JSON.stringify({
        status: "ok",
        key: "en|build|kodachrome-vintage",
        model: "gpt-image-2.6-flare",
        usedStyle: "kodachrome-vintage",
        usedEnding: "sea",
        savedAt: now - 5_000,
        frames: [
          { slot: "S01", label: "Paris morning", url: "https://cdn.example.com/s01.png" },
          { slot: "S02", label: "Should skip data", dataUrl: "data:image/png;base64,AAAA" },
        ],
      }),
    },
  });
  assert.match(restoredStills.rootEl.innerHTML, /https:\/\/cdn\.example\.com\/s01\.png/, "expected HTTPS storyboard frame to restore on checkout reload");
  assert.ok(!restoredStills.rootEl.innerHTML.includes("data:image/png;base64,AAAA"), "expected base64 data URLs to be excluded from persisted stills");

  const expiredStills = await runReloadScenario({
    search: "?start=quiz",
    storageSeed: {
      decretalo_vision_movie_draft_v1: JSON.stringify({
        step: "checkout",
        style: "kodachrome-vintage",
        selectedScenes: ["travel_paris"],
        sceneOrder: ["travel_paris"],
        updatedAt: now - 5_000,
      }),
    },
    sessionSeed: {
      vm_preview_stills_v1: JSON.stringify({
        status: "ok",
        savedAt: now - (3 * 60 * 60 * 1000),
        frames: [{ slot: "S01", label: "Old shot", url: "https://cdn.example.com/old.png" }],
      }),
    },
  });
  assert.ok(!expiredStills.rootEl.innerHTML.includes("https://cdn.example.com/old.png"), "expected expired storyboard stills (>2h) not to restore");

  // 4. Static checks for guest/board IDB persistence & CSS ticket pill modifier
  assert.match(vmScript, /function idbSaveGuestPhotos\(/);
  assert.match(vmScript, /function idbSaveBoard\(/);
  assert.match(vmScript, /vm-co-video__pill--ticket/);
  assert.match(vmCss, /\.vm-co-video__pill--ticket/);

  // 5. Storage-blocked WebView: throwing localStorage/sessionStorage/indexedDB getters must not abort ?start=quiz routing
  const secErr = () => { const e = new Error("Access denied"); e.name = "SecurityError"; throw e; };
  const secRoot = { innerHTML: "", hidden: false, style: {}, classList: { add() {}, remove() {}, toggle() {} }, addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, appendChild() {} };
  const secWin = {
    DECRETALO_VISION_API_BASE: "https://decretalo-api.onrender.com",
    location: { search: "?start=quiz", hash: "", pathname: "/en/vision-movie/", href: "https://decretalo.app/en/vision-movie/?start=quiz" },
    history: { replaceState() {} },
    crypto: { randomUUID: () => "33333333-3333-4333-8333-333333333333" },
    scrollTo() {}, setTimeout() { return 1; }, clearTimeout() {}, setInterval() { return 1; }, clearInterval() {},
    requestAnimationFrame() { return 1; }, cancelAnimationFrame() {}, addEventListener() {}, removeEventListener() {},
    matchMedia: () => ({ matches: false }),
  };
  Object.defineProperty(secWin, "localStorage", { get: secErr });
  Object.defineProperty(secWin, "sessionStorage", { get: secErr });
  Object.defineProperty(secWin, "indexedDB", { get: secErr });
  const secDoc = {
    documentElement: { lang: "en" },
    body: { dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, setAttribute() {} },
    head: { appendChild() {} },
    getElementById(id) { return id === "vm-app" ? secRoot : null; },
    querySelector() { return null; }, querySelectorAll() { return []; },
    addEventListener() {}, removeEventListener() {},
    createElement() { return { id: "", className: "", style: {}, innerHTML: "", setAttribute() {}, addEventListener() {}, appendChild() {}, remove() {}, querySelector() { return null; }, querySelectorAll() { return []; } }; },
  };
  vm.runInNewContext(vmScript, {
    window: secWin, document: secDoc, navigator: { userAgent: "Mozilla/5.0 FBAN/FBIOS" },
    URLSearchParams, URL: { createObjectURL: () => "", revokeObjectURL() {} },
    encodeURIComponent, decodeURIComponent, setTimeout: secWin.setTimeout, clearTimeout: secWin.clearTimeout,
    setInterval: secWin.setInterval, clearInterval: secWin.clearInterval, Date, Math, JSON, Promise,
    fetch: async () => ({ ok: false, status: 500, json: async () => ({}) }),
  });
  await new Promise((r) => setImmediate(r));
  assert.match(secRoot.innerHTML, /0\/6 picked/, "expected ?start=quiz to still open builder when storage getters throw SecurityError");
});

test("site.js initializes PostHog only on production hosts and captures first-touch UTMs", () => {
  const siteScript = fs.readFileSync(path.join(ROOT, "assets", "site.js"), "utf8");

  function runSite(hostname, search) {
    const injectedScripts = [];
    const clickHandlers = [];
    const doc = {
      documentElement: { lang: "en" },
      body: { dataset: {}, appendChild() {}, classList: { toggle() {}, add() {}, remove() {} } },
      head: { appendChild(el) { injectedScripts.push(el); } },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      getElementsByTagName() { return []; },
      addEventListener(ev, fn) { if (ev === "click") clickHandlers.push(fn); },
      createElement(tag) {
        return {
          tagName: tag,
          src: "",
          async: false,
          type: "",
          crossOrigin: "",
          className: "",
          innerHTML: "",
          classList: { toggle() {}, add() {}, remove() {} },
          setAttribute() {},
          appendChild() {},
          querySelector() { return null; },
          querySelectorAll() { return []; },
        };
      },
    };
    const win = {
      location: { hostname, pathname: "/en/vision-movie/", search },
      matchMedia: () => ({ matches: false }),
      addEventListener() {},
      removeEventListener() {},
    };
    vm.runInNewContext(siteScript, {
      window: win,
      document: doc,
      URLSearchParams,
      navigator: { userAgent: "Mozilla/5.0" },
    });
    return { win, injectedScripts, clickHandlers };
  }

  // Localhost must not load PostHog or Meta Pixel
  const local = runSite("localhost", "?utm_source=meta&utm_content=vid01_tasha_rm15_real");
  assert.equal(local.injectedScripts.length, 0);
  assert.equal(local.win.posthog, undefined);

  // Production host loads PostHog array.js, masks inputs, and registers first/last UTMs
  const prod = runSite(
    "decretalo.app",
    "?utm_source=meta&utm_medium=paid_social&utm_campaign=dvf_en_video_v1&utm_content=vid01_tasha_rm15_real&fbclid=abc123"
  );
  const phScript = prod.injectedScripts.find((s) => s.src.includes("us-assets.i.posthog.com/static/array.js"));
  assert.ok(phScript, "expected PostHog array.js script to be injected on decretalo.app");
  assert.ok(prod.win.posthog && Array.isArray(prod.win.posthog._i), "expected posthog stub queue");
  const [token, cfg] = prod.win.posthog._i[0];
  assert.equal(token, "phc_nw3E8dPiTmwmVVerziHp85xgfcKQVAuuFcrbvm7iGC3L");
  assert.equal(cfg.api_host, "https://us.i.posthog.com");
  assert.equal(cfg.session_recording.maskAllInputs, true);
  assert.equal(cfg.person_profiles, "always");
  const calls = JSON.parse(JSON.stringify(prod.win.posthog));
  assert.ok(calls.some((c) => c[0] === "register_once" && c[1].first_utm_content === "vid01_tasha_rm15_real" && c[1].first_fbclid === "abc123"));
  assert.ok(calls.some((c) => c[0] === "register" && c[1].last_utm_campaign === "dvf_en_video_v1"));
  assert.match(
    fs.readFileSync(path.join(ROOT, "en", "vision-movie", "index.html"), "utf8"),
    /assets\/site\.js\?v=20261223ph2/
  );
});

test("llms.txt covers every canonical URL in sitemap.xml with zero stale links", () => {
  const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
  const llms = fs.readFileSync(path.join(ROOT, "llms.txt"), "utf8");
  const sitemapLocs = new Set(
    Array.from(sitemap.matchAll(/<loc>(https:\/\/decretalo\.app[^<]*)<\/loc>/g)).map(
      (m) => m[1]
    )
  );
  const llmsUrls = new Set(
    Array.from(llms.matchAll(/https:\/\/decretalo\.app[^\s)\]>]+/g)).map((m) => m[0])
  );

  const missingFromLlms = Array.from(sitemapLocs).filter((u) => !llmsUrls.has(u)).sort();
  assert.deepEqual(
    missingFromLlms,
    [],
    `llms.txt is missing sitemap URLs:\n  ${missingFromLlms.join("\n  ")}`
  );

  const staleInLlms = Array.from(llmsUrls).filter((u) => !sitemapLocs.has(u)).sort();
  assert.deepEqual(
    staleInLlms,
    [],
    `llms.txt contains URLs not in sitemap.xml:\n  ${staleInLlms.join("\n  ")}`
  );
});

test("vision-movie.js hard-blocks advancing on people and upload_photos when selfie validation reports any error including sunglasses", () => {
  const vmScript = fs.readFileSync(path.join(ROOT, "assets", "vision-movie.js"), "utf8");
  assert.match(vmScript, /function hasSelfieCheckErrors\(\)/);
  assert.match(vmScript, /checkWarnTitle:\s*"Fix flagged photo\(s\) to continue"/);
  assert.match(vmScript, /checkWarnTitle:\s*"Corrige las fotos marcadas para continuar"/);
  assert.doesNotMatch(vmScript, /you can still continue|or continue anyway|puedes continuar|continúa así/i);
  assert.match(vmScript, /reason:\s*"selfie_validation_error"/);
  assert.match(vmScript, /data-action="submit-people"[\s\S]{0,120}selfieChecking \|\| selfieHasErrors \? " disabled"/);
  assert.match(vmScript, /data-action="submit-deferred-photos"[\s\S]{0,120}upChecking \|\| upHasErrors \? " disabled"/);
  assert.match(vmScript, /if \(added > 0\) runSelfieValidation\(\);/);
  assert.match(vmScript, /revokeSoon\(oldSelfieUrl\);\s*\n\s*runSelfieValidation\(\);/);
  assert.match(
    vmScript,
    /function submitDeferredPhotos\(\) \{[\s\S]{0,500}if \(hasSelfieCheckErrors\(\)\)/
  );
  assert.match(vmScript, /id="vm-skip-selfie-slot"/);
  assert.match(vmScript, /getElementById\("vm-skip-selfie-slot"\)/);
});
