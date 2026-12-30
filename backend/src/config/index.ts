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

export interface Config {
  readonly port: number;
  /** Null when the site runs without a database. */
  readonly database: DatabaseSettings | null;
  readonly sessionSecret: string;
  /** An account to make when the server starts. */
  readonly firstAdmin: { readonly username: string; readonly password: string } | null;
  /** Null when pictures are kept in the database. */
  readonly storage: StorageSettings | null;
}

export type Environment = Readonly<Record<string, string | undefined>>;

const DEFAULT_PORT = 5000;

function readDatabase(read: (name: string) => string): DatabaseSettings | null {
  const [host, user, name] = [read("DB_HOST"), read("DB_USER"), read("DB_NAME")];
  if (!host || !user || !name) return null;
  const ssl = read("DB_SSL").toLowerCase();
  // One line in an environment variable, with \n for each new line, is accepted too.
  const ca = read("DB_SSL_CA").replaceAll("\\n", "\n") || null;
  return {
    host,
    user,
    name,
    port: Number(read("DB_PORT")) || 3306,
    password: read("DB_PASSWORD"),
    // A value that is not known counts as the strict one.
    encryption: ["", "off", "false"].includes(ssl) ? null : { verify: ssl !== "unverified", ca },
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

export function readConfig(environment: Environment): Config {
  const read = (name: string) => environment[name]?.trim() ?? "";
  const database = readDatabase(read);
  const secret = read("JWT_SECRET");
  if (database && !secret) {
    console.warn("JWT_SECRET is not set, so everyone is signed out of the studio whenever the server restarts.");
  }
  const [username, password] = [read("STUDIO_ADMIN_USERNAME"), read("STUDIO_ADMIN_PASSWORD")];
  return {
    port: Number(read("PORT")) || DEFAULT_PORT,
    database,
    sessionSecret: secret || randomBytes(48).toString("hex"),
    firstAdmin: username && password ? { username, password } : null,
    storage: readStorage(read),
  };
}

/** The settings of this process. backend/.env fills in what the host has not set. */
export function loadConfig(): Config {
  const file = resolve(import.meta.dirname, "../../.env");
  if (existsSync(file)) process.loadEnvFile(file);
  return readConfig(process.env);
}
