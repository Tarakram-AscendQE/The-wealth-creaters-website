import { useRef, useState, type KeyboardEvent } from "react";

const STEPS: Readonly<Record<string, number>> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

/** Selection and arrow-key movement for a list of tabs. */
export function useTabs(count: number) {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  return {
    selected,
    tabProps: (index: number) => ({
      role: "tab" as const,
      "aria-selected": index === selected,
      tabIndex: index === selected ? 0 : -1,
      ref: (element: HTMLButtonElement | null) => {
        tabs.current[index] = element;
      },
      onClick: () => {
        setSelected(index);
      },
      onKeyDown: (event: KeyboardEvent) => {
        const step = STEPS[event.key];
        if (!step) return;
        event.preventDefault();
        const next = (index + step + count) % count;
        setSelected(next);
        tabs.current[next]?.focus();
      },
    }),
  };
}
