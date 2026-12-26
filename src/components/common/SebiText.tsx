import { SEBI_LABEL, SEBI_URL } from "@/constants/site";

interface SebiTextProps {
  /** Copy in which {link} marks the place of the sebi.gov.in link. */
  readonly text: string;
  readonly linkClassName?: string;
}

export function SebiText({ text, linkClassName }: SebiTextProps) {
  const [before, after] = text.split("{link}");
  if (after === undefined) return text;
  return (
    <>
      {before}
      <a href={SEBI_URL} target="_blank" rel="noopener" className={linkClassName}>
        {SEBI_LABEL}
      </a>
      {after}
    </>
  );
}
