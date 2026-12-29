import { BilingualParagraph } from "@/components/common/Bilingual";
import { Column, Columns } from "@/components/common/Columns";
import { SHOWS } from "@/content/shows/shows";

/** The four formats, and when each is the one to pick. */
export function ShowFormats() {
  return (
    <Columns count={4} className="mt-6">
      {SHOWS.formats.map(({ name, summary, suits }) => (
        <Column key={name.en} title={name} size="large" text={summary}>
          <BilingualParagraph text={suits} className="mt-2.5 text-[0.98rem] text-haze" />
        </Column>
      ))}
    </Columns>
  );
}
