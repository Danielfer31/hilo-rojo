export const MAX_PHOTOS = 4;

export function fitSize(w, h, max = 800) {
  const scale = Math.min(1, max / Math.max(w, h));
  return { w: Math.round(w * scale), h: Math.round(h * scale) };
}

/** Browser only: shrink an image File to a ~800 px JPEG data URL. Rejects non-images. */
export async function resizeImage(file, max = 800, quality = 0.7) {
  if (!file?.type?.startsWith("image/")) throw new Error("NOT_IMAGE");
  const bmp = await createImageBitmap(file);
  const { w, h } = fitSize(bmp.width, bmp.height, max);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d").drawImage(bmp, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}
