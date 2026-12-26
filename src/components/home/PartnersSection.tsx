import { Fragment } from "react";
import { Bilingual, BilingualParagraph } from "@/components/common/Bilingual";
import { contactItems } from "@/components/common/ContactDetails";
import { SampleTag } from "@/components/common/SampleTag";
import { Section, SectionHeader } from "@/components/common/Section";
import { SECTIONS } from "@/constants/routes";
import { PARTNERS } from "@/content/home/partners";
import { CONTACT_PLACEHOLDER } from "@/content/site";
import { useSiteConfig } from "@/hooks/useSiteConfig";

/** "Work with us", with the first two contact details from config.js. */
export function PartnersSection() {
  const { contact } = useSiteConfig();
  const items = contactItems(contact, "font-semibold text-gold underline-offset-3").slice(0, 2);
  return (
    <Section id={SECTIONS.partners}>
      <SectionHeader title={PARTNERS.title} />
      <div className="mt-[30px] mb-4 grid grid-cols-3 gap-7 upto-860:grid-cols-1">
        {PARTNERS.groups.map(({ title, text }) => (
          <div key={title.en}>
            <h3 className="border-t-2 border-gold pt-3.5 text-[1.22rem]">
              <Bilingual text={title} />
            </h3>
            <BilingualParagraph text={text} className="mt-2 text-[0.98rem] text-mist" />
          </div>
        ))}
      </div>
      <p>
        {items.length ? (
          items.map((item, index) => (
            <Fragment key={index}>
              {index > 0 ? " \u00a0·\u00a0 " : null}
              {item}
            </Fragment>
          ))
        ) : (
          <SampleTag text={CONTACT_PLACEHOLDER.partners} />
        )}
      </p>
    </Section>
  );
}
