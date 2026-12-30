import { EditorContent, useEditorState, type Editor } from "@tiptap/react";
import { useRef, useState, type SyntheticEvent } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { CONTROL } from "@/components/common/controlStyles";
import { Field } from "@/components/common/Field";
import { validity } from "@/components/common/fieldState";
import { EssayArticle } from "@/components/essays/EssayArticle";
import { EssayCover, EssaySheet } from "@/components/essays/EssaySheet";
import { SUBJECT_IDS, SUBJECT_NAMES } from "@/constants/subjects";
import { useEssayForm, useLeaveWarning, type EssayForm } from "@/hooks/useEssayForm";
import { useToast } from "@/hooks/useToast";
import { essayOfBlog } from "@/services/blogEssays";
import type { StudioApi } from "@/services/studioApi";
import type { Blog, BlogFields } from "@/types/blog";
import type { Language } from "@/types/content";
import { cn } from "@/utils/cn";
import { isEmptyNode, plainText } from "@/utils/essayDocument";
import { readingMinutes, slugify } from "@/utils/essayMarkup";
import { PICTURE_TYPES, shrinkPicture } from "@/utils/shrinkPicture";
import { ConfirmDialog } from "./ConfirmDialog";
import { CoverPicture } from "./CoverPicture";
import { EditorToolbar } from "./EditorToolbar";
import { BackButton } from "./EssayEditorPage";
import { Notice } from "./Notice";
import { StudioBar } from "./StudioBar";
import { documentOf, useTextEditor } from "./textEditor";

const LANGUAGES = [
  { code: "te", label: "తెలుగు", note: "original" },
  { code: "en", label: "English", note: "translation" },
] as const satisfies readonly { readonly code: Language; readonly label: string; readonly note: string }[];

const TITLE_MAX = 255;
const SUMMARY_MAX = 500;
const AUTHOR_MAX = 100;

type Problems = Partial<Record<"title" | "text" | "slug" | "published_on", string>>;

interface EssayEditorProps {
  /** Null for a new essay. */
  readonly blog: Blog | null;
  readonly startWithPreview: boolean;
  readonly api: StudioApi;
  readonly onClose: () => void;
}

function problemsOf(essay: BlogFields): Problems {
  return {
    ...(essay.title.trim() ? {} : { title: "Write the Telugu title." }),
    ...(isEmptyNode(essay.content) ? { text: "Write the essay in Telugu." } : {}),
    ...(slugify(essay.slug || essay.title_en)
      ? {}
      : { slug: "Write a page name in English letters, such as gold-and-chits." }),
    ...(essay.published_on ? {} : { published_on: "Choose the date." }),
  };
}

/** Writes or changes an essay in both languages, and publishes it. */
export function EssayEditor({ blog, startWithPreview, api, onClose }: EssayEditorProps) {
  const showToast = useToast();
  const { form, change, rememberAuthor } = useEssayForm(blog);
  const telugu = useTextEditor("te", blog?.content ?? null, "Essay in Telugu");
  const english = useTextEditor("en", blog?.content_en ?? null, "Essay in English");
  const current = (): BlogFields => {
    const translation = documentOf(english);
    return { ...form, content: documentOf(telugu), content_en: isEmptyNode(translation) ? null : translation };
  };

  const [language, setLanguage] = useState<Language>("te");
  /** The essay as it was when the preview was opened; null while editing. */
  const [preview, setPreview] = useState(() => (startWithPreview ? current() : null));
  const [saved] = useState(() => JSON.stringify(current()));
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState<"saving" | "cover" | Language | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const hasChanges = () => JSON.stringify(current()) !== saved;
  useLeaveWarning(hasChanges);

  // Shows the page again when the first word is typed, which takes the message about missing text away.
  useEditorState({ editor: telugu, selector: ({ editor }) => editor.isEmpty });
  const problems = checked ? problemsOf(current()) : {};

  const fail = (message: string) => {
    setProblem(message);
    top.current?.scrollIntoView({ block: "end" });
  };

  const upload = async (file: File, place: "cover" | Language, onDone: (address: string) => void) => {
    setBusy(place);
    setProblem(null);
    const answer = await api.upload(await shrinkPicture(file));
    setBusy(null);
    if (answer.ok) onDone(answer.data.url);
    else fail(`The picture was not added. ${answer.message}`);
  };

  const save = async () => {
    const essay = current();
    const found = Object.values(problemsOf(essay));
    setChecked(true);
    if (found.length > 0) {
      setPreview(null);
      if (!essay.title.trim() || isEmptyNode(essay.content)) setLanguage("te");
      fail(`Not published yet. ${found.join(" ")}`);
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

  const close = () => {
    if (hasChanges()) setLeaving(true);
    else onClose();
  };

  return (
    <>
      <StudioBar lead={<BackButton onClick={close} />}>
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
      <main>
        <div ref={top} className="mx-auto w-[min(1180px,100%-40px)] pt-7 pb-6">
          <h1 className="font-latin text-[1.7rem]">
            {preview ? "Preview" : blog ? "Edit the essay" : "Write a new essay"}
          </h1>
          {blog?.is_sample && !preview ? (
            <p className="mt-1 text-mist">This is a sample essay. Saving it here approves it.</p>
          ) : null}
          {problem ? (
            <div className="mt-4">
              <Notice message={problem} />
            </div>
          ) : null}
          <div role="group" aria-label="Language of the essay" className="mt-5 flex flex-wrap gap-2">
            {LANGUAGES.map(({ code, label, note }) => (
              <button
                key={code}
                type="button"
                aria-pressed={language === code}
                onClick={() => {
                  setLanguage(code);
                }}
                className="min-h-11 cursor-pointer rounded-[4px] border border-rule bg-transparent px-4 font-body text-[0.98rem] leading-none font-semibold text-ivory transition-[background,color] duration-180 hover:bg-glow aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:text-ink"
              >
                <span lang={code}>{label}</span> <span className="font-normal">({note})</span>
              </button>
            ))}
          </div>
        </div>
        {preview ? <EssayPreview essay={preview} language={language} /> : null}
        {/* Kept in the page during the preview, so the editors keep their place and what can be undone. */}
        <div hidden={preview !== null}>
          <div className="mx-auto grid w-[min(1180px,100%-40px)] grid-cols-[minmax(0,1fr)_320px] items-start gap-x-11 gap-y-9 pb-24 upto-1140:grid-cols-1">
            <div>
              <div hidden={language !== "te"}>
                <LanguageFields
                  language="te"
                  form={form}
                  change={change}
                  editor={telugu}
                  problems={problems}
                  uploading={busy === "te"}
                  onPicture={(file, onDone) => void upload(file, "te", onDone)}
                />
              </div>
              <div hidden={language !== "en"}>
                <LanguageFields
                  language="en"
                  form={form}
                  change={change}
                  editor={english}
                  problems={{}}
                  uploading={busy === "en"}
                  onPicture={(file, onDone) => void upload(file, "en", onDone)}
                />
              </div>
            </div>
            <aside aria-label="About the essay" className="grid gap-5">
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
              <Field id="topic" label="Subject">
                <select
                  id="topic"
                  className={CONTROL}
                  value={form.topic}
                  onChange={(event) => {
                    change({ topic: event.target.value });
                  }}
                >
                  <option value="">No subject</option>
                  {SUBJECT_IDS.map((id) => (
                    <option key={id} value={id}>
                      {SUBJECT_NAMES[id].en}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="published_on" label="Date" error={problems.published_on}>
                <input
                  id="published_on"
                  type="date"
                  className={CONTROL}
                  value={form.published_on}
                  onChange={(event) => {
                    change({ published_on: event.target.value });
                  }}
                  {...validity("published_on", problems.published_on)}
                />
              </Field>
              <Field id="author_name" label="Author in Telugu">
                <input
                  id="author_name"
                  lang="te"
                  className={CONTROL}
                  maxLength={AUTHOR_MAX}
                  value={form.author_name}
                  onChange={(event) => {
                    change({ author_name: event.target.value });
                  }}
                />
              </Field>
              <Field id="author_name_en" label="Author in English">
                <input
                  id="author_name_en"
                  className={CONTROL}
                  maxLength={AUTHOR_MAX}
                  value={form.author_name_en}
                  onChange={(event) => {
                    change({ author_name_en: event.target.value });
                  }}
                />
              </Field>
              <Field id="slug" label="Page name" hint="(in the web address)" error={problems.slug}>
                <input
                  id="slug"
                  className={CONTROL}
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="gold-and-chits"
                  value={form.slug}
                  onChange={(event) => {
                    change({ slug: event.target.value });
                  }}
                  {...validity("slug", problems.slug)}
                />
                <p className="mt-1.5 text-[0.88rem] leading-[1.5] text-mist">
                  {blog
                    ? "Links that people already shared stop working when this changes."
                    : "Filled in from the English title. Small letters, numbers and hyphens."}
                </p>
              </Field>
            </aside>
          </div>
        </div>
      </main>
      {leaving ? (
        <ConfirmDialog
          title="Leave without saving?"
          confirm="Leave without saving"
          cancel="Keep writing"
          onConfirm={onClose}
          onCancel={() => {
            setLeaving(false);
          }}
        >
          <p>What you changed since you opened this essay will be lost.</p>
        </ConfirmDialog>
      ) : null}
    </>
  );
}

interface LanguageFieldsProps {
  readonly language: Language;
  readonly form: EssayForm;
  readonly change: (changes: Partial<EssayForm>) => void;
  readonly editor: Editor;
  readonly problems: Problems;
  readonly uploading: boolean;
  readonly onPicture: (file: File, onDone: (address: string) => void) => void;
}

/** Title, text and summary in one language. */
function LanguageFields({ language, form, change, editor, problems, uploading, onPicture }: LanguageFieldsProps) {
  const names = language === "te" ? (["title", "excerpt"] as const) : (["title_en", "excerpt_en"] as const);
  const [title, excerpt] = names;
  const where = language === "te" ? "Telugu" : "English";
  const addPicture = (file: File) => {
    onPicture(file, (src) => {
      editor.chain().focus().setImage({ src, alt: "" }).run();
    });
  };
  /** A picture that was pasted or dropped on the text. Without this, the browser would leave the studio to show it. */
  const takePicture = (event: SyntheticEvent, data: DataTransfer) => {
    // Text copied from Word brings a picture of itself along.
    if (data.types.includes("text/plain")) return;
    const file = [...data.files].find(({ type }) => PICTURE_TYPES.some((known) => known === type));
    if (!file && data.files.length === 0) return;
    event.preventDefault();
    event.stopPropagation();
    if (file && !uploading) addPicture(file);
  };
  return (
    <div className="grid gap-6">
      <Field id={title} label={`Title in ${where}`} error={problems.title}>
        <input
          id={title}
          lang={language}
          className={cn(CONTROL, "text-[1.2rem] font-semibold")}
          maxLength={TITLE_MAX}
          value={form[title]}
          onChange={(event) => {
            change({ [title]: event.target.value });
          }}
          {...validity(title, problems.title)}
        />
      </Field>
      <div>
        <p className="mb-1.5 text-[0.95rem] font-semibold">Essay in {where}</p>
        <EditorToolbar editor={editor} uploading={uploading} onPicture={addPicture} />
        <EditorContent
          editor={editor}
          onPasteCapture={(event) => {
            takePicture(event, event.clipboardData);
          }}
          onDropCapture={(event) => {
            takePicture(event, event.dataTransfer);
          }}
          className={cn(
            "rounded-b-[6px] bg-paper text-ink [--tone-focus:var(--color-ink)] focus-within:shadow-[0_0_0_3px_rgba(242,185,59,.45)]",
            "[&_.ProseMirror-selectednode]:outline-3 [&_.ProseMirror-selectednode]:outline-offset-2 [&_.ProseMirror-selectednode]:outline-bronze",
            "[&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-slate [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
          )}
        />
        {problems.text ? <p className="mt-1.5 text-[0.92rem] text-alarm-soft">{problems.text}</p> : null}
      </div>
      <Field id={excerpt} label={`Short summary in ${where}`} hint="(left empty, the first lines are used)">
        <textarea
          id={excerpt}
          lang={language}
          rows={3}
          className={cn(CONTROL, "resize-y")}
          maxLength={SUMMARY_MAX}
          value={form[excerpt]}
          onChange={(event) => {
            change({ [excerpt]: event.target.value });
          }}
        />
      </Field>
    </div>
  );
}

/** The essay as readers will see it, with the changes that are not saved yet. */
function EssayPreview({ essay, language }: { readonly essay: BlogFields; readonly language: Language }) {
  const minutes = readingMinutes(plainText(essay.content));
  const shown = essayOfBlog({ ...essay, minutes, is_sample: false });
  return (
    <EssaySheet>
      <EssayCover address={shown.cover} />
      <EssayArticle essay={shown} language={language} />
    </EssaySheet>
  );
}
