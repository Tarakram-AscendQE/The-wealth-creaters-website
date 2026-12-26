import { describe, expect, it } from "vitest";
import { bundledFiles, withFixedNames, withVersion } from "../scripts/lib/fileAddresses";

const PAGE = `<script src="/assets/config.js"></script>
<script type="module" crossorigin src="/assets/app-DuXHs4c2.js"></script>
<link rel="stylesheet" crossorigin href="/assets/app-a_B-9xYz.css">`;

describe("file addresses", () => {
  it("change when the file changes, and only then", () => {
    const addressFor = (content: string) => /src="([^"]+)"/.exec(withVersion(PAGE, "/assets/config.js", content))?.[1];
    expect(addressFor("one")).toMatch(/^\/assets\/config\.js\?v=[0-9a-f]{10}$/);
    expect(addressFor("one")).toBe(addressFor("one"));
    expect(addressFor("one")).not.toBe(addressFor("two"));
  });

  it("stop the build when a page does not load the file", () => {
    expect(() => withVersion(PAGE, "/blog/posts.js", "")).toThrow("/blog/posts.js");
    expect(() => bundledFiles("<html></html>")).toThrow();
  });

  it("are fixed for pages made by the composer", () => {
    expect(bundledFiles(PAGE)).toEqual({ script: "/assets/app-DuXHs4c2.js", style: "/assets/app-a_B-9xYz.css" });
    const fixed = withFixedNames(PAGE);
    expect(fixed).toContain('src="/assets/app.js"');
    expect(fixed).toContain('href="/assets/app.css"');
  });
});
