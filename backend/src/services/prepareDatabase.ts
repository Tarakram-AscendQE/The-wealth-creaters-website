/** Makes the database ready for the website: the tables, the repository's essays, and the studio accounts. */
import type { Pool } from "mysql2/promise";
import type { Config } from "../config/index.ts";
import { ensureSchema } from "../config/database.ts";
import type { BuiltInEssay } from "../models/Blog.ts";
import { saveAccount } from "./accounts.ts";
import { importEssays } from "./blogService.ts";

export async function prepareDatabase(
  db: Pool,
  builtInEssays: readonly BuiltInEssay[],
  accounts: Config["accounts"],
): Promise<void> {
  await ensureSchema(db);
  const imported = await importEssays(db, builtInEssays);
  if (imported > 0) console.log(`Copied ${imported} essays from the repository into the database.`);
  for (const { username, password } of accounts) {
    try {
      await saveAccount(db, username, password);
    } catch (error) {
      // A password that is too short must not keep the website from using its database.
      console.error(`The studio account "${username}" was not made:`, error instanceof Error ? error.message : error);
    }
  }
}
