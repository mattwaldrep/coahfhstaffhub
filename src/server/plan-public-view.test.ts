import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ensurePlanPublic } from "./pco-services.server";

function plan(isPublic: boolean) {
  return new Response(JSON.stringify({ data: { id: "9", attributes: { public: isPublic } } }), { status: 200 });
}

describe("ensurePlanPublic", () => {
  beforeEach(() => {
    process.env["PCO_APP_ID"] = "id";
    process.env["PCO_SECRET"] = "secret";
  });
  afterEach(() => vi.unstubAllGlobals());

  it("switches on the public view when it is off", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(plan(false)).mockResolvedValueOnce(plan(true));
    vi.stubGlobal("fetch", fetchMock);
    expect(await ensurePlanPublic("1", "9")).toBe(true);
    const [, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(String(init.body)).data.attributes).toEqual({ public: true });
  });

  it("leaves an already public plan untouched", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(plan(true));
    vi.stubGlobal("fetch", fetchMock);
    expect(await ensurePlanPublic("1", "9")).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
