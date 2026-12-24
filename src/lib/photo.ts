import type { Settings } from "./settings";

type Framing = Pick<Settings, "shape" | "zoom" | "panX" | "panY">;

export interface FramedPhoto {
  canvas: HTMLCanvasElement;
  /** Source pixels left over on each axis, which is how far the photo can be moved. */
  spareX: number;
  spareY: number;
  /** Width of the crop in source pixels. */
  cropWidth: number;
}

function smoothContext(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  return ctx;
}

/** Cuts the chosen frame out of the photo, with its longer side at most about `max` pixels. */
export function framePhoto(
  source: HTMLCanvasElement,
  { shape, zoom, panX, panY }: Framing,
  max: number,
): FramedPhoto {
  const ratio = shape || Math.min(1.6, Math.max(0.56, source.width / source.height));
  const sw = Math.min(source.width, source.height * ratio) / zoom;
  const sh = sw / ratio;
  const scale = Math.min(max / Math.max(sw, sh), max > 400 ? 1.6 : 9);
  const spareX = source.width - sw;
  const spareY = source.height - sh;

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(8, Math.round(sw * scale));
  canvas.height = Math.max(8, Math.round(sh * scale));
  smoothContext(canvas).drawImage(
    source,
    spareX * panX,
    spareY * panY,
    sw,
    sh,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  return { canvas, spareX, spareY, cropWidth: sw };
}

/** Opens an image file in the browser. Rejects if it is not a readable photo. */
export async function loadPhoto(file: File): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 3000 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(8, Math.floor(image.naturalWidth * scale));
    canvas.height = Math.max(8, Math.floor(image.naturalHeight * scale));
    const ctx = smoothContext(canvas);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}
