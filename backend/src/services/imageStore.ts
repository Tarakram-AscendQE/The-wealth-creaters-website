/** Pictures of essays in MySQL (table `blog_images`), served at /uploads/blogs/<name>. */
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { Db } from "../config/database.ts";
import type { BlogFields } from "../models/Blog.ts";
import { likePattern } from "./blogService.ts";

export interface StoredImage {
  readonly contentType: string;
  readonly data: Buffer;
}

export const UPLOADS_PATH = "/uploads/blogs";

/** A plain file name: no slashes, and no dot at the start. */
export const IMAGE_NAME = /^[\w-][\w.-]{0,254}$/;

const IMAGE_ADDRESS = /\/uploads\/blogs\/([\w-][\w.-]*)/g;

/** Kinds of picture that can be uploaded, by the file's first bytes. SVG is left out because it can carry script. */
const SIGNATURES = [
  { contentType: "image/png", extension: ".png", matches: (data: Buffer) => data.toString("latin1", 1, 4) === "PNG" },
  { contentType: "image/jpeg", extension: ".jpg", matches: (data: Buffer) => data.readUIntBE(0, 3) === 0xffd8ff },
  {
    contentType: "image/gif",
    extension: ".gif",
    matches: (data: Buffer) => /^GIF8[79]a/.test(data.toString("latin1", 0, 6)),
  },
  {
    contentType: "image/webp",
    extension: ".webp",
    matches: (data: Buffer) => /^RIFF[\s\S]{4}WEBP/.test(data.toString("latin1", 0, 12)),
  },
] as const;

/** The kind of picture, from its content and never from its name; null for anything else. */
export function detectImageType(data: Buffer): { readonly contentType: string; readonly extension: string } | null {
  if (data.length < 12) return null;
  return SIGNATURES.find(({ matches }) => matches(data)) ?? null;
}

/** The names of the uploaded pictures an essay uses. */
export function imageNamesIn(essay: Pick<BlogFields, "cover_image_url" | "content" | "content_en">): string[] {
  const used = JSON.stringify([essay.cover_image_url, essay.content, essay.content_en]);
  return [...new Set([...used.matchAll(IMAGE_ADDRESS)].flatMap(([, name]) => name ?? []))];
}

export async function insertImage(db: Db, name: string, contentType: string, data: Buffer): Promise<void> {
  await db.execute("INSERT INTO blog_images (filename, content_type, size, data) VALUES (?, ?, ?, ?)", [
    name,
    contentType,
    data.length,
    data,
  ]);
}

export async function findImage(db: Db, name: string): Promise<StoredImage | null> {
  const [rows] = await db.execute<(RowDataPacket & { content_type: string; data: Buffer })[]>(
    "SELECT content_type, data FROM blog_images WHERE filename = ? LIMIT 1",
    [name],
  );
  return rows[0] ? { contentType: rows[0].content_type, data: rows[0].data } : null;
}

/** Deletes the pictures that no essay uses. Call it after the essay has been changed or deleted. */
export async function deleteUnusedImages(db: Db, names: readonly string[]): Promise<number> {
  let deleted = 0;
  for (const name of names) {
    const address = likePattern(`${UPLOADS_PATH}/${name}`);
    const [users] = await db.execute<RowDataPacket[]>(
      "SELECT 1 FROM blogs WHERE cover_image_url LIKE ? OR content LIKE ? OR content_en LIKE ? LIMIT 1",
      [address, address, address],
    );
    if (users.length > 0) continue;
    const [result] = await db.execute<ResultSetHeader>("DELETE FROM blog_images WHERE filename = ?", [name]);
    deleted += result.affectedRows;
  }
  return deleted;
}
