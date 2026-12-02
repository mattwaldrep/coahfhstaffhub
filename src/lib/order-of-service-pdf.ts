// Builds the printable congregation Order of Service (US Letter, front and back).
// Pure and isomorphic: callers supply the font and logo bytes.
import { PDFDocument, rgb, setCharacterSpacing, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";

export type OrderOfServiceItem = { kind: "song" | "item"; title: string; description: string };
export type OrderOfServiceSection = { heading: string; items: OrderOfServiceItem[] };
export type OrderOfService = {
  seriesTitle: string;
  title: string;
  serviceName: string;
  dateLabel: string;
  dateIso: string;
  sections: OrderOfServiceSection[];
};
export type OrderOfServiceAssets = { serif: Uint8Array; serifBold: Uint8Array; sans: Uint8Array; mark: Uint8Array };
export type OrderOfServicePdf = { bytes: Uint8Array; pages: number; truncated: boolean; scale: number };

export const ORDER_OF_SERVICE_MAX_PAGES = 2;
const CHURCH_NAME = "City on a Hill Forest Hills";
const FOOTER_CONTACT = "coahforesthills.org  ·  steven@coahchurch.org";

const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN_X = 54;
const TOP = 46;
const BOTTOM = 52;
const CONTENT_W = PAGE_W - MARGIN_X * 2;

const INK = rgb(0x24 / 255, 0x27 / 255, 0x2a / 255);
const RUST = rgb(0xc8 / 255, 0x60 / 255, 0x2d / 255);
const MUTED = rgb(0.4, 0.44, 0.48);
const SOFT_BLUE = rgb(0xb9 / 255, 0xdb / 255, 0xe5 / 255);
const RULE = rgb(0.85, 0.85, 0.84);

const clean = (s: string) => s.replace(/\r\n?/g, "\n").replace(/\t/g, " ").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, "");

// Measuring with an embedded font is slow, so word widths are cached per font.
const widthCache = new WeakMap<PDFFont, Map<string, number>>();
function unitWidth(font: PDFFont, str: string): number {
  let cache = widthCache.get(font);
  if (!cache) { cache = new Map(); widthCache.set(font, cache); }
  let w = cache.get(str);
  if (w === undefined) { w = font.widthOfTextAtSize(str, 1); cache.set(str, w); }
  return w;
}

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const lines: string[] = [];
  const space = unitWidth(font, " ") * size;
  const measure = (s: string) => unitWidth(font, s) * size;
  let line = "";
  let lineW = 0;
  for (let word of text.split(/ +/).filter(Boolean)) {
    let w = measure(word);
    if (line && lineW + space + w <= width) { line += ` ${word}`; lineW += space + w; continue; }
    if (line) lines.push(line);
    while (w > width && word.length > 1) {
      let cut = word.length - 1;
      while (cut > 1 && measure(word.slice(0, cut)) > width) cut--;
      lines.push(word.slice(0, cut));
      word = word.slice(cut);
      w = measure(word);
    }
    line = word;
    lineW = w;
  }
  if (line) lines.push(line);
  return lines;
}

export async function buildOrderOfServicePdf(order: OrderOfService, assets: OrderOfServiceAssets): Promise<OrderOfServicePdf> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(`Order of Service – ${order.dateLabel}`);
  doc.setAuthor(CHURCH_NAME);
  const serif = await doc.embedFont(assets.serif, { subset: true });
  const serifBold = await doc.embedFont(assets.serifBold, { subset: true });
  const sans = await doc.embedFont(assets.sans, { subset: true });
  const mark = await doc.embedPng(assets.mark);

  // One pass either measures (draw=false) or paints (draw=true) at a given scale.
  function run(s: number, draw: boolean): { pages: number; truncated: boolean } {
    let pages = 0;
    let truncated = false;
    let page: PDFPage | null = null;
    let y = 0;

    const text = (str: string, x: number, yy: number, font: PDFFont, size: number, color: RGB, spacing = 0) => {
      if (!draw || !page) return;
      if (spacing) page.pushOperators(setCharacterSpacing(spacing));
      page.drawText(str, { x, y: yy, font, size, color });
      if (spacing) page.pushOperators(setCharacterSpacing(0));
    };
    const spacedWidth = (str: string, font: PDFFont, size: number, spacing: number) =>
      font.widthOfTextAtSize(str, size) + spacing * str.length;
    const rect = (x: number, yy: number, w: number, h: number, color: RGB) => {
      if (draw && page) page.drawRectangle({ x, y: yy, width: w, height: h, color });
    };
    const image = (img: PDFImage, x: number, yy: number, w: number, h: number) => {
      if (draw && page) page.drawImage(img, { x, y: yy, width: w, height: h });
    };

    const newPage = (): boolean => {
      if (pages >= ORDER_OF_SERVICE_MAX_PAGES) { truncated = true; return false; }
      pages++;
      page = draw ? doc.addPage([PAGE_W, PAGE_H]) : null;
      y = PAGE_H - TOP;
      rect(MARGIN_X, BOTTOM - 14, CONTENT_W, 0.5, RULE);
      text(CHURCH_NAME, MARGIN_X, BOTTOM - 26, sans, 7, MUTED);
      text(FOOTER_CONTACT, PAGE_W - MARGIN_X - sans.widthOfTextAtSize(FOOTER_CONTACT, 7), BOTTOM - 26, sans, 7, MUTED);
      return true;
    };
    // Ensures `need` points remain on the page; false once the two-page limit is hit.
    const room = (need: number): boolean => (y - need >= BOTTOM ? true : newPage());

    if (!newPage()) return { pages, truncated };

    // Masthead
    const markH = 34 * s;
    const markW = (mark.width / mark.height) * markH;
    image(mark, MARGIN_X, y - markH, markW, markH);
    text("CITY ON A HILL", MARGIN_X + markW + 10 * s, y - 14 * s, sans, 10 * s, INK, 1.4 * s);
    text("Forest Hills", MARGIN_X + markW + 10 * s, y - 29 * s, serif, 11.5 * s, MUTED);
    const label = "ORDER OF SERVICE";
    const labelW = spacedWidth(label, sans, 8 * s, 1.6 * s);
    text(label, PAGE_W - MARGIN_X - labelW + 1.6 * s, y - 14 * s, sans, 8 * s, RUST, 1.6 * s);
    const svc = order.serviceName.toUpperCase();
    const svcW = spacedWidth(svc, sans, 7 * s, 1.2 * s);
    text(svc, PAGE_W - MARGIN_X - svcW + 1.2 * s, y - 27 * s, sans, 7 * s, MUTED, 1.2 * s);
    y -= markH + 18 * s;

    const headline = clean(order.seriesTitle || order.title || order.serviceName);
    for (const line of wrap(headline, serifBold, 27 * s, CONTENT_W)) {
      y -= 27 * s;
      text(line, MARGIN_X, y, serifBold, 27 * s, INK);
      y -= 5 * s;
    }
    const sub = order.seriesTitle && order.title ? clean(order.title) : "";
    for (const line of wrap(sub, serif, 14 * s, CONTENT_W)) {
      y -= 16 * s;
      text(line, MARGIN_X, y, serif, 14 * s, INK);
    }
    y -= 17 * s;
    text(order.dateLabel.toUpperCase(), MARGIN_X, y, sans, 8 * s, MUTED, 1.2 * s);
    y -= 10 * s;
    rect(MARGIN_X, y, CONTENT_W, 1.5, RUST);
    y -= 4 * s;

    const titleSize = 10.5 * s;
    const bodySize = 10 * s;
    const bodyLead = bodySize * 1.4;
    const indent = 12 * s;

    outer: for (const section of order.sections) {
      if (section.heading) {
        if (!room(60 * s)) break;
        y -= 30 * s;
        text(clean(section.heading).toUpperCase(), MARGIN_X, y, sans, 9 * s, RUST, 1.5 * s);
        y -= 6 * s;
        rect(MARGIN_X, y, CONTENT_W, 0.5, RULE);
        y -= 3 * s;
      }
      for (const item of section.items) {
        const paragraphs = clean(item.description).split("\n").map((p) => p.trim()).filter(Boolean)
          .map((p) => wrap(p, serif, bodySize, CONTENT_W - indent));
        const firstLines = paragraphs.length ? Math.min(2, paragraphs[0]?.length ?? 0) : 0;
        const tag = item.kind === "song" ? "SONG" : "";
        const tagW = tag ? spacedWidth(tag, sans, 6.5 * s, 1.2 * s) + 10 * s : 0;
        const titleLines = wrap(clean(item.title), sans, titleSize, CONTENT_W - tagW);
        if (!room(8 * s + titleLines.length * titleSize * 1.3 + firstLines * bodyLead + 4 * s)) break outer;
        y -= 8 * s;
        titleLines.forEach((line, i) => {
          y -= titleSize * 1.3;
          text(line, MARGIN_X, y, sans, titleSize, INK);
          if (tag && i === 0) text(tag, PAGE_W - MARGIN_X - tagW + 10 * s + 1.2 * s, y + 1, sans, 6.5 * s, MUTED, 1.2 * s);
        });
        if (!paragraphs.length) continue;
        y -= 3 * s;
        let barTop = y;
        const closeBar = () => rect(MARGIN_X, y - bodySize * 0.3, 2, barTop - y + bodySize * 0.3, SOFT_BLUE);
        for (let p = 0; p < paragraphs.length; p++) {
          if (p > 0) y -= bodyLead * 0.35;
          for (const line of paragraphs[p] ?? []) {
            if (y - bodyLead < BOTTOM) {
              closeBar();
              if (!newPage()) break outer;
              barTop = y;
            }
            y -= bodyLead;
            text(line, MARGIN_X + indent, y, serif, bodySize, INK);
          }
        }
        closeBar();
        y -= 2 * s;
      }
    }
    return { pages, truncated };
  }

  // Grow a little when there is room, shrink until it fits one sheet front and back.
  const base = run(1, false);
  let scale = 1;
  if (!base.truncated) {
    for (const s of [1.15, 1.1, 1.05]) {
      const r = run(s, false);
      if (!r.truncated && r.pages <= base.pages) { scale = s; break; }
    }
  } else {
    scale = 0.55;
    for (let s = 0.95; s >= 0.549; s -= 0.05) {
      if (!run(s, false).truncated) { scale = Math.round(s * 100) / 100; break; }
    }
  }
  const result = run(scale, true);
  const bytes = await doc.save();
  return { bytes, pages: result.pages, truncated: result.truncated, scale };
}
