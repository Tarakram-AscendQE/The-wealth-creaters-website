/** The connection to MySQL, and the tables the essays need. */
import mysql, {
  type ExecuteValues,
  type FieldPacket,
  type Pool,
  type PoolOptions,
  type QueryResult,
  type RowDataPacket,
} from "mysql2/promise";
import type { DatabaseSettings } from "./index.ts";

/** What a request may do with the database. */
export interface Db {
  execute<T extends QueryResult>(sql: string, values?: ExecuteValues): Promise<[T, FieldPacket[]]>;
}

export interface Database {
  /** False when the site was set up without one. */
  readonly configured: boolean;
  /** The database, or null while it cannot be used. */
  current(): Db | null;
  /** Settles when the first attempt to connect has succeeded or failed. */
  readonly firstAttempt: Promise<void>;
  close(): Promise<void>;
}

/** How long, in milliseconds, before the database counts as lost, and before it is tried again. */
export interface Limits {
  /** A visitor may be waiting for what is read. */
  readonly read: number;
  /** Storing a large picture takes longer. */
  readonly write: number;
  readonly prepare: number;
  readonly retry: number;
}

const LIMITS: Limits = { read: 5000, write: 30_000, prepare: 60_000, retry: 10_000 };

/** Problems with the connection, as opposed to answers from the database. */
const UNREACHABLE = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "ENOTFOUND",
  "EPIPE",
  "ETIMEDOUT",
  "PROTOCOL_CONNECTION_LOST",
]);

export function isUnreachable(error: unknown): boolean {
  return UNREACHABLE.has((error as { code?: string } | null)?.code ?? "");
}

function unreachable(message: string): Error {
  return Object.assign(new Error(message), { code: "ETIMEDOUT" });
}

const TABLES = [
  `CREATE TABLE IF NOT EXISTS admin_users (
     user_id INT AUTO_INCREMENT PRIMARY KEY,
     username VARCHAR(255) NOT NULL UNIQUE,
     password_hash VARCHAR(255) NOT NULL,
     is_active TINYINT(1) NOT NULL DEFAULT 1,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  // title, excerpt, content and author_name are in Telugu; the same names with _en are in English.
  `CREATE TABLE IF NOT EXISTS blogs (
     blog_id INT AUTO_INCREMENT PRIMARY KEY,
     author_id INT NULL,
     slug VARCHAR(120) NOT NULL UNIQUE,
     title VARCHAR(255) NOT NULL,
     title_en VARCHAR(255) NOT NULL DEFAULT '',
     excerpt TEXT NOT NULL,
     excerpt_en TEXT NOT NULL,
     content LONGTEXT NOT NULL,
     content_en LONGTEXT NULL,
     author_name VARCHAR(100) NOT NULL,
     author_name_en VARCHAR(100) NOT NULL,
     topic VARCHAR(50) NOT NULL DEFAULT '',
     cover_image_url VARCHAR(500) NULL,
     minutes INT NOT NULL DEFAULT 1,
     is_sample TINYINT(1) NOT NULL DEFAULT 0,
     published_on DATE NOT NULL,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
     INDEX idx_published_on (published_on)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  // Pictures live here because the host rebuilds the server's disk on every deploy.
  `CREATE TABLE IF NOT EXISTS blog_images (
     image_id INT AUTO_INCREMENT PRIMARY KEY,
     filename VARCHAR(255) NOT NULL UNIQUE,
     content_type VARCHAR(50) NOT NULL,
     size INT UNSIGNED NOT NULL,
     data LONGBLOB NOT NULL,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  // The repository's essays that have been copied in, so that one deleted in the studio does not come back.
  `CREATE TABLE IF NOT EXISTS essay_imports (
     slug VARCHAR(120) PRIMARY KEY,
     imported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

/** Columns that were added after the first version, for databases made before them. */
const LATER_COLUMNS = [{ table: "blogs", column: "written_in", definition: "CHAR(2) NOT NULL DEFAULT 'te'" }] as const;

/** Makes the tables and columns that are missing. Never changes or removes what is there. */
export async function ensureSchema(db: Pool): Promise<void> {
  for (const statement of TABLES) await db.query(statement);
  for (const { table, column, definition } of LATER_COLUMNS) {
    const [found] = await db.query<RowDataPacket[]>(
      "SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?",
      [table, column],
    );
    if (found.length === 0) await db.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

const THIS_COMPUTER = new Set(["localhost", "127.0.0.1", "::1"]);

/**
 * How the password and the data are protected on their way. MySQL 8 asks for the whole password after each restart, and
 * the driver sends it only when nobody can listen in: encrypted, or to a database on this computer.
 */
export function protection({ host, encryption }: DatabaseSettings): PoolOptions {
  if (!encryption) return { allowPublicKeyRetrieval: THIS_COMPUTER.has(host) };
  const { verify, ca } = encryption;
  return { ssl: { rejectUnauthorized: verify, verifyIdentity: verify, ...(ca ? { ca } : {}) } };
}

export function createPool(settings: DatabaseSettings): Pool {
  const pool = mysql.createPool({
    host: settings.host,
    port: settings.port,
    user: settings.user,
    password: settings.password,
    database: settings.name,
    ...protection(settings),
    connectionLimit: 10,
    connectTimeout: LIMITS.read,
    // Keeps firewalls from silently dropping a connection that has been quiet for a while.
    keepAliveInitialDelay: 30_000,
    charset: "utf8mb4",
    timezone: "Z",
  });
  // Times are stored and read as UTC, whatever the server's own time zone.
  pool.on("connection", (connection) => {
    // The event gives a callback-style connection, although its type says otherwise.
    void connection.query("SET time_zone = '+00:00'");
  });
  return pool;
}

/** The result of the work, or an error when it takes too long. */
async function within<T>(milliseconds: number, work: Promise<T>): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const tooLong = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(unreachable(`No answer within ${milliseconds / 1000} seconds.`));
    }, milliseconds);
  });
  try {
    return await Promise.race([work, tooLong]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Connects in the background and prepares the database. The website never depends on it: a database that cannot be
 * reached, or that stops answering, is set aside at once and tried again until it answers.
 */
export function connectDatabase(
  settings: DatabaseSettings | null,
  prepare: (pool: Pool) => Promise<void>,
  limits: Limits = LIMITS,
): Database {
  if (!settings) {
    return { configured: false, current: () => null, firstAttempt: Promise.resolve(), close: () => Promise.resolve() };
  }

  let pool: Pool | null = null;
  let ready: Db | null = null;
  let lastProblem = "";

  /** Connections that do not answer would block the ones after them, so all are given up together. */
  const giveUp = () => {
    ready = null;
    // They end when the other side answers or the system notices that it is gone; nobody waits for that.
    pool?.end().catch(() => undefined);
    pool = null;
  };

  const limited = (connections: Pool): Db => {
    const db: Db = {
      async execute<T extends QueryResult>(sql: string, values?: ExecuteValues) {
        if (ready !== db) throw unreachable("The connection to the database was lost.");
        const limit = /^\s*SELECT\b/i.test(sql) ? limits.read : limits.write;
        try {
          return await within(limit, connections.execute<T>(sql, values));
        } catch (error) {
          // Another request may have noticed first, and closed the connections.
          if (ready !== db) throw unreachable("The connection to the database was lost.");
          if (isUnreachable(error)) {
            console.error("The connection to the essays database was lost:", describeError(error));
            giveUp();
            void attempt();
          }
          throw error;
        }
      },
    };
    return db;
  };

  const attempt = async (): Promise<void> => {
    const connections = createPool(settings);
    pool = connections;
    try {
      await within(limits.prepare, prepare(connections));
      ready = limited(connections);
      lastProblem = "";
      console.log("The essays database is ready.");
    } catch (error) {
      giveUp();
      const problem = describeError(error);
      if (problem !== lastProblem) console.error("The essays database is not available, trying again:", problem);
      lastProblem = problem;
      setTimeout(() => void attempt(), limits.retry).unref();
    }
  };

  return {
    configured: true,
    current: () => ready,
    firstAttempt: attempt(),
    close: async () => {
      ready = null;
      await pool?.end();
    },
  };
}

/** What to do about it, for the server's log. */
export function describeError(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const { code } = error as { code?: string };
  if (code === "PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED") {
    return "The database asks for the password over an encrypted connection. Set DB_SSL, as .env.example explains.";
  }
  // Node reports a refused connection without a message, only a code.
  return error.message || (code ?? error.name);
}
