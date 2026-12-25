import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:4173";
const output = "artifacts/theme-verification";
await mkdir(output, { recursive: true });

const browser = await chromium.launch();
const results = [];

async function observe(page, name, waitMs = 30_000) {
  await page.addInitScript(() => {
    window.__themeEvents = [];
    const root = document.documentElement;
    new MutationObserver((mutations) => {
      window.__themeEvents.push({
        at: performance.now(),
        attributes: mutations.map((mutation) => mutation.attributeName),
        className: root.className,
        style: root.getAttribute("style"),
      });
    }).observe(root, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  });
  await page.goto(baseURL, { waitUntil: "networkidle" });
  const initial = await page.evaluate(() => ({
    className: document.documentElement.className,
    theme: document.documentElement.getAttribute("data-theme"),
    background: getComputedStyle(document.body).backgroundColor,
  }));
  await page.waitForTimeout(waitMs);
  const events = await page.evaluate(() => window.__themeEvents);
  results.push({ name, initial, unattendedMutations: events });
  if (events.length) throw new Error(`${name}: expected no unattended theme mutations, received ${JSON.stringify(events)}`);
}

async function newPage(storage = {}) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.addInitScript((entries) => {
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value);
  }, storage);
  return { context, page };
}

for (const [name, storage] of [
  ["fresh", {}],
  ["saved-dark", { "dsa-theme": "dark" }],
  ["saved-light", { "dsa-theme": "light" }],
  ["legacy-progress", { "dsa-learning-progress": JSON.stringify({ preferences: { theme: "light" } }) }],
]) {
  const { context, page } = await newPage(storage);
  await observe(page, name);
  await context.close();
}

{
  const { context, page } = await newPage({ "dsa-theme": "dark" });
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await page.reload({ waitUntil: "networkidle" });
  results.push({ name: "reload", className: await page.locator("html").getAttribute("class"), background: await page.evaluate(() => getComputedStyle(document.body).backgroundColor) });
  await context.close();
}

{
  const { context, page } = await newPage({ "dsa-theme": "dark" });
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    window.__workspaceThemeMutations = 0;
    new MutationObserver(() => window.__workspaceThemeMutations += 1)
      .observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  });
  await page.getByRole("button", { name: "Compare Algorithms", exact: true }).click();
  await page.getByRole("button", { name: "My Progress", exact: true }).click();
  await page.getByRole("button", { name: "Visualizer", exact: true }).click();
  results.push({ name: "workspace-switching", mutations: await page.evaluate(() => window.__workspaceThemeMutations), className: await page.locator("html").getAttribute("class") });
  await context.close();
}

{
  const context = await browser.newContext();
  const first = await context.newPage();
  const second = await context.newPage();
  await first.goto(baseURL, { waitUntil: "networkidle" });
  await second.goto(baseURL, { waitUntil: "networkidle" });
  await first.getByRole("button", { name: /switch to light theme/i }).click();
  await second.waitForFunction(() => document.documentElement.classList.contains("light"));
  results.push({ name: "two-tabs", first: await first.locator("html").getAttribute("class"), second: await second.locator("html").getAttribute("class") });
  await context.close();
}

{
  const { context, page } = await newPage({ "dsa-theme": "dark" });
  await page.goto(baseURL, { waitUntil: "networkidle" });
  const changes = await page.evaluate(() => {
    let count = 0;
    new MutationObserver(() => count += 1).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.__classChanges = () => count;
  });
  await page.getByRole("button", { name: /switch to light theme/i }).click();
  await page.waitForTimeout(250);
  results.push({ name: "intentional-toggle", mutations: await page.evaluate(() => window.__classChanges()), className: await page.locator("html").getAttribute("class") });
  await context.close();
}

for (const theme of ["dark", "light"]) {
  for (const width of [375, 1366]) {
    const { context, page } = await newPage({ "dsa-theme": theme });
    await page.setViewportSize({ width, height: width === 375 ? 812 : 768 });
    await page.goto(baseURL, { waitUntil: "networkidle" });
    for (const [label, file] of [["Visualizer", "visualizer"], ["Compare Algorithms", "compare"], ["My Progress", "progress"]]) {
      await page.getByRole("button", { name: label, exact: true }).click();
      await page.waitForTimeout(350);
      await page.screenshot({ path: `${output}/${file}-${theme}-${width}.png`, fullPage: true });
    }
    await context.close();
  }
}

await writeFile(`${output}/results.json`, JSON.stringify(results, null, 2));
await browser.close();
console.log(JSON.stringify(results, null, 2));
