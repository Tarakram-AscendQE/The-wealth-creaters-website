import { useRef, type ReactNode, type RefObject } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { TEXT_BOX } from "@/components/common/controlStyles";
import type { EssayFiles } from "@/services/composer";
import { copyFrom, downloadText } from "@/services/fileExport";
import { cn } from "@/utils/cn";
import { ComposerPreview } from "./ComposerPreview";
import { HEADING } from "./styles";

interface ComposerResultProps {
  readonly files: EssayFiles;
  readonly onMessage: (message: string) => void;
  readonly ref: RefObject<HTMLElement | null>;
}

const FILE_NAME = "font-body text-[1.1rem] leading-[1.3] font-semibold text-sun";

export function ComposerResult({ files, onMessage, ref }: ComposerResultProps) {
  const folder = <b className={FILE_NAME}>blog</b>;
  return (
    <section ref={ref}>
      <h2 className={HEADING}>Your two files</h2>
      <FileCard
        name={files.pageName}
        content={files.page}
        contentLabel="Essay page contents"
        downloadLabel="Download the essay page"
        onMessage={onMessage}
      >
        The essay page. Upload it into the {folder} folder.
      </FileCard>
      <FileCard
        name="posts.js"
        content={files.posts}
        contentLabel="posts.js contents"
        downloadLabel="Download posts.js"
        onMessage={onMessage}
      >
        The updated list of essays. Upload it into the {folder} folder, replacing the existing posts.js.
      </FileCard>
      <h2 className={HEADING}>How it will read</h2>
      <ComposerPreview essay={files.essay} />
    </section>
  );
}

interface FileCardProps {
  readonly name: string;
  readonly content: string;
  readonly contentLabel: string;
  readonly downloadLabel: string;
  readonly onMessage: (message: string) => void;
  /** What the file is and where it goes. */
  readonly children: ReactNode;
}

function FileCard({ name, content, contentLabel, downloadLabel, onMessage, children }: FileCardProps) {
  const box = useRef<HTMLTextAreaElement>(null);

  const download = () => {
    onMessage(
      downloadText(name, content)
        ? `Downloading ${name}. If nothing arrives, use Copy and paste into a file with that name.`
        : `Download was blocked here. Use Copy and paste into a file named ${name}.`,
    );
  };

  const copy = async () => {
    if (!box.current) return;
    onMessage(
      (await copyFrom(box.current))
        ? `Copied. Paste into a file named ${name}.`
        : "Select the text in the box and copy it by hand.",
    );
  };

  return (
    <div className="mt-4 rounded-[6px] border border-rule bg-indigo px-5 py-[18px]">
      <b className={FILE_NAME}>{name}</b>
      <p className="mt-1 mb-3 text-[0.95rem] text-haze">{children}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={buttonStyles("solid")} onClick={download}>
          {downloadLabel}
        </button>
        <button
          type="button"
          className={buttonStyles()}
          onClick={() => {
            void copy();
          }}
        >
          Copy its contents
        </button>
      </div>
      <textarea
        ref={box}
        readOnly
        value={content}
        aria-label={contentLabel}
        className={cn(TEXT_BOX, "mt-3 min-h-[120px] font-code text-[0.82rem] leading-[1.5] font-normal whitespace-pre")}
      />
    </div>
  );
}
