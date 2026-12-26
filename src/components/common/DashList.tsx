import type { Localized } from "@/types/content";
import { cn } from "@/utils/cn";
import { Bilingual } from "./Bilingual";

interface DashListProps {
  readonly items: readonly Localized[];
  readonly className?: string;
}

/** A list with a short gold line in front of each item. */
export function DashList({ items, className }: DashListProps) {
  return (
    <ul className={cn("grid gap-y-2", className)}>
      {items.map((item) => (
        <li
          key={item.en}
          className="relative pl-4 before:absolute before:top-[.86em] before:left-0 before:h-0.5 before:w-2 before:bg-gold before:content-[''] lang-en:before:top-[.76em]"
        >
          <Bilingual text={item} />
        </li>
      ))}
    </ul>
  );
}
