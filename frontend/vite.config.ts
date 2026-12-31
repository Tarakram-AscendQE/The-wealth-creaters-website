/// <reference types="vitest/config" />
import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { pagePlugin } from "./scripts/lib/pagePlugin.ts";

/** The backend during development (npm run dev:backend). */
const backend = process.env.BACKEND_URL ?? "http://localhost:5000";

const alias = { "@": fileURLToPath(new URL("./src", import.meta.url)) };

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), pagePlugin(alias, backend)],
  resolve: { alias },
  define: { "import.meta.env.BUILD_YEAR": new Date().getFullYear() },
  build: {
    target: "es2022",
    sourcemap: false,
    ...(isSsrBuild
      ? {
          copyPublicDir: false,
          // The page writer is loaded on demand in the browser only; here it is always needed.
          rolldownOptions: { checks: { ineffectiveDynamicImport: false } },
        }
      : {
          rolldownOptions: {
            output: {
              // Names that change with the content, so that no browser keeps using an old file. scripts/prerender.ts
              // adds app.js and app.css, whose names stay the same.
              entryFileNames: "assets/app-[hash].js",
              chunkFileNames: "assets/[name]-[hash].js",
              assetFileNames: (asset) =>
                asset.names.some((name) => name.endsWith(".css"))
                  ? "assets/app-[hash][extname]"
                  : "assets/[name]-[hash][extname]",
            },
          },
        }),
  },
  server: { port: 5173, proxy: { "/api": backend, "/uploads": backend } },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    environment: "node",
  },
}));
