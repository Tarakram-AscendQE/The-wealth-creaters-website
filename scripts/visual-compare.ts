/**
 * Visual comparison: the original static site (initial-app/site) against the React build (dist/site).
 *
 * Opens the same view of both in Chrome, pixel by pixel: every page in both languages at the original
 * design's breakpoints, preview and live mode, the countdown, and each scene of the launch film. Writes
 * side-by-side images of any difference to visual-report/ and fails if a view differs by more than the
 * threshold.
 *
 *   npm run build && npm run test:visual            all views
 *   npm run test:visual -- home film                only views whose name contains one of the words;
 *                                                   run several of these at once to finish sooner
 *
 * Environment: CHROME_PATH, and VISUAL_THRESHOLD (largest acceptable share of differing pixels, in
 * percent; default 0.05).
 */
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Page } from "playwright-core";
import {
  AFTER_LAUNCH,
  BEFORE_LAUNCH,
  compareImages,
  freeze,
  inParallel,
  LIVE,
  root,
  startSites,
  type Site,
  type Visit,
} from "./lib/harness.ts";

interface View {
  readonly name: string;
  readonly visit: Visit;
  readonly fullPage?: boolean;
  /** Brings the page to the moment to compare. */
  readonly act?: (page: Page) => Promise<void>;
}

const reportDir = join(root, "visual-report");
const THRESHOLD = Number(process.env.VISUAL_THRESHOLD ?? "0.05");
const ONLY = process.argv.slice(2);

const LANGUAGES = ["te", "en"] as const;
const ESSAY = "/blog/why-we-give-no-tips.html";
const CONTACT = [
  ['phone: ""', 'phone: "+91 98765 43210"'],
  ['email: ""', 'email: "hello@example.com"'],
  ['address: ""', 'address: "Hyderabad"'],
] as const;

function pageViews(): View[] {
  const live = { now: AFTER_LAUNCH, seen: true, config: LIVE };
  return LANGUAGES.flatMap((language) => [
    // Both sides of each breakpoint of the original design, and common screens.
    ...[360, 430, 431, 700, 768, 820, 860, 861, 1024, 1140, 1141, 1440, 1920].map((width) => ({
      name: `home-${language}-${width}`,
      visit: { ...live, path: "/", language, width },
      fullPage: true,
    })),
    ...[360, 1024, 1440].map((width) => ({
      name: `home-preview-${language}-${width}`,
      visit: { path: "/", language, width, now: AFTER_LAUNCH, seen: true },
      fullPage: true,
    })),
    {
      name: `home-contact-${language}`,
      visit: { ...live, path: "/", language, config: [...LIVE, ...CONTACT] },
      fullPage: true,
    },
    ...[360, 700, 1140, 1440].flatMap((width) => [
      {
        name: `essays-${language}-${width}`,
        visit: { ...live, path: "/blog/index.html", language, width },
        fullPage: true,
      },
      { name: `essay-${language}-${width}`, visit: { ...live, path: ESSAY, language, width }, fullPage: true },
      {
        name: `essay-preview-${language}-${width}`,
        visit: { path: ESSAY, language, width, now: AFTER_LAUNCH },
        fullPage: true,
      },
    ]),
  ]);
}

function composerViews(): View[] {
  return [360, 760, 761, 1440].map((width) => ({
    name: `composer-${width}`,
    visit: { path: "/blog/compose.html", width, now: AFTER_LAUNCH, config: LIVE },
    fullPage: true,
  }));
}

/** The countdown, the waiting screen, and moments of the film after pressing start. */
function launchViews(): View[] {
  const screens = [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
    { width: 844, height: 390 },
  ];
  const styles = ["lamp", "bell", "sunrise"] as const;
  const at = (ms: number) => async (page: Page) => {
    await page.keyboard.press("Enter");
    await page.clock.runFor(ms);
  };
  return LANGUAGES.flatMap((language) =>
    screens.flatMap((screen): View[] => {
      const where = `${language}-${screen.width}x${screen.height}`;
      const visit = { ...screen, language };
      return [
        { name: `film-countdown-${where}`, visit: { ...visit, path: "/", now: BEFORE_LAUNCH, config: LIVE } },
        { name: `film-countdown-preview-${where}`, visit: { ...visit, path: "/", now: BEFORE_LAUNCH } },
        ...styles.flatMap((style): View[] => {
          const config = [...LIVE, ['style: "lamp"', `style: "${style}"`]] as const;
          const stage = { ...visit, path: "/#stage", now: AFTER_LAUNCH, config };
          return [
            { name: `film-${style}-stage-${where}`, visit: stage },
            { name: `film-${style}-two-lit-${where}`, visit: stage, act: at(2100) },
            { name: `film-${style}-mark-${where}`, visit: stage, act: at(8000) },
            { name: `film-${style}-name-${where}`, visit: stage, act: at(10500) },
          ];
        }),
        { name: `film-first-visit-${where}`, visit: { ...visit, path: "/", now: AFTER_LAUNCH, config: LIVE } },
      ];
    }),
  );
}

const views = [...pageViews(), ...composerViews(), ...launchViews()].filter(
  ({ name }) => ONLY.length === 0 || ONLY.some((word) => name.includes(word)),
);

if (ONLY.length === 0) await rm(reportDir, { recursive: true, force: true });
await mkdir(reportDir, { recursive: true });
const sites = await startSites();
const failures: string[] = [];
let identical = 0;

/** The film is laid out in steps (measure, then scale), so wait until two pictures in a row are the same. */
async function settledScreenshot(page: Page): Promise<Buffer> {
  let last = await page.screenshot();
  for (let attempt = 0; attempt < 20; attempt += 1) {
    await page.waitForTimeout(80);
    const next = await page.screenshot();
    if (next.equals(last)) return next;
    last = next;
  }
  throw new Error("The page did not settle.");
}

/**
 * On the countdown and film, the original's language switch always starts with Telugu marked, even when the
 * page is in English. The new site marks the right one; this corrects the original before comparing.
 */
async function correctLanguageSwitch(page: Page): Promise<void> {
  await page.evaluate(() => {
    document.querySelectorAll<HTMLElement>("[data-set-lang]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.setLang === document.documentElement.dataset.lang));
    });
  });
}

async function shoot(site: Site, view: View): Promise<Buffer> {
  const { page, errors, close } = await sites.open(site, view.visit);
  await freeze(page);
  await page.clock.runFor(300);
  await view.act?.(page);
  if (site === "original") await correctLanguageSwitch(page);
  const image = view.fullPage ? await page.screenshot({ fullPage: true }) : await settledScreenshot(page);
  await close();
  if (errors.length > 0) failures.push(`${view.name}: errors on the ${site} site: ${errors.join(" | ")}`);
  return image;
}

try {
  await inParallel(views, async (view) => {
    const [before, after] = await Promise.all([shoot("original", view), shoot("react", view)]);
    const { share, count, sheet, heights } = compareImages(before, after);
    if (count === 0) {
      identical += 1;
      return;
    }
    if (sheet) await writeFile(join(reportDir, `${view.name}.png`), sheet);
    const line = `${view.name}: ${share.toFixed(3)}% (${count} px), height ${heights.join(" → ")}`;
    console.log(`${share > THRESHOLD ? "DIFF" : "ok  "}  ${line}`);
    if (share > THRESHOLD) failures.push(line);
  });
} finally {
  await sites.close();
}

console.log(`\n${views.length} views, ${identical} pixel-identical, ${failures.length} failed.`);
if (failures.length > 0) {
  console.log(failures.map((failure) => `  ${failure}`).join("\n"));
  console.log("See visual-report/ (original | React | difference).");
  process.exitCode = 1;
}
