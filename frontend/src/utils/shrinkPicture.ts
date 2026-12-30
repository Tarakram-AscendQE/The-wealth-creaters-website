/** Wide enough for the essay column on a sharp screen. */
const MAX_SIDE = 1600;
const QUALITY = 0.85;

/** Kinds of picture the server accepts. */
export const PICTURE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;

const encode = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, type, QUALITY);
  });

/**
 * A copy small enough for readers on mobile data: a phone's photo of 8 MB becomes a few hundred KB. The original comes
 * back when it is already smaller, when it may be moving (GIF), or when the browser cannot read it.
 */
export async function shrinkPicture(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file;
  try {
    const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    canvas.getContext("2d")?.drawImage(picture, 0, 0, canvas.width, canvas.height);
    picture.close();

    let smaller = await encode(canvas, "image/webp");
    // Browsers that cannot write WebP make a PNG instead, which is right only for a picture that was one.
    if (smaller?.type !== "image/webp" && file.type !== "image/png") smaller = await encode(canvas, "image/jpeg");
    return smaller && smaller.size < file.size ? smaller : file;
  } catch {
    return file;
  }
}
