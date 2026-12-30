import type { RequestHandler } from "express";
import { ApiError } from "../middleware/errorHandler.ts";
import { cleanDocument, documentText } from "../services/document.ts";
import { translateEssay } from "../services/translation.ts";
import { LANGUAGE_NAMES, type Language, type Translate } from "../services/translator.ts";
import { sendJson } from "./respond.ts";

/** Several times the longest essay so far, and what the translator takes in one request. */
const MAX_CHARACTERS = 30_000;

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** POST /api/translate: the title, summary and text of an essay in the language `to`. Nothing is saved. */
export function createTranslateController(translate: Translate): RequestHandler {
  return async (request, response) => {
    const sent = (request.body ?? {}) as Readonly<Record<string, unknown>>;
    const to: Language = sent.to === "en" ? "en" : "te";
    const essay = { title: text(sent.title), excerpt: text(sent.excerpt), content: cleanDocument(sent.content) };
    const length = essay.title.length + essay.excerpt.length + documentText(essay.content).length;
    if (length === 0) throw new ApiError(422, `Write the essay in ${LANGUAGE_NAMES[to === "te" ? "en" : "te"]} first.`);
    if (length > MAX_CHARACTERS) {
      throw new ApiError(413, `An essay of more than ${MAX_CHARACTERS} characters cannot be translated in one go.`);
    }
    sendJson(response, 200, "Translated.", await translateEssay(essay, to, translate));
  };
}
