import { once } from "node:events";
import { request, type IncomingMessage } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { databaseWith, FILES, startServer, type TestServer } from "./helpers.ts";

let server: TestServer;
const get: TestServer["get"] = (path, init) => server.get(path, init);

beforeAll(async () => {
  server = await startServer(databaseWith(null));
});

afterAll(() => server.close());

describe("the website without a database", () => {
  it.each([
    ["/", "index.html"],
    ["/index.html", "index.html"],
    ["/?utm_source=whatsapp", "index.html"],
    ["/blog/", "blog/index.html"],
    ["/blog/an-essay.html", "blog/an-essay.html"],
    ["/blog/by-hand.html", "blog/by-hand.html"],
  ] as const)("serves %s as it was built", async (path, file) => {
    const response = await get(path);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(await response.text()).toBe(FILES[`site/${file}`]);
  });

  it("sends /blog to /blog/", async () => {
    const response = await get("/blog");
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("/blog/");
  });

  it.each([
    "/nope",
    "/blog/nope.html",
    "/404.html",
    "/.hidden",
    "/..%2Foutside.txt",
    "/%E0%A4%A",
    "/blog/%E0%A4%A.html",
    "//example.com/x",
    "/old-page",
    "/old-page/",
    "/old-page/index.html",
    "/old-page//index.html",
    "//old-page/",
    "/%6Fld-page/",
    "/old-page%2Findex.html",
    "/blog/../old-page/",
    "/blog/old-essay.html",
  ])("answers %s with the 404 page and a 404 status", async (path) => {
    const response = await get(path);
    expect(response.status).toBe(404);
    expect(response.headers.get("cache-control")).toBe("no-cache");
    expect(await response.text()).toBe(FILES["site/404.html"]);
  });

  it("has browsers check for a new version of everything whose name does not change", async () => {
    for (const path of [
      "/",
      "/blog/an-essay.html",
      "/assets/config.js",
      "/assets/app.js",
      //"/assets/hero-elephant.jpg",
      "/assets/hero-elephant.webp",

    ]) {
      expect((await get(path)).headers.get("cache-control"), path).toBe("no-cache");
    }
    const fingerprinted = await get("/assets/pageWriter-DuXHs4c2.js");
    expect(fingerprinted.headers.get("cache-control")).toContain("immutable");
  });

  it("does not send a file again when the browser has the current one", async () => {
    const etag = (await get("/assets/config.js")).headers.get("etag") ?? "";
    // Not fetch: it would also ask for a fresh copy, which browsers do only on a forced reload.
    const asked = request(`${server.origin}/assets/config.js`, { headers: { "If-None-Match": etag } }).end();
    const [response] = (await once(asked, "response")) as [IncomingMessage];
    response.resume();
    expect(response.statusCode).toBe(304);
  });

  it("compresses text", async () => {
    const response = await get("/assets/app.js", { headers: { "Accept-Encoding": "gzip" } });
    expect(response.headers.get("content-encoding")).toBe("gzip");
  });

  it("shows the list of essays and the sitemap it was built with", async () => {
    expect(await (await get("/blog/posts.js?v=built")).text()).toBe(FILES["site/blog/posts.js"]);
    expect(await (await get("/sitemap.xml")).text()).toBe(FILES["site/sitemap.xml"]);
  });

  it("has no studio: the API says so", async () => {
    for (const [path, init] of [
      ["/api/blogs", {}],
      ["/api/auth/login", { method: "POST", body: '{"username":"a","password":"b"}' }],
    ] as const) {
      const response = await get(path, { headers: { "Content-Type": "application/json" }, ...init });
      expect(response.status, path).toBe(503);
      expect(await response.json()).toMatchObject({ success: false });
    }
    expect((await get("/api/blogs", { method: "POST" })).status).toBe(401);
    expect((await get("/uploads/blogs/x.png")).status).toBe(404);
  });

  it("answers unknown API addresses and unreadable requests with JSON", async () => {
    const unknown = await get("/api/nope");
    expect(unknown.status).toBe(404);
    expect(await unknown.json()).toMatchObject({ success: false });
    const unreadable = await get("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{",
    });
    expect(unreadable.status).toBe(400);
  });
});

describe("the website while its database does not answer", () => {
  let waiting: TestServer;
  beforeAll(async () => {
    waiting = await startServer(databaseWith(null, true));
  });
  afterAll(() => waiting.close());

  it("shows the essays it was built with", async () => {
    const response = await waiting.get("/blog/an-essay.html");
    expect(response.status).toBe(200);
    expect(await response.text()).toBe(FILES["site/blog/an-essay.html"]);
  });

  it("does not say that other essays or pictures do not exist, only that they are not available now", async () => {
    for (const path of ["/blog/from-the-studio.html", "/uploads/blogs/x.png"]) {
      const response = await waiting.get(path);
      expect(response.status, path).toBe(503);
      expect(response.headers.get("retry-after")).toBe("30");
      expect(response.headers.get("cache-control")).toBe("no-store");
    }
  });
});
