import { randomBytes } from "node:crypto";
import type { RequestHandler } from "express";
import multer from "multer";
import type { Db } from "../config/database.ts";
import type { StorageSettings } from "../config/index.ts";
import { ApiError } from "../middleware/errorHandler.ts";
import { detectImageType } from "../services/imageStore.ts";
import { saveImage } from "../services/storageService.ts";
import { sendJson } from "./respond.ts";

const MAX_BYTES = 15 * 1024 * 1024;

/** Reads the form field "image" into memory. */
export const receiveImage: RequestHandler = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1 },
}).single("image");

/** POST /api/upload */
export function uploadImage(getDb: () => Db, storage: StorageSettings | null): RequestHandler {
  return async (request, response) => {
    const data = request.file?.buffer;
    if (!data) throw new ApiError(422, "Choose a picture to upload.");
    // The kind comes from the content, not from the file's name or what the browser says it is.
    const kind = detectImageType(data);
    if (!kind) throw new ApiError(422, "Only JPEG, PNG, WebP and GIF pictures can be used.");
    // A new name every time, so a picture at an address never changes.
    const name = `essay-${Date.now()}-${randomBytes(4).toString("hex")}${kind.extension}`;
    const url = await saveImage(getDb(), storage, { name, contentType: kind.contentType, data });
    sendJson(response, 201, "Picture uploaded.", { url, filename: name });
  };
}
