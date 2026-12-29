import { ROUTES } from "@/constants/routes";
import { GO_HOME, type MessageCopy } from "@/content/messagePages";
import { Bilingual } from "./Bilingual";
import { buttonStyles } from "./buttonStyles";
import { Container } from "./Container";
import { PageHeading } from "./PageHeading";
import { SiteLink } from "./SiteLink";

/** A page that only has something to say, with a way back to the home page. */
export function MessageSection({ copy }: { readonly copy: MessageCopy }) {
  return (
    <>
      <PageHeading title={copy.title} intro={copy.text} />
      <Container className="pb-band">
        <p className="mt-[26px]">
          <SiteLink href={ROUTES.home} className={buttonStyles()}>
            <Bilingual text={GO_HOME} />
          </SiteLink>
        </p>
      </Container>
    </>
  );
}
