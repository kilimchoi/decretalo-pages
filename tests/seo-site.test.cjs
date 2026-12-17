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
    /^https:\/\/apps\.apple\.com\/us\/app\/.*\?ct=web_home_en_hero&mt=8$/
  );
  assert.match(
    androidLink.attrs.href,
    /^https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.decretalo\.app&referrer=utm_source%3Ddecretalo_web%26utm_medium%3Dorganic_seo%26utm_campaign%3Dhome_en_hero$/
  );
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
