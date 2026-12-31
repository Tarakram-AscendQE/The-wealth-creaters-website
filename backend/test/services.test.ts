import { describe, expect, it } from "vitest";
import { protection } from "../src/config/database.ts";
import { readConfig } from "../src/config/index.ts";
import { createToken, readToken } from "../src/middleware/authMiddleware.ts";
import { createAttemptLimit } from "../src/services/attemptLimit.ts";
import { authorizationHeader, sha256Hex } from "../src/services/awsSignature.ts";
import { readBlogFields, slugify, todayInIndia } from "../src/services/blogInput.ts";
import { likePattern } from "../src/services/blogService.ts";
import { cleanDocument, documentText, readingMinutes, summarize } from "../src/services/document.ts";
import { detectImageType, imageNamesIn } from "../src/services/imageStore.ts";
import { withListVersion } from "../src/services/siteFiles.ts";

const paragraph = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });
const doc = (...content: unknown[]) => ({ type: "doc", content });

describe("settings", () => {
  it("has no database until all of its settings are there", () => {
    expect(readConfig({}).database).toBeNull();
    expect(readConfig({ DB_HOST: "h", DB_USER: "u" }).database).toBeNull();
    expect(readConfig({ DB_HOST: "h", DB_USER: "u", DB_NAME: "n", DB_PASSWORD: "p", JWT_SECRET: "s" })).toMatchObject({
      port: 5000,
      database: { host: "h", port: 3306, user: "u", password: "p", name: "n" },
      sessionSecret: "s",
      storage: null,
    });
  });

  it("reads as many studio accounts as there are, each with its own password", () => {
    expect(readConfig({}).accounts).toEqual([]);
    const settings = {
      STUDIO_ADMIN_USERNAME: "first@example.com",
      STUDIO_ADMIN_PASSWORD: " a#b@c%d1 ",
      STUDIO_ADMIN_USERNAME_2: "Second",
      STUDIO_ADMIN_PASSWORD_2: "password-2",
      STUDIO_ADMIN_USERNAME_3: "no password",
      STUDIO_ADMIN_USERNAME_4: "",
      STUDIO_ADMIN_PASSWORD_4: "no name",
    };
    expect(readConfig(settings).accounts).toEqual([
      { username: "first@example.com", password: "a#b@c%d1" },
      { username: "Second", password: "password-2" },
    ]);
  });

  it("encrypts the connection to a database on another machine", () => {
    const protectionFor = (host: string, more = {}) => {
      const { database } = readConfig({ DB_HOST: host, DB_USER: "u", DB_NAME: "n", JWT_SECRET: "s", ...more });
      return database && protection(database);
    };
    expect(protectionFor("127.0.0.1")).toEqual({ allowPublicKeyRetrieval: true });
    expect(protectionFor("LOCALHOST")).toEqual({ allowPublicKeyRetrieval: true });
    const unproven = { ssl: { rejectUnauthorized: false, verifyIdentity: false } };
    expect(protectionFor("db.example.com")).toEqual(unproven);
    expect(protectionFor("db.example.com", { DB_SSL: "off" })).toEqual({ allowPublicKeyRetrieval: true });
    const strict = { rejectUnauthorized: true, verifyIdentity: true };
    expect(protectionFor("db.example.com", { DB_SSL: "verify" })).toEqual({ ssl: strict });
    expect(protectionFor("db.example.com", { DB_SSL: "a typing mistake" })).toEqual({ ssl: strict });
    expect(protectionFor("db.example.com", { DB_SSL: "verify", DB_SSL_CA: "one\\ntwo" })).toEqual({
      ssl: { ...strict, ca: "one\ntwo" },
    });
    expect(protectionFor("db.example.com", { DB_SSL: "Unverified" })).toEqual({
      ssl: { rejectUnauthorized: false, verifyIdentity: false },
    });
  });

  it("makes up a different session secret each time when none is set", () => {
    expect(readConfig({}).sessionSecret).toHaveLength(96);
    expect(readConfig({}).sessionSecret).not.toBe(readConfig({}).sessionSecret);
  });
});

describe("the text of an essay", () => {
  it("keeps what the editor makes", () => {
    const text = doc(
      { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Head" }] },
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "sebi",
            marks: [{ type: "bold" }, { type: "link", attrs: { href: "https://sebi.gov.in" } }],
          },
          { type: "hardBreak" },
        ],
      },
      { type: "image", attrs: { src: "/uploads/blogs/a.webp", alt: "Chart" } },
    );
    expect(cleanDocument(text)).toEqual(text);
  });

  it("drops everything else", () => {
    expect(
      cleanDocument(
        doc(
          { type: "script", content: [{ type: "text", text: "x" }] },
          { type: "image", attrs: { src: "javascript:alert(1)" } },
          { type: "image", attrs: { src: "data:image/png;base64,AAAA" } },
          { type: "heading", attrs: { level: 1, onclick: "x" }, content: [{ type: "text", text: "Head" }] },
          {
            type: "paragraph",
            attrs: { style: "x" },
            content: [{ type: "text", text: "a", marks: [{ type: "link", attrs: { href: "javascript:x" } }, "bold"] }],
          },
          "text",
          null,
        ),
      ),
    ).toEqual(doc({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Head" }] }, paragraph("a")));
    for (const value of [null, "text", [], { content: "x" }]) expect(cleanDocument(value)).toEqual(doc());
  });

  it("survives a document nested far too deeply", () => {
    let nested: unknown = paragraph("deep");
    for (let level = 0; level < 5000; level++) nested = { type: "blockquote", content: [nested] };
    expect(documentText(cleanDocument(doc(nested)))).toBe("");
  });

  it("is read as plain text for the summary and the reading time", () => {
    const text = cleanDocument(
      doc({ type: "heading", content: [{ type: "text", text: "Head" }] }, paragraph(`${"word ".repeat(60)}end`)),
    );
    expect(documentText(text)).toMatch(/^Head\nword /);
    expect(summarize(text)).toMatch(/word…$/);
    expect(summarize(text).length).toBeLessThanOrEqual(171);
    expect(readingMinutes("word ".repeat(390))).toBe(3);
    expect(readingMinutes("")).toBe(1);
  });
});

describe("an essay sent by the studio", () => {
  const sent = { title: " బంగారం ", title_en: "Gold & chits", content: doc(paragraph("మొదటి పేరా")) };

  it("gets what the author left empty", () => {
    expect(readBlogFields(sent)).toEqual({
      slug: "gold-chits",
      title: "బంగారం",
      title_en: "Gold & chits",
      excerpt: "మొదటి పేరా",
      excerpt_en: "",
      content: doc(paragraph("మొదటి పేరా")),
      content_en: null,
      author_name: "TWC డెస్క్",
      author_name_en: "TWC Desk",
      topic: "",
      cover_image_url: null,
      published_on: todayInIndia(),
      written_in: "te",
    });
  });

  it.each([
    [{ title: "" }, /Telugu title/],
    [{ title: "x".repeat(256) }, /at most 255/],
    [{ content: doc() }, /Write the essay in Telugu/],
    [{ title_en: "", slug: "" }, /page name/],
    [{ topic: "gossip" }, /subjects/],
    [{ cover_image_url: "javascript:x" }, /cover picture/],
    [{ published_on: "2026-02-30" }, /date/],
  ])("is refused with %o", (changes, message) => {
    expect(() => readBlogFields({ ...sent, ...changes })).toThrow(message);
  });

  it("changes only what was sent", () => {
    const before = readBlogFields({ ...sent, slug: "old-name", topic: "careers", published_on: "2026-01-02" });
    expect(readBlogFields({ title: "కొత్త" }, before)).toEqual({ ...before, title: "కొత్త" });
    expect(readBlogFields({ slug: "" }, before).slug).toBe("old-name");
    expect(readBlogFields(null, before)).toEqual(before);
  });

  it("keeps nothing of an English version that was taken out", () => {
    const left = { ...sent, slug: "gold", title_en: "", content_en: null, excerpt_en: "బంగారం", written_in: "en" };
    expect(readBlogFields(left)).toMatchObject({ excerpt_en: "", content_en: null, written_in: "te" });
  });

  it("makes no page name of the numbers in a Telugu title, but takes one that was typed", () => {
    const telugu = { ...sent, slug: "", title_en: "", title: "ధర రూ.15650" };
    expect(() => readBlogFields(telugu)).toThrow(/page name/);
    expect(readBlogFields({ ...telugu, title_en: "Rs 15,650" }).slug).toBe("rs-15-650");
    expect(readBlogFields({ ...telugu, slug: "2026" }).slug).toBe("2026");
  });

  it("makes page names of small English letters", () => {
    expect(slugify("  Why we give NO tips! ")).toBe("why-we-give-no-tips");
    expect(slugify("మేము")).toBe("");
    expect(todayInIndia(new Date("2026-12-31T19:00:00Z"))).toBe("2027-01-01");
  });
});

describe("pictures", () => {
  it("are recognised by their content", () => {
    const file = (...parts: (string | number[])[]) =>
      Buffer.concat([
        ...parts.map((part) => (typeof part === "string" ? Buffer.from(part) : Buffer.from(part))),
        Buffer.alloc(12),
      ]);
    expect(detectImageType(file([0x89], "PNG\r\n"))?.contentType).toBe("image/png");
    expect(detectImageType(file([0xff, 0xd8, 0xff, 0xe0]))?.extension).toBe(".jpg");
    expect(detectImageType(file("GIF89a"))?.contentType).toBe("image/gif");
    expect(detectImageType(file("RIFF", [1, 2, 3, 4], "WEBP"))?.contentType).toBe("image/webp");
    for (const other of ["<svg xmlns='x'>", "<!doctype html>", "RIFF1234WAVE"]) {
      expect(detectImageType(file(other)), other).toBeNull();
    }
    expect(detectImageType(Buffer.alloc(0))).toBeNull();
  });

  it("are found in the cover and in both languages, each once", () => {
    const picture = (src: string) => ({ type: "image", attrs: { src } });
    expect(
      imageNamesIn({
        cover_image_url: "/uploads/blogs/cover.webp",
        content: doc(picture("/uploads/blogs/a.png"), picture("https://elsewhere.org/b.png")) as never,
        content_en: doc(picture("/uploads/blogs/a.png"), picture("/uploads/blogs/c.gif")) as never,
      }),
    ).toEqual(["cover.webp", "a.png", "c.gif"]);
  });
});

describe("sessions", () => {
  const account = { id: 4, username: "editor" };

  it("are accepted only with this server's signature", () => {
    const token = createToken(account, "secret");
    expect(readToken(token, "secret")).toBe(4);
    expect(readToken(token, "other")).toBeNull();
    expect(readToken(`${token.slice(0, -2)}xx`, "secret")).toBeNull();
    const unsigned = [{ alg: "none", typ: "JWT" }, { sub: "4" }]
      .map((part) => Buffer.from(JSON.stringify(part)).toString("base64url"))
      .join(".");
    expect(readToken(`${unsigned}.`, "secret")).toBeNull();
  });

  it("make someone wait after too many wrong passwords", () => {
    let time = 0;
    const limit = createAttemptLimit(3, 1000, () => time);
    for (let attempt = 0; attempt < 3; attempt++) {
      expect(limit.isBlocked("a")).toBe(false);
      limit.fail("a");
    }
    expect(limit.isBlocked("a")).toBe(true);
    expect(limit.isBlocked("b")).toBe(false);
    time = 1001;
    expect(limit.isBlocked("a")).toBe(false);
    limit.fail("a");
    limit.succeed("a");
    limit.fail("a");
    expect(limit.isBlocked("a")).toBe(false);
  });
});

describe("small parts", () => {
  it("signs storage requests as in Amazon's own example", () => {
    const payloadHash = sha256Hex("Welcome to Amazon S3.");
    const header = authorizationHeader({
      method: "PUT",
      path: "/test%24file.text",
      headers: {
        date: "Fri, 24 May 2013 00:00:00 GMT",
        host: "examplebucket.s3.amazonaws.com",
        "x-amz-content-sha256": payloadHash,
        "x-amz-date": "20130524T000000Z",
        "x-amz-storage-class": "REDUCED_REDUNDANCY",
      },
      payloadHash,
      region: "us-east-1",
      accessKeyId: "AKIAIOSFODNN7EXAMPLE",
      secretAccessKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
      time: "20130524T000000Z",
    });
    expect(header).toContain("Signature=98ad721746da40c64f1a55b78f14c238d841ea1380cd77a1b5971af0ece108bd");
  });

  it("searches for % and _ as they are typed", () => {
    expect(likePattern("5%_\\")).toBe("%5\\%\\_\\\\%");
  });

  it("gives the list of essays the address of its version", () => {
    const page = (address: string) => `<script src="${address}" defer></script>`;
    expect(withListVersion(page("/blog/posts.js?v=old"), "new")).toBe(page("/blog/posts.js?v=new"));
    expect(withListVersion(page("/blog/posts.js"), "new")).toBe(page("/blog/posts.js?v=new"));
  });
});
