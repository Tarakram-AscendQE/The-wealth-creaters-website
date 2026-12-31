/**
 * Makes a studio account, or gives an existing one a new password. There is no sign-up page.
 *
 *   npm run admin:create -- <username>
 *
 * Asks for the password without showing it. A script can give it in ADMIN_PASSWORD instead.
 */
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { createPool, describeError, ensureSchema } from "../config/database.ts";
import { loadConfig } from "../config/index.ts";
import { saveAccount } from "../services/accounts.ts";

async function askHidden(question: string): Promise<string> {
  process.stdout.write(question);
  const silent = new Writable({
    write(_chunk, _encoding, done) {
      done();
    },
  });
  const terminal = createInterface({ input: process.stdin, output: silent, terminal: process.stdin.isTTY });
  terminal.once("SIGINT", () => process.exit(130));
  try {
    return await terminal.question("");
  } finally {
    terminal.close();
    process.stdout.write("\n");
  }
}

const username = process.argv[2]?.trim();
const { database } = loadConfig();
if (!username) {
  console.error("Say which account to make: npm run admin:create -- <username>");
  process.exit(1);
}
if (!database) {
  console.error("There is no database. Set DB_HOST, DB_USER, DB_PASSWORD and DB_NAME in backend/.env first.");
  process.exit(1);
}

const db = createPool(database);
try {
  await ensureSchema(db);
  await saveAccount(db, username, process.env.ADMIN_PASSWORD ?? (await askHidden(`Password for ${username}: `)));
  console.log(`The studio account "${username.toLowerCase()}" is ready. Sign in at /blog-admin/.`);
} catch (error) {
  console.error("The account was not made:", describeError(error));
  process.exitCode = 1;
} finally {
  await db.end();
}
