import { ImagePlus } from "lucide-react";
import { useRef, type DragEvent } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { PICTURE_TYPES } from "@/utils/shrinkPicture";

interface CoverPictureProps {
  readonly address: string | null;
  readonly uploading: boolean;
  readonly onChoose: (file: File) => void;
  readonly onRemove: () => void;
}

/** The picture at the top of the essay, in the list of essays and in shared links. */
export function CoverPicture({ address, uploading, onChoose, onRemove }: CoverPictureProps) {
  const files = useRef<HTMLInputElement>(null);
  const choose = () => files.current?.click();
  /** Without this, the browser would leave the studio to show the picture. */
  const drop = (event: DragEvent) => {
    event.preventDefault();
    const file = [...event.dataTransfer.files].find(({ type }) => PICTURE_TYPES.some((known) => known === type));
    if (file && !uploading) onChoose(file);
  };
  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
      }}
      onDrop={drop}
    >
      {address ? (
        <>
          <img
            src={address}
            alt="The chosen cover"
            className="aspect-[16/9] w-full rounded-[10px] bg-parchment object-cover"
          />
          <div className="mt-3 flex flex-wrap gap-2.5">
            <button
              type="button"
              className={buttonStyles("paper", "compact")}
              disabled={uploading}
              aria-busy={uploading}
              onClick={choose}
            >
              {uploading ? "Uploading…" : "Change the cover"}
            </button>
            <button type="button" className={buttonStyles("paper", "compact")} disabled={uploading} onClick={onRemove}>
              Remove
            </button>
          </div>
        </>
      ) : (
        <button
          type="button"
          disabled={uploading}
          aria-busy={uploading}
          onClick={choose}
          className="grid min-h-[142px] w-full cursor-pointer place-content-center justify-items-center rounded-[10px] border border-dashed border-slate/60 bg-ivory px-4 py-5 font-body text-ink transition-[background,border-color] duration-180 hover:border-bronze hover:bg-parchment/60 disabled:cursor-default"
        >
          <ImagePlus aria-hidden="true" className="size-6 text-bronze" />
          <b className="mt-1.5 text-[1rem] leading-[1.5] font-semibold">
            {uploading ? "Uploading…" : "Add a cover picture"}
          </b>
          <span className="text-[0.86rem] leading-[1.5] text-balance text-slate">
            Shown in the list of essays and at the top of the essay. JPEG, PNG, WebP or GIF up to 15 MB.
          </span>
        </button>
      )}
      <input
        ref={files}
        type="file"
        accept={PICTURE_TYPES.join()}
        aria-label="Cover picture file"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onChoose(file);
        }}
      />
    </div>
  );
}
