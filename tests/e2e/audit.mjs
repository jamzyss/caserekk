/**
 * Audyt tras (desktop 1440 px i mobile 375 px) + testy interakcji:
 *   E2E_BASE_URL=http://localhost:3100 node tests/e2e/audit.mjs [--screenshots]
 *
 * Sprawdza: status, błędy konsoli, poziomy scroll, pojedynczy H1, meta SEO
 * (title, description, canonical, og:url, og:image, hreflang, brak keywords),
 * poprawność JSON-LD, atrybut lang, linki zewnętrzne, aria-current, skip link,
 * przełącznik języka/waluty, akordeon FAQ, menu „Więcej”, drawer mobilny.
 */
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.E2E_BASE_URL || "http://localhost:3000";
const SHOTS = process.argv.includes("--screenshots");
const SHOT_DIR = process.env.E2E_SHOT_DIR || path.join(process.env.TEMP || ".", "caserek-shots");
const CANDIDATES = [
  process.env.E2E_EDGE_PATH,
  "C:\\Program Files (x86)\\Microsoft\\EdgeCore\\159.0.4402.78\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].filter(Boolean);
const executablePath = CANDIDATES.find((p) => fs.existsSync(p));
if (!executablePath) {
  console.error("Nie znaleziono przeglądarki (ustaw E2E_EDGE_PATH).");
  process.exit(2);
}
if (SHOTS) fs.mkdirSync(SHOT_DIR, { recursive: true });

const CASES = [
  "neon-drift",
  "crimson-howl",
  "azure-ember",
  "toxic-wave",
  "midnight-relic",
  "frostbite",
  "sandstorm",
  "royal-guard",
];
const ROUTES = [
  { path: "/", name: "home" },
  { path: "/?cat=popular", name: "home-popular" },
  { path: "/?cat=items", name: "home-items" },
  { path: "/?cat=best", name: "home-best" },
  { path: "/calculator", name: "calculator" },
  { path: "/trade-up", name: "trade-up" },
  { path: "/leaderboard", name: "leaderboard" },
  { path: "/inventory", name: "inventory" },
  { path: "/odds", name: "odds" },
  { path: "/faq", name: "faq" },
  { path: "/guides", name: "guides" },
  { path: "/news", name: "news" },
  { path: "/methodology", name: "methodology" },
  { path: "/glossary", name: "glossary" },
  { path: "/changelog", name: "changelog" },
  { path: "/terms", name: "terms" },
  { path: "/privacy", name: "privacy" },
  { path: "/contact", name: "contact" },
  ...CASES.map((slug) => ({ path: `/case/${slug}`, name: `case-${slug}` })),
  { path: "/nie-istnieje", name: "404", status: 404 },
];

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 375, height: 812 },
];

const issues = [];
const note = (route, vp, msg) => {
  issues.push(`[${vp}] ${route}: ${msg}`);
};

const browser = await chromium.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-gpu"] });

async function auditRoute(route, vp) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, locale: "pl-PL" });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });
  page.on("pageerror", (e) => consoleErrors.push(`pageerror: ${e.message}`));

  const res = await page.goto(BASE + route.path, { waitUntil: "networkidle", timeout: 30000 });
  const status = res?.status() ?? 0;
  const expected = route.status ?? 200;
  if (status !== expected) note(route.path, vp.name, `status ${status} ≠ ${expected}`);

  await page.waitForTimeout(350);
  const data = await page.evaluate(() => {
    const q = (sel) => document.querySelector(sel);
    const meta = (name, attr = "name") => q(`meta[${attr}="${name}"]`)?.getAttribute("content") ?? null;
    const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => {
      try {
        return { ok: true, data: JSON.parse(s.textContent || "") };
      } catch (e) {
        return { ok: false, error: String(e) };
      }
    });
    const ldTypes = ld.flatMap((x) => (x.ok ? (Array.isArray(x.data) ? x.data : [x.data]).map((d) => d["@type"]) : ["INVALID_JSON"]));
    const vw = window.innerWidth;
    const sw = document.documentElement.scrollWidth;
    let wide = [];
    if (sw > vw + 1) {
      wide = [...document.querySelectorAll("body *")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.right > vw + 1 && getComputedStyle(el).position !== "fixed";
        })
        .slice(0, 6)
        .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} right=${Math.round(el.getBoundingClientRect().right)}`);
    }
    const imgs = [...document.querySelectorAll("img")];
    const imgsNoDims = imgs.filter((i) => !i.getAttribute("width") || !i.getAttribute("height")).map((i) => i.getAttribute("src"));
    const skinImgsNoAlt = imgs
      .filter((i) => /\/(skins|cases)\//.test(i.getAttribute("src") || "") && !i.closest('[aria-hidden="true"]') && !(i.getAttribute("alt") || "").trim())
      .map((i) => i.getAttribute("src"));
    const extLinks = [...document.querySelectorAll('a[href^="http"]')].filter((a) => !a.href.startsWith(location.origin));
    const badExt = extLinks.filter((a) => a.target !== "_blank" || !/noopener/.test(a.rel) || !/noreferrer/.test(a.rel)).map((a) => a.href);
    const h1s = [...document.querySelectorAll("h1")].map((h) => (h.textContent || "").trim());
    const current = [...document.querySelectorAll('[aria-current="page"]')].length;
    const skip = q("a.skip-link, a[href='#tresc']");
    const main = q("main#tresc");
    return {
      lang: document.documentElement.lang,
      title: document.title,
      desc: meta("description"),
      keywords: meta("keywords"),
      canonical: q('link[rel="canonical"]')?.getAttribute("href") ?? null,
      ogUrl: meta("og:url", "property"),
      ogImage: meta("og:image", "property"),
      ogTitle: meta("og:title", "property"),
      hreflang: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => `${l.getAttribute("hreflang")}=${l.getAttribute("href")}`),
      ldTypes,
      ldInvalid: ld.filter((x) => !x.ok).length,
      sw,
      vw,
      wide,
      imgs: imgs.length,
      imgsNoDims,
      skinImgsNoAlt,
      badExt,
      h1s,
      current,
      skipText: (skip?.textContent || "").trim(),
      hasMain: Boolean(main),
      notice: (document.body.innerText || "").includes("Symulator — bez prawdziwych pieniędzy i przedmiotów"),
    };
  });

  if (route.status === 404) {
    if (data.h1s.length !== 1) note(route.path, vp.name, `liczba H1 = ${data.h1s.length}`);
    if (data.sw > data.vw + 1) note(route.path, vp.name, `poziomy scroll: scrollWidth=${data.sw}, vw=${data.vw}`);
    if (SHOTS) await page.screenshot({ path: path.join(SHOT_DIR, `${vp.name}-${route.name}.png`), fullPage: true });
    await context.close();
    return data;
  }
  if (data.lang !== "pl") note(route.path, vp.name, `lang=${data.lang}`);
  if (!data.title) note(route.path, vp.name, "brak <title>");
  if (data.title.length > 65) note(route.path, vp.name, `title ${data.title.length} znaków: ${data.title}`);
  if (!data.desc || data.desc.length < 70 || data.desc.length > 170) note(route.path, vp.name, `description ${data.desc?.length} znaków`);
  if (data.keywords) note(route.path, vp.name, "meta keywords nadal obecne");
  if (!data.canonical || !data.canonical.startsWith("https://casersim.eu")) note(route.path, vp.name, `canonical=${data.canonical}`);
  if (route.path.startsWith("/?cat=") && data.canonical !== "https://casersim.eu") note(route.path, vp.name, `canonical dla ?cat= to ${data.canonical}`);
  if (data.ogUrl !== data.canonical) note(route.path, vp.name, `og:url ${data.ogUrl} ≠ canonical ${data.canonical}`);
  if (data.ogImage !== "https://casersim.eu/og.png") note(route.path, vp.name, `og:image=${data.ogImage}`);
  const hl = data.hreflang.join(" ");
  if (!hl.includes("pl=") || !hl.includes("en=") || !hl.includes("x-default=")) note(route.path, vp.name, `hreflang: ${hl}`);
  if (data.ldInvalid) note(route.path, vp.name, `niepoprawny JSON-LD (${data.ldInvalid})`);
  if (!data.ldTypes.includes("BreadcrumbList")) note(route.path, vp.name, `brak BreadcrumbList (${data.ldTypes.join(",")})`);
  if (route.path === "/" && (!data.ldTypes.includes("WebSite") || !data.ldTypes.includes("FAQPage"))) note(route.path, vp.name, `JSON-LD home: ${data.ldTypes.join(",")}`);
  if (data.h1s.length !== 1) note(route.path, vp.name, `liczba H1 = ${data.h1s.length}`);
  if (data.sw > data.vw + 1) note(route.path, vp.name, `poziomy scroll: scrollWidth=${data.sw}, vw=${data.vw}; ${data.wide.join(" ; ")}`);
  if (data.imgsNoDims.length) note(route.path, vp.name, `img bez width/height: ${data.imgsNoDims.slice(0, 3).join(", ")}`);
  if (data.skinImgsNoAlt.length) note(route.path, vp.name, `img skina bez alt: ${data.skinImgsNoAlt.slice(0, 3).join(", ")}`);
  if (data.badExt.length) note(route.path, vp.name, `linki zewnętrzne bez target/rel: ${data.badExt.join(", ")}`);
  if (!data.hasMain || !data.skipText) note(route.path, vp.name, "brak skip linku lub main#tresc");
  if (!data.notice) note(route.path, vp.name, "brak paska „Symulator — bez prawdziwych pieniędzy…”");
  if (route.status !== 404 && route.name !== "inventory" && !route.name.startsWith("case-") && data.current < 1) note(route.path, vp.name, "brak aria-current=page w nawigacji");
  if (route.path === "/" && vp.name === "desktop" && data.current < 1) note(route.path, vp.name, "brak aria-current=page na stronie głównej");
  if (consoleErrors.length) note(route.path, vp.name, `błędy konsoli: ${consoleErrors.slice(0, 3).join(" | ")}`);

  if (SHOTS) {
    // Osobny kontekst z ograniczonym ruchem: wszystkie sekcje Reveal są widoczne od razu,
    // dzięki czemu zrzut full-page pokazuje całą treść (a nie tylko pierwszy ekran).
    const shotCtx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      locale: "pl-PL",
      reducedMotion: "reduce",
    });
    const shotPage = await shotCtx.newPage();
    await shotPage.goto(BASE + route.path, { waitUntil: "networkidle" });
    // Przewiń stronę do końca, żeby doładowały się wszystkie obrazki z loading="lazy".
    await shotPage.evaluate(async () => {
      const step = Math.max(200, Math.round(window.innerHeight * 0.8));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 140));
      }
      window.scrollTo(0, 0);
    });
    await shotPage.waitForLoadState("networkidle").catch(() => {});
    await shotPage.waitForTimeout(600);
    await shotPage.screenshot({ path: path.join(SHOT_DIR, `${vp.name}-${route.name}.png`), fullPage: true });
    await shotCtx.close();
  }
  await context.close();
  return data;
}

console.log(`Audyt ${ROUTES.length} tras × ${VIEWPORTS.length} viewportów na ${BASE}…`);
for (const vp of VIEWPORTS) {
  for (const route of ROUTES) {
    await auditRoute(route, vp);
  }
  console.log(`  ${vp.name}: gotowe`);
}

// ---------- Testy interakcji (desktop) ----------
async function interactionsDesktop() {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "pl-PL" });
  const page = await context.newPage();
  const errs = [];
  page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(BASE + "/", { waitUntil: "networkidle" });

  // Menu „Więcej”: otwarcie, strzałki, Escape, zwrot fokusu.
  const moreBtn = page.locator('button[aria-controls="more-menu"]');
  await moreBtn.click();
  const menuVisible = await page.locator('[role="menu"]').isVisible();
  if (!menuVisible) issues.push("[interakcje] menu „Więcej” się nie otworzyło");
  await page.keyboard.press("ArrowDown");
  const focusedRole = await page.evaluate(() => document.activeElement?.getAttribute("role"));
  if (focusedRole !== "menuitem") issues.push(`[interakcje] ArrowDown w menu „Więcej” nie ustawił fokusu na menuitem (${focusedRole})`);
  await page.keyboard.press("Escape");
  const menuClosed = (await page.locator('[role="menu"]').count()) === 0;
  const focusBack = await page.evaluate(() => document.activeElement?.getAttribute("aria-controls"));
  if (!menuClosed || focusBack !== "more-menu") issues.push(`[interakcje] Escape nie zamknął menu lub nie zwrócił fokusu (closed=${menuClosed}, focus=${focusBack})`);

  // Akordeon FAQ na stronie głównej.
  const faq = page.locator("details.faq-item").first();
  const openBefore = await faq.evaluate((el) => el.open);
  await faq.locator("summary").click();
  const openAfter = await faq.evaluate((el) => el.open);
  if (openBefore === openAfter) issues.push("[interakcje] akordeon FAQ nie zmienia stanu po kliknięciu");

  // Przełącznik języka → EN: html lang, URL ?lang=en, treść EN, powrót do PL.
  const enBtn = page.locator('button[aria-label="Przełącz na angielski"]').first();
  await enBtn.click();
  await page.waitForTimeout(150);
  const enState = await page.evaluate(() => ({ lang: document.documentElement.lang, url: location.href, h1: document.querySelector("h1")?.textContent || "" }));
  if (enState.lang !== "en" || !enState.url.includes("lang=en") || !/CS2/i.test(enState.h1)) {
    issues.push(`[interakcje] przełączenie na EN nie zadziałało: ${JSON.stringify(enState)}`);
  }
  await page.reload({ waitUntil: "networkidle" });
  const enAfterReload = await page.evaluate(() => document.documentElement.lang);
  if (enAfterReload !== "en") issues.push(`[interakcje] język EN nie utrzymał się po odświeżeniu (${enAfterReload})`);
  await page.locator('button[aria-label="Switch to Polish"]').first().click();
  await page.waitForTimeout(150);
  const plAgain = await page.evaluate(() => ({ lang: document.documentElement.lang, url: location.href }));
  if (plAgain.lang !== "pl" || plAgain.url.includes("lang=en")) issues.push(`[interakcje] powrót do PL nie zadziałał: ${JSON.stringify(plAgain)}`);

  // Waluta PLN: ceny w złotówkach.
  await page.locator('button[aria-label="PLN"]').first().click();
  await page.waitForTimeout(100);
  const plnText = await page.locator("body").innerText();
  if (!/\d\s?zł/.test(plnText)) issues.push("[interakcje] przełączenie waluty na PLN nie zmieniło cen na zł");
  await page.locator('button[aria-label="USD"]').first().click();

  // Nawigacja przez TransitionLink (home → /odds) i aria-current.
  await page.locator('header nav a[href="/odds"]').first().click();
  await page.waitForURL("**/odds");
  await page.waitForTimeout(300);
  const oddsCurrent = await page.locator('header nav a[aria-current="page"]').first().innerText();
  if (!/Szansa|Szanse/i.test(oddsCurrent)) issues.push(`[interakcje] aria-current po nawigacji: ${oddsCurrent}`);

  // Kalkulator: stan początkowy bez liczb, walidacja, symulacja.
  await page.goto(BASE + "/calculator", { waitUntil: "networkidle" });
  const calcText = await page.locator("main").innerText();
  if (/385|958,65|958\.65/.test(calcText)) issues.push("[interakcje] kalkulator pokazuje liczby przed podaniem danych");
  const simBtn = page.locator('[data-testid="calc-simulate"]');
  if (!(await simBtn.isDisabled())) issues.push("[interakcje] przycisk symulacji nie jest zablokowany bez danych");
  await page.selectOption("#calc-case", "neon-drift");
  await page.locator('label:has(input[name="calc-target"][value="gold"])').click();
  const targetChecked = await page.locator('input[name="calc-target"][value="gold"]').isChecked();
  if (!targetChecked) issues.push("[interakcje] nie udało się wybrać celu w kalkulatorze");
  await page.locator('[data-testid="calc-estimate"]').click();
  await page.locator('[data-testid="calc-estimate-result"]').waitFor({ state: "visible", timeout: 5000 });
  const estText = await page.locator('[data-testid="calc-estimate-result"]').innerText();
  if (!/385/.test(estText.replace(/\s/g, ""))) issues.push(`[interakcje] szacunek dla gold nie pokazuje ~385 otwarć: ${estText.slice(0, 80)}`);
  await simBtn.click();
  await page.locator('[data-testid="calc-sim-result"]').waitFor({ state: "visible", timeout: 15000 });
  const simText = await page.locator('[data-testid="calc-sim-result"]').innerText();
  if (!/10\s?000/.test(simText)) issues.push("[interakcje] wynik symulacji nie pokazuje 10 000 otwarć");

  if (errs.length) issues.push(`[interakcje] błędy konsoli: ${errs.slice(0, 3).join(" | ")}`);
  await context.close();
}

// ---------- Testy interakcji (mobile) ----------
async function interactionsMobile() {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, locale: "pl-PL" });
  const page = await context.newPage();
  const errs = [];
  page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(BASE + "/", { waitUntil: "networkidle" });

  const menuBtn = page.locator('button[aria-controls="mobile-drawer"]');
  await menuBtn.click();
  await page.locator("#mobile-drawer").waitFor({ state: "visible", timeout: 3000 });
  await page.waitForTimeout(100);
  const inside = await page.evaluate(() => Boolean(document.querySelector("#mobile-drawer")?.contains(document.activeElement)));
  if (!inside) issues.push("[mobile] fokus nie przeniósł się do drawera");
  const overflowLocked = await page.evaluate(() => document.body.style.overflow === "hidden");
  if (!overflowLocked) issues.push("[mobile] tło nie ma zablokowanego przewijania przy otwartym drawerze");
  // Pułapka fokusu: Shift+Tab z pierwszego elementu trafia na ostatni w drawerze.
  await page.keyboard.press("Shift+Tab");
  const trapped = await page.evaluate(() => Boolean(document.querySelector("#mobile-drawer")?.contains(document.activeElement)));
  if (!trapped) issues.push("[mobile] pułapka fokusu w drawerze nie działa");
  const drawerBox = await page.locator("#mobile-drawer").boundingBox();
  if (!drawerBox || drawerBox.width > 380 + 1) issues.push(`[mobile] drawer szerszy niż ekran: ${drawerBox?.width}`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  const closed = (await page.locator("#mobile-drawer").count()) === 0;
  const focusRestored = await page.evaluate(() => document.activeElement?.getAttribute("aria-controls") === "mobile-drawer");
  if (!closed) issues.push("[mobile] Escape nie zamknął drawera");
  if (!focusRestored) issues.push("[mobile] fokus nie wrócił do przycisku menu");

  // Nawigacja w drawerze.
  await menuBtn.click();
  await page.locator("#mobile-drawer a[href='/odds']").first().click();
  await page.waitForURL("**/odds");
  await page.waitForTimeout(400);
  const drawerGone = (await page.locator("#mobile-drawer").count()) === 0;
  if (!drawerGone) issues.push("[mobile] drawer nie zamknął się po nawigacji");

  // Otwarcie skrzynki na mobile: przycisk w widoku, brak poziomego przewijania po wyniku.
  await page.goto(BASE + "/case/neon-drift", { waitUntil: "networkidle" });
  await page.locator('[data-testid="open-case"]').click();
  await page.locator('[data-testid="skip-animation"]').waitFor({ state: "visible", timeout: 6000 });
  await page.locator('[data-testid="skip-animation"]').click();
  await page.locator('[data-testid="open-result"]').waitFor({ state: "visible", timeout: 6000 });
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (sw > 1) issues.push(`[mobile] poziomy scroll po otwarciu skrzynki: +${sw}px`);

  if (errs.length) issues.push(`[mobile] błędy konsoli: ${errs.slice(0, 3).join(" | ")}`);
  await context.close();
}

try {
  await interactionsDesktop();
} catch (e) {
  issues.push(`[interakcje-desktop] wyjątek: ${String(e).split("\n")[0]}`);
}
try {
  await interactionsMobile();
} catch (e) {
  issues.push(`[interakcje-mobile] wyjątek: ${String(e).split("\n")[0]}`);
}
await browser.close();

if (issues.length === 0) {
  console.log("AUDYT OK — brak uwag.");
  process.exit(0);
} else {
  console.log(`\nUwagi (${issues.length}):`);
  for (const i of issues) console.log(" - " + i);
  process.exit(1);
}
