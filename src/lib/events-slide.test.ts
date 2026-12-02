import { describe, expect, it } from "vitest";
import { SLIDE, eventFromAnnouncement, layoutSlide, type Measure } from "./events-slide";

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
});
