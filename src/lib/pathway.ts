// Discipleship Pathway: the stages, their programs, and the rules for placing
// and moving people. Pure and shared by the board, the drawer and the server.

export const STAGE_KEYS = ["discover", "disciple", "deepen", "develop", "deploy"] as const;
export type StageKey = (typeof STAGE_KEYS)[number];
export const TRACK_KEYS = ["macro", "micro"] as const;
export type TrackKey = (typeof TRACK_KEYS)[number];
export const ENTRY_KINDS = ["note", "prayer", "milestone"] as const;
export type EntryKind = (typeof ENTRY_KINDS)[number] | "move";

export interface StageDef {
  key: StageKey;
  label: string;
  macro: string[];
  micro: string[];
}

export const STAGES: StageDef[] = [
  {
    key: "discover",
    label: "Discover",
    macro: ["Alpha Course"],
    micro: ["The Word One to One app & mentorship"],
  },
  {
    key: "disciple",
    label: "Disciple",
    macro: ["101 Cohort"],
    micro: ["Discipleship plan", "Books and podcasts", "The Word One to One app & mentoring"],
  },
  {
    key: "deepen",
    label: "Deepen",
    macro: ["Deep Discipleship Cohort"],
    micro: ["Books and podcasts"],
  },
  {
    key: "develop",
    label: "Develop",
    macro: ["Mac Lake's Leadership Training Program (or similar leadership cohorts)"],
    micro: ["Books and podcast recommendations"],
  },
  {
    key: "deploy",
    label: "Deploy",
    macro: [
      "Elders",
      "Deacons",
      "Community Group Leaders",
      "Church Planting Residents",
      "Serve Team Leaders",
    ],
    micro: [],
  },
];

export const TRACK_LABEL: Record<TrackKey, string> = { macro: "Macro", micro: "Micro" };
export const TRACK_HINT: Record<TrackKey, string> = {
  macro: "Cohorts & classes",
  micro: "Resources & 1-on-1 mentoring",
};
export const KIND_LABEL: Record<EntryKind, string> = {
  note: "Pastoral note",
  prayer: "Prayer update",
  milestone: "Milestone",
  move: "Moved",
};

export const DEFAULT_CONGREGATIONS = ["Forest Hills"];

export interface PathwayPerson {
  id: string;
  pco_person_id: string | null;
  full_name: string;
  congregation: string | null;
  stage: StageKey;
  track: TrackKey | null;
  stage_since: string;
}

export interface PathwayEntry {
  id: string;
  person_id: string;
  kind: EntryKind;
  body: string;
  entry_date: string;
  from_stage: string | null;
  from_track: string | null;
  to_stage: string | null;
  to_track: string | null;
  author_id: string | null;
  author_name: string | null;
  created_at: string;
}

export const isStage = (v: unknown): v is StageKey => STAGE_KEYS.includes(v as StageKey);
export const isTrack = (v: unknown): v is TrackKey => TRACK_KEYS.includes(v as TrackKey);

export function stageLabel(key: string | null | undefined): string {
  return STAGES.find((s) => s.key === key)?.label ?? "Unknown";
}

/** Whether a stage offers the given track. Deploy is Macro only. */
export function stageHasTrack(stage: StageKey, track: TrackKey | null): boolean {
  if (track === null || track === "macro") return true;
  return (STAGES.find((s) => s.key === stage)?.micro.length ?? 0) > 0;
}

/** A null track keeps a person in the stage only. The place a person actually lands: a track the stage lacks falls back to Macro. */
export function placement(stage: StageKey, track: TrackKey | null): { stage: StageKey; track: TrackKey | null } {
  return { stage, track: stageHasTrack(stage, track) ? track : "macro" };
}

/** The stage one step back (-1) or forward (+1), or null at either end. */
export function adjacentStage(stage: StageKey, dir: -1 | 1): StageKey | null {
  return STAGE_KEYS[STAGE_KEYS.indexOf(stage) + dir] ?? null;
}

export function placeLabel(stage: string | null, track: string | null): string {
  const t = isTrack(track) ? TRACK_LABEL[track] : "";
  return t ? `${stageLabel(stage)} · ${t}` : stageLabel(stage);
}

export interface PathwayFilters {
  q?: string;
  stage?: StageKey;
  track?: TrackKey;
  congregation?: string;
}

export function filterPeople<T extends PathwayPerson>(people: T[], f: PathwayFilters): T[] {
  const q = f.q?.trim().toLowerCase() ?? "";
  return people.filter(
    (p) =>
      (!q || p.full_name.toLowerCase().includes(q)) &&
      (!f.stage || p.stage === f.stage) &&
      (!f.track || p.track === f.track) &&
      (!f.congregation || (p.congregation ?? "") === f.congregation),
  );
}

/** Congregations to offer: the defaults plus any already used, without duplicates. */
export function congregationOptions(people: PathwayPerson[], defaults = DEFAULT_CONGREGATIONS): string[] {
  const seen = new Map<string, string>();
  for (const name of [...defaults, ...people.map((p) => p.congregation ?? "")]) {
    const clean = name.trim();
    if (clean && !seen.has(clean.toLowerCase())) seen.set(clean.toLowerCase(), clean);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
}

/** Today's date in the church's time zone, as YYYY-MM-DD. */
export function todayChicago(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
