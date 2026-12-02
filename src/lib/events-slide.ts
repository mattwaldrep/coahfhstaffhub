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

/** Name of the slide file the Hub saves to Planning Center for one Sunday. */
export function slideFilename(sundayIso: string) {
  return `Upcoming Events Slide - ${sundayIso}.png`;
}

/** True only for a PNG of exactly the slide's size, so nothing else can be pushed to Planning Center. */
export function isSlidePng(bytes: Uint8Array) {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 24 || sig.some((b, i) => bytes[i] !== b)) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return view.getUint32(16) === SLIDE.width && view.getUint32(20) === SLIDE.height;
}

/**
 * Earlier slides to remove after a new one is saved: every file carrying the Hub's
 * slide name for any Sunday, never the new file or anyone else's files.
 */
export function supersededSlideIds(
  files: Array<{ id: string; filename: string | null }>,
  newId: string,
): string[] {
  const hubSlide = /^Upcoming Events Slide - \d{4}-\d{2}-\d{2}\.png$/;
  return files.filter((f) => f.id !== newId && f.filename !== null && hubSlide.test(f.filename)).map((f) => f.id);
}
