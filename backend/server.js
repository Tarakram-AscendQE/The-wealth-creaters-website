/**
 * Starts the website and its API: `npm start`, after `npm run build`.
 *
 * GoDaddy Node.js Hosting runs both on every deploy and says which port to use in PORT. On your own computer
 * the site runs at http://localhost:5000. See src/app.ts for how it is served, and .env.example for the settings.
 */
import { resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { createApp } from "./src/app.ts";
import { connectDatabase } from "./src/config/database.ts";
import { loadConfig } from "./src/config/index.ts";
import { prepareDatabase } from "./src/services/prepareDatabase.ts";
import { readSiteFiles } from "./src/services/siteFiles.ts";

/** How long the start waits for the database. After this the website runs, and the database joins when it answers. */
const DATABASE_WAIT_MS = 5000;

const built = resolve(import.meta.dirname, "../frontend/dist");
let site = await readSiteFiles(built);
if (!site && process.argv.includes("--wait")) {
  // "npm run dev" starts again when a file changes, and so also in the middle of a build.
  console.log('Waiting for the website to be built. If "npm run build" is not running, run it now.');
  while (!site) {
    await sleep(1000);
    site = await readSiteFiles(built);
  }
  // The last pages may still be on their way to the disk.
  await sleep(1000);
  site = await readSiteFiles(built);
}
if (!site) {
  console.error('The website has not been built. Run "npm run build" first.');
  process.exit(1);
}

const config = loadConfig();
const database = connectDatabase(config.database, (pool) =>
  prepareDatabase(pool, site.renderer.builtInEssays(), config.firstAdmin),
);
if (!database.configured) {
  console.log("No database is set up, so the studio is off and the website shows the repository's essays.");
}
await Promise.race([
  database.firstAttempt,
  new Promise((done) => {
    setTimeout(done, DATABASE_WAIT_MS).unref();
  }),
]);

const server = createApp(config, database, site).listen(config.port, "0.0.0.0", (error) => {
  if (error) {
    console.error("The website could not start:", error.message);
    process.exit(1);
  }
  console.log(`The Wealth Creaters website is running on port ${config.port}.`);
});

// When the host stops or restarts the app, finish the requests in progress.
const stop = () => {
  server.close(() => {
    void database.close().finally(() => process.exit(0));
  });
  setTimeout(() => process.exit(0), 10_000).unref();
};
process.once("SIGTERM", stop);
process.once("SIGINT", stop);
