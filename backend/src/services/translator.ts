/**
 * English to Telugu through Google Translate. The library uses the service behind Google's own website: it is free and
 * needs no account, but Google does not promise it to anyone, so it can be refused or change. Only this file knows it.
 */
import { translate } from "google-translate-api-x";
import { ApiError } from "../middleware/errorHandler.ts";

/** Translates each text, in the same order. */
export type Translate = (texts: readonly string[]) => Promise<readonly string[]>;

/** Google refuses a text of more than 5000 characters. */
export const TEXT_MAX = 4500;

const ANSWER_MS = 20_000;

export const translateWithGoogle: Translate = async (texts) => {
  if (texts.length === 0) return [];
  try {
    const answers = await translate([...texts], {
      from: "en",
      to: "te",
      requestOptions: { signal: AbortSignal.timeout(ANSWER_MS) },
    });
    return texts.map((_text, index) => {
      const answer = answers[index]?.text;
      if (!answer) throw new Error("A text came back empty.");
      return answer;
    });
  } catch (error) {
    // The library puts the whole request in the error; the essay does not belong in the log.
    console.error("Google Translate did not translate:", error instanceof Error ? error.message : error);
    throw new ApiError(503, "Google Translate did not answer. Try again in a minute, or write the Telugu yourself.");
  }
};
