/**
 * Keeps an essay made in the composer with the site's source, so the next build includes it.
 *
 *   npm run essay:add -- ~/Downloads/gold-and-chits.html
 */
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const files = process.argv.slice(2);
if (files.length === 0) {
  console.error("Name the essay page to add: npm run essay:add -- path/to/essay.html");
  process.exit(1);
}

for (const file of files) {
  const page = await readFile(file, "utf8");
  const data = /<script type="application\/json" id="essay-data">([\s\S]*?)<\/script>/.exec(page)?.[1];
  const essay = data ? (JSON.parse(data) as { slug?: unknown }) : null;
  if (!essay || typeof essay.slug !== "string" || !/^[a-z0-9-]+$/.test(essay.slug)) {
    console.error(`${file} is not an essay page made by the composer.`);
    process.exitCode = 1;
    continue;
  }
  const target = join(root, "src", "content", "essays", `${essay.slug}.json`);
  await writeFile(target, `${JSON.stringify(essay, null, 2)}\n`, "utf8");
  console.log(`Added ${relative(process.cwd(), target)}. Run npm run build to include it.`);
}
