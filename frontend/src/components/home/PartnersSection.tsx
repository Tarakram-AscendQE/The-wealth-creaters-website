import { Fragment } from "react";
import { Column, Columns } from "@/components/common/Columns";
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
      <Columns count={3} className="mt-[30px] mb-4">
        {PARTNERS.groups.map((group) => (
          <Column key={group.title.en} {...group} />
        ))}
      </Columns>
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
