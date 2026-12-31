import { useState } from "react";
import { Bilingual } from "@/components/common/Bilingual";
import { buttonStyles } from "@/components/common/buttonStyles";
import { Section, SectionHeader } from "@/components/common/Section";
import { SebiText } from "@/components/common/SebiText";
import { SECTIONS } from "@/constants/routes";
import { SCAM_CHECK } from "@/content/pledge/scamCheck";
import { useLanguage } from "@/hooks/useLanguage";
import { whatsappShareUrl } from "@/services/whatsapp";
import type { Language } from "@/types/content";
import { cn } from "@/utils/cn";

export function ScamCheckSection() {
  const [ticked, setTicked] = useState<ReadonlySet<number>>(new Set());

  const toggle = (index: number) => {
    setTicked((current) => {
      const next = new Set(current);
      if (!next.delete(index)) next.add(index);
      return next;
    });
  };

  return (
    <Section id={SECTIONS.scamCheck}>
      <SectionHeader title={SCAM_CHECK.title} intro={SCAM_CHECK.intro} />
      <div className="mt-[34px] grid grid-cols-[7fr_5fr] items-start gap-[clamp(24px,4vw,56px)] upto-860:grid-cols-1">
        <div className="border-t border-rule">
          {SCAM_CHECK.signs.map((sign, index) => (
            <label
              key={sign.en}
              htmlFor={`sign-${index}`}
              className="grid cursor-pointer grid-cols-[26px_1fr] items-start gap-3 border-b border-rule px-1 py-3.5"
            >
              <input
                type="checkbox"
                id={`sign-${index}`}
                checked={ticked.has(index)}
                onChange={() => {
                  toggle(index);
                }}
                className="mt-[5px] size-[22px] accent-alarm"
              />
              <span>
                <Bilingual text={sign} />
              </span>
            </label>
          ))}
        </div>
        <Verdict count={ticked.size} />
      </div>
    </Section>
  );
}

function Verdict({ count }: { readonly count: number }) {
  const language = useLanguage();
  const warning = count > 0;
  const { signCount, verdict, share, shareText } = SCAM_CHECK;
  return (
    <div
      aria-live="polite"
      className={cn(
        "sticky top-[92px] rounded-[6px] border p-[clamp(22px,3.2vw,34px)] upto-860:static",
        warning ? "border-alarm bg-alarm-deep" : "border-rule bg-indigo",
      )}
    >
      <div
        className={cn(
          "font-latin text-[3.6rem] leading-none font-bold tabular-nums",
          warning ? "text-alarm-soft" : "text-sun",
        )}
      >
        {count}
      </div>
      <h3 className="mt-2 text-[1.3rem]">{(count === 1 ? signCount.one : signCount.other)[language]}</h3>
      <p className="mt-2 text-haze">{(warning ? verdict.warning : verdict.clear)[language]}</p>
      <WhereToCheck language="te" />
      <WhereToCheck language="en" />
      <a
        href={whatsappShareUrl(shareText[language])}
        target="_blank"
        rel="noopener"
        className={buttonStyles("outline", "default", "w-full justify-center")}
      >
        <Bilingual text={share} />
      </a>
    </div>
  );
}

function WhereToCheck({ language }: { readonly language: Language }) {
  return (
    <ul lang={language} className={cn(language === "te" ? "te-only" : "en-only", "mt-4 mb-5 list-disc pl-5 text-haze")}>
      {SCAM_CHECK.checks.map((check) => (
        <li key={check.en} className="my-1.5">
          <SebiText text={check[language]} />
        </li>
      ))}
    </ul>
  );
}
