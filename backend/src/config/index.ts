/** Every setting the backend reads from its environment. */
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

export interface DatabaseSettings {
  readonly host: string;
  readonly port: number;
  readonly user: string;
  readonly password: string;
  readonly name: string;
  /** Null for a connection without encryption. */
  readonly encryption: {
    /** Whether the server has to prove who it is. */
    readonly verify: boolean;
    /** The certificate of whoever vouches for the server, when Node.js does not know them. */
    readonly ca: string | null;
  } | null;
}

/** S3-compatible storage for pictures. */
export interface StorageSettings {
  readonly endpoint: string;
  readonly region: string;
  readonly bucket: string;
  readonly accessKeyId: string;
  readonly secretAccessKey: string;
  readonly publicUrl: string;
}

export interface AccountSettings {
  readonly username: string;
  readonly password: string;
}

export interface Config {
  readonly port: number;
  /** Null when the site runs without a database. */
  readonly database: DatabaseSettings | null;
  readonly sessionSecret: string;
  /** Studio accounts to make when the server starts. */
  readonly accounts: readonly AccountSettings[];
  /** Null when pictures are kept in the database. */
  readonly storage: StorageSettings | null;
}

export type Environment = Readonly<Record<string, string | undefined>>;

const DEFAULT_PORT = 5000;

const THIS_COMPUTER = new Set(["localhost", "127.0.0.1", "::1"]);

/**
 * MySQL 8 asks for the whole password after each restart, which must not cross a network unprotected. So a database on
 * another machine is reached encrypted, even when nothing is set. That alone does not prove which server answers;
 * "verify" does, and needs a certificate that Node.js knows or DB_SSL_CA. A value that is not known counts as "verify".
 */
function readEncryption(host: string, ssl: string, ca: string | null): DatabaseSettings["encryption"] {
  if (["off", "false"].includes(ssl) || (!ssl && THIS_COMPUTER.has(host))) return null;
  return { verify: ssl !== "" && ssl !== "unverified", ca };
}

function readDatabase(read: (name: string) => string): DatabaseSettings | null {
  const [host, user, name] = [read("DB_HOST"), read("DB_USER"), read("DB_NAME")];
  if (!host || !user || !name) return null;
  // One line in an environment variable, with \n for each new line, is accepted too.
  const ca = read("DB_SSL_CA").replaceAll("\\n", "\n") || null;
  return {
    host,
    user,
    name,
    port: Number(read("DB_PORT")) || 3306,
    password: read("DB_PASSWORD"),
    encryption: readEncryption(host.toLowerCase(), read("DB_SSL").toLowerCase(), ca),
  };
}

function readStorage(read: (name: string) => string): StorageSettings | null {
  const settings: StorageSettings = {
    endpoint: read("STORAGE_ENDPOINT").replace(/\/+$/, ""),
    region: read("STORAGE_REGION") || "auto",
    bucket: read("STORAGE_BUCKET"),
    accessKeyId: read("STORAGE_ACCESS_KEY_ID"),
    secretAccessKey: read("STORAGE_SECRET_ACCESS_KEY"),
    publicUrl: read("STORAGE_PUBLIC_URL").replace(/\/+$/, ""),
  };
  return Object.values(settings).every(Boolean) ? settings : null;
}

/** STUDIO_ADMIN_USERNAME and STUDIO_ADMIN_PASSWORD, then the same names with _2, _3 and so on. */
function readAccounts(environment: Environment, read: (name: string) => string): AccountSettings[] {
  const accounts: AccountSettings[] = [];
  for (const name of Object.keys(environment).sort()) {
    const number = /^STUDIO_ADMIN_USERNAME(|_\d+)$/.exec(name)?.[1];
    if (number === undefined || !read(name)) continue;
    const password = read(`STUDIO_ADMIN_PASSWORD${number}`);
    if (password) accounts.push({ username: read(name), password });
    else console.warn(`${name} is set without STUDIO_ADMIN_PASSWORD${number}, so that account is not made.`);
  }
  return accounts;
}

export function readConfig(environment: Environment): Config {
  const read = (name: string) => environment[name]?.trim() ?? "";
  const database = readDatabase(read);
  const secret = read("JWT_SECRET");
  if (database && !secret) {
    console.warn("JWT_SECRET is not set, so everyone is signed out of the studio whenever the server restarts.");
  }
  return {
    port: Number(read("PORT")) || DEFAULT_PORT,
    database,
    sessionSecret: secret || randomBytes(48).toString("hex"),
    accounts: readAccounts(environment, read),
    storage: readStorage(read),
  };
}

/** The settings of this process. backend/.env fills in what the host has not set. */
export function loadConfig(): Config {
  const file = resolve(import.meta.dirname, "../../.env");
  if (existsSync(file)) process.loadEnvFile(file);
  return readConfig({
    ...process.env,
    // GoDaddy sets these for the app's own database. Its deploy check looks for them written out like this.
    DB_HOST: process.env.DB_HOST,
    DB_PORT: process.env.DB_PORT,
    DB_NAME: process.env.DB_NAME,
    DB_USER: process.env.DB_USER,
    DB_PASSWORD: process.env.DB_PASSWORD,
  });
}
