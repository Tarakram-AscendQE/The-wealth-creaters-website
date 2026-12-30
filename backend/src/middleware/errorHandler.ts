/** Turns whatever went wrong in the API into an answer. Details of server faults stay in the server's log. */
import type { ErrorRequestHandler } from "express";
import multer from "multer";
import { isUnreachable } from "../config/database.ts";
import { sendJson } from "../controllers/respond.ts";

/** An answer other than success, with a message for the person using the studio. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const UNAVAILABLE = "The essays database is not available right now. Please try again in a minute.";

function answerFor(error: unknown): { readonly status: number; readonly message: string } {
  if (error instanceof ApiError) return error;
  const { code, type, status } = (error ?? {}) as { code?: string; type?: string; status?: number };
  if (error instanceof multer.MulterError) {
    return code === "LIMIT_FILE_SIZE"
      ? { status: 413, message: "This picture is larger than 15 MB. Please choose a smaller one." }
      : { status: 422, message: "Send one picture at a time." };
  }
  if (type === "entity.too.large") return { status: 413, message: "This essay is too long to save in one piece." };
  if (type === "entity.parse.failed") return { status: 400, message: "The request could not be read." };
  if (code === "ER_NET_PACKET_TOO_LARGE") {
    return { status: 413, message: "This picture is too large for the database. Please choose a smaller one." };
  }
  if (code === "ER_DUP_ENTRY") return { status: 409, message: "Another essay just took this page name. Save again." };
  if (isUnreachable(error)) return { status: 503, message: UNAVAILABLE };
  if (status && status >= 400 && status < 500) return { status, message: "The request could not be read." };
  return { status: 500, message: "Something went wrong on the server. Please try again." };
}

export const apiErrorHandler: ErrorRequestHandler = (error: unknown, _request, response, next) => {
  const { status, message } = answerFor(error);
  // An ApiError was given on purpose, and what is behind it has been logged where it happened.
  if (status >= 500 && !(error instanceof ApiError)) console.error("API request failed:", error);
  if (response.headersSent) next(error);
  else sendJson(response, status, message);
};
