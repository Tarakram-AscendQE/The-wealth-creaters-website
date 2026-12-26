/**
 * The addresses at which pages load the site's script, style, settings and essay list.
 *
 * Some hosts tell browsers to keep .js and .css files for weeks, whatever this site's server asks for. So on every page
 * the address of such a file changes whenever the file does, and returning visitors always get the current one.
 */
import { createHash } from "node:crypto";

/** The bundled script and style, such as /assets/app-DuXHs4c2.js. */
const BUNDLED = /\/assets\/app-[\w-]{8}\.(js|css)/g;

/** Loads a file whose name is fixed at an address that carries a version made from its content. */
export function withVersion(html: string, address: string, content: string): string {
  const attribute = `src="${address}"`;
  if (!html.includes(attribute)) throw new Error(`The page does not load ${address}.`);
  const version = createHash("sha256").update(content).digest("hex").slice(0, 10);
  return html.replace(attribute, `src="${address}?v=${version}"`);
}

/** The bundled files that a page loads. */
export function bundledFiles(html: string): { script: string; style: string } {
  const files = [...html.matchAll(BUNDLED)].map(([address]) => address);
  const script = files.find((address) => address.endsWith(".js"));
  const style = files.find((address) => address.endsWith(".css"));
  if (!script || !style) throw new Error("The built page does not load the app's script and style.");
  return { script, style };
}

/** Loads the bundled files by the names that stay the same in every build: /assets/app.js and /assets/app.css. */
export function withFixedNames(html: string): string {
  return html.replace(BUNDLED, "/assets/app.$1");
}
