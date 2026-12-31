import { Languages, LoaderCircle } from "lucide-react";
import { LANGUAGE_NAMES, otherLanguage } from "@/services/essayLanguages";
import type { Language } from "@/types/content";
import { cn } from "@/utils/cn";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు" },
] as const satisfies readonly { readonly code: Language; readonly label: string }[];

interface LanguageSwitchProps {
  readonly language: Language;
  readonly onChange: (language: Language) => void;
  /** The language that choosing it makes from the other one, which is shown on its button. */
  readonly makes: Language | null;
  /** The language that is being made. */
  readonly making: Language | null;
  readonly className?: string;
}

/** Which language of the essay is being written or previewed. In the bar, and on the paper where that is narrow. */
export function LanguageSwitch({ language, onChange, makes, making, className }: LanguageSwitchProps) {
  return (
    <div
      role="group"
      aria-label="Language of the essay"
      className={cn("w-fit gap-[3px] rounded-[4px] border-[1.5px] border-current/35 p-[2.5px]", className)}
    >
      {LANGUAGES.map(({ code, label }) => {
        const busy = making === code;
        const Icon = busy ? LoaderCircle : making === null && makes === code ? Languages : null;
        return (
          <button
            key={code}
            type="button"
            title={
              Icon ? `Translate the ${LANGUAGE_NAMES[otherLanguage(code)]} into ${LANGUAGE_NAMES[code]}` : undefined
            }
            aria-pressed={language === code}
            aria-busy={busy}
            disabled={making !== null}
            onClick={() => {
              onChange(code);
            }}
            className="inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-[2px] border-0 bg-transparent px-3.5 pt-[5px] font-body text-[0.95rem] leading-none font-semibold text-inherit transition-[background,color] duration-180 not-aria-pressed:hover:bg-glow disabled:cursor-default aria-pressed:bg-ivory aria-pressed:text-ink upto-860:min-h-9 upto-860:aria-pressed:bg-ink upto-860:aria-pressed:text-ivory"
          >
            {Icon ? <Icon aria-hidden="true" className={cn("-mt-[5px] size-[17px]", busy && "animate-spin")} /> : null}
            {busy ? "Translating…" : <span lang={code}>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
