import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { filesToWrite } from "@/entry-server";
import { essaysOnSubject, hasLaunchFilm, isWithin, movedSection, normalizePath, ROUTES } from "@/constants/routes";
import { SUBJECT_IDS } from "@/constants/subjects";
import { NEXT_PAGES, SITE_GUIDE } from "@/content/pageLinks";
import { NAVIGATION } from "@/content/site";

const files = new Map(filesToWrite(readFileSync("index.html", "utf8")));

/** The HTML of the page an address opens, without its query and fragment. */
const pageAt = (href: string) => files.get((href.split(/[?#]/)[0] ?? "").replace(/\/$/, "/index.html"));

/** The page exists, and so does the section the address points to. */
function expectToOpen(href: string): void {
  const html = pageAt(href);
  expect(html, href).toBeDefined();
  const fragment = href.split("#")[1];
  if (fragment) expect(html, href).toContain(`id="${fragment}"`);
}

describe("the menu", () => {
  it("gives every option a page of its own", () => {
    const addresses = NAVIGATION.map(({ href }) => href);
    expect(new Set(addresses).size).toBe(6);
    for (const href of addresses) {
      expect(href).toMatch(/^\/[a-z-]+\/$/);
      expectToOpen(href);
    }
  });

  it("is the same on every page, and marks the page it is on", () => {
    for (const { href } of NAVIGATION) {
      const html = pageAt(href) ?? "";
      for (const other of NAVIGATION) expect(html, href).toContain(`href="${other.href}"`);
      expect(html, href).toMatch(
        new RegExp(`aria-current="page"[^>]*href="${href}"|href="${href}"[^>]*aria-current="page"`),
      );
    }
    expect(pageAt(ROUTES.home)).not.toContain('aria-current="page"');
  });
});

describe("links between pages", () => {
  it("all open a page, at a section that exists", () => {
    for (const { links } of [SITE_GUIDE, ...Object.values(NEXT_PAGES)]) {
      for (const { href } of links) expectToOpen(href);
    }
    for (const subject of SUBJECT_IDS) expectToOpen(essaysOnSubject(subject));
  });

  it("have one heading at the top of each page", () => {
    for (const { href } of NAVIGATION) expect(pageAt(href)?.match(/<h1/g), href).toHaveLength(1);
  });
});

describe("links to sections that moved off the home page", () => {
  it.each(["#start", "#compounding", "#pillars", "#shows", "#pledge", "#scam-check", "#events"])(
    "%s still opens its section",
    (hash) => {
      const address = movedSection(hash);
      expect(address).not.toBeNull();
      expectToOpen(address ?? "");
    },
  );

  it.each(["", "#home", "#team", "#questions", "#work-with-us", "#join", "#launch", "#stage"])(
    "leaves %j on the home page",
    (hash) => {
      expect(movedSection(hash)).toBeNull();
    },
  );
});

describe("page addresses", () => {
  it("have one form", () => {
    expect(normalizePath("/events")).toBe("/events/");
    expect(normalizePath("/events/index.html")).toBe("/events/");
    expect(normalizePath("/blog")).toBe("/blog/");
    expect(normalizePath("/nope")).toBe("/nope");
    expect(normalizePath("/index.html")).toBe("/");
  });

  it("know what is inside what", () => {
    expect(isWithin("/blog/an-essay.html", ROUTES.essays)).toBe(true);
    expect(isWithin("/shows", ROUTES.shows)).toBe(true);
    expect(isWithin("/shows/", ROUTES.events)).toBe(false);
  });

  it("have the countdown and launch film where the home page and its sections had them", () => {
    for (const path of ["/", "/start-here/", "/subjects/", "/shows", "/our-word/index.html", "/events/"]) {
      expect(hasLaunchFilm(path), path).toBe(true);
    }
    for (const path of ["/blog/", "/blog/an-essay.html", "/nope"]) expect(hasLaunchFilm(path), path).toBe(false);
  });
});
