import type { RequestHandler } from "express";
import type { Db } from "../config/database.ts";
import { createToken, currentAccount } from "../middleware/authMiddleware.ts";
import { ApiError } from "../middleware/errorHandler.ts";
import { checkPassword, type Account } from "../services/accounts.ts";
import { createAttemptLimit } from "../services/attemptLimit.ts";
import { sendJson } from "./respond.ts";

const MAX_FAILURES = 8;
const WAIT_MINUTES = 15;

function describe({ id, username }: Account) {
  const name = username.split("@")[0] ?? username;
  return { id, username, displayName: name.charAt(0).toUpperCase() + name.slice(1) };
}

/** POST /api/auth/login */
export function login(getDb: () => Db, secret: string): RequestHandler {
  const limit = createAttemptLimit(MAX_FAILURES, WAIT_MINUTES * 60_000);
  return async (request, response) => {
    const { username, password } = (request.body ?? {}) as Readonly<Record<string, unknown>>;
    if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password.trim()) {
      throw new ApiError(400, "Enter your username and password.");
    }
    const key = `${request.ip ?? ""} ${username.trim().toLowerCase()}`;
    if (limit.isBlocked(key)) {
      throw new ApiError(429, `Too many attempts. Please wait ${WAIT_MINUTES} minutes and try again.`);
    }
    const account = await checkPassword(getDb(), username, password);
    if (!account) {
      limit.fail(key);
      throw new ApiError(401, "The username or password is not right.");
    }
    limit.succeed(key);
    sendJson(response, 200, "Signed in.", { ...describe(account), token: createToken(account, secret) });
  };
}

/** GET /api/auth/me */
export const me: RequestHandler = (_request, response) => {
  sendJson(response, 200, "Signed in.", describe(currentAccount(response)));
};

/** POST /api/auth/logout. The browser forgets its token; the server keeps no list of sessions. */
export const logout: RequestHandler = (_request, response) => {
  sendJson(response, 200, "Signed out.");
};
