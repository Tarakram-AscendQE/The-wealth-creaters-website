import { useEditorState, type JSONContent } from "@tiptap/react";
import { useRef, useState } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { EssayArticle } from "@/components/essays/EssayArticle";
import { EssayCover, EssaySheet } from "@/components/essays/EssaySheet";
import { useEssayForm, useLeaveWarning } from "@/hooks/useEssayForm";
import { useToast } from "@/hooks/useToast";
import { essayOfBlog } from "@/services/blogEssays";
import type { StudioApi } from "@/services/studioApi";
import type { Blog, BlogFields, EssayWords } from "@/types/blog";
import type { Language } from "@/types/content";
import { isEmptyNode, plainText } from "@/utils/essayDocument";
import { readingMinutes, slugify } from "@/utils/essayMarkup";
import { shrinkPicture } from "@/utils/shrinkPicture";
import { ConfirmDialog } from "./ConfirmDialog";
import { CoverPicture } from "./CoverPicture";
import { EditorToolbar } from "./EditorToolbar";
import { BackButton } from "./EssayEditorPage";
import { EssaySettings } from "./EssaySettings";
import { EssayWriting } from "./EssayWriting";
import { LanguageSwitch } from "./LanguageSwitch";
import { Notice } from "./Notice";
import { StudioBar } from "./StudioBar";
import { TranslationNote, type TranslationState } from "./TranslationNote";
import { documentOf, useTextEditor } from "./textEditor";

/** The column of the page: the settings on the left, the essay on the right. */
const PAGE = "mx-auto w-[min(924px,100%-40px)]";

type Problems = Partial<Record<"title" | "text" | "slug" | "published_on", string>>;

interface EssayEditorProps {
  /** Null for a new essay. */
  readonly blog: Blog | null;
  readonly startWithPreview: boolean;
  readonly api: StudioApi;
  readonly onClose: () => void;
}

/** The language that has to be complete: Telugu, or English for as long as there is no Telugu to go with it. */
function sourceOf(essay: BlogFields): Language {
  return essay.title.trim() || !isEmptyNode(essay.content) ? "te" : "en";
}

function problemsOf(essay: BlogFields): Problems {
  const [title, content, where] =
    sourceOf(essay) === "te"
      ? [essay.title, essay.content, "Telugu"]
      : [essay.title_en, essay.content_en ?? { type: "doc" }, "English"];
  return {
    ...(title.trim() ? {} : { title: `Write the title in ${where}.` }),
    ...(isEmptyNode(content) ? { text: `Write the essay in ${where}.` } : {}),
    ...(slugify(essay.slug || essay.title_en)
      ? {}
      : { slug: "Write a page name in English letters, such as gold-and-chits." }),
    ...(essay.published_on ? {} : { published_on: "Choose the date." }),
  };
}

/** The English words of an essay, which the Telugu is made from, and the Telugu ones. */
const englishOf = (essay: BlogFields): EssayWords => ({
  title: essay.title_en,
  excerpt: essay.excerpt_en,
  content: essay.content_en ?? { type: "doc", content: [] },
});
const teluguOf = ({ title, excerpt, content }: BlogFields): EssayWords => ({ title, excerpt, content });
const hasWords = ({ title, content }: EssayWords) => title.trim() !== "" || !isEmptyNode(content);

/** Which English text the Telugu goes with, and the Telugu as the translator gave it (null when a person wrote it). */
interface Translation {
  readonly from: string;
  readonly result: string | null;
}

/** Writes an essay in English, has it translated into Telugu, and publishes both. */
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
  const [busy, setBusy] = useState<"saving" | "translating" | "cover" | Language | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [asking, setAsking] = useState<"leave" | "replace" | "outdated" | null>(null);
  const [translation, setTranslation] = useState<Translation | null>(() =>
    blog?.content_en ? { from: JSON.stringify(englishOf(current())), result: null } : null,
  );
  const [moreSettings, setMoreSettings] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const editors = { te: telugu, en: english };

  const hasChanges = () => JSON.stringify(current()) !== saved;
  useLeaveWarning(hasChanges);

  // Shows the page again when the first word is typed, which takes the message about missing text away.
  useEditorState({ editor: telugu, selector: ({ editor }) => editor.isEmpty });
  useEditorState({ editor: english, selector: ({ editor }) => editor.isEmpty });
  const now = current();
  const problems = checked ? problemsOf(now) : {};
  const hasEnglish = hasWords(englishOf(now));
  const hasTelugu = hasWords(teluguOf(now));
  const outdated = (essay: BlogFields) =>
    translation !== null && essay.content_en !== null && translation.from !== JSON.stringify(englishOf(essay));
  const translating = busy === "translating";
  const translationState: TranslationState | null = !hasEnglish
    ? null
    : !hasTelugu
      ? "missing"
      : outdated(now)
        ? "outdated"
        : translation?.result
          ? "automatic"
          : null;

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

  /** Puts the Telugu translation of the English text in the place of the Telugu text. */
  const translate = async (): Promise<boolean> => {
    const words = englishOf(current());
    setAsking(null);
    setProblem(null);
    setBusy("translating");
    const answer = await api.translate(words);
    setBusy(null);
    setLanguage("te");
    if (!answer.ok) {
      // Telugu that is now written by hand goes with the English all the same.
      if (!hasTelugu) change({ written_in: "en" });
      fail(`The Telugu was not made. ${answer.message}`);
      return false;
    }
    const { title, excerpt, content } = answer.data;
    const changes = { title, excerpt, written_in: "en" } as const;
    change(changes);
    telugu.commands.setContent(content as JSONContent);
    const made = { ...changes, content: documentOf(telugu) };
    setTranslation({ from: JSON.stringify(words), result: JSON.stringify(teluguOf({ ...current(), ...made })) });
    setPreview((shown) => shown && { ...shown, ...made });
    return true;
  };

  const chooseLanguage = (next: Language) => {
    if (next === "te" && hasEnglish && !hasTelugu) void translate();
    else setLanguage(next);
  };

  const translateAgain = () => {
    const words = teluguOf(current());
    if (hasWords(words) && translation?.result !== JSON.stringify(words)) setAsking("replace");
    else void translate();
  };

  const save = async (accepted = false) => {
    const essay = current();
    const wrong = problemsOf(essay);
    const found = Object.values(wrong);
    setChecked(true);
    if (found.length > 0) {
      setPreview(null);
      if (wrong.title ?? wrong.text) setLanguage(sourceOf(essay));
      if (wrong.slug ?? wrong.published_on) setMoreSettings(true);
      fail(`Not published yet. ${found.join(" ")}`);
      return;
    }
    setAsking(null);
    if (sourceOf(essay) === "en") {
      // Nobody has seen the Telugu yet, so it is shown and not published.
      if (await translate()) showToast("This is the Telugu text. Read it through, and then press Publish again.");
      return;
    }
    if (!accepted && outdated(essay)) {
      setAsking("outdated");
      return;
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

  const stopAsking = () => {
    setAsking(null);
  };

  const close = () => {
    if (hasChanges()) setAsking("leave");
    else onClose();
  };

  const languageSwitch = {
    language,
    onChange: chooseLanguage,
    translates: hasEnglish && !hasTelugu,
    translating,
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
          disabled={busy !== null}
          aria-busy={busy === "saving"}
          onClick={() => {
            void save();
          }}
        >
          {busy === "saving" ? "Saving…" : blog ? "Save changes" : "Publish"}
        </button>
      </StudioBar>
      <main className="min-h-[calc(100dvh-69px)] bg-paper pt-px text-ink [color-scheme:light] [--tone-focus:var(--color-ink)] selection:bg-gold selection:text-ink">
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
              <div hidden={language !== "te"}>
                {translationState ? (
                  <TranslationNote state={translationState} translating={translating} onTranslate={translateAgain} />
                ) : null}
                <EssayWriting
                  language="te"
                  title={form.title}
                  onTitle={(title) => {
                    change({ title });
                  }}
                  editor={telugu}
                  problems={sourceOf(now) === "te" ? problems : {}}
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
                  problems={sourceOf(now) === "en" ? problems : {}}
                  uploading={busy === "en"}
                  onPicture={(file) => {
                    addPicture("en", file);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
      <p role="status" className="sr-only">
        {translating ? "Translating into Telugu…" : ""}
      </p>
      {asking === "leave" ? (
        <ConfirmDialog
          title="Leave without saving?"
          confirm="Leave without saving"
          cancel="Keep writing"
          onConfirm={onClose}
          onCancel={stopAsking}
        >
          <p>What you changed since you opened this essay will be lost.</p>
        </ConfirmDialog>
      ) : null}
      {asking === "replace" ? (
        <ConfirmDialog
          title="Replace the Telugu text?"
          confirm="Replace it"
          cancel="Keep it"
          onConfirm={() => void translate()}
          onCancel={stopAsking}
        >
          <p>A new translation takes the place of the Telugu title, text and summary, with the corrections in them.</p>
        </ConfirmDialog>
      ) : null}
      {asking === "outdated" ? (
        <ConfirmDialog
          title="The English has changed"
          confirm={blog ? "Save anyway" : "Publish anyway"}
          cancel="Check the Telugu"
          onConfirm={() => void save(true)}
          onCancel={() => {
            stopAsking();
            setLanguage("te");
          }}
        >
          <p>The Telugu was made from the earlier English, so the two may now say different things.</p>
        </ConfirmDialog>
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
