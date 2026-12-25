import { site } from "@/content/site";

/** Artwork size of one face. It is drawn at a fraction of this on small screens. */
export const FACE = { width: 1024, height: 1556 };
/** The card changes sides with the theme, so its colours are read from globals.css. */
export type Palette = { card: string; ink: string; strap: string; onStrap: string };
const MARGIN = 72;

const makeCanvas = (width: number, height: number, scale = 1) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(canvas.width / width, canvas.height / height);
  return { canvas, ctx };
};

/** Let the browser handle input and painting between two pieces of setup. */
export const pause = (ms = 0) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const fontFamily = (variable: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || "sans-serif";

/**
 * next/font pairs each font with a local Arial. Loading that pair fails on
 * devices without Arial, so ask only for the first family, and never let a
 * missing font stop the card.
 */
const loadFont = (font: string, text: string) => document.fonts.load(font.split(",")[0], text).catch(() => []);

async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

export function readPalette(): Palette {
  const style = getComputedStyle(document.documentElement);
  const read = (name: string) => style.getPropertyValue(name).trim();
  return { card: read("--card"), ink: read("--on-card"), strap: read("--strap"), onStrap: read("--on-strap") };
}

/** `width` is how wide the card is on this screen, in CSS pixels. */
export async function drawFaces(photoSrc: string, qr: string, width: number, dpr: number, colors: Palette) {
  const scale = Math.min(1, Math.max(0.4, (width * dpr * 1.15) / FACE.width));
  // A card this small needs larger small print, and has room for less of it.
  const small = width < 300;
  const archivo = fontFamily("--font-archivo");
  const bold = (px: number) => `800 expanded ${px}px ${archivo}`;
  const text = (px: number) => `500 ${px}px ${archivo}`;
  const nepali = (px: number) => `700 ${px}px ${fontFamily("--font-anek-ne")}`;
  const [photo] = await Promise.all([
    loadImage(photoSrc),
    loadFont(bold(40), site.name),
    loadFont(text(40), site.role),
    loadFont(nepali(40), site.nameDevanagari),
  ]);

  const front = drawFront(scale, photo, bold, text, colors, small);
  await pause();
  const back = drawBack(scale, qr, bold, text, nepali, colors, small);
  await pause();
  return { front, back, strap: drawStrap(bold, colors) };
}

type Font = (px: number) => string;

/** Two big lines under the picture, as large as the longer one allows. */
function headline(ctx: CanvasRenderingContext2D, lines: string[], font: Font) {
  ctx.letterSpacing = "-4px";
  ctx.font = font(100);
  const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
  ctx.font = font(Math.min(136, (100 * (FACE.width - MARGIN * 2)) / widest));
  lines.forEach((line, i) => ctx.fillText(line, MARGIN - 6, FACE.height - 352 + i * 126));
  ctx.letterSpacing = "0px";
}

function drawFront(scale: number, photo: HTMLImageElement, bold: Font, text: Font, colors: Palette, small: boolean) {
  const { width, height } = FACE;
  const { canvas, ctx } = makeCanvas(width, height, scale);
  ctx.fillStyle = colors.card;
  ctx.fillRect(0, 0, width, height);

  // Head and shoulders, cropped from the full portrait on the About page and run edge to edge.
  const top = 176;
  const photoHeight = 878;
  const crop = photo.naturalWidth * 0.84;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    photo,
    (photo.naturalWidth - crop) / 2 + photo.naturalWidth * 0.012,
    photo.naturalHeight * 0.13,
    crop,
    (crop * photoHeight) / width,
    0,
    top,
    width,
    photoHeight,
  );

  ctx.fillStyle = colors.ink;
  ctx.textBaseline = "alphabetic";
  // The page sets the name large beside the card, so the card leads with the job.
  headline(ctx, site.role.split(" "), bold);
  ctx.font = text(small ? 70 : 46);
  if (small) {
    ctx.fillText(site.place, MARGIN, height - 78);
    return canvas;
  }
  ctx.fillText(site.name, MARGIN, height - 78);
  ctx.textAlign = "right";
  ctx.fillText(site.place, width - MARGIN, height - 78);
  return canvas;
}

function drawBack(
  scale: number,
  qr: string,
  bold: Font,
  text: Font,
  nepali: Font,
  colors: Palette,
  small: boolean,
) {
  const { width, height } = FACE;
  const { canvas, ctx } = makeCanvas(width, height, scale);
  ctx.fillStyle = colors.card;
  ctx.fillRect(0, 0, width, height);

  // White behind the code, so phone cameras can read it in either theme.
  const top = 176;
  const panel = 878;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, top, width, panel);

  // Drawn on whole pixels, so no hairlines show between the squares.
  const rows = qr.split("\n");
  const quiet = 4;
  const cell = Math.floor((panel * scale) / (rows.length + quiet * 2));
  const code = cell * rows.length;
  const left = Math.round((width * scale - code) / 2);
  const first = Math.round((top + panel / 2) * scale - code / 2);
  ctx.save();
  ctx.resetTransform();
  ctx.fillStyle = "#09090b";
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === "1") ctx.fillRect(left + x * cell, first + y * cell, cell, cell);
    }
  });
  ctx.restore();
  ctx.fillStyle = colors.ink;

  headline(ctx, ["Scan to save", "my contact"], bold);
  ctx.font = nepali(small ? 84 : 58);
  ctx.fillText(site.nameDevanagari, MARGIN, height - 78);
  ctx.font = text(small ? 66 : 46);
  ctx.textAlign = "right";
  ctx.fillText(new URL(site.url).host, width - MARGIN, height - 78);
  return canvas;
}

/** Length of one repeat of the strap's lettering, in strap widths. */
export const STRAP_REPEAT = 2.75;

/** One repeat of the strap, lying on its side. The shader turns it upright. */
function drawStrap(bold: Font, colors: Palette) {
  const { canvas, ctx } = makeCanvas(128 * STRAP_REPEAT, 128);
  ctx.fillStyle = colors.strap;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // A little weave, so it reads as cloth and not plastic.
  ctx.fillStyle = "rgb(128 128 140 / 0.14)";
  for (let x = 0; x < canvas.width; x += 4) ctx.fillRect(x, 0, 2, canvas.height);
  ctx.fillStyle = colors.onStrap;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = bold(72);
  ctx.letterSpacing = "-2px";
  ctx.fillText(site.handle, canvas.width / 2, 62);
  return canvas;
}
