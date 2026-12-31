import type { PageLinksContent } from "@/types/content";
import { Bilingual, BilingualParagraph } from "./Bilingual";
import { Section, SectionHeader } from "./Section";
import { SiteLink } from "./SiteLink";

/** Pages to go to from here, each with what is on it. The whole row is the link. */
export function PageLinks({ title, links }: PageLinksContent) {
  return (
    <Section className="bg-[linear-gradient(180deg,#091848,#050f2e)]">
      <SectionHeader title={title} />
      <ul className="mt-9 border-t border-rule">
        {links.map(({ href, name, text }) => (
          <li
            key={href}
            className="relative grid grid-cols-[4fr_7fr] items-baseline gap-x-10 gap-y-1.5 border-b border-rule px-3.5 py-[22px] transition-[background] duration-180 hover:bg-glow upto-860:grid-cols-1 upto-860:px-0 upto-860:py-5"
          >
            <h3 className="text-[clamp(1.35rem,2.2vw,1.7rem)] text-sun">
              <SiteLink href={href} className="no-underline after:absolute after:inset-0 after:content-['']">
                <Bilingual text={name} />
              </SiteLink>
            </h3>
            <BilingualParagraph text={text} className="max-w-[62ch] text-haze" />
          </li>
        ))}
      </ul>
    </Section>
  );
}
