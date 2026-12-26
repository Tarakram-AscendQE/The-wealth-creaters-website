import { BilingualParagraph } from "@/components/common/Bilingual";
import { Column, Columns } from "@/components/common/Columns";
import { Section, SectionHeader } from "@/components/common/Section";
import { LIVE_COMMENTARY } from "@/content/shows/watching";
import type { Localized } from "@/types/content";

/** What live commentary says, beside what it never says. */
export function LiveCommentarySection() {
  const { title, intro, said, neverSaid } = LIVE_COMMENTARY;
  return (
    <Section>
      <SectionHeader title={title} intro={intro} />
      <Columns count={2} className="mt-9 gap-x-14">
        <Column title={said.title}>
          <Lines lines={said.lines} />
        </Column>
        <Column title={neverSaid.title} tone="warning">
          <Lines lines={neverSaid.lines} />
        </Column>
      </Columns>
    </Section>
  );
}

function Lines({ lines }: { readonly lines: readonly Localized[] }) {
  return (
    <ul>
      {lines.map((line) => (
        <li key={line.en} className="border-b border-rule py-3.5 last:border-0">
          <BilingualParagraph text={line} className="max-w-[56ch] text-haze" />
        </li>
      ))}
    </ul>
  );
}
