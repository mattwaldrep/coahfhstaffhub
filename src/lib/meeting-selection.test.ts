import { describe, expect, it } from "vitest";
import { selectedMeetingWindow } from "./meeting-selection";

describe("default staff meeting selection", () => {
  it("opens December 2 on December 1, not the November 25 meeting", () => {
    expect(selectedMeetingWindow(new Date(2026, 11, 1, 9, 48))).toEqual({
      meetingDate: "2026-12-02",
      endDate: "2026-12-08",
    });
  });

  it("keeps today's meeting selected on Wednesday", () => {
    expect(selectedMeetingWindow(new Date(2026, 11, 2, 18)).meetingDate).toBe("2026-12-02");
  });

  it("advances to the following Wednesday after meeting day", () => {
    expect(selectedMeetingWindow(new Date(2026, 10, 26)).meetingDate).toBe("2026-12-02");
  });

  it("allows previous and next navigation relative to the upcoming meeting", () => {
    const today = new Date(2026, 11, 1);
    expect(selectedMeetingWindow(today, -1).meetingDate).toBe("2026-11-25");
    expect(selectedMeetingWindow(today, 1).meetingDate).toBe("2026-12-09");
  });

  it("advances calendar days through daylight saving and year boundaries", () => {
    expect(selectedMeetingWindow(new Date(2026, 9, 31)).meetingDate).toBe("2026-11-04");
    expect(selectedMeetingWindow(new Date(2026, 11, 31)).meetingDate).toBe("2027-01-06");
  });
});