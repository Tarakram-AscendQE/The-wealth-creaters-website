import { once } from "node:events";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { request, type IncomingMessage, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../server/app.js";

const FILES = {
  "site/index.html": "<h1>Home</h1>",
  "site/404.html": "<h1>Not found</h1>",
  "site/blog/index.html": "<h1>Essays</h1>",
  "site/blog/an-essay.html": "<h1>An essay</h1>",
  "site/assets/config.js": "window.TWC = {};",
  "site/assets/app.js": "console.log('app');\n".repeat(200),
  "site/assets/pageWriter-DuXHs4c2.js": "export {};",
  "site/assets/hero-elephant.jpg": "picture",
  "site/.hidden": "hidden",
  "outside.txt": "outside the site",
};

let folder: string;
let server: Server;
let origin: string;

const get = (path: string, init?: RequestInit) => fetch(origin + path, { redirect: "manual", ...init });

beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), "website-"));
  for (const [name, content] of Object.entries(FILES)) {
    await mkdir(dirname(join(folder, name)), { recursive: true });
    await writeFile(join(folder, name), content);
  }
  server = createApp(join(folder, "site")).listen(0, "127.0.0.1");
  await once(server, "listening");
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(async () => {
  server.close();
  await rm(folder, { recursive: true, force: true });
});

describe("the web server", () => {
  it.each([
    ["/", "Home"],
    ["/index.html", "Home"],
    ["/?utm_source=whatsapp", "Home"],
    ["/blog/", "Essays"],
    ["/blog/an-essay.html", "An essay"],
  ])("serves %s", async (path, heading) => {
    const response = await get(path);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(await response.text()).toBe(`<h1>${heading}</h1>`);
  });

  it("sends /blog to /blog/", async () => {
    const response = await get("/blog");
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("/blog/");
  });

  it.each(["/nope", "/blog/nope.html", "/404.html", "/.hidden", "/..%2Foutside.txt", "/%E0%A4%A", "//example.com/x"])(
    "answers %s with the 404 page and a 404 status",
    async (path) => {
      const response = await get(path);
      expect(response.status).toBe(404);
      expect(response.headers.get("cache-control")).toBe("no-cache");
      expect(await response.text()).toBe(FILES["site/404.html"]);
    },
  );

  it("has browsers check for a new version of everything whose name does not change", async () => {
    for (const path of [
      "/",
      "/blog/an-essay.html",
      "/assets/config.js",
      "/assets/app.js",
      "/assets/hero-elephant.jpg",
    ]) {
      expect((await get(path)).headers.get("cache-control"), path).toBe("no-cache");
    }
    const fingerprinted = await get("/assets/pageWriter-DuXHs4c2.js");
    expect(fingerprinted.headers.get("cache-control")).toContain("immutable");
  });

  it("does not send a file again when the browser has the current one", async () => {
    const etag = (await get("/assets/config.js")).headers.get("etag") ?? "";
    // Not fetch: it would also ask for a fresh copy, which browsers do only on a forced reload.
    const asked = request(`${origin}/assets/config.js`, { headers: { "If-None-Match": etag } }).end();
    const [response] = (await once(asked, "response")) as [IncomingMessage];
    response.resume();
    expect(response.statusCode).toBe(304);
  });

  it("compresses text", async () => {
    const response = await get("/assets/app.js", { headers: { "Accept-Encoding": "gzip" } });
    expect(response.headers.get("content-encoding")).toBe("gzip");
  });
});
