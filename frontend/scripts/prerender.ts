/**
 * Writes the finished static site to dist/site: the bundled files, every page as prerendered HTML,
 * the essay list, the sitemap, and the page template used by the essay composer.
 *
 * It also writes what the backend needs: the page that it fills in for each essay in its database
 * (dist/server/essay-template.html), and the names of the site's pages (dist/server/pages.json).
 *
 * Runs after the client and server builds (npm run build does all three).
 */
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { bundledFiles, withFixedNames, withVersion } from "./lib/fileAddresses.ts";

interface ServerEntry {
  filesToWrite(template: string): [path: string, content: string][];
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const clientDir = join(root, "dist", "client");
const serverEntry = join(root, "dist", "server", "entry-server.js");
const outDir = join(root, "dist", "site");

const SETTINGS = "/assets/config.js";
const ESSAY_LIST = "/blog/posts.js";
const COMPOSER_TEMPLATE = "/assets/page-template.html";

const template = await readFile(join(clientDir, "index.html"), "utf8");
const server = (await import(pathToFileURL(serverEntry).href)) as ServerEntry;

await rm(outDir, { recursive: true, force: true });
await cp(clientDir, outDir, { recursive: true });

const settings = await readFile(join(clientDir, SETTINGS), "utf8");
const files = server.filesToWrite(template);
const essayList = files.find(([path]) => path === ESSAY_LIST)?.[1];
if (essayList === undefined) throw new Error(`The build did not make ${ESSAY_LIST}.`);

function finish(path: string, content: string): string {
  if (path === COMPOSER_TEMPLATE) return withFixedNames(content);
  if (!path.endsWith(".html")) return content;
  return withVersion(withVersion(content, SETTINGS, settings), ESSAY_LIST, essayList ?? "");
}

for (const [path, content] of files) {
  const target = join(outDir, path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, finish(path, content), "utf8");
}

// Outside dist/site, because it is for the backend and not for visitors.
await writeFile(join(root, "dist", "server", "essay-template.html"), finish("/essay-template.html", template), "utf8");

// Essay pages made by the composer load these two names, and must keep working after the site is rebuilt.
const bundled = bundledFiles(template);
await writeFile(join(outDir, "assets", "app.js"), `import ${JSON.stringify(bundled.script)};\n`, "utf8");
await cp(join(clientDir, bundled.style), join(outDir, "assets", "app.css"));

// The host unpacks a new version over the one before, so the folder there can also hold pages that no longer exist.
const pages = (await readdir(outDir, { recursive: true }))
  .filter((name) => name.endsWith(".html"))
  .map((name) => `/${name.split(sep).join("/")}`);
await writeFile(join(root, "dist", "server", "pages.json"), JSON.stringify(pages), "utf8");

console.log(`Wrote ${files.length} files to dist/site:\n${files.map(([path]) => `  ${path}`).join("\n")}`);
