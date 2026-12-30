/**
 * Test e2e (playwright-core + zainstalowana przeglądarka Edge/Chrome):
 *   otwarcie skrzynki → wynik → licznik ekwipunku → /inventory → /trade-up → kontrakt.
 *
 * Uruchomienie:
 *   E2E_BASE_URL=http://localhost:3100 node tests/e2e/flow.mjs
 * Opcjonalnie: E2E_EDGE_PATH=<ścieżka do msedge.exe / chrome.exe>
 */
import { chromium } from "playwright-core";
import fs from "node:fs";

const BASE = process.env.E2E_BASE_URL || "http://localhost:3000";
fs.mkdirSync("test-results", { recursive: true });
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

const results = [];
function check(name, condition, detail = "") {
  results.push({ name, ok: Boolean(condition), detail });
  console.log(`${condition ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "pl-PL" });
const page = await context.newPage();
const consoleErrors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") consoleErrors.push(msg.text());
});
page.on("pageerror", (err) => consoleErrors.push(`pageerror: ${err.message}`));

const readState = () =>
  page.evaluate(() => {
    try {
      return JSON.parse(localStorage.getItem("caserek_state") || "null");
    } catch {
      return null;
    }
  });

try {
  // ---------- 1. Strona główna: SSR, jeden H1, katalog skrzynek ----------
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const h1Count = await page.locator("h1").count();
  check("Strona główna ma dokładnie jeden <h1>", h1Count === 1, `h1=${h1Count}`);
  const html = await page.content();
  check("HTML zawiera listę skrzynek (SSR)", html.includes("Neon Drift Case"));
  await page.screenshot({ path: "test-results/e2e-home.png", fullPage: false }).catch(() => {});

  // ---------- 2. Otwieranie skrzynki (szybkie pomijanie animacji) ----------
  await page.goto(`${BASE}/case/neon-drift`, { waitUntil: "networkidle" });
  check("Panel otwierania widoczny", await page.locator('[data-testid="open-case"]').isVisible());

  let milspecCount = 0;
  let totalOpened = 0;
  const SKIP = '[data-testid="skip-animation"]';
  const RESULT = '[data-testid="open-result"]';

  const finishSpin = async () => {
    await page.locator(SKIP).waitFor({ state: "visible", timeout: 8000 });
    await page.locator(SKIP).click();
    await page.locator(RESULT).waitFor({ state: "visible", timeout: 8000 });
  };

  await page.locator('[data-testid="open-case"]').click();
  await finishSpin();
  totalOpened = 1;

  const firstState = await readState();
  check("Pierwsze otwarcie zapisane w localStorage (wersja 2)", firstState?.version === 2 && firstState?.inventory?.length === 1, `version=${firstState?.version}, items=${firstState?.inventory?.length}`);
  const firstResultText = (await page.locator(RESULT).innerText()).trim();
  check("Panel wyniku pokazuje nazwany przedmiot", firstResultText.length > 10);
  await page.screenshot({ path: "test-results/e2e-result.png", fullPage: false }).catch(() => {});

  const headerInvLabel = await page.locator('header a[href="/inventory"]').first().getAttribute("aria-label");
  check("Licznik ekwipunku w nagłówku zaktualizowany", /1/.test(headerInvLabel || ""), headerInvLabel || "");

  // Kolejne otwarcia aż do 10 przedmiotów Mil-Spec (do kontraktu Trade Up).
  let guard = 0;
  while (milspecCount < 10 && guard < 80) {
    guard += 1;
    const state = await readState();
    milspecCount = (state?.inventory || []).filter((i) => i.rarity === "milspec").length;
    if (milspecCount >= 10) break;
    await page.locator('[data-testid="open-another"]').click();
    await finishSpin();
    totalOpened += 1;
  }
  const stateAfterOpens = await readState();
  milspecCount = (stateAfterOpens?.inventory || []).filter((i) => i.rarity === "milspec").length;
  check("Uzbierano 10 przedmiotów Mil-Spec", milspecCount >= 10, `milspec=${milspecCount} po ${totalOpened} otwarciach`);
  check("Licznik otwarć w statystykach zgadza się", stateAfterOpens?.stats?.casesOpened === totalOpened, `stats=${stateAfterOpens?.stats?.casesOpened}, opened=${totalOpened}`);
  const inventoryBefore = stateAfterOpens?.inventory?.length ?? 0;

  // ---------- 3. Ekwipunek ----------
  await page.locator('header a[href="/inventory"]').first().click();
  await page.waitForURL("**/inventory", { timeout: 10000 });
  await page.locator('[data-testid="inv-grid"]').waitFor({ state: "visible", timeout: 8000 });
  const invItems = await page.locator('[data-testid="inv-item"]').count();
  check("Ekwipunek pokazuje wszystkie wylosowane przedmioty", invItems === inventoryBefore, `inv=${invItems}, expected=${inventoryBefore}`);
  await page.screenshot({ path: "test-results/e2e-inventory.png", fullPage: false }).catch(() => {});

  // ---------- 4. Trade Up ----------
  await page.goto(`${BASE}/trade-up`, { waitUntil: "networkidle" });
  const execute = page.locator('[data-testid="tu-execute"]');
  await page.locator('[data-testid="tu-pick"][data-rarity="milspec"]').first().waitFor({ state: "visible", timeout: 8000 });
  check("Przycisk „Wykonaj kontrakt” zablokowany przed wyborem", await execute.isDisabled());
  const reasonBefore = (await page.locator('[data-testid="tu-reason"]').innerText()).trim();
  check("Widoczna przyczyna blokady przycisku", reasonBefore.length > 5, reasonBefore.slice(0, 80));

  const milspecPicks = page.locator('[data-testid="tu-pick"][data-rarity="milspec"]');
  const picksAvailable = await milspecPicks.count();
  check("W ekwipunku widać co najmniej 10 przedmiotów do wyboru", picksAvailable >= 10, `picks=${picksAvailable}`);
  for (let i = 0; i < 10; i++) {
    await milspecPicks.nth(i).click();
  }
  const filledSlots = await page.locator('[data-testid="tu-slot"][data-uid]').count();
  check("10 slotów kontraktu wypełnionych", filledSlots === 10, `slots=${filledSlots}`);
  check("Przycisk „Wykonaj kontrakt” aktywny po wybraniu 10 przedmiotów", await execute.isEnabled());
  await page.screenshot({ path: "test-results/e2e-tradeup-ready.png", fullPage: false }).catch(() => {});

  await execute.click();
  await page.locator('[data-testid="tu-result"]').waitFor({ state: "visible", timeout: 8000 });
  const resultText = (await page.locator('[data-testid="tu-result"]').innerText()).trim();
  check("Wynik kontraktu widoczny", resultText.length > 10, resultText.replace(/\s+/g, " ").slice(0, 90));

  await page.waitForTimeout(150);
  const stateAfterTradeUp = await readState();
  const invAfter = stateAfterTradeUp?.inventory || [];
  const restrictedAfter = invAfter.filter((i) => i.rarity === "restricted").length;
  const milspecAfter = invAfter.filter((i) => i.rarity === "milspec").length;
  check("Kontrakt zużył 10 Mil-Spec i dodał 1 Restricted", milspecAfter === milspecCount - 10 && restrictedAfter >= 1, `milspec ${milspecCount}→${milspecAfter}, restricted=${restrictedAfter}`);
  check("Ekwipunek po kontrakcie: -9 przedmiotów", invAfter.length === inventoryBefore - 9, `${inventoryBefore}→${invAfter.length}`);
  check("Kontrakt nie zwiększa licznika otwartych skrzynek", stateAfterTradeUp?.stats?.casesOpened === totalOpened, `stats=${stateAfterTradeUp?.stats?.casesOpened}`);
  await page.screenshot({ path: "test-results/e2e-tradeup-result.png", fullPage: false }).catch(() => {});

  // ---------- 5. /odds: wiersz sumy 100% ----------
  await page.goto(`${BASE}/odds`, { waitUntil: "networkidle" });
  const totalRow = await page.locator("tfoot").first().innerText();
  check("Tabela szans ma wiersz sumy 100%", /100([.,]00)?\s*%/.test(totalRow.replace(/\u00a0/g, " ")), totalRow.replace(/\s+/g, " ").slice(0, 90));

  check("Brak błędów konsoli przeglądarki", consoleErrors.length === 0, consoleErrors.slice(0, 3).join(" | "));
} catch (err) {
  console.error("E2E ERROR:", err);
  results.push({ name: "unexpected error", ok: false, detail: String(err) });
  await page.screenshot({ path: "test-results/e2e-error.png", fullPage: false }).catch(() => {});
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} sprawdzeń przeszło.`);
process.exit(failed.length === 0 ? 0 : 1);
