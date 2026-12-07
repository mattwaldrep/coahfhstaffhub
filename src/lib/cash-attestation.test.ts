import { describe, it, expect } from "vitest";
import { attestationUntil, parseAttestationItems } from "./cash-attestation";

describe("parseAttestationItems", () => {
  it("keeps checkbox attestations with their checked state", () => {
    const { entries } = parseAttestationItems([
      { type: "checkbox", text: "Two people counted the cash", checked: true },
      { type: "checkbox", text: "Deposit bag sealed", checked: false },
    ]);
    expect(entries).toEqual([
      { kind: "check", label: "Two people counted the cash", checked: true },
      { kind: "check", label: "Deposit bag sealed", checked: false },
    ]);
  });

  it("reads typed answers, choices and photos", () => {
    const { entries, photos } = parseAttestationItems([
      { type: "number", label: "Cash total", value: 412.5 },
      { type: "multiselect", label: "Counters", selected: ["Ann", "Bo"] },
      { type: "text", label: "Notes", value: "" },
      { type: "photo", label: "Count sheet", urls: ["https://x/1.jpg"] },
    ]);
    expect(entries).toEqual([
      { kind: "field", label: "Cash total", value: "412.5" },
      { kind: "field", label: "Counters", value: "Ann, Bo" },
      { kind: "field", label: "Notes", value: "" },
    ]);
    expect(photos).toEqual(["https://x/1.jpg"]);
  });

  it("ignores malformed input", () => {
    expect(parseAttestationItems(null)).toEqual({ entries: [], photos: [] });
    expect(parseAttestationItems([null, "x"])).toEqual({ entries: [], photos: [] });
  });
});

describe("attestationUntil", () => {
  it("closes the window at the end of the meeting day in Central time", () => {
    expect(attestationUntil("2026-12-09")).toBe("2026-12-10T06:00:00.000Z");
  });
  it("crosses a year boundary", () => {
    expect(attestationUntil("2026-12-31")).toBe("2027-01-01T06:00:00.000Z");
  });
});
