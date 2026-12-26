/**
 * Behavior comparison: does the same things on the original static site (initial-app/site) and on the React
 * build (dist/site), in Chrome, and checks that what a visitor would notice is the same: text, links, share
 * messages, form results, the data sent, the countdown, and the launch film.
 *
 *   npm run build && npm run test:interactions
 *   npm run test:interactions -- film form          only checks whose name contains one of the words
 */
import { isDeepStrictEqual } from "node:util";
import type { Page } from "playwright-core";
import { AFTER_LAUNCH, BEFORE_LAUNCH, inParallel, LIVE, startSites, type Site, type Visit } from "./lib/harness.ts";

interface Context {
  readonly page: Page;
  readonly site: Site;
  readonly origin: string;
}

interface Check {
  readonly name: string;
  readonly visit: Visit;
  /** What was observed, as plain data. Both sites must give the same. */
  readonly run: (context: Context) => Promise<unknown>;
}

const ONLY = process.argv.slice(2);
const ESSAY = "/blog/why-we-give-no-tips.html";
const LANGUAGES = ["te", "en"] as const;
const live = { now: AFTER_LAUNCH, seen: true, config: LIVE } as const;
const CHANNELS = [
  ['youtube: ""', 'youtube: "https://www.youtube.com/@example"'],
  ['whatsapp: ""', 'whatsapp: "https://whatsapp.com/channel/example"'],
] as const;
const FORM = "https://forms.example.com/twc";

/** The page as text: what is visible, with white space evened out. */
const visibleText = (page: Page, selector = "body") =>
  page.locator(selector).evaluate((element) => (element as HTMLElement).innerText.replace(/\s+/g, " ").trim());

/** index.html and "/" are the same address. */
const tidyUrl = (url: string, origin: string) =>
  url
    .replace(origin, "")
    .replaceAll(encodeURIComponent(origin), "")
    .replace(/\/index\.html/, "/");

const address = ({ page, origin }: Context) => tidyUrl(page.url(), origin);

const links = async ({ page, origin }: Context) => {
  const found = await page.locator("a:visible").evaluateAll((all) =>
    all.map((a) => {
      const { href, target, rel } = a as HTMLAnchorElement;
      return { text: (a as HTMLElement).innerText.replace(/\s+/g, " ").trim(), href, target, rel };
    }),
  );
  return found.map((link) => ({ ...link, href: tidyUrl(link.href, origin) }));
};

/** Waits until a glide to a section has ended. */
async function scrollSettled(page: Page): Promise<void> {
  let [before, now] = [-1, -2];
  while (before !== now) {
    before = now;
    await page.waitForTimeout(400);
    now = await page.evaluate(() => Math.round(scrollY));
  }
}

/** The countdown or film is covering the page. */
const covered = (page: Page) => page.evaluate(() => /\b(rv-on|launch-open)\b/.test(document.documentElement.className));

const storage = (page: Page) =>
  page.evaluate(() => ({ seen: localStorage.getItem("twc-launch-seen"), lang: localStorage.getItem("twc-lang") }));

const overlayText = (page: Page) => visibleText(page, "[role=dialog]");
const choose = (page: Page, language: "te" | "en") => page.locator(`header button[lang=${language}]`).click();
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

/** Text around the calculator, the scam check, and so on, by section. */
const section = (page: Page, id: string) => visibleText(page, `#${id}`);

function contentChecks(): Check[] {
  const pages = ["/", "/blog/index.html", ESSAY];
  return [
    ...LANGUAGES.flatMap((language) =>
      pages.flatMap((path) =>
        [LIVE, []].map((config, preview) => ({
          name: `content ${path} ${language}${preview ? " preview" : ""}`,
          visit: { ...live, path, language, config },
          run: async (context: Context) => ({
            text: await visibleText(context.page),
            links: await links(context),
            title: await context.page.title(),
            language: await context.page.locator("html").getAttribute("lang"),
          }),
        })),
      ),
    ),
    {
      name: "content composer",
      visit: { ...live, path: "/blog/compose.html" },
      run: async ({ page }) => ({ text: await visibleText(page), date: await page.locator("#date").inputValue() }),
    },
    ...pages.map((path) => ({
      name: `head ${path}`,
      visit: { ...live, path },
      run: ({ page }: Context) =>
        page.evaluate(() => {
          const meta = [...document.querySelectorAll("meta[name], meta[property]")].map((element) => [
            element.getAttribute("name") ?? element.getAttribute("property"),
            element.getAttribute("content"),
          ]);
          const json = document.querySelector("script[type='application/ld+json']")?.textContent;
          return { title: document.title, meta: meta.sort(), json: json ? (JSON.parse(json) as unknown) : null };
        }),
    })),
  ];
}

const pageChecks: Check[] = [
  {
    name: "language is remembered across pages",
    visit: { ...live, path: "/" },
    run: async (context) => {
      const { page } = context;
      await choose(page, "en");
      const home = await page.locator("h1").innerText();
      await page.locator("header nav a", { hasText: "Essays" }).click();
      await page.locator("h1", { hasText: "Essays" }).waitFor();
      await page.locator("a", { hasText: "Why we give no tips" }).click();
      await page.locator("h1", { hasText: "Why we give no tips" }).waitFor();
      const english = await page.title();
      await choose(page, "te");
      return { home, english, telugu: await page.title(), address: address(context), stored: await storage(page) };
    },
  },
  {
    name: "header links from an essay lead to their sections",
    visit: { ...live, path: ESSAY, language: "en" },
    run: async ({ page, origin }) => {
      const found: unknown[] = [];
      for (const name of ["Start here", "Subjects", "Shows", "Our word", "Events"]) {
        await page.goto(origin + ESSAY);
        await page.locator("header nav a", { hasText: name }).click();
        await page.locator("#join").waitFor();
        await scrollSettled(page);
        const id = new URL(page.url()).hash.slice(1);
        const top = await page.locator(`#${id}`).evaluate((element) => Math.round(element.getBoundingClientRect().top));
        found.push({ id, atTop: Math.abs(top - 84) < 4 });
      }
      return found;
    },
  },
  {
    name: "back returns to the same place",
    visit: { ...live, path: "/", language: "en" },
    run: async ({ page }) => {
      await page.locator("#essays").evaluate((element) => {
        element.scrollIntoView({ behavior: "instant" });
      });
      await page.waitForTimeout(200);
      const before = await page.evaluate(() => Math.round(scrollY));
      await page.locator("#essays a", { hasText: "Why we give no tips" }).click();
      await page.locator("article:visible h1").waitFor();
      await page.waitForTimeout(200);
      const essay = await page.evaluate(() => Math.round(scrollY));
      await page.goBack();
      await page.locator("#essays").waitFor();
      await page.waitForTimeout(400);
      const after = await page.evaluate(() => Math.round(scrollY));
      return { essay, returned: Math.abs(after - before) < 4 };
    },
  },
  {
    name: "situation tabs by mouse and keyboard",
    visit: { ...live, path: "/", language: "en" },
    run: async ({ page }) => {
      const seen: string[] = [];
      const note = async () => {
        const focused = await page.evaluate(() => document.activeElement?.textContent ?? "");
        seen.push(`${focused} :: ${await visibleText(page, "[role=tabpanel]:visible")}`);
      };
      await page.getByRole("tab").nth(2).click();
      await note();
      for (const key of ["ArrowDown", "ArrowUp", "ArrowUp", "ArrowUp", "ArrowLeft", "ArrowRight"]) {
        await page.keyboard.press(key);
        await note();
      }
      return seen;
    },
  },
  {
    name: "scam check counts signs and shares the list",
    visit: { ...live, path: "/", language: "en" },
    run: async (context) => {
      const { page } = context;
      const boxes = page.locator("#scam-check input");
      const seen = [await section(page, "scam-check")];
      for (const index of [0, 3, 3, 0]) {
        await boxes.nth(index).click();
        seen.push(await section(page, "scam-check"));
      }
      const share = page.locator("#scam-check a[href*='wa.me']");
      const english = await share.getAttribute("href");
      await choose(page, "te");
      return { seen, english, telugu: await share.getAttribute("href") };
    },
  },
  {
    name: "calculator",
    visit: { ...live, path: "/", language: "en" },
    run: async ({ page }) => {
      const seen: unknown[] = [];
      const sliders = page.locator("#compounding input[type=range]");
      const note = async () => {
        const bars = await page
          .locator("#compounding i[style]")
          .evaluateAll((all) => all.map((bar) => (bar as HTMLElement).style.width));
        seen.push({ text: await section(page, "compounding"), bars });
      };
      await note();
      for (const [monthly, years, rate] of [
        [500, 1, "6%"],
        [50000, 30, "12%"],
        [12500, 20, "8%"],
      ] as const) {
        await sliders.nth(0).fill(String(monthly));
        await sliders.nth(1).fill(String(years));
        await button(page, rate).click();
        await note();
      }
      await choose(page, "te");
      await note();
      return seen;
    },
  },
  {
    name: "missing channel links explain themselves, then the notice goes",
    visit: { ...live, path: "/", language: "en" },
    run: async ({ page }) => {
      const notice = page.locator("[role=status]").last();
      const seen: unknown[] = [];
      await page.locator("#home a", { hasText: "Subscribe on YouTube" }).click();
      seen.push(await notice.innerText());
      await page.clock.runFor(3000);
      await page.locator("#join a", { hasText: "Join the WhatsApp channel" }).click();
      seen.push(await notice.innerText());
      await page.clock.runFor(3000);
      seen.push(await notice.isVisible());
      await page.clock.runFor(1500);
      seen.push(await notice.isVisible());
      return { seen, hash: new URL(page.url()).hash };
    },
  },
  {
    name: "channel links and contact details from the settings",
    visit: {
      ...live,
      path: "/",
      language: "en",
      config: [
        ...LIVE,
        ...CHANNELS,
        ['phone: ""', 'phone: "+91 98765 43210"'],
        ['email: ""', 'email: "hello@example.com"'],
        ['address: ""', 'address: "4th Floor, <Hyderabad>"'],
      ],
    },
    run: async (context) => ({ links: await links(context), text: await visibleText(context.page) }),
  },
];

async function fillForm(page: Page): Promise<void> {
  await page.locator("#name").fill("  Test Person ");
  await page.locator("#phone").pressSequentially("+91 98765abc 43210");
  await page.locator("#city").selectOption({ index: 5 });
  await page.locator("#topic").selectOption({ index: 2 });
  await page.locator("#events form input[type=checkbox]").check();
}

const submit = (page: Page) => page.locator("#events form button").click();
const formState = async (page: Page) => ({
  text: await visibleText(page, "#events form"),
  message: await page.locator("#events form [role=status]").innerText(),
  invalid: await page.locator("#events form [aria-invalid=true]").evaluateAll((all) => all.map((field) => field.id)),
});

const formChecks: Check[] = [
  {
    name: "form asks for what is missing",
    visit: { ...live, path: "/", language: "en" },
    run: async ({ page }) => {
      const seen: unknown[] = [];
      await submit(page);
      seen.push(await formState(page));
      await page.locator("#name").fill("A");
      await page.locator("#phone").fill("5876543210");
      await page.locator("#city").selectOption({ index: 1 });
      await submit(page);
      seen.push(await formState(page));
      await page.locator("#name").fill("Asha");
      await page.locator("#phone").fill("098765 43210");
      await submit(page);
      seen.push(await formState(page));
      await choose(page, "te");
      seen.push(await formState(page));
      await page.locator("#events form input[type=checkbox]").check();
      await submit(page);
      seen.push(await formState(page));
      return seen;
    },
  },
  ...([200, 500] as const).map((status) => ({
    name: `form sends, and the service answers ${status}`,
    visit: {
      ...live,
      path: "/",
      language: "te" as const,
      config: [...LIVE, ['formEndpoint: ""', `formEndpoint: "${FORM}"`]] as const,
    },
    run: async ({ page }: Context) => {
      const sent: unknown[] = [];
      let answer: () => void = () => undefined;
      const held = new Promise<void>((resolve) => (answer = resolve));
      const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
      await page.route(FORM, async (route) => {
        const request = route.request();
        if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
        sent.push({ method: request.method(), body: request.postDataJSON() as unknown });
        await held;
        return route.fulfill({ status, headers: cors });
      });
      await fillForm(page);
      const phone = await page.locator("#phone").inputValue();
      await submit(page);
      const status_ = page.locator("#events form [role=status]");
      const during = {
        message: await status_.innerText(),
        disabled: await page.locator("#events form button").isDisabled(),
      };
      answer();
      await page.waitForFunction(() => !document.querySelector<HTMLButtonElement>("#events form button")?.disabled);
      const after = {
        ...(await formState(page)),
        name: await page.locator("#name").inputValue(),
        city: await page.locator("#city").evaluate((s) => (s as HTMLSelectElement).selectedIndex),
      };
      return { phone, sent, during, after };
    },
  })),
];

const FIRST = { path: "/", language: "en", config: LIVE } as const;

const filmChecks: Check[] = [
  {
    name: "film countdown cannot be skipped by live visitors",
    visit: { ...FIRST, now: BEFORE_LAUNCH },
    run: async ({ page }) => {
      const before = await overlayText(page);
      for (const key of ["Escape", "Enter", " ", "2"]) await page.keyboard.press(key);
      await page.clock.runFor(5000);
      return {
        before,
        after: await overlayText(page),
        covered: await covered(page),
        buttons: await page.locator("[role=dialog] button:visible").allInnerTexts(),
        reachable: await page
          .locator("header a")
          .first()
          .evaluate((link) => link.closest("[inert]") === null),
      };
    },
  },
  ...["/blog/index.html", ESSAY, "/#launch"].map((path) => ({
    name: `film countdown stands in front of ${path}`,
    visit: { ...FIRST, path, now: BEFORE_LAUNCH },
    run: async (context: Context) => {
      await context.page.locator("[role=dialog]").waitFor();
      await context.page.evaluate(() => document.fonts.ready);
      return { path: new URL(address(context), "http://x").pathname, text: await overlayText(context.page) };
    },
  })),
  {
    name: "film follows the countdown, plays once, and is remembered",
    visit: { ...FIRST, now: "2026-12-26T23:58:55+05:30" },
    run: async ({ page }) => {
      const seen: unknown[] = [await overlayText(page)];
      await page.clock.runFor(5500);
      seen.push(await overlayText(page));
      await page.clock.runFor(4000);
      seen.push({ waiting: await page.locator("[role=dialog] button:visible").allInnerTexts() });
      await page.clock.runFor(1500);
      seen.push({ playing: await page.locator("[role=dialog] button:visible").allInnerTexts() });
      await page.clock.runFor(15000);
      seen.push({ covered: await covered(page), stored: await storage(page) });
      await page.reload();
      seen.push({ covered: await covered(page) });
      return seen;
    },
  },
  {
    name: "film can be skipped, which also counts as seen",
    visit: { ...FIRST, now: AFTER_LAUNCH },
    run: async ({ page }) => {
      await button(page, "Skip to the website").click();
      await page.clock.runFor(400);
      return { covered: await covered(page), stored: await storage(page) };
    },
  },
  {
    name: "film replays from the footer without being remembered, and clears its address",
    visit: { ...FIRST, now: AFTER_LAUNCH, seen: true },
    run: async (context) => {
      const { page } = context;
      await page.locator("footer a", { hasText: "Watch the launch film" }).click();
      const opened = { covered: await covered(page), address: address(context) };
      await page.keyboard.press("Escape");
      await page.clock.runFor(1000);
      return { opened, covered: await covered(page), address: address(context) };
    },
  },
  {
    name: "film opens from an essay's footer",
    visit: { ...FIRST, path: ESSAY, now: AFTER_LAUNCH, seen: true },
    run: async (context) => {
      const { page } = context;
      await page.locator("footer a", { hasText: "Watch the launch film" }).click();
      await page.locator("[role=dialog] button", { hasText: "Light the lamps" }).waitFor();
      return { covered: await covered(page), address: address(context), text: await overlayText(page) };
    },
  },
  {
    name: "film on the event stage waits, changes style by key, and does not count as seen",
    visit: { ...FIRST, path: "/#stage", now: BEFORE_LAUNCH },
    run: async (context) => {
      const { page } = context;
      await page.clock.runFor(60_000);
      const seen: unknown[] = [await overlayText(page)];
      for (const key of ["2", "3", "4", "1"]) {
        await page.keyboard.press(key);
        seen.push(await overlayText(page));
      }
      await button(page, "Bell").click();
      seen.push(await overlayText(page));
      await page.locator("[role=dialog] button", { hasText: "Ring the bell" }).focus();
      await page.keyboard.press("Space");
      await page.clock.runFor(3000);
      seen.push(await page.locator("[role=dialog] button:visible").allInnerTexts());
      await page.clock.runFor(12_000);
      seen.push({ covered: await covered(page), address: address(context), stored: await storage(page) });
      await page.reload();
      seen.push({ again: await overlayText(page) });
      return seen;
    },
  },
  {
    name: "film on the stage does not open the essays before the launch",
    visit: { ...FIRST, path: "/#stage", now: BEFORE_LAUNCH },
    run: async (context) => {
      const { page } = context;
      await page.keyboard.press("Escape");
      await page.clock.runFor(1000);
      const site = await covered(page);
      await page.locator("header nav a", { hasText: "Essays" }).click();
      await page.locator("[role=dialog]:visible").waitFor();
      await page.clock.runFor(300);
      return { site, address: address(context), text: await overlayText(page) };
    },
  },
  {
    name: "film leaves reduced motion alone, and its countdown simply opens the site",
    visit: { ...FIRST, now: "2026-12-26T23:58:57+05:30", reducedMotion: true },
    run: async ({ page }) => {
      const before = await covered(page);
      await page.clock.runFor(3000);
      await page.clock.runFor(1000);
      const after = await covered(page);
      await page.evaluate(() => {
        localStorage.removeItem("twc-launch-seen");
      });
      await page.reload();
      return { before, after, reloaded: await covered(page) };
    },
  },
  {
    name: "film is over after its last day",
    visit: { ...FIRST, now: "2027-02-01T08:00:00+05:30" },
    run: ({ page }) => covered(page),
  },
  {
    name: "film in preview: skipping the countdown, choosing a style, and the ribbon",
    visit: { path: "/", language: "en", now: BEFORE_LAUNCH },
    run: async ({ page }) => {
      const seen: unknown[] = [await overlayText(page)];
      await page.locator("[role=dialog]").getByRole("button", { name: "Sunrise", exact: true }).click();
      seen.push(await overlayText(page));
      await page.clock.runFor(20_000);
      seen.push(await covered(page));
      await page.keyboard.press("Escape");
      await page.clock.runFor(1000);
      seen.push({ covered: await covered(page), stored: await storage(page) });
      await page.locator("button:visible", { hasText: "Bell" }).first().click();
      await page.clock.runFor(1000);
      seen.push({
        covered: await covered(page),
        buttons: await page.locator("[role=dialog] button:visible").allInnerTexts(),
      });
      return seen;
    },
  },
];

const composerChecks: Check[] = [
  {
    name: "composer makes the same essay",
    visit: { ...live, path: "/blog/compose.html" },
    run: async ({ page, site, origin }) => {
      const ids = site === "original" ? { te: "#sumTe", en: "#sumEn" } : { te: "#summaryTe", en: "#summaryEn" };
      const make = async () => {
        await page.getByRole("button", { name: "Create the files" }).click();
        await page.waitForTimeout(600);
        return page.locator("[role=status]").innerText();
      };
      const problem = await make();
      await page.locator("#titleTe").fill("బంగారం & చీటీలు");
      await page.locator("#titleEn").fill("Gold & chits: what each is for");
      const slug = await page.locator("#slug").inputValue();
      await page.locator("#bodyTe").fill("మొదటి పేరా.\nరెండో వరుస.\n\n## ఉప శీర్షిక\n\n> ఒక మాట\n\nచివరి <b>పేరా</b>.");
      const untranslated = await make();
      await page.locator("#bodyEn").fill("First paragraph.\n\n## A heading\n\n> A quote\n\nThe last $& one.");
      await page.locator(ids.en).fill("What gold and chits are for.");
      const translated = await make();
      const [html = "", posts = ""] = await page
        .locator("textarea[readonly]")
        .evaluateAll((all) => all.map((box) => (box as HTMLTextAreaElement).value));
      const preview = await visibleText(page, "body");

      // Publish: put both files on the host, and read the essay as a visitor in each language.
      await page
        .context()
        .route("**/blog/gold-chits-what-each-is-for.html", (route) =>
          route.fulfill({ contentType: "text/html; charset=utf-8", body: html }),
        );
      await page
        .context()
        .route("**/blog/posts.js", (route) =>
          route.fulfill({ contentType: "text/javascript; charset=utf-8", body: posts }),
        );
      await page.goto(`${origin}/blog/index.html`);
      const list = await visibleText(page);
      await page.locator("a", { hasText: "చీటీలు" }).click();
      await page.locator("h1:visible", { hasText: "చీటీలు" }).waitFor();
      const telugu = await visibleText(page);
      await choose(page, "en");
      const english = await visibleText(page);
      await page.reload();
      const reloaded = await visibleText(page);
      const description = await page.locator("meta[property='og:description']").getAttribute("content");
      const author = await page.evaluate(() => localStorage.getItem("twc-author"));
      return {
        problem,
        slug,
        untranslated,
        translated,
        posts,
        list,
        telugu,
        english,
        description,
        author,
        same: reloaded === english,
        preview: preview.slice(preview.indexOf("How it will read")),
      };
    },
  },
  {
    name: "composer downloads and copies",
    visit: { ...live, path: "/blog/compose.html" },
    run: async ({ page }) => {
      await page.locator("#titleTe").fill("పేరు");
      await page.locator("#bodyTe").fill("వ్యాసం");
      await page.getByRole("button", { name: "Create the files" }).click();
      const names: string[] = [];
      for (const name of ["Download the essay page", "Download posts.js"]) {
        const [download] = await Promise.all([
          page.waitForEvent("download"),
          page.getByRole("button", { name }).click(),
        ]);
        names.push(download.suggestedFilename(), await page.locator("[role=status]").innerText());
      }
      await page.getByRole("button", { name: "Copy its contents" }).last().click();
      await page.waitForTimeout(200);
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      return { names, message: await page.locator("[role=status]").innerText(), copied };
    },
  },
];

const checks = [...contentChecks(), ...pageChecks, ...formChecks, ...filmChecks, ...composerChecks].filter(
  ({ name }) => ONLY.length === 0 || ONLY.some((word) => name.includes(word)),
);

/** The first place where two observations differ. */
function firstDifference(a: unknown, b: unknown, path = ""): string {
  if (typeof a === "object" && typeof b === "object" && a !== null && b !== null) {
    const [x, y] = [a as Record<string, unknown>, b as Record<string, unknown>];
    for (const key of new Set([...Object.keys(x), ...Object.keys(y)])) {
      if (!isDeepStrictEqual(x[key], y[key])) return firstDifference(x[key], y[key], `${path}.${key}`);
    }
  }
  const [s, t] = [JSON.stringify([a]), JSON.stringify([b])];
  let at = 0;
  while (at < s.length && s[at] === t[at]) at += 1;
  const from = Math.max(0, at - 40);
  return `at ${path || "the top"}\n      original: …${s.slice(from, at + 120)}\n      react:    …${t.slice(from, at + 120)}`;
}

const sites = await startSites();
const failures: string[] = [];

async function observe(site: Site, check: Check): Promise<unknown> {
  const { page, errors, close } = await sites.open(site, check.visit);
  page.setDefaultTimeout(8000);
  try {
    if (check.visit.now) await page.clock.runFor(100);
    const result = await check.run({ page, site, origin: sites.origins[site] });
    const unexpected = errors.filter((error) => !error.includes("status of 500"));
    if (unexpected.length > 0) throw new Error(`errors in the console: ${unexpected.join(" | ")}`);
    return result;
  } catch (error) {
    throw new Error(`on the ${site} site: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    await close();
  }
}

try {
  await inParallel(checks, async (check) => {
    try {
      const [before, after] = await Promise.all([observe("original", check), observe("react", check)]);
      if (isDeepStrictEqual(before, after)) console.log(`ok    ${check.name}`);
      else failures.push(`${check.name}: ${firstDifference(before, after)}`);
    } catch (error) {
      failures.push(`${check.name}: ${error instanceof Error ? error.message : String(error)}`);
    }
  });
} finally {
  await sites.close();
}

console.log(`\n${checks.length - failures.length} of ${checks.length} behaviors are the same.`);
if (failures.length > 0) {
  console.log(failures.map((failure) => `  FAIL  ${failure}`).join("\n"));
  process.exitCode = 1;
}
