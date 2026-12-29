import type { LogoMeta } from "./types";

/** Where the current logo is served: the uploaded one, or public/ay.png. */
export function logoSrc(logo: LogoMeta) {
  return logo ? `/backend/logo?v=${encodeURIComponent(logo.updatedAt)}` : "/ay.png";
}

/** Sent by the account page so the sidebar shows a new logo straight away. */
export const LOGO_EVENT = "admin:logo-changed";

export const LOGO_ACCEPT = ["image/svg+xml", "image/png", "image/webp"];
export const LOGO_MAX_BYTES = 2 * 1024 * 1024;
const SIZE = 256;

/** SVGs with only a viewBox have no size of their own, which some browsers can't draw. */
async function sizedSvg(file: Blob) {
  const doc = new DOMParser().parseFromString(await file.text(), "image/svg+xml");
  const svg = doc.documentElement;
  if (svg.nodeName !== "svg" || doc.querySelector("parsererror")) throw new Error("That SVG file can't be read");
  const box = svg.getAttribute("viewBox")?.trim().split(/[\s,]+/).map(Number);
  if (box?.length === 4 && box[2] > 0 && box[3] > 0) {
    const scale = SIZE / Math.max(box[2], box[3]);
    svg.setAttribute("width", String(box[2] * scale));
    svg.setAttribute("height", String(box[3] * scale));
  }
  return new Blob([new XMLSerializer().serializeToString(doc)], { type: "image/svg+xml" });
}

/**
 * Turns any accepted image into a square PNG of at most 256px. Visitors then download a small file, it
 * works as a tab icon everywhere, and no SVG (which can carry scripts) is ever served from the site.
 */
export async function prepareLogo(file: Blob): Promise<{ blob: Blob; url: string }> {
  const isSvg = file.type === "image/svg+xml";
  const source = URL.createObjectURL(isSvg ? await sizedSvg(file) : file);
  try {
    const img = new Image();
    img.src = source;
    await img.decode().catch(() => {
      throw new Error("That image can't be read");
    });
    const longest = Math.max(img.naturalWidth, img.naturalHeight);
    if (!longest) throw new Error("That image has no size");
    const side = isSvg ? SIZE : Math.min(SIZE, longest);
    const w = (img.naturalWidth / longest) * side;
    const h = (img.naturalHeight / longest) * side;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = side;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("This browser can't prepare the image");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, (side - w) / 2, (side - h) / 2, w, h);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
    if (!blob) throw new Error("This browser can't prepare the image");
    return { blob, url: canvas.toDataURL("image/png") };
  } finally {
    URL.revokeObjectURL(source);
  }
}
