import { useLanguage } from "@/hooks/useLanguage";
import { setLanguage } from "@/services/language";
import type { Language } from "@/types/content";
import { cn } from "@/utils/cn";

const LANGUAGES: readonly { readonly code: Language; readonly label: string }[] = [
  { code: "te", label: "తెలుగు" },
  { code: "en", label: "English" },
];

interface LanguageSwitchProps {
  /** The smaller switch in the corner of the countdown and launch film. */
  readonly compact?: boolean;
  readonly className?: string;
}

export function LanguageSwitch({ compact = false, className }: LanguageSwitchProps) {
  const current = useLanguage();
  return (
    <div
      role="group"
      aria-label="Language"
      className={cn("flex overflow-hidden rounded-[4px] border border-rule", className)}
    >
      {LANGUAGES.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={current === code}
          onClick={() => {
            setLanguage(code);
          }}
          className={cn(
            "cursor-pointer border-0 bg-transparent font-body leading-none font-semibold text-mist aria-pressed:bg-gold aria-pressed:text-ink",
            compact ? "px-2.5 py-2 text-[0.82rem]" : "px-3 py-2.5 text-[0.88rem]",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
