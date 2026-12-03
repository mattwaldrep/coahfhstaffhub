// Layout for the "Upcoming Events" ProPresenter slide (1920x1080 image).
// Pure: the caller supplies a text-width measurer, so this runs in tests too.

export type SlideEvent = { title: string; date: string };

export type SlideLine = {
  kind: "title" | "date";
  text: string;
  x: number;
  baseline: number;
  size: number;
};

export type SlideLayout = { lines: SlideLine[]; scale: number; shrunk: boolean };

// ProPresenter sizes 50 (event name) and 30 (date) on a 1920x1080 slide are 4/3 px each.
export const SLIDE = {
  width: 1920,
  height: 1080,
  left: 305,
  maxWidth: 890,
  centerY: 636,
  top: 330,
  bottom: 1040,
  titleSize: (50 * 4) / 3,
  dateSize: (30 * 4) / 3,
  titleCap: 45,
  titleLine: 97,
  titleToDate: 58,
  eventGap: 114,
  maxEvents: 3,
} as const;

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "9 Lessons & Carols (12/05)" -> { title: "9 Lessons & Carols", date: "December 5" } */
export function eventFromAnnouncement(label: string): SlideEvent {
  const text = label.trim();
  const m = /^(.*?)\s*\((\d{1,2})\/(\d{1,2})\)$/.exec(text);
  const month = m ? MONTHS[Number(m[2]) - 1] : undefined;
  const day = m ? Number(m[3]) : 0;
  if (!m || !month || day < 1 || day > 31) return { title: text, date: "" };
  return { title: (m[1] ?? "").trim(), date: `${month} ${day}` };
}

export type Measure = (text: string, size: number) => number;

/** Greedy word wrap that keeps the line breaks the person typed. */
export function wrapTitle(title: string, size: number, maxWidth: number, measure: Measure): string[] {
  const out: string[] = [];
  for (const raw of title.split("\n")) {
    const words = raw.trim().split(/\s+/).filter(Boolean);
    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next, size) > maxWidth) {
        out.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

function layoutAt(events: SlideEvent[], scale: number, measure: Measure) {
  const lines: SlideLine[] = [];
  const titleSize = SLIDE.titleSize * scale;
  let y = SLIDE.titleCap * scale; // baseline of the first title line, from the block's top
  events.forEach((ev, i) => {
    if (i > 0) y += SLIDE.eventGap * scale;
    wrapTitle(ev.title, titleSize, SLIDE.maxWidth, measure).forEach((text, n) => {
      if (n > 0) y += SLIDE.titleLine * scale;
      lines.push({ kind: "title", text, x: SLIDE.left, baseline: y, size: titleSize });
    });
    const date = ev.date.trim();
    if (date) {
      y += SLIDE.titleToDate * scale;
      lines.push({ kind: "date", text: date, x: SLIDE.left, baseline: y, size: SLIDE.dateSize * scale });
    }
  });
  return { lines, height: y };
}

/** Places the events beside the QR code, shrinking the text only when they would not fit. */
export function layoutSlide(input: SlideEvent[], measure: Measure): SlideLayout {
  const events = input
    .map((e) => ({ title: e.title.trim(), date: e.date }))
    .filter((e) => e.title)
    .slice(0, SLIDE.maxEvents);
  if (events.length === 0) return { lines: [], scale: 1, shrunk: false };
  const room = SLIDE.bottom - SLIDE.top;
  let scale = 1;
  let res = layoutAt(events, scale, measure);
  while (res.height > room && scale > 0.4) {
    scale = Math.round((scale - 0.05) * 100) / 100;
    res = layoutAt(events, scale, measure);
  }
  const blockTop = Math.min(Math.max(SLIDE.centerY - res.height / 2, SLIDE.top), SLIDE.bottom - res.height);
  return {
    lines: res.lines.map((l) => ({ ...l, baseline: l.baseline + blockTop })),
    scale,
    shrunk: scale < 1,
  };
}

// One naming definition drives new uploads and recognition of earlier Hub slides.
// PNG remains recognized so the switch to JPG does not strand previously saved slides.
const PCO_SLIDE_FILE = { stem: "Upcoming Events Slide", extension: "jpg", legacyExtensions: ["png"] } as const;
const PCO_SLIDE_PATTERN = new RegExp(
  `^${PCO_SLIDE_FILE.stem} - \\d{4}-\\d{2}-\\d{2}\\.(?:${[PCO_SLIDE_FILE.extension, ...PCO_SLIDE_FILE.legacyExtensions].join("|")})$`,
);

/** Name of the JPG slide file the Hub saves to Planning Center for one Sunday. */
export function slideFilename(sundayIso: string) {
  return `${PCO_SLIDE_FILE.stem} - ${sundayIso}.${PCO_SLIDE_FILE.extension}`;
}

/** True only for a JPEG of exactly the slide's size, so nothing else can be pushed to Planning Center. */
export function isSlideJpeg(bytes: Uint8Array) {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 2;
  while (offset + 3 < bytes.length) {
    if (bytes[offset] !== 0xff) return false;
    while (offset < bytes.length && bytes[offset] === 0xff) offset += 1;
    if (offset >= bytes.length) return false;
    const marker = bytes[offset++];
    if (marker === undefined) return false;
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) continue;
    if (offset + 1 >= bytes.length) return false;
    const length = view.getUint16(offset);
    if (length < 2 || offset + length > bytes.length) return false;
    const isStartOfFrame = [0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker);
    if (isStartOfFrame) {
      if (length < 7) return false;
      return view.getUint16(offset + 3) === SLIDE.height && view.getUint16(offset + 5) === SLIDE.width;
    }
    if (marker === 0xda) return false;
    offset += length;
  }
  return false;
}

/**
 * Earlier slides to remove after a new one is saved: every JPG or legacy PNG carrying
 * the Hub's slide name for any Sunday, never the new file or anyone else's files.
 */
export function supersededSlideIds(
  files: Array<{ id: string; filename: string | null }>,
  newId: string,
): string[] {
  return files.filter((f) => f.id !== newId && f.filename !== null && PCO_SLIDE_PATTERN.test(f.filename)).map((f) => f.id);
}

/** The plan item the slide is attached to: the one titled "Announcement 1", however it is cased or spaced. */
export function findSlideItemId(items: Array<{ id: string; title: string }>): string | null {
  return items.find((it) => it.title.trim().replace(/\s+/g, " ").toLowerCase() === "announcement 1")?.id ?? null;
}

/** The plan to attach to must be the selected Sunday's own; a later plan is never a stand-in. */
export function isPlanForSunday(planSortDate: string, sundayIso: string) {
  return planSortDate.slice(0, 10) === sundayIso;
}
