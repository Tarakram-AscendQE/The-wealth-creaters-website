/** Makes the database ready for the website: the tables, the repository's essays, and the first studio account. */
import type { Pool } from "mysql2/promise";
import type { Config } from "../config/index.ts";
import { ensureSchema } from "../config/database.ts";
import type { BuiltInEssay } from "../models/Blog.ts";
import { saveAccount } from "./accounts.ts";
import { importEssays } from "./blogService.ts";

export async function prepareDatabase(
  db: Pool,
  builtInEssays: readonly BuiltInEssay[],
  firstAdmin: Config["firstAdmin"],
): Promise<void> {
  await ensureSchema(db);
  const imported = await importEssays(db, builtInEssays);
  if (imported > 0) console.log(`Copied ${imported} essays from the repository into the database.`);
  if (firstAdmin) {
    try {
      await saveAccount(db, firstAdmin.username, firstAdmin.password);
    } catch (error) {
      // A password that is too short must not keep the website from using its database.
      console.error("The first studio account was not made:", error instanceof Error ? error.message : error);
    }
  }
}
