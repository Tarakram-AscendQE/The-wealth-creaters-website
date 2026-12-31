/**
 * The API and the pages with a real MySQL database. It needs one of its own, because it empties it:
 *
 *   TEST_DB_PORT=3399 TEST_DB_USER=twc TEST_DB_PASSWORD=… TEST_DB_NAME=twc_vitest npm test
 *
 * Without these settings the tests are skipped.
 */
import { connect, createServer, type AddressInfo, type Socket } from "node:net";
import type { Pool } from "mysql2/promise";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { connectDatabase, createPool } from "../src/config/database.ts";
import type { Blog, BlogSummary } from "../src/models/Blog.ts";
import { saveAccount } from "../src/services/accounts.ts";
import { prepareDatabase } from "../src/services/prepareDatabase.ts";
import { databaseWith, startServer, type TestServer } from "./helpers.ts";

const { TEST_DB_HOST = "127.0.0.1", TEST_DB_PORT, TEST_DB_USER, TEST_DB_PASSWORD, TEST_DB_NAME } = process.env;
const TABLES = ["blogs", "blog_images", "admin_users", "essay_imports"];
const PASSWORD = "a password for tests";
const SHORT_PASSWORD = "x#Y@9 z%";

const settings = {
  host: TEST_DB_HOST,
  port: Number(TEST_DB_PORT),
  user: TEST_DB_USER ?? "",
  password: TEST_DB_PASSWORD ?? "",
  name: TEST_DB_NAME ?? "",
  encryption: null,
};

const doc = (...content: unknown[]) => ({ type: "doc", content });
const paragraph = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });
const PNG = Buffer.concat([Buffer.from([0x89]), Buffer.from("PNG\r\n\x1a\n"), Buffer.alloc(40, 1)]);

const builtIn = {
  slug: "an-essay",
  title: "ఒక వ్యాసం",
  title_en: "An essay",
  excerpt: "సారాంశం",
  excerpt_en: "",
  content: { type: "doc", content: [paragraph("వచనం")] },
  content_en: null,
  author_name: "TWC",
  author_name_en: "TWC",
  topic: "careers",
  cover_image_url: null,
  published_on: "2026-01-01",
  written_in: "te" as const,
  is_sample: true,
};

describe.skipIf(!TEST_DB_PORT || !TEST_DB_USER || !TEST_DB_NAME)("with a database", () => {
  let pool: Pool;
  let server: TestServer;
  let token = "";

  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- names what the answer carries
  async function api<T>(method: string, path: string, body?: unknown, signedIn = true) {
    const response = await server.get(`/api${path}`, {
      method,
      headers: { "Content-Type": "application/json", ...(signedIn ? { Authorization: `Bearer ${token}` } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const answer = (await response.json()) as { success: boolean; message: string; data: T };
    expect(answer.success).toBe(response.status < 400);
    return { status: response.status, ...answer };
  }
  const list = async (query = "") => (await api<BlogSummary[]>("GET", `/blogs${query}`)).data.map(({ slug }) => slug);
  const create = (changes: object = {}) =>
    api<Blog>("POST", "/blogs", { title: "బంగారం", title_en: "Gold", content: doc(paragraph("వచనం")), ...changes });
  const upload = async (data: Buffer, name = "picture.png") => {
    const body = new FormData();
    body.append("image", new Blob([new Uint8Array(data)], { type: "image/png" }), name);
    const response = await server.get("/api/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body,
    });
    return { status: response.status, ...((await response.json()) as { data?: { url: string }; message: string }) };
  };

  beforeAll(async () => {
    pool = createPool(settings);
    for (const table of TABLES) await pool.query(`DROP TABLE IF EXISTS ${table}`);
    await prepareDatabase(
      pool,
      [builtIn],
      [
        { username: "Editor", password: PASSWORD },
        { username: "Short", password: "short" },
        { username: "Someone@Example.com", password: SHORT_PASSWORD },
      ],
    );
    server = await startServer(databaseWith(pool));
    token = (await api<{ token: string }>("POST", "/auth/login", { username: " EDITOR ", password: PASSWORD }, false))
      .data.token;
  });

  afterAll(async () => {
    await server.close();
    await pool.end();
  });

  it("signs in only with the right name and password, and an active account", async () => {
    expect((await api("GET", "/auth/me")).data).toMatchObject({ username: "editor", displayName: "Editor" });
    expect((await api("POST", "/auth/login", { username: "editor", password: "wrong" }, false)).status).toBe(401);
    expect((await api("POST", "/auth/login", { username: "nobody", password: PASSWORD }, false)).status).toBe(401);
    expect((await api("POST", "/auth/login", { username: "' OR 1=1 -- ", password: "x" }, false)).status).toBe(401);
    expect((await api("POST", "/auth/login", { username: { a: 1 } }, false)).status).toBe(400);

    await pool.query("UPDATE admin_users SET is_active = 0");
    expect((await api("GET", "/auth/me")).status).toBe(401);
    expect((await api("POST", "/auth/login", { username: "editor", password: PASSWORD }, false)).status).toBe(401);
    await pool.query("UPDATE admin_users SET is_active = 1");
  });

  it("makes every account in the settings that has a good password", async () => {
    const signIn = (username: string, password: string) =>
      api<{ username: string; displayName: string }>("POST", "/auth/login", { username, password }, false);
    const answer = await signIn("Someone@example.com", SHORT_PASSWORD);
    expect(answer.data).toMatchObject({ username: "someone@example.com", displayName: "Someone" });
    expect((await signIn("someone@example.com", SHORT_PASSWORD.toLowerCase())).status).toBe(401);
    expect((await signIn("short", "short")).status).toBe(401);
  });

  it("stops password guessing", async () => {
    const guess = () => api("POST", "/auth/login", { username: "guessed", password: "wrong" }, false);
    for (let attempt = 0; attempt < 8; attempt++) expect((await guess()).status).toBe(401);
    expect((await guess()).status).toBe(429);
  });

  it("refuses short passwords and keeps only a hash", async () => {
    await expect(saveAccount(pool, "second", "7 chars")).rejects.toThrow(/at least 8/);
    const [rows] = await pool.query("SELECT password_hash FROM admin_users");
    expect(JSON.stringify(rows)).toMatch(/\$2[aby]\$12\$/);
  });

  it("lets nobody write without signing in", async () => {
    for (const [method, path] of [
      ["POST", "/blogs"],
      ["PUT", "/blogs/1"],
      ["DELETE", "/blogs/1"],
      ["POST", "/upload"],
      ["POST", "/translate"],
      ["GET", "/auth/me"],
    ] as const) {
      expect((await api(method, path, method === "GET" ? undefined : {}, false)).status, `${method} ${path}`).toBe(401);
    }
  });

  it("copies the repository's essays in once, and leaves them deleted", async () => {
    expect(await list()).toEqual(["an-essay"]);
    const essay = await api<Blog>("GET", "/blogs/an-essay");
    expect(essay.data).toMatchObject({ ...builtIn, minutes: 1, has_english: false });

    await api("DELETE", `/blogs/${essay.data.blog_id}`);
    await prepareDatabase(pool, [builtIn, { ...builtIn, slug: "added-later" }], []);
    expect(await list()).toEqual(["added-later"]);
    // The website was built with this page, and still has its file.
    expect((await server.get("/blog/an-essay.html")).status).toBe(404);
    expect(await (await server.get("/blog/by-hand.html")).text()).toContain("From the composer");
  });

  it("publishes, changes and deletes an essay, and every page follows at once", async () => {
    const version = async () => /posts\.js\?v=(\w+)/.exec(await (await server.get("/")).text())?.[1];
    const before = await version();
    const created = await create({ published_on: "2026-12-29", title_en: "Gold" });
    expect(created).toMatchObject({ status: 201, data: { slug: "gold", published_on: "2026-12-29" } });

    const after = await version();
    expect(after).not.toBe(before);
    const file = await server.get(`/blog/posts.js?v=${after}`);
    expect(file.headers.get("content-type")).toContain("text/javascript");
    expect(await file.text()).toContain('"gold"');
    expect(await (await server.get("/sitemap.xml")).text()).toContain("gold");
    const page = await server.get("/blog/gold.html");
    expect(page.status).toBe(200);
    expect(page.headers.get("cache-control")).toBe("no-cache");
    expect(await page.text()).toBe(`<h1>Gold</h1><script src="/blog/posts.js?v=${after}"></script>`);

    const id = created.data.blog_id;
    const changed = await api<Blog>("PUT", `/blogs/${id}`, { title_en: "Gold today" });
    expect(changed.data).toMatchObject({ slug: "gold", title_en: "Gold today", title: "బంగారం" });
    expect(await (await server.get("/blog/gold.html")).text()).toContain("<h1>Gold today</h1>");

    expect((await api("DELETE", `/blogs/${id}`)).status).toBe(200);
    expect((await server.get("/blog/gold.html")).status).toBe(404);
    expect((await api("DELETE", `/blogs/${id}`)).status).toBe(404);
    expect(await version()).toBe(before);
  });

  it("translates both ways for someone who is signed in, and saves nothing", async () => {
    const before = await list();
    const english = { title: " Gold ", excerpt: "", content: doc(paragraph("Buy slowly."), { type: "script" }) };
    expect(await api("POST", "/translate", english)).toMatchObject({
      status: 200,
      data: { title: "తె:Gold", excerpt: "", content: doc(paragraph("తె:Buy slowly.")) },
    });
    const telugu = { to: "en", title: "బంగారం", excerpt: "సారాంశం", content: doc(paragraph("నెమ్మదిగా కొనండి.")) };
    expect(await api("POST", "/translate", telugu)).toMatchObject({
      status: 200,
      data: { title: "en:బంగారం", excerpt: "en:సారాంశం", content: doc(paragraph("en:నెమ్మదిగా కొనండి.")) },
    });
    expect(await api("POST", "/translate", { title: "", content: null })).toMatchObject({
      status: 422,
      message: "Write the essay in English first.",
    });
    expect(await api("POST", "/translate", { to: "en", title: "" })).toMatchObject({
      status: 422,
      message: "Write the essay in Telugu first.",
    });
    expect((await api("POST", "/translate", { title: "a", content: doc(paragraph("a".repeat(30_000))) })).status).toBe(
      413,
    );
    expect(await list()).toEqual(before);
  });

  it("remembers the language an essay was written in", async () => {
    const created = await create({ written_in: "en", content_en: doc(paragraph("Text")) });
    expect(created.data.written_in).toBe("en");
    const path = `/blogs/${created.data.blog_id}`;
    expect((await api<Blog>("PUT", path, { title: "బంగారం ధర" })).data.written_in).toBe("en");
    expect((await api<Blog>("PUT", path, { written_in: "fr" })).data.written_in).toBe("te");
    await api("DELETE", path);
  });

  it("adds the columns that a database from an earlier version does not have, and keeps its essays", async () => {
    const before = await list();
    await pool.query("ALTER TABLE blogs DROP COLUMN written_in");
    await prepareDatabase(pool, [builtIn], []);
    const [columns] = await pool.query("SHOW COLUMNS FROM blogs LIKE 'written_in'");
    expect(columns).toHaveLength(1);
    expect(await list()).toEqual(before);
  });

  it("gives every essay its own page name, never one that belongs to another page", async () => {
    const slugs: string[] = [];
    const ids: number[] = [];
    for (const slug of ["silver", "silver", "silver-2", "compose", "2026"]) {
      const { data } = await create({ slug });
      slugs.push(data.slug);
      ids.push(data.blog_id);
    }
    expect(slugs).toEqual(["silver", "silver-2", "silver-2-2", "compose-2", "2026"]);
    expect((await api<Blog>("GET", "/blogs/2026")).data.slug).toBe("2026");
    const renamed = await api<Blog>("PUT", `/blogs/${ids[1]}`, { slug: "silver" });
    expect(renamed.data.slug).toBe("silver-2");
    for (const id of ids) await api("DELETE", `/blogs/${id}`);
  });

  it("searches in both languages and by subject", async () => {
    const { data } = await create({ title: "వెండి 100%", title_en: "Silver", slug: "searched", topic: "real-estate" });
    const query = (text: string) => list(`?search=${encodeURIComponent(text)}`);
    expect(await query("వెండి")).toEqual(["searched"]);
    expect(await query("SILVER")).toEqual(["searched"]);
    expect(await query("100%")).toEqual(["searched"]);
    expect(await query("1%0")).toEqual([]);
    expect(await query("' OR '1'='1")).toEqual([]);
    expect(await list("?topic=real-estate")).toEqual(["searched"]);
    await api("DELETE", `/blogs/${data.blog_id}`);
  });

  it("keeps pictures as long as an essay uses them", async () => {
    const [first, second] = [(await upload(PNG)).data?.url ?? "", (await upload(PNG)).data?.url ?? ""];
    expect(first).toMatch(/^\/uploads\/blogs\/essay-\d+-[0-9a-f]{8}\.png$/);
    const picture = await server.get(first);
    expect(picture.headers.get("content-type")).toBe("image/png");
    expect(picture.headers.get("cache-control")).toContain("immutable");
    expect(Buffer.from(await picture.arrayBuffer()).equals(PNG)).toBe(true);

    const image = (src: string) => ({ type: "image", attrs: { src, alt: "" } });
    const one = await create({ cover_image_url: first, content_en: doc(image(second)) });
    const two = await create({ content: doc(image(first)) });
    const statuses = async () => [(await server.get(first)).status, (await server.get(second)).status];

    await api("PUT", `/blogs/${one.data.blog_id}`, { cover_image_url: null });
    expect(await statuses()).toEqual([200, 200]);
    await api("PUT", `/blogs/${one.data.blog_id}`, { content_en: null });
    expect(await statuses()).toEqual([200, 404]);
    await api("DELETE", `/blogs/${two.data.blog_id}`);
    expect(await statuses()).toEqual([404, 404]);
    await api("DELETE", `/blogs/${one.data.blog_id}`);
  });

  it("takes only real pictures of a reasonable size", async () => {
    expect((await upload(Buffer.from("<svg onload='alert(1)'></svg>"))).status).toBe(422);
    const large = await upload(Buffer.concat([PNG, Buffer.alloc(15 * 1024 * 1024)]));
    expect(large).toMatchObject({ status: 413, message: expect.stringContaining("15 MB") as string });
    expect((await upload(Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024)]), "../../x.png")).status).toBe(201);
  });
});

/** Stands between the website and the database, and can go silent without closing a connection. */
async function startRelay() {
  const sockets = new Set<Socket>();
  let silent = false;
  const relay = createServer((near) => {
    const far = connect(settings.port, settings.host);
    for (const [from, to] of [
      [near, far],
      [far, near],
    ] as const) {
      sockets.add(from);
      from.on("data", (data) => silent || to.write(data));
      from.on("error", () => to.destroy());
      from.on("close", () => {
        sockets.delete(from);
        to.destroy();
      });
    }
  });
  await new Promise<void>((done) => relay.listen(0, "127.0.0.1", done));
  return {
    port: (relay.address() as AddressInfo).port,
    setSilent: (value: boolean) => {
      silent = value;
    },
    close: () => {
      for (const socket of sockets) socket.destroy();
      relay.close();
    },
  };
}

describe.skipIf(!TEST_DB_PORT || !TEST_DB_USER || !TEST_DB_NAME)("a database that stops answering", () => {
  it("does not keep visitors waiting, and is used again when it answers", { timeout: 20_000 }, async () => {
    const relay = await startRelay();
    const database = connectDatabase(
      { ...settings, port: relay.port },
      (connections) => prepareDatabase(connections, [builtIn], []),
      { read: 400, write: 800, prepare: 3000, retry: 200 },
    );
    await database.firstAttempt;
    const server = await startServer(database);
    const statuses = (paths: readonly string[]) =>
      Promise.all(paths.map(async (path) => (await server.get(path)).status));
    try {
      expect(await statuses(["/api/blogs", "/blog/not-there.html"])).toEqual([200, 404]);

      relay.setSilent(true);
      // More requests than there are connections.
      const waiting = Array.from({ length: 25 }, () => "/api/blogs");
      const started = Date.now();
      expect(new Set(await statuses(waiting))).toEqual(new Set([503]));
      expect(Date.now() - started).toBeLessThan(1500);

      const next = Date.now();
      expect(await statuses(["/", "/blog/", "/blog/an-essay.html", "/sitemap.xml"])).toEqual([200, 200, 200, 200]);
      expect(await statuses(["/blog/not-there.html", "/uploads/blogs/x.png", "/api/blogs"])).toEqual([503, 503, 503]);
      expect(Date.now() - next).toBeLessThan(300);

      relay.setSilent(false);
      await expect.poll(() => database.current(), { timeout: 15_000 }).not.toBeNull();
      expect(await statuses(["/api/blogs", "/blog/not-there.html"])).toEqual([200, 404]);
    } finally {
      await server.close();
      relay.close();
      await database.close().catch(() => undefined);
    }
  });
});
