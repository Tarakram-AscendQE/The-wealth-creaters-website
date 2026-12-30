/** Studio accounts (table `admin_users`). Passwords are kept only as bcrypt hashes. */
import bcrypt from "bcryptjs";
import type { RowDataPacket } from "mysql2/promise";
import type { Db } from "../config/database.ts";

export interface Account {
  readonly id: number;
  readonly username: string;
}

interface AccountRow extends RowDataPacket {
  user_id: number;
  username: string;
  password_hash: string;
  is_active: number;
}

const HASH_ROUNDS = 12;
export const MIN_PASSWORD_LENGTH = 12;

/** Compared when there is no such account, so that the time an answer takes does not tell which names exist. */
const NO_ACCOUNT_HASH = bcrypt.hashSync("no such account", HASH_ROUNDS);

const normalizeUsername = (username: string) => username.trim().toLowerCase();

async function findRow(db: Db, column: "user_id" | "username", value: string | number): Promise<AccountRow | null> {
  const [rows] = await db.execute<AccountRow[]>(
    `SELECT user_id, username, password_hash, is_active FROM admin_users WHERE ${column} = ? LIMIT 1`,
    [value],
  );
  return rows[0] ?? null;
}

/** The account with this name and password, or null. A deactivated account cannot sign in. */
export async function checkPassword(db: Db, username: string, password: string): Promise<Account | null> {
  const row = await findRow(db, "username", normalizeUsername(username));
  const matches = await bcrypt.compare(password.trim(), row?.password_hash ?? NO_ACCOUNT_HASH);
  return row?.is_active && matches ? { id: row.user_id, username: row.username } : null;
}

export async function findActiveAccount(db: Db, id: number): Promise<Account | null> {
  const row = await findRow(db, "user_id", id);
  return row?.is_active ? { id: row.user_id, username: row.username } : null;
}

/** Makes an account, or gives an existing one this password. */
export async function saveAccount(db: Db, username: string, password: string): Promise<void> {
  const name = normalizeUsername(username);
  if (password.trim().length < MIN_PASSWORD_LENGTH) {
    throw new Error(`The studio password needs at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  if (await checkPassword(db, name, password)) return;
  const hash = await bcrypt.hash(password.trim(), HASH_ROUNDS);
  await db.execute(
    `INSERT INTO admin_users (username, password_hash) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE password_hash = ?, is_active = 1`,
    [name, hash, hash],
  );
}
