import { useEditorState, type JSONContent } from "@tiptap/react";
import { useRef, useState } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { EssayArticle } from "@/components/essays/EssayArticle";
import { EssayCover, EssaySheet } from "@/components/essays/EssaySheet";
import { useEssayForm, useLeaveWarning } from "@/hooks/useEssayForm";
import { useToast } from "@/hooks/useToast";
import { essayOfBlog } from "@/services/blogEssays";
import {
  fieldsOf,
  isInWrongLanguage,
  isWritten,
  LANGUAGE_NAMES,
  LANGUAGES,
  languageOfText,
  misplacedSide,
  moveWords,
  otherLanguage,
  wordsOf,
} from "@/services/essayLanguages";
import { problemsOf } from "@/services/essayProblems";
import type { StudioApi } from "@/services/studioApi";
import type { Blog, BlogFields } from "@/types/blog";
import type { Language } from "@/types/content";
import { isEmptyNode, plainText } from "@/utils/essayDocument";
import { readingMinutes } from "@/utils/essayMarkup";
import { shrinkPicture } from "@/utils/shrinkPicture";
import { CoverPicture } from "./CoverPicture";
import { EditorDialog, type EditorQuestion } from "./EditorDialog";
import { EditorToolbar } from "./EditorToolbar";
import { BackButton } from "./EssayEditorPage";
import { EssaySettings } from "./EssaySettings";
import { EssayWriting } from "./EssayWriting";
import { LanguageSwitch } from "./LanguageSwitch";
import { Notice } from "./Notice";
import { StudioBar } from "./StudioBar";
import { StudioPaper } from "./StudioPaper";
import { TranslationNote, type TranslationState } from "./TranslationNote";
import { documentOf, useTextEditor } from "./textEditor";

/** The column of the page: the settings on the left, the essay on the right. */
const PAGE = "mx-auto w-[min(924px,100%-40px)]";

interface EssayEditorProps {
  /** Null for a new essay. */
  readonly blog: Blog | null;
  readonly startWithPreview: boolean;
  readonly api: StudioApi;
  readonly onClose: () => void;
}

/** A translation, and the text it goes with. */
interface Translation {
  readonly to: Language;
  /** The other language, as it was then. */
  readonly from: string;
  /** What the translator gave; null when a person wrote it. */
  readonly result: string | null;
}

/** Writes an essay in Telugu or English, has it translated into the other language, and publishes both. */
export function EssayEditor({ blog, startWithPreview, api, onClose }: EssayEditorProps) {
  const showToast = useToast();
  const { form, change, rememberAuthor } = useEssayForm(blog);
  const telugu = useTextEditor("te", blog?.content ?? null, "Essay in Telugu");
  const english = useTextEditor("en", blog?.content_en ?? null, "Essay in English");
  const current = (): BlogFields => {
    const translation = documentOf(english);
    return { ...form, content: documentOf(telugu), content_en: isEmptyNode(translation) ? null : translation };
  };

  const [language, setLanguage] = useState<Language>(() =>
    startWithPreview || (blog && !blog.content_en) ? "te" : "en",
  );
  /** The essay as it was when the preview was opened; null while editing. */
  const [preview, setPreview] = useState(() => (startWithPreview ? current() : null));
  const [saved] = useState(() => JSON.stringify(current()));
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState<"saving" | "cover" | Language | null>(null);
  /** The language that is being made. */
  const [making, setMaking] = useState<Language | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [asking, setAsking] = useState<EditorQuestion | null>(null);
  const [translation, setTranslation] = useState<Translation | null>(() =>
    blog?.content_en
      ? {
          to: otherLanguage(blog.written_in),
          from: JSON.stringify(wordsOf(current(), blog.written_in)),
          result: null,
        }
      : null,
  );
  const [moreSettings, setMoreSettings] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const editors = { te: telugu, en: english };

  const hasChanges = () => JSON.stringify(current()) !== saved;
  useLeaveWarning(hasChanges);

  // Shows the page again when a text begins, ends or turns out to be in the other language.
  useEditorState({ editor: telugu, selector: ({ editor }) => [editor.isEmpty, languageOfText(editor.getText())] });
  useEditorState({ editor: english, selector: ({ editor }) => [editor.isEmpty, languageOfText(editor.getText())] });
  const now = current();
  const problems = checked ? problemsOf(now, language) : {};
  const outdated = (essay: BlogFields) =>
    translation !== null &&
    LANGUAGES.every((written) => isWritten(essay, written)) &&
    translation.from !== JSON.stringify(wordsOf(essay, otherLanguage(translation.to)));

  const misplaced = misplacedSide(now);
  /** What stands above the text of a language. */
  const noteOn = (side: Language): TranslationState | null => {
    if (misplaced) return misplaced === side ? "misplaced" : null;
    if (!isWritten(now, otherLanguage(side))) return null;
    if (!isWritten(now, side)) return "missing";
    if (isInWrongLanguage(now, side)) return "wrongLanguage";
    if (translation?.to !== side) return null;
    return outdated(now) ? "outdated" : translation.result ? "automatic" : null;
  };

  const fail = (message: string) => {
    setProblem(message);
    top.current?.scrollIntoView({ block: "start" });
  };

  const upload = async (file: File, place: "cover" | Language, onDone: (address: string) => void) => {
    setBusy(place);
    setProblem(null);
    const answer = await api.upload(await shrinkPicture(file));
    setBusy(null);
    if (answer.ok) onDone(answer.data.url);
    else fail(`The picture was not added. ${answer.message}`);
  };

  const addPicture = (place: Language, file: File) =>
    void upload(file, place, (src) => {
      editors[place].chain().focus().setImage({ src, alt: "" }).run();
    });

  /** Puts changes into the form and the text editors, and returns the essay with them. */
  const put = (essay: BlogFields, { content, content_en, ...fields }: Partial<BlogFields>): BlogFields => {
    change(fields);
    for (const [editor, text] of [
      [telugu, content],
      [english, content_en],
    ] as const) {
      if (!text) continue;
      if (isEmptyNode(text)) editor.commands.clearContent();
      else editor.commands.setContent(text as JSONContent);
    }
    const translated = documentOf(english);
    const next = {
      ...essay,
      ...fields,
      content: documentOf(telugu),
      content_en: isEmptyNode(translated) ? null : translated,
    };
    setPreview((shown) => shown && next);
    return next;
  };

  /** Puts the translation into a language in the place of what is there, and opens it. */
  const translate = async (essay: BlogFields, to: Language): Promise<boolean> => {
    const from = otherLanguage(to);
    const words = wordsOf(essay, from);
    setAsking(null);
    setProblem(null);
    setMaking(to);
    const answer = await api.translate(words, to);
    setMaking(null);
    setLanguage(to);
    if (!answer.ok) {
      // A text that is now written by hand goes with this one all the same.
      if (!isWritten(essay, to)) change({ written_in: from });
      fail(`The ${LANGUAGE_NAMES[to]} was not made. ${answer.message}`);
      return false;
    }
    // A title that was written before the text stays.
    const { title } = wordsOf(essay, to);
    const keepsTitle = !isWritten(essay, to) && title.trim() !== "" && languageOfText(title) !== from;
    const made = keepsTitle ? { ...answer.data, title } : answer.data;
    const next = put(essay, { ...fieldsOf(made, to), written_in: from });
    setTranslation({ to, from: JSON.stringify(words), result: JSON.stringify(wordsOf(next, to)) });
    return true;
  };

  /** Moves a text that was written on the wrong side to its own. */
  const move = (essay: BlogFields, from: Language): BlogFields => {
    setTranslation(null);
    return put(essay, { ...moveWords(essay, from), written_in: otherLanguage(from) });
  };

  const chooseLanguage = (next: Language) => {
    const essay = current();
    const other = otherLanguage(next);
    if (misplaced === other) {
      move(essay, other);
      setLanguage(next);
      showToast(
        `Your text is in ${LANGUAGE_NAMES[next]}, so it is on this side now. Press ${next === "te" ? "English" : "తెలుగు"} to translate it.`,
      );
    } else if (!misplaced && !isWritten(essay, next) && isWritten(essay, other)) {
      void translate(essay, next);
    } else {
      setLanguage(next);
    }
  };

  const translateHere = () => {
    const essay = current();
    if (misplaced === language) {
      void translate(move(essay, language), language);
      return;
    }
    const words = wordsOf(essay, language);
    const isOwnWork =
      isWritten(essay, language) &&
      translation?.result !== JSON.stringify(words) &&
      plainText(words.content) !== plainText(wordsOf(essay, otherLanguage(language)).content);
    if (isOwnWork) setAsking("replace");
    else void translate(essay, language);
  };

  /** `accepted`: the author was asked about what is not as it should be, and goes on. */
  const save = async (accepted = false) => {
    const before = current();
    const wrongSide = misplacedSide(before);
    const essay = wrongSide ? move(before, wrongSide) : before;
    const written = LANGUAGES.filter((side) => isWritten(essay, side));
    const missing = written.length === 1 ? LANGUAGES.find((side) => !isWritten(essay, side)) : undefined;
    const translates = missing !== undefined && !(accepted && missing === "en");

    const wrong = problemsOf(essay, language);
    // The page name comes from the English title, which is on its way.
    const found = [
      ...LANGUAGES.flatMap((side) => Object.values(wrong[side] ?? {})),
      ...[translates ? undefined : wrong.slug, wrong.published_on].filter((text) => text !== undefined),
    ];
    setChecked(true);
    setAsking(null);
    if (found.length > 0) {
      setPreview(null);
      const side = LANGUAGES.find((one) => Object.keys(wrong[one] ?? {}).length > 0);
      if (side) setLanguage(side);
      if ((!translates && wrong.slug) || wrong.published_on) setMoreSettings(true);
      fail(`Not published yet. ${found.join(" ")}`);
      return;
    }
    if (translates) {
      // Nobody has read the translation yet, so it is shown and not published.
      if (await translate(essay, missing)) {
        const button = blog ? "Save changes" : "Publish";
        showToast(`This is the ${LANGUAGE_NAMES[missing]} text. Read it through, and then press ${button} again.`);
      } else if (missing === "en") {
        setAsking("alone");
      }
      return;
    }
    if (!accepted) {
      const side = LANGUAGES.find((one) => isInWrongLanguage(essay, one));
      if (side) {
        setLanguage(side);
        setAsking("wrongLanguage");
        return;
      }
      if (translation && outdated(essay)) {
        setLanguage(translation.to);
        setAsking("outdated");
        return;
      }
    }
    setBusy("saving");
    setProblem(null);
    const answer = await api.save(blog?.blog_id ?? null, essay);
    setBusy(null);
    if (!answer.ok) {
      fail(`The essay was not saved. ${answer.message}`);
      return;
    }
    rememberAuthor();
    showToast(blog ? "Your changes are on the website." : "The essay is published.");
    onClose();
  };

  const close = () => {
    if (hasChanges()) setAsking("leave");
    else onClose();
  };

  const note = noteOn(language);
  const languageSwitch = {
    language,
    onChange: chooseLanguage,
    makes: misplaced ? null : (LANGUAGES.find((side) => noteOn(side) === "missing") ?? null),
    making,
  };

  return (
    <>
      <StudioBar
        lead={
          <>
            <BackButton onClick={close} />
            <LanguageSwitch {...languageSwitch} className="flex upto-860:hidden" />
          </>
        }
      >
        <button
          type="button"
          className={buttonStyles("outline", "compact")}
          onClick={() => {
            setPreview(preview ? null : current());
          }}
        >
          {preview ? "Edit" : "Preview"}
        </button>
        <button
          type="button"
          className={buttonStyles("solid", "compact")}
          disabled={busy !== null || making !== null}
          aria-busy={busy === "saving"}
          onClick={() => {
            void save();
          }}
        >
          {busy === "saving" ? "Saving…" : blog ? "Save changes" : "Publish"}
        </button>
      </StudioBar>
      <StudioPaper>
        <div ref={top} className={PAGE}>
          <h1 className="sr-only">{preview ? "Preview" : blog ? "Edit the essay" : "Write a new essay"}</h1>
          {problem ? (
            <div className="pt-[25px]">
              <Notice message={problem} />
            </div>
          ) : null}
          <LanguageSwitch {...languageSwitch} className="mt-5 hidden upto-860:flex" />
        </div>
        {preview ? <EssayPreview essay={preview} language={language} /> : null}
        {/* Kept in the page during the preview, so the editors keep their place and what can be undone. */}
        <div hidden={preview !== null}>
          <div
            className={`${PAGE} grid grid-cols-[252px_minmax(0,1fr)] items-start gap-[25px] pt-[25px] pb-24 upto-860:grid-cols-1 upto-860:gap-4 upto-860:pt-4`}
          >
            <EssaySettings
              form={form}
              change={change}
              language={language}
              problems={problems}
              note={blog?.is_sample ? "This is a sample essay. Saving it here approves it." : null}
              published={blog !== null}
              open={moreSettings}
              onOpenChange={setMoreSettings}
            />
            {/* The toolbar stays in view for as long as this column does. */}
            <div className="min-w-0">
              <EditorToolbar
                key={language}
                editor={editors[language]}
                uploading={busy === language}
                onPicture={(file) => {
                  addPicture(language, file);
                }}
              />
              <div className="mt-[21px] mb-[25px]">
                <CoverPicture
                  address={form.cover_image_url}
                  uploading={busy === "cover"}
                  onChoose={(file) =>
                    void upload(file, "cover", (address) => {
                      change({ cover_image_url: address });
                    })
                  }
                  onRemove={() => {
                    change({ cover_image_url: null });
                  }}
                />
              </div>
              {note ? (
                <TranslationNote
                  state={note}
                  side={language}
                  translating={making !== null}
                  onTranslate={translateHere}
                />
              ) : null}
              <div hidden={language !== "te"}>
                <EssayWriting
                  language="te"
                  title={form.title}
                  onTitle={(title) => {
                    change({ title });
                  }}
                  editor={telugu}
                  problems={problems.te ?? {}}
                  uploading={busy === "te"}
                  onPicture={(file) => {
                    addPicture("te", file);
                  }}
                />
              </div>
              <div hidden={language !== "en"}>
                <EssayWriting
                  language="en"
                  title={form.title_en}
                  onTitle={(title) => {
                    change({ title_en: title });
                  }}
                  editor={english}
                  problems={problems.en ?? {}}
                  uploading={busy === "en"}
                  onPicture={(file) => {
                    addPicture("en", file);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </StudioPaper>
      <p role="status" className="sr-only">
        {making ? `Translating into ${LANGUAGE_NAMES[making]}…` : ""}
      </p>
      {asking ? (
        <EditorDialog
          question={asking}
          side={language}
          saveAnyway={blog ? "Save anyway" : "Publish anyway"}
          onConfirm={() => {
            if (asking === "leave") onClose();
            else if (asking === "replace") void translate(current(), language);
            else void save(true);
          }}
          onCancel={() => {
            setAsking(null);
          }}
        />
      ) : null}
    </>
  );
}

/** The essay as readers will see it, with the changes that are not saved yet. */
function EssayPreview({ essay, language }: { readonly essay: BlogFields; readonly language: Language }) {
  const minutes = readingMinutes(plainText(essay.content));
  const shown = essayOfBlog({ ...essay, minutes, is_sample: false });
  return (
    <div data-lang={language}>
      <EssaySheet>
        <EssayCover address={shown.cover} />
        <EssayArticle essay={shown} language={language} />
      </EssaySheet>
    </div>
  );
}
