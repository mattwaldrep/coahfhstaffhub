import { describe, expect, it } from "vitest";
import { SLIDE, eventFromAnnouncement, findSlideItemId, isPlanForSunday, isSlideJpeg, layoutSlide, slideFilename, supersededSlideIds, type Measure } from "./events-slide";

// Roughly Late Serif's average character width.
const measure: Measure = (text, size) => text.length * size * 0.48;

describe("events slide", () => {
  it("splits a saved announcement into event name and written-out date", () => {
    expect(eventFromAnnouncement("9 Lessons & Carols (12/05)")).toEqual({ title: "9 Lessons & Carols", date: "December 5" });
    expect(eventFromAnnouncement("College & Young Adults Lunch (12/14)")).toEqual({ title: "College & Young Adults Lunch", date: "December 14" });
    expect(eventFromAnnouncement("Baptism Sunday")).toEqual({ title: "Baptism Sunday", date: "" });
  });

  it("uses ProPresenter sizes 50 and 30 and wraps a long name clear of the QR code", () => {
    const { lines, shrunk } = layoutSlide(
      [{ title: "9 Lessons & Carols", date: "December 5" }, { title: "College & Young Adults Lunch", date: "December 14" }],
      measure,
    );
    expect(shrunk).toBe(false);
    expect(lines.map((l) => l.text)).toEqual(["9 Lessons & Carols", "December 5", "College & Young Adults", "Lunch", "December 14"]);
    expect(lines[0]?.size).toBeCloseTo(66.67, 1);
    expect(lines[1]?.size).toBe(40);
    for (const l of lines) expect(l.x + measure(l.text, l.size)).toBeLessThanOrEqual(SLIDE.left + SLIDE.maxWidth);
  });

  it("shrinks three long events so they stay on the slide below the heading", () => {
    const long = { title: "College & Young Adults Christmas Lunch And Gift Exchange Afternoon", date: "December 14" };
    const { lines, shrunk } = layoutSlide([long, long, long], measure);
    expect(shrunk).toBe(true);
    expect(Math.min(...lines.map((l) => l.baseline - l.size))).toBeGreaterThanOrEqual(SLIDE.top - 30);
    expect(Math.max(...lines.map((l) => l.baseline))).toBeLessThanOrEqual(SLIDE.bottom);
  });

  it("names new slides as JPG and removes earlier Hub JPG and PNG files only", () => {
    expect(slideFilename("2026-12-06")).toBe("Upcoming Events Slide - 2026-12-06.jpg");
    const files = [
      { id: "1", filename: "Sunday Ops App" },
      { id: "2", filename: "Upcoming Events Slide - 2026-11-29.png" },
      { id: "3", filename: "Upcoming Events Slide - 2026-12-06.jpg" },
      { id: "4", filename: "Upcoming Events Slide - 2026-12-06.jpg" },
      { id: "5", filename: null },
      { id: "6", filename: "Upcoming Events Slide - old design.png" },
    ];
    expect(supersededSlideIds(files, "4")).toEqual(["2", "3"]);
  });

  it("only accepts a 1920x1080 JPEG for Planning Center", () => {
    const jpeg = (w: number, h: number) => {
      const b = new Uint8Array(32);
      b.set([
        0xff, 0xd8, // Start of image
        0xff, 0xe0, 0x00, 0x02, // Empty APP0 segment
        0xff, 0xc0, 0x00, 0x11, 0x08, // Baseline frame, 17-byte segment
        (h >> 8) & 0xff, h & 0xff, (w >> 8) & 0xff, w & 0xff, 0x03,
      ]);
      return b;
    };
    expect(isSlideJpeg(jpeg(1920, 1080))).toBe(true);
    expect(isSlideJpeg(jpeg(800, 600))).toBe(false);
    expect(isSlideJpeg(new TextEncoder().encode("%PDF-1.7 not an image at all....."))).toBe(false);
  });

  it("attaches the slide to Announcement 1 only", () => {
    const items = [
      { id: "1", title: "Announcements Loop" },
      { id: "2", title: "Announcement 2" },
      { id: "3", title: " announcement  1 " },
    ];
    expect(findSlideItemId(items)).toBe("3");
    expect(findSlideItemId(items.slice(0, 2))).toBeNull();
  });

  it("only accepts the selected Sunday's own plan", () => {
    expect(isPlanForSunday("2026-12-06T10:00:00Z", "2026-12-06")).toBe(true);
    expect(isPlanForSunday("2026-12-13T10:00:00Z", "2026-12-06")).toBe(false);
  });
});
