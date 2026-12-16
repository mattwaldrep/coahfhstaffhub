import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { AlertCircle, ChevronLeft, ChevronRight, Loader2, Plus, Search, X } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AddPersonDialog } from "@/components/pathway/AddPersonDialog";
import { PathwayPersonDrawer } from "@/components/pathway/PathwayPersonDrawer";
import { getPathwayBoard, movePathwayPerson } from "@/lib/pathway.functions";
import {
  STAGES,
  TRACK_HINT,
  TRACK_KEYS,
  TRACK_LABEL,
  adjacentStage,
  congregationOptions,
  filterPeople,
  isStage,
  isTrack,
  placement,
  stageHasTrack,
  stageLabel,
  type PathwayPerson,
  type StageDef,
  type StageKey,
  type TrackKey,
} from "@/lib/pathway";

type PathwaySearch = { q?: string; stage?: StageKey; track?: TrackKey; cong?: string };
type FilterKey = keyof PathwaySearch;

export const Route = createFileRoute("/pathway")({
  validateSearch: (s: Record<string, unknown>): PathwaySearch => {
    const out: PathwaySearch = {};
    const q = s["q"];
    const stage = s["stage"];
    const track = s["track"];
    const cong = s["cong"];
    if (typeof q === "string" && q) out.q = q.slice(0, 80);
    if (isStage(stage)) out.stage = stage;
    if (isTrack(track)) out.track = track;
    if (typeof cong === "string" && cong) out.cong = cong.slice(0, 80);
    return out;
  },
  head: () => ({
    meta: [
      { title: "Discipleship Pathway · COAH Leadership Hub" },
      { name: "description", content: "Where each person is on the discipleship pathway, from Discover to Deploy." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PathwayPage,
});

const ALL = "all";
const since = (d: string) => format(new Date(`${d}T12:00:00`), "MMM d, yyyy");

function PathwayPage() {
  return (
    <AppShell>
      <Body />
    </AppShell>
  );
}

function Body() {
  const { hasStaffAccess, isFullElder, loading } = useAuth();
  const allowed = hasStaffAccess || isFullElder;
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const qc = useQueryClient();
  const fetchBoard = useServerFn(getPathwayBoard);
  const move = useServerFn(movePathwayPerson);
  const [addOpen, setAddOpen] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  const boardKey = ["pathway", "board"];
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: boardKey,
    queryFn: () => fetchBoard(),
    enabled: allowed,
  });

  const mover = useMutation({
    mutationFn: (v: { id: string; stage: StageKey; track: TrackKey }) => move({ data: v }),
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: boardKey });
      const before = qc.getQueryData<typeof data>(boardKey);
      if (before) {
        qc.setQueryData(boardKey, {
          ...before,
          people: before.people.map((p) => (p.id === v.id ? { ...p, stage: v.stage, track: v.track } : p)),
        });
      }
      return { before };
    },
    onError: (e, _v, ctx) => {
      if (ctx?.before) qc.setQueryData(boardKey, ctx.before);
      toast.error(e instanceof Error ? e.message : "Couldn't move that person.");
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["pathway"] }),
  });

  const people: PathwayPerson[] = useMemo(() => data?.people ?? [], [data]);
  const congregations = useMemo(() => congregationOptions(people), [people]);
  const shown = useMemo(
    () => filterPeople(people, { ...(search.q ? { q: search.q } : {}), ...(search.cong ? { congregation: search.cong } : {}) }),
    [people, search.q, search.cong],
  );
  const available = useMemo(() => {
    const placed = new Set(people.map((p) => p.pco_person_id));
    return (data?.careList ?? []).filter((p) => !placed.has(p.id));
  }, [data, people]);

  function movePerson(p: PathwayPerson, stage: StageKey, track: TrackKey) {
    const next = placement(stage, track);
    if (next.stage === p.stage && next.track === p.track) return;
    mover.mutate({ id: p.id, ...next });
  }

  function setFilter(key: FilterKey, value: string) {
    navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const next: Record<string, string> = {};
        for (const k of ["q", "stage", "track", "cong"] as const) {
          const v = k === key ? value : prev[k];
          if (v) next[k] = v;
        }
        return next as PathwaySearch;
      },
    });
  }

  if (loading) return null;
  if (!allowed) {
    return <div className="p-6 text-sm text-muted-foreground">The Discipleship Pathway is available to staff and elders.</div>;
  }

  const stages = search.stage ? STAGES.filter((s) => s.key === search.stage) : STAGES;
  const tracks = search.track ? TRACK_KEYS.filter((t) => t === search.track) : TRACK_KEYS;
  const filtered = !!(search.q || search.stage || search.track || search.cong);
  const openPerson = people.find((p) => p.id === openId) ?? null;
  const columns = { gridTemplateColumns: `repeat(${stages.length}, minmax(${stages.length === 1 ? "0px" : "180px"}, 1fr))` };

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <datalist id="pathway-congregations">
        {congregations.map((c) => <option key={c} value={c} />)}
      </datalist>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:flex sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-semibold tracking-tight">Discipleship Pathway</h1>
          <p className="text-sm text-muted-foreground">
            Discover → Disciple → Deepen → Develop → Deploy. Drag a person to a new stage, or open them to add notes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : null}
            Refresh
          </Button>
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Add person
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input
            aria-label="Search by name"
            placeholder="Search by name"
            className="pl-8"
            value={search.q ?? ""}
            onChange={(e) => setFilter("q", e.target.value)}
          />
        </div>
        <Select value={search.stage ?? ALL} onValueChange={(v) => setFilter("stage", v === ALL ? "" : v)}>
          <SelectTrigger className="w-36" aria-label="Filter by stage"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All stages</SelectItem>
            {STAGES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={search.track ?? ALL} onValueChange={(v) => setFilter("track", v === ALL ? "" : v)}>
          <SelectTrigger className="w-36" aria-label="Filter by track"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Both tracks</SelectItem>
            {TRACK_KEYS.map((t) => <SelectItem key={t} value={t}>{TRACK_LABEL[t]}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={search.cong ?? ALL} onValueChange={(v) => setFilter("cong", v === ALL ? "" : v)}>
          <SelectTrigger className="w-44" aria-label="Filter by congregation"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All congregations</SelectItem>
            {congregations.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        {filtered ? (
          <Button variant="ghost" size="sm" onClick={() => navigate({ to: ".", replace: true, search: {} })}>
            <X className="mr-1 h-3.5 w-3.5" aria-hidden="true" /> Clear
          </Button>
        ) : null}
        <span className="text-xs text-muted-foreground sm:ml-auto">
          {shown.length} of {people.length} {people.length === 1 ? "person" : "people"}
        </span>
      </div>

      {data?.redacted ? (
        <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
          Preview: names and note text are hidden here. The published Hub shows the real ones.
        </p>
      ) : null}
      {data?.listError ? (
        <p className="flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" /> {data.listError}
        </p>
      ) : null}

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading the pathway…</p>
      ) : isError ? (
        <p className="flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error instanceof Error ? error.message : "The pathway couldn't be loaded."}
        </p>
      ) : (
        <div className="overflow-x-auto pb-3">
          <div className="grid gap-x-3 gap-y-2" style={columns}>
            {stages.map((s) => (
              <StageCard key={s.key} stage={s} count={shown.filter((p) => p.stage === s.key).length} />
            ))}
            {tracks.map((t) =>
              stages.map((s) => (
                <Lane
                  key={`${s.key}-${t}`}
                  stage={s.key}
                  track={t}
                  people={shown.filter((p) => p.stage === s.key && p.track === t)}
                  dragging={dragId !== null}
                  onDragStart={setDragId}
                  onDragEnd={() => setDragId(null)}
                  onDropPerson={(id) => {
                    const p = people.find((x) => x.id === id);
                    if (p) movePerson(p, s.key, t);
                    setDragId(null);
                  }}
                  onOpen={setOpenId}
                  onStep={(p, dir) => {
                    const to = adjacentStage(p.stage, dir);
                    if (to) movePerson(p, to, p.track);
                  }}
                />
              )),
            )}
          </div>
        </div>
      )}

      <AddPersonDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        available={available}
        listError={data?.listError ?? null}
        congregations={congregations}
        onAdded={() => qc.invalidateQueries({ queryKey: ["pathway"] })}
      />
      <PathwayPersonDrawer
        person={openPerson}
        redacted={data?.redacted ?? false}
        onClose={() => setOpenId(null)}
        onMove={movePerson}
      />
    </div>
  );
}

function StageCard({ stage, count }: { stage: StageDef; count: number }) {
  const step = STAGES.findIndex((s) => s.key === stage.key) + 1;
  return (
    <section aria-label={`${stage.label} stage`} className="flex flex-col rounded-xl border border-border bg-card shadow-soft">
      <header className="flex items-center gap-2.5 rounded-t-xl bg-foreground px-3 py-2.5 text-background">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
          {step}
        </span>
        <h2 className="min-w-0 flex-1 truncate font-display text-lg font-semibold">{stage.label}</h2>
        <span className="text-xs opacity-80">{count}</span>
      </header>
      <div className="space-y-3 p-3 text-sm">
        {TRACK_KEYS.map((t) => (
          <div key={t}>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {TRACK_LABEL[t]} · {TRACK_HINT[t]}
            </p>
            {stage[t].length === 0 ? (
              <p className="text-muted-foreground">None</p>
            ) : t === "macro" && stage.key === "deploy" ? (
              <>
                <p>All leadership tracks:</p>
                <ul className="list-disc pl-4 text-muted-foreground">
                  {stage[t].map((item) => <li key={item}>{item}</li>)}
                </ul>
              </>
            ) : (
              <ul className="space-y-0.5">
                {stage[t].map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function Lane({
  stage,
  track,
  people,
  dragging,
  onDragStart,
  onDragEnd,
  onDropPerson,
  onOpen,
  onStep,
}: {
  stage: StageKey;
  track: TrackKey;
  people: PathwayPerson[];
  dragging: boolean;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  onDropPerson: (id: string) => void;
  onOpen: (id: string) => void;
  onStep: (p: PathwayPerson, dir: -1 | 1) => void;
}) {
  const [over, setOver] = useState(false);
  const label = `${stageLabel(stage)} ${TRACK_LABEL[track]}`;
  if (!stageHasTrack(stage, track)) {
    return (
      <div className="flex min-h-24 items-center justify-center rounded-lg border border-dashed border-border px-3 text-center text-xs text-muted-foreground">
        Deploy has no Micro track
      </div>
    );
  }
  return (
    <section
      aria-label={`${label} people`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const id = e.dataTransfer.getData("text/plain");
        if (id) onDropPerson(id);
      }}
      className={`min-h-24 rounded-lg border p-2 transition-colors ${
        over ? "border-primary bg-primary/10" : dragging ? "border-dashed border-primary/50 bg-muted/60" : "border-border bg-muted/60"
      }`}
    >
      <p className="mb-1.5 flex items-center justify-between px-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        <span>{TRACK_LABEL[track]}</span>
        <span>{people.length}</span>
      </p>
      <ul className="space-y-1.5">
        {people.map((p) => {
          const prev = adjacentStage(p.stage, -1);
          const next = adjacentStage(p.stage, 1);
          return (
            <li
              key={p.id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("text/plain", p.id);
                e.dataTransfer.effectAllowed = "move";
                onDragStart(p.id);
              }}
              onDragEnd={onDragEnd}
              className="grid cursor-grab grid-cols-[auto_minmax(0,1fr)_auto] items-center rounded-md border border-border bg-card shadow-card active:cursor-grabbing"
            >
              <button
                type="button"
                className="flex h-10 w-8 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-25"
                disabled={!prev}
                aria-label={prev ? `Move ${p.full_name} back to ${stageLabel(prev)}` : `${p.full_name} is at the first stage`}
                onClick={() => onStep(p, -1)}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button type="button" className="min-w-0 py-1.5 text-left" onClick={() => onOpen(p.id)}>
                <span className="block truncate text-sm font-medium">{p.full_name}</span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {p.congregation ? `${p.congregation} · ` : ""}since {since(p.stage_since)}
                </span>
              </button>
              <button
                type="button"
                className="flex h-10 w-8 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-25"
                disabled={!next}
                aria-label={next ? `Move ${p.full_name} forward to ${stageLabel(next)}` : `${p.full_name} is at the last stage`}
                onClick={() => onStep(p, 1)}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
