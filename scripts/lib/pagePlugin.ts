/**
 * Completes index.html:
 *   - inlines src/boot/startup.ts in the head, bundled as one small classic script;
 *   - on the development server, provides what the build writes as files: the essay list, and each
 *     essay's data inside its own page.
 */
import { join } from "node:path";
import { build, type AliasOptions, type Plugin, type ViteDevServer } from "vite";

interface EssaysModule {
  findEssay(pathname: string): unknown;
  renderPostsFile(): string;
  renderEssayData(essay: unknown): string;
}

const PLACEHOLDER = { startup: "<!--startup-->", data: "<!--app-data-->" } as const;

export function pagePlugin(alias: AliasOptions): Plugin {
  let root = process.cwd();
  let startup: Promise<string> | undefined;

  async function bundleStartup(): Promise<string> {
    const result = await build({
      configFile: false,
      logLevel: "silent",
      root,
      publicDir: false,
      resolve: { alias },
      build: {
        write: false,
        target: "es2020",
        lib: { entry: join(root, "src/boot/startup.ts"), formats: ["iife"], name: "startup" },
      },
    });
    const output = (Array.isArray(result) ? result : [result]).flatMap((r) => ("output" in r ? r.output : []));
    const chunk = output.find((file) => file.type === "chunk");
    if (!chunk) throw new Error("src/boot/startup.ts did not build.");
    return `<script>${chunk.code.trim().replace(/<\/script/gi, "<\\/script")}</script>`;
  }

  const essays = (server: ViteDevServer) =>
    server.ssrLoadModule("/src/entry-server.tsx") as Promise<unknown> as Promise<EssaysModule>;

  return {
    name: "wealth-creaters:page",
    configResolved(config) {
      root = config.root;
    },
    configureServer(server) {
      server.middlewares.use("/blog/posts.js", (_request, response, next) => {
        essays(server).then((module) => {
          response.setHeader("Content-Type", "text/javascript; charset=utf-8");
          response.end(module.renderPostsFile());
        }, next);
      });
    },
    transformIndexHtml: {
      order: "pre",
      async handler(html, { server, originalUrl }) {
        // Bundled once for a build; on the development server, afresh for every page load.
        startup = server ? bundleStartup() : (startup ?? bundleStartup());
        const script = await startup;
        let page = html.replace(PLACEHOLDER.startup, () => script);
        if (server && originalUrl) {
          const module = await essays(server);
          const essay = module.findEssay(new URL(originalUrl, "http://localhost").pathname);
          if (essay) page = page.replace(PLACEHOLDER.data, () => module.renderEssayData(essay));
        }
        return page;
      },
    },
  };
}
