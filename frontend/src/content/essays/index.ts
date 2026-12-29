/**
 * Every essay kept with the site's source, one JSON file each. Used only when pages are written;
 * the browser reads the published list and each essay's own page instead (services/essays.ts).
 */
import { newestFirst, readEssay } from "@/services/essays";
import type { Essay } from "@/types/essay";

const files = import.meta.glob<unknown>("./*.json", { eager: true, import: "default" });

const essays = Object.entries(files).map(([file, data]): Essay => {
  const essay = readEssay(data);
  if (!essay || file !== `./${essay.slug}.json`) {
    throw new Error(`src/content/essays/${file.slice(2)} is not a valid essay, or its name is not its slug.`);
  }
  return essay;
});

export const ESSAYS: readonly Essay[] = newestFirst(essays);
