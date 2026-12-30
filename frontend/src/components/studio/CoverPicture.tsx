import { ImagePlus } from "lucide-react";
import { useRef } from "react";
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
  return (
    <div>
      <p className="mb-1.5 text-[0.95rem] font-semibold">
        Cover picture <small className="font-normal text-mist">(optional)</small>
      </p>
      {address ? (
        <>
          <img
            src={address}
            alt="The chosen cover"
            className="aspect-[16/9] w-full rounded-[4px] bg-indigo object-cover"
          />
          <div className="mt-2.5 flex flex-wrap gap-2.5">
            <button
              type="button"
              className={buttonStyles("outline", "compact")}
              disabled={uploading}
              aria-busy={uploading}
              onClick={choose}
            >
              {uploading ? "Uploading…" : "Change"}
            </button>
            <button type="button" className={buttonStyles("danger", "compact")} disabled={uploading} onClick={onRemove}>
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
          className="grid aspect-[16/9] w-full cursor-pointer place-content-center justify-items-center gap-1 rounded-[4px] border-[1.5px] border-dashed border-field-line bg-field px-4 font-body text-ivory transition-[background,border-color] duration-180 hover:border-gold hover:bg-glow disabled:cursor-default"
        >
          <ImagePlus aria-hidden="true" className="size-6 text-gold" />
          <b className="text-[0.98rem] font-semibold">{uploading ? "Uploading…" : "Choose a picture"}</b>
          <span className="text-[0.86rem] leading-[1.4] text-mist">
            Wide pictures fit best. JPEG, PNG, WebP or GIF.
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
