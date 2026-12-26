import { Fragment } from "react";
import { Bilingual, BilingualParagraph } from "@/components/common/Bilingual";
import { contactItems } from "@/components/common/ContactDetails";
import { Container } from "@/components/common/Container";
import { SampleTag } from "@/components/common/SampleTag";
import { SiteLink } from "@/components/common/SiteLink";
import { LAUNCH_HASH } from "@/constants/routes";
import { SITE_DOMAIN, SITE_NAME, SITE_NAME_TE } from "@/constants/site";
import { CONTACT_PLACEHOLDER, LEGAL_NOTE, WATCH_LAUNCH_FILM } from "@/content/site";
import { useClientValue } from "@/hooks/useClientValue";
import { useSectionHref } from "@/hooks/useSectionHref";
import { useSiteConfig } from "@/hooks/useSiteConfig";

const currentYear = () => new Date().getFullYear();

const LINE = "mb-2.5 max-w-[80ch]";

export function Footer() {
  const contact = contactItems(useSiteConfig().contact);
  const year = useClientValue(currentYear, import.meta.env.BUILD_YEAR);
  const sectionHref = useSectionHref();

  return (
    <footer className="border-t border-rule bg-night pt-10 pb-[110px] text-[0.9rem] text-mist">
      <Container className="grid grid-cols-[4fr_7fr] gap-x-14 gap-y-7 upto-860:grid-cols-1">
        <div>
          <b className="block font-latin text-[1.3rem] leading-[1.2] font-bold text-ivory">{SITE_NAME}</b>
          <span className="mt-1 mb-3 block text-[1.05rem] font-semibold text-gold" lang="te">
            {SITE_NAME_TE}
          </span>
          <p className={LINE}>{SITE_DOMAIN}</p>
          {contact.length ? (
            <p className={LINE}>
              {contact.map((item, index) => (
                <Fragment key={index}>
                  {index > 0 ? <br /> : null}
                  {item}
                </Fragment>
              ))}
            </p>
          ) : (
            <SampleTag text={CONTACT_PLACEHOLDER.footer} className={LINE} />
          )}
          <p className={LINE}>
            <SiteLink href={sectionHref(LAUNCH_HASH.film)}>
              <Bilingual text={WATCH_LAUNCH_FILM} />
            </SiteLink>
          </p>
          <p className={LINE}>{`© ${year} ${SITE_NAME}`}</p>
        </div>
        <div>
          {LEGAL_NOTE.map((note) => (
            <BilingualParagraph key={note.en} text={note} className={LINE} />
          ))}
        </div>
      </Container>
    </footer>
  );
}
