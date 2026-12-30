/**
 * Completes index.html:
 *   - inlines src/boot/startup.ts in the head, bundled as one small classic script;
 *   - on the development server, provides what the build writes as files: the essay list, and each
 *     essay's data inside its own page. They come from the backend when it is running, and from the repository
 *     when it is not.
 */
import { join } from "node:path";
import { build, type AliasOptions, type Plugin, type ViteDevServer } from "vite";

interface EssaysModule {
  findEssay(pathname: string): unknown;
  renderPostsFile(): string;
  renderEssayData(essay: unknown): string;
  /** The same two from the backend's essays. */
  renderBlogList(blogs: unknown): string;
  renderBlogData(blog: unknown): string;
}

/** What the backend's API has at an address, or undefined when the backend is not running or has no such thing. */
async function fromBackend(backend: string, path: string): Promise<unknown> {
  try {
    const response = await fetch(new URL(path, backend), { signal: AbortSignal.timeout(3000) });
    return response.ok ? ((await response.json()) as { data?: unknown }).data : undefined;
  } catch {
    return undefined;
  }
}

const PLACEHOLDER = { startup: "<!--startup-->", data: "<!--app-data-->" } as const;

export function pagePlugin(alias: AliasOptions, backend: string): Plugin {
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
        Promise.all([essays(server), fromBackend(backend, "/api/blogs")]).then(([module, blogs]) => {
          response.setHeader("Content-Type", "text/javascript; charset=utf-8");
          response.end(blogs ? module.renderBlogList(blogs) : module.renderPostsFile());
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
          const { pathname } = new URL(originalUrl, "http://localhost");
          const slug = /^\/blog\/([\w-]+)\.html$/.exec(pathname)?.[1];
          const blog = slug && (await fromBackend(backend, `/api/blogs/${slug}`));
          const essay = module.findEssay(pathname);
          const data = blog ? module.renderBlogData(blog) : essay ? module.renderEssayData(essay) : "";
          page = page.replace(PLACEHOLDER.data, () => data);
        }
        return page;
      },
    },
  };
}
