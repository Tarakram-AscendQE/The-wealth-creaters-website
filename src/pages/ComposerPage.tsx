import { ComposerForm } from "@/components/composer/ComposerForm";
import { ROUTES } from "@/constants/routes";
import { useClientValue } from "@/hooks/useClientValue";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { EMPTY_DRAFT, startDraft } from "@/hooks/useEssayComposer";
import { COMPOSER_META } from "@/routes/pageMeta";

/** The essay composer: a tool for the team, in English, not linked from the site. */
export default function ComposerPage() {
  useDocumentHead(COMPOSER_META);
  const inBrowser = useClientValue(() => true, false);

  return (
    <main className="mx-auto w-[min(980px,100%-40px)] pt-9 pb-[90px]">
      <p className="my-[1em]">
        {/* A full page load, which brings back the reader's own language. */}
        <a href={ROUTES.essays}>Back to Essays</a>
      </p>
      <h1 className="font-latin text-[clamp(1.9rem,4vw,2.6rem)]">Essay composer</h1>
      <ol className="mt-[18px] list-decimal pl-[22px] text-haze">
        <li className="my-1.5">
          Paste the Telugu essay and its English translation below, then press <b>Create the files</b>.
        </li>
        <li className="my-1.5">
          You get two files: the essay page, and an updated <b>posts.js</b> (the list of essays).
        </li>
        <li className="my-1.5">
          Upload both into the <b>blog</b> folder of the website, replacing the old posts.js. The essay is then live.
        </li>
      </ol>
      <p className="mt-1.5 text-[0.92rem] text-mist">
        {"Writing rules: leave a blank line between paragraphs. Start a line with "}
        <b>##</b>
        {" for a sub-heading and with "}
        <b>&gt;</b>
        {" for a pull-quote. Nothing typed here is sent anywhere; the files are made in your browser."}
      </p>
      {/* Today's date and the last author are known only in the browser. */}
      {inBrowser ? (
        <ComposerForm key="browser" initial={startDraft()} />
      ) : (
        <ComposerForm key="prerendered" initial={EMPTY_DRAFT} />
      )}
    </main>
  );
}
