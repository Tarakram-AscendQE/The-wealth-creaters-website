import { ChevronDown } from "lucide-react";
import { PAPER_CONTROL } from "@/components/common/controlStyles";
import { Field } from "@/components/common/Field";
import { validity } from "@/components/common/fieldState";
import { SUBJECT_NAMES, type SubjectId } from "@/constants/subjects";
import type { EssayForm } from "@/hooks/useEssayForm";
import type { Language } from "@/types/content";
import { cn } from "@/utils/cn";

const AUTHOR_MAX = 100;
const SUMMARY_MAX = 500;
// Keep the settings UI in place while it is hidden from the editor.
const SHOW_MORE_SETTINGS = false;
const EDITOR_SUBJECT_IDS: readonly SubjectId[] = [
  "stock-markets",
  "real-estate",
  // "personal-finance",
  // "careers",
];

interface EssaySettingsProps {
  readonly form: EssayForm;
  readonly change: (changes: Partial<EssayForm>) => void;
  /** The language being written: the summary is shown in the same one. */
  readonly language: Language;
  readonly problems: { readonly slug?: string; readonly published_on?: string };
  /** Said above the settings, such as that this is a sample. */
  readonly note: string | null;
  /** Whether people may already have links to this essay. */
  readonly published: boolean;
  /** Whether the settings that fill themselves in are shown. */
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}

/** Everything about the essay that is not on its page as text: the card beside the writing. */
export function EssaySettings({
  form,
  change,
  language,
  problems,
  note,
  published,
  open,
  onOpenChange,
}: EssaySettingsProps) {
  const [excerpt, where] = language === "te" ? (["excerpt", "Telugu"] as const) : (["excerpt_en", "English"] as const);
  return (
    <aside
      aria-labelledby="settings-heading"
      className="sticky top-[80px] max-h-[calc(100dvh-96px)] [scrollbar-width:thin] [scrollbar-color:var(--color-bronze)_transparent] overflow-y-auto rounded-[10px] border border-ink-rule bg-ivory p-[25px] upto-860:static upto-860:max-h-none"
    >
      <h2
        id="settings-heading"
        className="font-body text-[0.92rem] leading-[1.4] font-normal tracking-normal text-slate"
      >
        Essay settings
      </h2>
      {note ? <p className="mt-2 text-[0.92rem] leading-[1.5]">{note}</p> : null}
      <Field id="topic" label="Subject" hint="(optional)" tone="paper" className="mt-3">
        <select
          id="topic"
          className={cn(PAPER_CONTROL, "cursor-pointer")}
          value={form.topic}
          onChange={(event) => {
            change({ topic: event.target.value });
          }}
        >
          <option value="">No subject</option>
          {EDITOR_SUBJECT_IDS.map((id) => (
            <option key={id} value={id}>
              {SUBJECT_NAMES[id].en}
            </option>
          ))}
        </select>
      </Field>
      {SHOW_MORE_SETTINGS && (
      <details
        className="group mt-5 border-t border-ink-rule pt-3"
        open={open}
        onToggle={(event) => {
          onOpenChange(event.currentTarget.open);
        }}
      >
        <summary className="flex min-h-9 cursor-pointer list-none items-center justify-between gap-2 text-[0.95rem] font-semibold [&::-webkit-details-marker]:hidden">
          More settings
          <ChevronDown
            aria-hidden="true"
            className="-mt-1 size-[18px] text-bronze transition-transform duration-180 group-open:rotate-180"
          />
        </summary>
        <div className="mt-1.5 grid gap-3.5">
         
          <Field id="published_on" label="Date" tone="paper" error={problems.published_on}>
            <input
              id="published_on"
              type="date"
              className={PAPER_CONTROL}
              value={form.published_on}
              onChange={(event) => {
                change({ published_on: event.target.value });
              }}
              {...validity("published_on", problems.published_on)}
            />
          </Field>
          <Field id="author_name" label="Author in Telugu" tone="paper">
            <input
              id="author_name"
              lang="te"
              className={PAPER_CONTROL}
              maxLength={AUTHOR_MAX}
              value={form.author_name}
              onChange={(event) => {
                change({ author_name: event.target.value });
              }}
            />
          </Field>
          <Field id="author_name_en" label="Author in English" tone="paper">
            <input
              id="author_name_en"
              className={PAPER_CONTROL}
              maxLength={AUTHOR_MAX}
              value={form.author_name_en}
              onChange={(event) => {
                change({ author_name_en: event.target.value });
              }}
            />
          </Field>
          <Field id="slug" label="Page name" hint="(in the web address)" tone="paper" error={problems.slug}>
            <input
              id="slug"
              className={PAPER_CONTROL}
              autoCapitalize="none"
              spellCheck={false}
              placeholder="gold-and-chits"
              value={form.slug}
              onChange={(event) => {
                change({ slug: event.target.value });
              }}
              {...validity("slug", problems.slug)}
            />
            <p className="mt-1.5 text-[0.86rem] leading-[1.45] text-slate">
              {published
                ? "Links that people already shared stop working when this changes."
                : "Filled in from the English title."}
            </p>
          </Field>
          <Field
            id={excerpt}
            label={`Short summary in ${where}`}
            hint="(left empty, the first lines are used)"
            tone="paper"
          >
            <textarea
              id={excerpt}
              lang={language}
              rows={3}
              className={cn(PAPER_CONTROL, "block resize-y")}
              maxLength={SUMMARY_MAX}
              value={form[excerpt]}
              onChange={(event) => {
                change({ [excerpt]: event.target.value });
              }}
            />
          </Field>
        </div>
      </details>
      )}
    </aside>
  );
}
