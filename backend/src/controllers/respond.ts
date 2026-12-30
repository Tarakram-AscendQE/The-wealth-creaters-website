/** Every API answer has the same form: { success, message, data?, timestamp }. */
import type { Response } from "express";

export function sendJson(response: Response, status: number, message: string, data?: unknown): void {
  response
    .status(status)
    .set("Cache-Control", "no-store")
    .json({ success: status < 400, message, ...(data === undefined ? {} : { data }), timestamp: Date.now() });
}
