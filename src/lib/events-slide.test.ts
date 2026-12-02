import { describe, expect, it } from "vitest";
import { SLIDE, eventFromAnnouncement, isSlidePng, layoutSlide, supersededSlideIds, type Measure } from "./events-slide";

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

  it("removes the Hub's earlier slides from Planning Center and leaves other files alone", () => {
    const files = [
      { id: "1", filename: "Sunday Ops App" },
      { id: "2", filename: "Upcoming Events Slide - 2026-11-29.png" },
      { id: "3", filename: "Upcoming Events Slide - 2026-12-06.png" },
      { id: "4", filename: "Upcoming Events Slide - 2026-12-06.png" },
      { id: "5", filename: null },
      { id: "6", filename: "Upcoming Events Slide - old design.png" },
    ];
    expect(supersededSlideIds(files, "4")).toEqual(["2", "3"]);
  });

  it("only accepts a 1920x1080 PNG for Planning Center", () => {
    const png = (w: number, h: number) => {
      const b = new Uint8Array(32);
      b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      new DataView(b.buffer).setUint32(16, w);
      new DataView(b.buffer).setUint32(20, h);
      return b;
    };
    expect(isSlidePng(png(1920, 1080))).toBe(true);
    expect(isSlidePng(png(800, 600))).toBe(false);
    expect(isSlidePng(new TextEncoder().encode("%PDF-1.7 not an image at all....."))).toBe(false);
  });
});
