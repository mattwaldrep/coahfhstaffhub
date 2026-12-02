import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { buildOrderOfService, type PcoRawPlanItem } from "./pco-services.server";
import { buildOrderOfServicePdf, type OrderOfService } from "@/lib/order-of-service-pdf";

const file = (p: string) => new Uint8Array(readFileSync(p));
const assets = () => ({
  serif: file("public/fonts/SourceSerif4-Regular.ttf"),
  serifBold: file("public/fonts/SourceSerif4-Semibold.ttf"),
  sans: file("public/fonts/PlusJakartaSans-Bold.ttf"),
  // 1x1 transparent PNG stands in for the logo.
  mark: Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0)),
});
const item = (sequence: number, item_type: string, title: string, service_position = "during", description = ""): PcoRawPlanItem =>
  ({ sequence, item_type, title, service_position, description });

describe("order of service content", () => {
  it("prints only what the public view shows: in-service headers, items and songs", () => {
    const order = buildOrderOfService(
      { series_title: "Luke", title: "Luke 2:1-21", sort_date: "2026-12-13T10:00:00Z" },
      "Worship Gathering",
      [
        item(3, "song", "The First Noel"),
        item(1, "media", "Countdown Video", "pre"),
        item(2, "header", "Worship Through Song & Prayer"),
        item(4, "item", "Pastoral Welcome", "during", "To all who are weary"),
        item(5, "media", "Bumper Video"),
        item(6, "header", "Empty Section"),
        item(7, "item", "House Music", "post"),
      ],
    );
    expect(order.dateLabel).toBe("Sunday, December 13, 2026  ·  10 am");
    expect(order.dateIso).toBe("2026-12-13");
    expect(order.sections).toEqual([
      { heading: "Worship Through Song & Prayer", items: [
        { kind: "song", title: "The First Noel", description: "" },
        { kind: "item", title: "Pastoral Welcome", description: "To all who are weary" },
      ] },
    ]);
  });
});

describe("order of service PDF", () => {
  const base: Omit<OrderOfService, "sections"> = { seriesTitle: "Luke", title: "Luke 2:1–21", serviceName: "Worship Gathering", dateLabel: "Sunday, December 13, 2026  ·  10 am", dateIso: "2026-12-13" };
  const liturgy = "Holy Father, all I have and am belong to You, bought with the blood of Jesus. ";
  const sections = (items: number, repeat: number) => [1, 2, 3, 4].map((n) => ({
    heading: `Worship Section ${n}`,
    items: Array.from({ length: items }, (_, i) => ({ kind: i % 2 ? "song" as const : "item" as const, title: `Item ${i + 1}`, description: i % 2 ? "" : liturgy.repeat(repeat) })),
  }));
  const pageCount = async (bytes: Uint8Array) => (await PDFDocument.load(bytes)).getPageCount();

  it("fits a typical Sunday on one sheet without cutting anything", async () => {
    const pdf = await buildOrderOfServicePdf({ ...base, sections: sections(6, 4) }, assets());
    expect(pdf.truncated).toBe(false);
    expect(await pageCount(pdf.bytes)).toBeLessThanOrEqual(2);
  });

  it("shrinks a long Sunday to stay on two pages", async () => {
    const pdf = await buildOrderOfServicePdf({ ...base, sections: sections(8, 9) }, assets());
    expect(pdf.scale).toBeLessThan(1);
    expect(pdf.truncated).toBe(false);
    expect(await pageCount(pdf.bytes)).toBe(2);
  });

  it("never goes past two pages, and reports when it had to cut content", async () => {
    const pdf = await buildOrderOfServicePdf({ ...base, sections: sections(12, 60) }, assets());
    expect(await pageCount(pdf.bytes)).toBe(2);
    expect(pdf.truncated).toBe(true);
  });
});
