import { useState } from "react";
import { Bilingual, BilingualParagraph } from "@/components/common/Bilingual";
import { Column, Columns } from "@/components/common/Columns";
import { Section, SectionHeader } from "@/components/common/Section";
import { SECTIONS } from "@/constants/routes";
import { COMPOUNDING } from "@/content/start/compounding";
import { useLanguage } from "@/hooks/useLanguage";
import type { Localized } from "@/types/content";
import { cn } from "@/utils/cn";
import { inRupees, projectSavings } from "@/utils/compounding";

/** Assumed yearly growth, in percent. */
const RATES = [6, 8, 10, 12] as const;

const LABEL = "mt-[22px] flex justify-between gap-3 font-semibold";

export function CompoundingSection() {
  const language = useLanguage();
  const [monthly, setMonthly] = useState(5000);
  const [years, setYears] = useState(15);
  const [rate, setRate] = useState<number>(10);

  const { total, deposited, growth } = projectSavings({ monthly, years, rate });
  const { units } = COMPOUNDING;

  return (
    <Section id={SECTIONS.compounding}>
      <SectionHeader title={COMPOUNDING.title} intro={COMPOUNDING.intro} />
      <div className="mt-9 grid grid-cols-[5fr_6fr] items-start gap-[clamp(28px,5vw,72px)] upto-860:grid-cols-1">
        <div>
          <Slider
            id="monthly-saving"
            label={COMPOUNDING.monthly}
            shown={`₹${monthly.toLocaleString("en-IN")}`}
            min={500}
            max={50000}
            step={500}
            value={monthly}
            onChange={setMonthly}
          />
          <Slider
            id="saving-years"
            label={COMPOUNDING.years}
            shown={`${years} ${(years === 1 ? units.year : units.years)[language]}`}
            min={1}
            max={30}
            step={1}
            value={years}
            onChange={setYears}
          />
          <div id="growth-rate-label" className={LABEL}>
            <span>
              <Bilingual text={COMPOUNDING.rate} />
            </span>
          </div>
          <div role="group" aria-labelledby="growth-rate-label" className="mt-2.5 flex flex-wrap gap-2">
            {RATES.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === rate}
                onClick={() => {
                  setRate(option);
                }}
                className="cursor-pointer rounded-[4px] border-[1.5px] border-rule bg-transparent px-4 py-[11px] font-body text-[1rem] leading-none font-semibold text-ivory tabular-nums aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:text-ink"
              >
                {`${option}%`}
              </button>
            ))}
          </div>
        </div>
        <div aria-live="polite" className="rounded-[6px] border border-rule bg-indigo p-[clamp(22px,3.4vw,38px)]">
          <div>
            <Bilingual text={COMPOUNDING.result} />
          </div>
          <div className="mt-1 mb-5 font-latin text-[clamp(2.2rem,5.4vw,3.6rem)] leading-[1.15] font-bold text-sun tabular-nums">
            <Rupees amount={total} unitClassName="ml-[.2em] text-[.5em]" />
          </div>
          <div aria-hidden="true" className="flex h-[22px] overflow-hidden rounded-[3px] bg-track">
            <Share of={deposited} total={total} className="bg-deposit" />
            <Share of={growth} total={total} className="bg-gold" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3.5 text-[0.97rem]">
            <Part label={COMPOUNDING.put} amount={deposited} swatchClassName="before:bg-deposit" />
            <Part label={COMPOUNDING.growth} amount={growth} swatchClassName="before:bg-gold" />
          </div>
          <BilingualParagraph text={COMPOUNDING.note} className="mt-[18px] text-[0.88rem] text-mist" />
        </div>
      </div>
      <h3 className="mt-14 text-[1.4rem]">
        <Bilingual text={COMPOUNDING.reading.title} />
      </h3>
      <Columns count={4} className="mt-6">
        {COMPOUNDING.reading.items.map((item) => (
          <Column key={item.title.en} {...item} />
        ))}
      </Columns>
    </Section>
  );
}

interface SliderProps {
  readonly id: string;
  readonly label: Localized;
  /** The value as the visitor reads it. */
  readonly shown: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly value: number;
  readonly onChange: (value: number) => void;
}

function Slider({ id, label, shown, onChange, ...range }: SliderProps) {
  return (
    <>
      <label htmlFor={id} className={LABEL}>
        <span>
          <Bilingual text={label} />
        </span>
        <output htmlFor={id} className="text-sun tabular-nums">
          {shown}
        </output>
      </label>
      <input
        type="range"
        id={id}
        {...range}
        onChange={(event) => {
          onChange(event.target.valueAsNumber);
        }}
        className="mx-0 mt-2 mb-0 h-7 w-full accent-gold"
      />
    </>
  );
}

/** An amount in Indian style, with the rupee sign in the body font, which draws it best. */
function Rupees({ amount, unitClassName }: { readonly amount: number; readonly unitClassName?: string }) {
  const language = useLanguage();
  const { value, unit } = inRupees(amount);
  return (
    <>
      <i className="mr-[.06em] font-body text-[.82em] leading-none font-semibold not-italic">₹</i>
      {value}
      {unit ? (
        <span className={cn("font-display font-bold", unitClassName)}>{` ${COMPOUNDING.units[unit][language]}`}</span>
      ) : null}
    </>
  );
}

function Share({ of, total, className }: { readonly of: number; readonly total: number; readonly className: string }) {
  return (
    <i
      className={cn("block h-full transition-[width] duration-350", className)}
      style={{ width: `${((of / total) * 100).toFixed(1)}%` }}
    />
  );
}

interface PartProps {
  readonly label: Localized;
  readonly amount: number;
  readonly swatchClassName: string;
}

function Part({ label, amount, swatchClassName }: PartProps) {
  return (
    <div>
      <span
        className={cn(
          "before:mr-2 before:inline-block before:size-2.5 before:rounded-[2px] before:content-['']",
          swatchClassName,
        )}
      >
        <Bilingual text={label} />
      </span>
      <b className="block text-[1.2rem] tabular-nums">
        <Rupees amount={amount} />
      </b>
    </div>
  );
}
