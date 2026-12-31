import { Search, X } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";
import { cn } from "@/utils/cn";

interface SearchBoxProps {
  readonly value: string;
  readonly onChange: (typed: string) => void;
  /** For screen readers. */
  readonly label: ReactNode;
  readonly clearLabel: ReactNode;
  readonly placeholder: string;
  readonly className?: string;
}

/** Searches while the words are typed. On the paper surface. */
export function SearchBox({ value, onChange, label, clearLabel, placeholder, className }: SearchBoxProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  return (
    <div role="search" className={cn("relative max-w-full upto-700:w-full", className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-[calc(50%-2px)] left-3.5 size-[18px] -translate-y-1/2 text-slate"
      />
      <input
        ref={input}
        id={id}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        className="h-11 w-full rounded-[7px] border border-slate/60 bg-ivory pr-11 pl-[42px] font-body text-[1rem] leading-none text-ink caret-bronze placeholder:text-slate placeholder:opacity-100 focus:border-ink"
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            onChange("");
            input.current?.focus();
          }}
          className="absolute top-0 right-0 grid size-11 cursor-pointer place-items-center border-0 bg-transparent text-slate hover:text-ink"
        >
          <X aria-hidden="true" className="size-[18px]" />
          <span className="sr-only">{clearLabel}</span>
        </button>
      ) : null}
    </div>
  );
}
