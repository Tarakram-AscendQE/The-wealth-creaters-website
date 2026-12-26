/** Shared helpers for the comparison scripts: the two sites side by side in Chrome, and image diffs. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { homedir } from "node:os";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pixelmatch from "pixelmatch";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright-core";
import { PNG } from "pngjs";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const originalDir = join(root, "initial-app", "site");
const builtDir = join(root, "dist", "site");

const TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".xml": "application/xml",
};

/** A plain static host: files as they are, index.html for folders, and 404 for everything else. */
function serve(dir: string): Promise<Server> {
  const server = createServer((request, response) => {
    void (async () => {
      const path = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
      const file = normalize(join(dir, path.endsWith("/") ? `${path}index.html` : path));
      try {
        if (!file.startsWith(dir)) throw new Error("outside the site");
        const body = await readFile(file);
        response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
        response.end(body);
      } catch {
        response.writeHead(404, { "content-type": TYPES[".html"] });
        response.end(await readFile(join(dir, "404.html")).catch(() => "Not found"));
      }
    })();
  });
  return new Promise((done) =>
    server.listen(0, "127.0.0.1", () => {
      done(server);
    }),
  );
}

function findChrome(): string {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  for (const candidate of ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"]) {
    if (existsSync(candidate)) return candidate;
  }
  const cache = join(homedir(), ".cache", "ms-playwright");
  const dirs = existsSync(cache)
    ? readdirSync(cache)
        .filter((d) => d.startsWith("chromium-"))
        .sort()
        .reverse()
    : [];
  for (const dir of dirs) {
    for (const sub of ["chrome-linux64/chrome", "chrome-linux/chrome"]) {
      if (existsSync(join(cache, dir, sub))) return join(cache, dir, sub);
    }
  }
  throw new Error("No Chrome found. Set CHROME_PATH to a Chrome or Chromium executable.");
}

export type Site = "original" | "react";

export interface Visit {
  /** Address on the site, with any #fragment. */
  readonly path: string;
  readonly width?: number;
  readonly height?: number;
  readonly language?: "te" | "en";
  /** Text replacements in config.js, for example ['previewMode: true', 'previewMode: false']. */
  readonly config?: readonly (readonly [from: string, to: string])[];
  /** The visitor's clock, which stands still. Without it, the real time. */
  readonly now?: string;
  /** The launch film has been seen on this device. */
  readonly seen?: boolean;
  readonly reducedMotion?: boolean;
}

export const LIVE = [["previewMode: true", "previewMode: false"]] as const;
export const BEFORE_LAUNCH = "2026-12-20T09:30:00+05:30";
export const AFTER_LAUNCH = "2026-12-29T10:00:00+05:30";

export interface OpenPage {
  readonly page: Page;
  readonly errors: string[];
  readonly close: () => Promise<void>;
}

export interface Sites {
  open(site: Site, visit: Visit): Promise<OpenPage>;
  readonly origins: Readonly<Record<Site, string>>;
  close(): Promise<void>;
}

/** Google Fonts answers, kept for the whole run so that both sites get identical fonts, quickly. */
const fonts = new Map<string, Promise<{ status: number; headers: Record<string, string>; body: Buffer }>>();

async function serveFontsFromMemory(context: BrowserContext): Promise<void> {
  await context.route(/fonts\.(googleapis|gstatic)\.com/, async (route) => {
    const url = route.request().url();
    let answer = fonts.get(url);
    if (!answer) {
      answer = route.fetch().then(async (response) => ({
        status: response.status(),
        headers: response.headers(),
        body: await response.body(),
      }));
      fonts.set(url, answer);
    }
    await route.fulfill(await answer);
  });
}

export async function startSites(): Promise<Sites> {
  for (const [dir, fix] of [
    [originalDir, "The original site is needed for the comparison."],
    [builtDir, "Build first: npm run build"],
  ] as const) {
    if (!existsSync(join(dir, "index.html"))) throw new Error(`${dir} has no index.html. ${fix}`);
  }
  const servers = { original: await serve(originalDir), react: await serve(builtDir) };
  const origins = {
    original: `http://127.0.0.1:${(servers.original.address() as AddressInfo).port}`,
    react: `http://127.0.0.1:${(servers.react.address() as AddressInfo).port}`,
  };
  const configs = {
    original: readFileSync(join(originalDir, "assets", "config.js"), "utf8"),
    react: readFileSync(join(builtDir, "assets", "config.js"), "utf8"),
  };
  const browser: Browser = await chromium.launch({ executablePath: findChrome() });

  return {
    origins,
    async open(site, visit) {
      const context = await browser.newContext({
        viewport: { width: visit.width ?? 1280, height: visit.height ?? 900 },
        reducedMotion: visit.reducedMotion ? "reduce" : "no-preference",
        timezoneId: "Asia/Kolkata",
        permissions: ["clipboard-read", "clipboard-write"],
      });
      await serveFontsFromMemory(context);
      const config = (visit.config ?? []).reduce((text, [from, to]) => {
        if (!text.includes(from)) throw new Error(`config.js of the ${site} site has no "${from}".`);
        return text.replace(from, to);
      }, configs[site]);
      await context.route("**/assets/config.js", (route) =>
        route.fulfill({ contentType: "text/javascript; charset=utf-8", body: config }),
      );
      await context.addInitScript(
        ([language, seen]) => {
          if (sessionStorage.getItem("prepared")) return;
          sessionStorage.setItem("prepared", "1");
          if (language) localStorage.setItem("twc-lang", language);
          if (seen) localStorage.setItem("twc-launch-seen", "1");
        },
        [visit.language ?? "", visit.seen ? "1" : ""] as const,
      );
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error" && !message.text().includes("status of 404")) errors.push(message.text());
      });
      if (visit.now) {
        // Stopped, so that both sites are compared at the same instant; page.clock.runFor() moves it on.
        await page.clock.install({ time: new Date(visit.now) });
        await page.clock.pauseAt(Date.parse(visit.now) + 60_000);
      }
      await page.goto(origins[site] + visit.path, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      return { page, errors, close: () => context.close() };
    },
    async close() {
      await browser.close();
      servers.original.close();
      servers.react.close();
    },
  };
}

/** Freezes motion, and hides the sparks, which are random. */
export async function freeze(page: Page): Promise<void> {
  await page.addStyleTag({
    content: `html { scroll-behavior: auto !important; } canvas { visibility: hidden !important; }
*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }`,
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (image) => image.decode().catch(() => undefined)));
  });
}

/** Runs jobs a few at a time. */
export async function inParallel<T>(jobs: readonly T[], run: (job: T) => Promise<void>, limit = 4): Promise<void> {
  const queue = [...jobs];
  await Promise.all(
    Array.from({ length: limit }, async () => {
      for (let job = queue.shift(); job !== undefined; job = queue.shift()) await run(job);
    }),
  );
}

/** Pads an image to a size with magenta, so size differences show up as differences. */
function pad(image: PNG, width: number, height: number): PNG {
  const out = new PNG({ width, height });
  for (let i = 0; i < out.data.length; i += 4) out.data.set([255, 0, 255, 255], i);
  PNG.bitblt(image, out, 0, 0, image.width, image.height, 0, 0);
  return out;
}

export interface Comparison {
  /** Share of differing pixels, in percent. */
  readonly share: number;
  readonly count: number;
  /** Original | React | differences, side by side; null when identical. */
  readonly sheet: Buffer | null;
  readonly heights: [number, number];
}

export function compareImages(before: Buffer, after: Buffer): Comparison {
  const a = PNG.sync.read(before);
  const b = PNG.sync.read(after);
  const heights: [number, number] = [a.height, b.height];
  if (a.width === b.width && a.data.equals(b.data)) return { share: 0, count: 0, sheet: null, heights };
  const w = Math.max(a.width, b.width);
  const h = Math.max(a.height, b.height);
  const [pa, pb] = [pad(a, w, h), pad(b, w, h)];
  const diff = new PNG({ width: w, height: h });
  const count = pixelmatch(pa.data, pb.data, diff.data, w, h, { threshold: 0.1 });
  return { share: (count / (w * h)) * 100, count, sheet: count > 0 ? reportSheet(pa, pb, diff) : null, heights };
}

/** The three images side by side, cut to the rows that differ. */
function reportSheet(before: PNG, after: PNG, diff: PNG): Buffer {
  const { width, height } = before;
  const row = (image: PNG, y: number) => image.data.subarray(y * width * 4, (y + 1) * width * 4);
  const differs = (y: number) => !row(before, y).equals(row(after, y));
  let top = 0;
  let bottom = height - 1;
  while (top < bottom && !differs(top)) top += 1;
  while (bottom > top && !differs(bottom)) bottom -= 1;
  top = Math.max(0, top - 40);
  bottom = Math.min(height, bottom + 40);
  const sheet = new PNG({ width: width * 3, height: bottom - top });
  [before, after, diff].forEach((image, index) => {
    PNG.bitblt(image, sheet, 0, top, width, bottom - top, width * index, 0);
  });
  return PNG.sync.write(sheet);
}
