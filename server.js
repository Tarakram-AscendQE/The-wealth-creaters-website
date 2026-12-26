/**
 * Starts the website: `npm start`, after `npm run build`.
 *
 * GoDaddy Node.js Hosting runs both on every deploy and says which port to use in PORT. On your own computer
 * the site runs at http://localhost:3000. See server/app.js for how it is served.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createApp } from "./server/app.js";

const siteDir = join(import.meta.dirname, "dist", "site");
if (!existsSync(join(siteDir, "index.html"))) {
  console.error('The site has not been built. Run "npm run build" first.');
  process.exit(1);
}

const port = Number(process.env.PORT) || 3000;
const server = createApp(siteDir).listen(port, "0.0.0.0", (error) => {
  if (error) {
    console.error("The website could not start:", error.message);
    process.exit(1);
  }
  console.log(`The Wealth Creaters website is running on port ${port}.`);
});

// When the host stops or restarts the app, finish the requests in progress.
const stop = () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 10_000).unref();
};
process.once("SIGTERM", stop);
process.once("SIGINT", stop);
