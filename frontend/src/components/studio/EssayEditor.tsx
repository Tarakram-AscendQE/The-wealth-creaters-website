import { useEditorState, type JSONContent } from "@tiptap/react";
import { Check, Eye, LoaderCircle, Pencil, Send } from "lucide-react";
import { useRef, useState } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { EssayArticle } from "@/components/essays/EssayArticle";
import { EssayCover, EssaySheet } from "@/components/essays/EssaySheet";
import { useEssayForm, useLeaveWarning } from "@/hooks/useEssayForm";
import { useToast } from "@/hooks/useToast";
import { essayOfBlog } from "@/services/blogEssays";
import { isSame, updateOf } from "@/services/essayChanges";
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
import type { Blog, BlogFields, EssayWords } from "@/types/blog";
import type { Language } from "@/types/content";
import { cn } from "@/utils/cn";
import { isEmptyNode, plainText } from "@/utils/essayDocument";
import { readingMinutes } from "@/utils/essayMarkup";
import { shrinkPicture } from "@/utils/shrinkPicture";
import { ChoiceDialog, type ChoiceAnswer, type EditorChoice } from "./ChoiceDialog";
import { CoverPicture } from "./CoverPicture";
import { EditorDialog, type EditorQuestion } from "./EditorDialog";
import { EditorToolbar } from "./EditorToolbar";
import { BackButton } from "./EssayEditorPage";
import { EssaySettings } from "./EssaySettings";
import { EssayWriting } from "./EssayWriting";
import { LanguageSwitch } from "./LanguageSwitch";
import { Notice } from "./Notice";
import { BAR_ICON, StudioBar } from "./StudioBar";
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
  readonly onSignOut: () => void;
}

/** The two languages as they were when they last said the same. What changed since then belongs in both. */
interface Agreement extends Readonly<Record<Language, EssayWords>> {
  /** The language that was just made from the other one. What the author changes in it is a correction. */
  readonly made: {
    readonly to: Language;
    /** The whole text, only what changed, or neither because the author put the earlier text back. */
    readonly how: "automatic" | "updated" | "earlier";
    /** What the button above the text puts back. */
    readonly spare: EssayWords | null;
  } | null;
}

const agreementOf = (
  from: Language,
  words: EssayWords,
  translation: EssayWords,
  made: Agreement["made"],
): Agreement => ({ ...(from === "te" ? { te: words, en: translation } : { te: translation, en: words }), made });

/** Writes an essay in Telugu or English, has it translated into the other language, and publishes both. */
export function EssayEditor({ blog, startWithPreview, api, onClose, onSignOut }: EssayEditorProps) {
  const showToast = useToast();
  const { form, change, rememberAuthor } = useEssayForm(blog);
  const telugu = useTextEditor("te", blog?.content ?? null, "Essay in Telugu");
  const english = useTextEditor("en", blog?.content_en ?? null, "Essay in English");
  const current = (): BlogFields => {
    const translation = documentOf(english);
    return { ...form, content: documentOf(telugu), content_en: isEmptyNode(translation) ? null : translation };
  };

  /** English first, like the list of essays, unless there is only Telugu. */
  const [language, setLanguage] = useState<Language>(() => (blog && !blog.content_en ? "te" : "en"));
  /** The essay as it was when the preview was opened; null while editing. */
  const [preview, setPreview] = useState(() => (startWithPreview ? current() : null));
  const [saved] = useState(() => JSON.stringify(current()));
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState<"saving" | "cover" | Language | null>(null);
  /** The language that is being made. */
  const [making, setMaking] = useState<Language | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [asking, setAsking] = useState<EditorQuestion | null>(null);
  const [choosing, setChoosing] = useState<EditorChoice | null>(null);
  /** Null until there are two languages. */
  const [agreed, setAgreed] = useState<Agreement | null>(() => {
    const essay = current();
    return LANGUAGES.every((side) => isWritten(essay, side))
      ? agreementOf("te", wordsOf(essay, "te"), wordsOf(essay, "en"), null)
      : null;
  });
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
  /** The languages with changes that the other one does not have. */
  const changedSides = (essay: BlogFields): Language[] =>
    agreed && LANGUAGES.every((side) => isWritten(essay, side))
      ? LANGUAGES.filter((side) => agreed.made?.to !== side && !isSame(agreed[side], wordsOf(essay, side)))
      : [];

  const misplaced = misplacedSide(now);
  /** What stands above the text of a language. */
  const noteOn = (side: Language): TranslationState | null => {
    if (misplaced) return misplaced === side ? "misplaced" : null;
    if (!isWritten(now, otherLanguage(side))) return null;
    if (!isWritten(now, side)) return "missing";
    if (isInWrongLanguage(now, side)) return "wrongLanguage";
    const changed = changedSides(now);
    if (changed.length > 0) return changed.includes(side) ? null : "outdated";
    return agreed?.made?.to === side ? agreed.made.how : null;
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
    setAgreed(agreementOf(from, words, wordsOf(next, to), { to, how: "automatic", spare: null }));
    return true;
  };

  /** Puts what changed in one language into the other one, and opens it. The rest of that text stays as it is. */
  const update = async (essay: BlogFields, from: Language): Promise<"updated" | "failed" | "asked"> => {
    if (!agreed) return "failed";
    const to = otherLanguage(from);
    const [words, earlier] = [wordsOf(essay, from), wordsOf(essay, to)];
    // Corrections in a translation stay. Of two texts that were both changed, the author chose the other one.
    const changes = updateOf({ from: agreed[from], to: agreed.made?.to === to ? earlier : agreed[to] }, words);
    setProblem(null);
    if (!changes) {
      setLanguage(to);
      setChoosing("unmatched");
      return "asked";
    }
    let translated: EssayWords | null = null;
    if (changes.words) {
      setMaking(to);
      const answer = await api.translate(changes.words, to);
      setMaking(null);
      if (!answer.ok) {
        setLanguage(to);
        fail(`The ${LANGUAGE_NAMES[to]} was not updated. ${answer.message}`);
        return "failed";
      }
      translated = answer.data;
    }
    setLanguage(to);
    const made = changes.apply(translated);
    if (!made) {
      fail(`The ${LANGUAGE_NAMES[to]} was not updated. A part of the translation is missing. Try again.`);
      return "failed";
    }
    const next = put(essay, fieldsOf(made, to));
    setAgreed(agreementOf(from, words, wordsOf(next, to), { to, how: "updated", spare: earlier }));
    return "updated";
  };

  /** Changes between the updated text and the one that stood there before. */
  const swapEarlier = () => {
    if (!agreed?.made?.spare) return;
    const { to, how, spare } = agreed.made;
    const essay = current();
    put(essay, fieldsOf(spare, to));
    setAgreed({
      ...agreed,
      made: { to, how: how === "updated" ? "earlier" : "updated", spare: wordsOf(essay, to) },
    });
  };

  /** Nobody has read what the translator made yet, so it is shown and not published. */
  const askToRead = (what: string) => {
    showToast(`${what} Read it through, and then press ${blog ? "Save changes" : "Publish"} again.`);
    top.current?.scrollIntoView({ block: "start" });
  };

  const translateBeforeSaving = async (essay: BlogFields, to: Language): Promise<boolean> => {
    const made = await translate(essay, to);
    if (made) askToRead(`This is the ${LANGUAGE_NAMES[to]} text.`);
    return made;
  };

  const updateBeforeSaving = async (essay: BlogFields, from: Language) => {
    const to = otherLanguage(from);
    const result = await update(essay, from);
    if (result === "updated") askToRead(`The ${LANGUAGE_NAMES[to]} has your changes now.`);
    else if (result === "failed") setAsking("notUpdated");
  };

  /** Moves a text that was written on the wrong side to its own. */
  const move = (essay: BlogFields, from: Language): BlogFields => {
    setAgreed(null);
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
      !(agreed?.made?.how === "automatic" && isSame(agreed[language], words)) &&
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
      if (!(await translateBeforeSaving(essay, missing)) && missing === "en") setAsking("alone");
      return;
    }
    if (!accepted) {
      const side = LANGUAGES.find((one) => isInWrongLanguage(essay, one));
      if (side) {
        setLanguage(side);
        setAsking("wrongLanguage");
        return;
      }
      const [changed, alsoChanged] = changedSides(essay);
      if (changed && alsoChanged) {
        setChoosing("bothChanged");
        return;
      }
      if (changed) {
        await updateBeforeSaving(essay, changed);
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
  const signOut = () => {
    if (hasChanges()) setAsking("signOut");
    else onSignOut();
  };

  const choose = (answer: ChoiceAnswer) => {
    setChoosing(null);
    const essay = current();
    if (answer === "keep") void save(true);
    else if (answer === "whole") void translateBeforeSaving(essay, language);
    else void updateBeforeSaving(essay, answer);
  };

  const PreviewIcon = preview ? Pencil : Eye;
  const SaveIcon = busy === "saving" ? LoaderCircle : blog ? Check : Send;
  const note = noteOn(language);
  const onNote = () => {
    if (note === "outdated") void update(current(), otherLanguage(language));
    else if (note === "updated" || note === "earlier") swapEarlier();
    else translateHere();
  };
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
        onSignOut={signOut}
      >
        <button
          type="button"
          className={buttonStyles("soft", "bar")}
          onClick={() => {
            setPreview(preview ? null : current());
          }}
        >
          <PreviewIcon aria-hidden="true" className={cn(BAR_ICON, "upto-1140:hidden")} />
          {preview ? "Edit" : "Preview"}
        </button>
        <button
          type="button"
          className={buttonStyles("solid", "bar")}
          disabled={busy !== null || making !== null}
          aria-busy={busy === "saving"}
          onClick={() => {
            void save();
          }}
        >
          <SaveIcon
            aria-hidden="true"
            className={cn(BAR_ICON, "upto-1140:hidden", busy === "saving" && "animate-spin")}
          />
          {busy === "saving" ? "Saving…" : blog ? "Save changes" : "Publish"}
        </button>
      </StudioBar>
      <StudioPaper>
        <div ref={top} className={cn(PAGE, "scroll-mt-[80px] upto-860:scroll-mt-[120px]")}>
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
                <TranslationNote state={note} side={language} translating={making !== null} onAction={onNote} />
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
      {choosing ? (
        <ChoiceDialog
          choice={choosing}
          side={language}
          onChoose={choose}
          onCancel={() => {
            setChoosing(null);
          }}
        />
      ) : null}
      {asking ? (
        <EditorDialog
          question={asking}
          side={language}
          saveAnyway={blog ? "Save anyway" : "Publish anyway"}
          onConfirm={() => {
            if (asking === "leave") onClose();
            else if (asking === "signOut") onSignOut();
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
