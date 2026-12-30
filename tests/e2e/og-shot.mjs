import { chromium } from "playwright-core";
import fs from "node:fs";

const out = "C:/Users/Jakub/Desktop/New folder/public/og.png";
const browser = await chromium.launch({
  executablePath: "C:\\Program Files (x86)\\Microsoft\\EdgeCore\\159.0.4402.78\\msedge.exe",
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--allow-file-access-from-files"],
});
const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const page = await context.newPage();
await page.goto("file:///C:/Users/Jakub/AppData/Local/Temp/opencode/og/og.html", { waitUntil: "load" });
await page.waitForTimeout(600);
await page.screenshot({ path: out, type: "png" });
await browser.close();
const b = fs.readFileSync(out);
const w = b.readUInt32BE(16);
const h = b.readUInt32BE(20);
console.log(`OG PNG: ${b.length} bytes, ${w} x ${h}`);
