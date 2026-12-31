import { useMemo } from "react";
import { useLocation } from "react-router";
import { Bilingual } from "@/components/common/Bilingual";
import { buttonStyles } from "@/components/common/buttonStyles";
import { SampleTag } from "@/components/common/SampleTag";
import { SiteLink } from "@/components/common/SiteLink";
import { EssayArticle } from "@/components/essays/EssayArticle";
import { EssayCover, EssaySheet } from "@/components/essays/EssaySheet";
import { RelatedEssays } from "@/components/essays/RelatedEssays";
import { essaySlugOf, ROUTES } from "@/constants/routes";
import { ESSAY_PAGE } from "@/content/essayPages";
import { useClientValue } from "@/hooks/useClientValue";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { useEssay } from "@/hooks/useEssay";
import { useLanguage } from "@/hooks/useLanguage";
import { useToast } from "@/hooks/useToast";
import { essayMeta } from "@/routes/pageMeta";
import { copyText } from "@/services/fileExport";
import { whatsappShareUrl } from "@/services/whatsapp";
import type { Essay } from "@/types/essay";
import NotFoundPage from "./NotFoundPage";

export default function EssayPage() {
  const result = useEssay(essaySlugOf(useLocation().pathname));
  switch (result.status) {
    case "ready":
      return <EssayView essay={result.essay} />;
    case "missing":
      return <NotFoundPage />;
    case "loading":
      return <div aria-busy="true" className="min-h-screen bg-paper" />;
  }
}

function EssayView({ essay }: { readonly essay: Essay }) {
  const language = useLanguage();
  useDocumentHead(useMemo(() => essayMeta(essay, language), [essay, language]));

  return (
    <EssaySheet>
      <p className="mb-[22px] text-[0.95rem]">
        <SiteLink href={ROUTES.essays} className="font-semibold text-umber underline-offset-3">
          <Bilingual text={ESSAY_PAGE.back} />
        </SiteLink>
      </p>
      <EssayCover address={essay.cover} />
      {essay.sample ? <SampleTag text={ESSAY_PAGE.sample} onPaper className="mb-3.5" /> : null}
      <EssayArticle essay={essay} language="te" className="te-only" />
      <EssayArticle essay={essay} language="en" className="en-only" />
      <p className="mt-[38px] flex flex-wrap gap-3">
        <ShareLink title={essay.title[language] || essay.title.te} />
        <CopyLink />
      </p>
      <p className="mt-[26px] border-t border-ink-rule pt-4 text-[0.88rem] text-slate">
        <Bilingual text={ESSAY_PAGE.disclaimer} />
      </p>
      <RelatedEssays essay={essay} />
    </EssaySheet>
  );
}

const currentAddress = () => window.location.href.split("#")[0] ?? "";

function ShareLink({ title }: { readonly title: string }) {
  const address = useClientValue(currentAddress, "");
  return (
    <a
      href={address ? whatsappShareUrl(`${title}\n${address}`) : "https://wa.me/"}
      target="_blank"
      rel="noopener"
      className={buttonStyles("paper")}
    >
      <Bilingual text={ESSAY_PAGE.share} />
    </a>
  );
}

function CopyLink() {
  const showToast = useToast();
  const language = useLanguage();
  const copy = async () => {
    const copied = await copyText(currentAddress());
    showToast((copied ? ESSAY_PAGE.copied : ESSAY_PAGE.copyFailed)[language]);
  };
  return (
    <button
      type="button"
      className={buttonStyles("paper")}
      onClick={() => {
        void copy();
      }}
    >
      <Bilingual text={ESSAY_PAGE.copy} />
    </button>
  );
}
