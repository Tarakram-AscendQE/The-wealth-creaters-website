import { Search, X } from "lucide-react";
import { useId, useRef } from "react";
import { Bilingual } from "@/components/common/Bilingual";
import { ESSAY_SEARCH } from "@/content/essayPages";
import { useLanguage } from "@/hooks/useLanguage";

interface EssaySearchProps {
  readonly value: string;
  readonly onChange: (typed: string) => void;
}

export function EssaySearch({ value, onChange }: EssaySearchProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const language = useLanguage();
  return (
    <div role="search" className="relative w-[300px] max-w-full upto-700:w-full">
      <label htmlFor={id} className="sr-only">
        <Bilingual text={ESSAY_SEARCH.label} />
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-[calc(50%-2px)] left-3.5 size-[18px] -translate-y-1/2 text-mist"
      />
      <input
        ref={input}
        id={id}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        placeholder={ESSAY_SEARCH.label[language]}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        className="h-11 w-full rounded-[4px] border-[1.5px] border-field-line bg-field pr-11 pl-[42px] font-body text-[1rem] leading-none text-ivory placeholder:text-mist focus:border-gold"
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            onChange("");
            input.current?.focus();
          }}
          className="absolute top-0 right-0 grid size-11 cursor-pointer place-items-center border-0 bg-transparent text-mist hover:text-ivory"
        >
          <X aria-hidden="true" className="size-[18px]" />
          <span className="sr-only">
            <Bilingual text={ESSAY_SEARCH.clear} />
          </span>
        </button>
      ) : null}
    </div>
  );
}
