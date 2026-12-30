import { Languages, LoaderCircle } from "lucide-react";
import type { Language } from "@/types/content";
import { cn } from "@/utils/cn";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు" },
] as const satisfies readonly { readonly code: Language; readonly label: string }[];

interface LanguageSwitchProps {
  readonly language: Language;
  readonly onChange: (language: Language) => void;
  /** Whether choosing Telugu translates the English text, which is shown on the button. */
  readonly translates: boolean;
  readonly translating: boolean;
  readonly className?: string;
}

/** Which language of the essay is being written or previewed. Takes the colour of the text around it. */
export function LanguageSwitch({ language, onChange, translates, translating, className }: LanguageSwitchProps) {
  return (
    <div
      role="group"
      aria-label="Language of the essay"
      className={cn("w-fit gap-1 rounded-[7px] border border-current/35 p-[3px]", className)}
    >
      {LANGUAGES.map(({ code, label }) => {
        const Icon = code !== "te" ? null : translating ? LoaderCircle : translates ? Languages : null;
        return (
          <button
            key={code}
            type="button"
            title={Icon ? "Translate the English into Telugu" : undefined}
            aria-pressed={language === code}
            aria-busy={code === "te" && translating}
            disabled={translating}
            onClick={() => {
              onChange(code);
            }}
            className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[4px] border-0 bg-transparent px-3.5 font-body text-[0.95rem] leading-none font-semibold text-inherit transition-[background,color] duration-180 hover:bg-glow disabled:cursor-default aria-pressed:bg-gold aria-pressed:text-ink"
          >
            {Icon ? (
              <Icon aria-hidden="true" className={cn("-mt-1 size-[17px]", translating && "animate-spin")} />
            ) : null}
            {code === "te" && translating ? "Translating…" : <span lang={code}>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
