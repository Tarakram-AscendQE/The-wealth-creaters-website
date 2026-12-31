/** Studio sessions: a signed token, sent as "Authorization: Bearer <token>". */
import type { RequestHandler, Response } from "express";
import jwt from "jsonwebtoken";
import type { Database } from "../config/database.ts";
import { findActiveAccount, type Account } from "../services/accounts.ts";
import { ApiError, UNAVAILABLE } from "./errorHandler.ts";

const SESSION_LENGTH = "7d";

export function createToken(account: Account, secret: string): string {
  return jwt.sign({ username: account.username }, secret, { subject: String(account.id), expiresIn: SESSION_LENGTH });
}

/** The account number in a token, or null when the token is not valid (any more). */
export function readToken(token: string, secret: string): number | null {
  try {
    const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
    const id = typeof payload === "string" ? NaN : Number(payload.sub);
    return Number.isInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

/** Lets a request through only from a signed-in account that is still active. */
export function requireAuth(database: Database, secret: string): RequestHandler {
  return async (request, response, next) => {
    const token = /^Bearer (.+)$/.exec(request.headers.authorization ?? "")?.[1];
    if (!token) throw new ApiError(401, "Please sign in to the studio.");
    const id = readToken(token, secret);
    if (id === null) throw new ApiError(401, "Your session has ended. Please sign in again.");
    const db = database.current();
    if (!db) throw new ApiError(503, UNAVAILABLE);
    const account = await findActiveAccount(db, id);
    if (!account) throw new ApiError(401, "This account can no longer use the studio.");
    (response.locals as { account?: Account }).account = account;
    next();
  };
}

/** The signed-in account. Only for routes behind requireAuth. */
export function currentAccount(response: Response): Account {
  const { account } = response.locals as { account?: Account };
  if (!account) throw new Error("This route is not behind requireAuth.");
  return account;
}
