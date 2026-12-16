import { describe, expect, it } from "vitest";
import {
  STAGES,
  adjacentStage,
  congregationOptions,
  filterPeople,
  placement,
  stageHasTrack,
  todayChicago,
  type PathwayPerson,
} from "./pathway";

const person = (over: Partial<PathwayPerson>): PathwayPerson => ({
  id: "p1",
  pco_person_id: "100",
  full_name: "Sample Person",
  congregation: "Forest Hills",
  stage: "discover",
  track: "macro",
  stage_since: "2026-12-01",
  ...over,
});

describe("discipleship pathway", () => {
  it("runs Discover, Disciple, Deepen, Develop, Deploy from left to right", () => {
    expect(STAGES.map((s) => s.label)).toEqual(["Discover", "Disciple", "Deepen", "Develop", "Deploy"]);
  });

  it("offers Macro and Micro in every stage except Deploy, which is Macro only", () => {
    for (const s of STAGES) {
      expect(stageHasTrack(s.key, "macro")).toBe(true);
      expect(stageHasTrack(s.key, "micro")).toBe(s.key !== "deploy");
    }
    expect(placement("deploy", "micro")).toEqual({ stage: "deploy", track: "macro" });
    expect(placement("deepen", "micro")).toEqual({ stage: "deepen", track: "micro" });
  });

  it("allows stage-only placement in every stage, including Deploy", () => {
    for (const s of STAGES) {
      expect(stageHasTrack(s.key, null)).toBe(true);
      expect(placement(s.key, null)).toEqual({ stage: s.key, track: null });
    }
  });

  it("allows assigning a track later and returning to stage only", () => {
    expect(placement("discover", "macro")).toEqual({ stage: "discover", track: "macro" });
    expect(placement("discover", "micro")).toEqual({ stage: "discover", track: "micro" });
    expect(placement("discover", null)).toEqual({ stage: "discover", track: null });
  });

  it("includes stage-only people by default but not in Macro or Micro filters", () => {
    const people = [person({ id: "a", track: null }), person({ id: "b", track: "macro" }), person({ id: "c", track: "micro" })];
    expect(filterPeople(people, {})).toHaveLength(3);
    expect(filterPeople(people, { track: "macro" }).map((p) => p.id)).toEqual(["b"]);
    expect(filterPeople(people, { track: "micro" }).map((p) => p.id)).toEqual(["c"]);
  });

  it("moves one stage at a time and stops at either end", () => {
    expect(adjacentStage("discover", 1)).toBe("disciple");
    expect(adjacentStage("develop", 1)).toBe("deploy");
    expect(adjacentStage("deploy", 1)).toBeNull();
    expect(adjacentStage("discover", -1)).toBeNull();
  });

  it("filters by name, stage, track and congregation together", () => {
    const people = [
      person({ id: "a", full_name: "Ada Sample" }),
      person({ id: "b", full_name: "Ben Example", stage: "deepen", track: "micro" }),
      person({ id: "c", full_name: "Cara Sample", stage: "deepen", track: "micro", congregation: "Midtown" }),
    ];
    expect(filterPeople(people, { q: "sample" }).map((p) => p.id)).toEqual(["a", "c"]);
    expect(filterPeople(people, { stage: "deepen", track: "micro" }).map((p) => p.id)).toEqual(["b", "c"]);
    expect(filterPeople(people, { q: "sample", stage: "deepen", congregation: "Midtown" }).map((p) => p.id)).toEqual(["c"]);
    expect(filterPeople(people, {})).toHaveLength(3);
  });

  it("lists each congregation once", () => {
    const people = [person({ congregation: "forest hills" }), person({ congregation: "Midtown" }), person({ congregation: null })];
    expect(congregationOptions(people)).toEqual(["Forest Hills", "Midtown"]);
  });

  it("dates entries in Central time", () => {
    expect(todayChicago(new Date("2026-12-17T03:00:00Z"))).toBe("2026-12-16");
  });
});
