/**
 * Writes the finished static site to dist/site: the bundled files, every page as prerendered HTML,
 * the essay list, the sitemap, and the page template used by the essay composer.
 *
 * Runs after the client and server builds (npm run build does all three).
 */
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

interface ServerEntry {
  filesToWrite(template: string): [path: string, content: string][];
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const clientDir = join(root, "dist", "client");
const serverEntry = join(root, "dist", "server", "entry-server.js");
const outDir = join(root, "dist", "site");

const template = await readFile(join(clientDir, "index.html"), "utf8");
const server = (await import(pathToFileURL(serverEntry).href)) as ServerEntry;

await rm(outDir, { recursive: true, force: true });
await cp(clientDir, outDir, { recursive: true });

const files = server.filesToWrite(template);
for (const [path, content] of files) {
  const target = join(outDir, path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, content, "utf8");
}
console.log(`Wrote ${files.length} files to dist/site:\n${files.map(([path]) => `  ${path}`).join("\n")}`);
