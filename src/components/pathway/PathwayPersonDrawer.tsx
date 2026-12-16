import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { ArrowRight, ExternalLink, Flag, HandHeart, Loader2, NotebookPen, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/auth-context";
import {
  addPathwayEntry,
  deletePathwayEntry,
  deletePathwayPerson,
  getPathwayEntries,
  updatePathwayPerson,
} from "@/lib/pathway.functions";
import {
  ENTRY_KINDS,
  KIND_LABEL,
  STAGES,
  TRACK_KEYS,
  TRACK_LABEL,
  isStage,
  isTrack,
  placeLabel,
  stageHasTrack,
  todayChicago,
  type EntryKind,
  type PathwayEntry,
  type PathwayPerson,
  type StageKey,
  type TrackKey,
} from "@/lib/pathway";

const day = (d: string) => format(new Date(`${d}T12:00:00`), "MMM d, yyyy");
const KIND_ICON: Record<EntryKind, React.ComponentType<{ className?: string }>> = {
  note: NotebookPen,
  prayer: HandHeart,
  milestone: Flag,
  move: ArrowRight,
};

interface Props {
  person: PathwayPerson | null;
  redacted: boolean;
  onClose: () => void;
  onMove: (person: PathwayPerson, stage: StageKey, track: TrackKey) => void;
}

export function PathwayPersonDrawer({ person, redacted, onClose, onMove }: Props) {
  return (
    <Sheet open={!!person} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        {person ? <DrawerBody key={person.id} person={person} redacted={redacted} onClose={onClose} onMove={onMove} /> : null}
      </SheetContent>
    </Sheet>
  );
}

function DrawerBody({ person, redacted, onClose, onMove }: Props & { person: PathwayPerson }) {
  const qc = useQueryClient();
  const { hasRole } = useAuth();
  const fetchEntries = useServerFn(getPathwayEntries);
  const saveEntry = useServerFn(addPathwayEntry);
  const removeEntry = useServerFn(deletePathwayEntry);
  const savePerson = useServerFn(updatePathwayPerson);
  const removePerson = useServerFn(deletePathwayPerson);

  const [congregation, setCongregation] = useState(person.congregation ?? "");
  useEffect(() => setCongregation(person.congregation ?? ""), [person.congregation]);
  const [kind, setKind] = useState<(typeof ENTRY_KINDS)[number]>("note");
  const [entryDate, setEntryDate] = useState(todayChicago());
  const [body, setBody] = useState("");

  const entriesKey = ["pathway", "entries", person.id];
  const { data, isLoading, isError } = useQuery({
    queryKey: entriesKey,
    queryFn: () => fetchEntries({ data: { personId: person.id } }),
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["pathway"] });
  const fail = (fallback: string) => (e: unknown) => toast.error(e instanceof Error ? e.message : fallback);

  const addEntry = useMutation({
    mutationFn: () => saveEntry({ data: { personId: person.id, kind, body, entryDate } }),
    onSuccess: () => {
      setBody("");
      toast.success(`${KIND_LABEL[kind]} saved`);
      refresh();
    },
    onError: fail("Couldn't save that entry."),
  });
  const delEntry = useMutation({
    mutationFn: (id: string) => removeEntry({ data: { id } }),
    onSuccess: () => refresh(),
    onError: fail("Couldn't remove that entry."),
  });
  const saveCongregation = useMutation({
    mutationFn: () => savePerson({ data: { id: person.id, congregation } }),
    onSuccess: () => {
      toast.success("Congregation saved");
      refresh();
    },
    onError: fail("Couldn't save the congregation."),
  });
  const delPerson = useMutation({
    mutationFn: () => removePerson({ data: { id: person.id } }),
    onSuccess: () => {
      toast.success(`${person.full_name} removed from the pathway`);
      refresh();
      onClose();
    },
    onError: fail("Couldn't remove that person."),
  });

  const entries: PathwayEntry[] = data?.entries ?? [];
  const congregationDirty = congregation.trim() !== (person.congregation ?? "");

  return (
    <div className="space-y-6">
      <SheetHeader className="text-left">
        <SheetTitle className="font-display text-2xl">{person.full_name}</SheetTitle>
        <SheetDescription>
          {placeLabel(person.stage, person.track)} · in this stage since {day(person.stage_since)}
        </SheetDescription>
        {person.pco_person_id ? (
          <a
            href={`https://people.planningcenteronline.com/people/${person.pco_person_id}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
          >
            Open in Planning Center <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : null}
      </SheetHeader>

      {redacted ? (
        <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
          Names and note text are hidden in the preview. The published Hub shows the real ones.
        </p>
      ) : null}

      <section className="space-y-3" aria-label="Placement">
        <h3 className="text-sm font-semibold">Placement</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Stage</Label>
            <Select value={person.stage} onValueChange={(v) => isStage(v) && onMove(person, v, person.track)}>
              <SelectTrigger aria-label="Stage"><SelectValue /></SelectTrigger>
              <SelectContent>
                {STAGES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Track</Label>
            <Select value={person.track} onValueChange={(v) => isTrack(v) && onMove(person, person.stage, v)}>
              <SelectTrigger aria-label="Track"><SelectValue /></SelectTrigger>
              <SelectContent>
                {TRACK_KEYS.filter((t) => stageHasTrack(person.stage, t)).map((t) => (
                  <SelectItem key={t} value={t}>{TRACK_LABEL[t]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pathway-congregation">Congregation</Label>
          <div className="flex gap-2">
            <Input
              id="pathway-congregation"
              list="pathway-congregations"
              value={congregation}
              maxLength={80}
              onChange={(e) => setCongregation(e.target.value)}
            />
            {congregationDirty ? (
              <Button size="sm" className="h-9" onClick={() => saveCongregation.mutate()} disabled={saveCongregation.isPending}>
                Save
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      <section className="space-y-3" aria-label="Add to history">
        <h3 className="text-sm font-semibold">Add to history</h3>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Entry type">
          {ENTRY_KINDS.map((k) => (
            <Button key={k} type="button" size="sm" variant={kind === k ? "default" : "outline"} aria-pressed={kind === k} onClick={() => setKind(k)}>
              {KIND_LABEL[k]}
            </Button>
          ))}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pathway-entry-date">Date</Label>
          <Input id="pathway-entry-date" type="date" className="w-44" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pathway-entry-body">{KIND_LABEL[kind]}</Label>
          <Textarea id="pathway-entry-body" rows={3} maxLength={5000} value={body} onChange={(e) => setBody(e.target.value)} />
        </div>
        <Button onClick={() => addEntry.mutate()} disabled={!body.trim() || !entryDate || addEntry.isPending}>
          {addEntry.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          Save entry
        </Button>
      </section>

      <section className="space-y-3" aria-label="History">
        <h3 className="text-sm font-semibold">History</h3>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading history…</p>
        ) : isError ? (
          <p className="text-sm text-destructive">The history couldn't be loaded.</p>
        ) : entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing recorded yet.</p>
        ) : (
          <ol className="space-y-3">
            {entries.map((e) => {
              const Icon = KIND_ICON[e.kind] ?? NotebookPen;
              const canDelete = e.kind !== "move" && (e.author_id === data?.userId || hasRole("core"));
              return (
                <li key={e.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3 rounded-md border border-border bg-card p-3">
                  <Icon className="mt-0.5 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{KIND_LABEL[e.kind]}</span> · {day(e.entry_date)}
                      {e.author_name ? ` · ${e.author_name}` : ""}
                    </p>
                    {e.kind === "move" ? (
                      <p className="text-sm">
                        {e.from_stage ? `${placeLabel(e.from_stage, e.from_track)} → ` : "Added at "}
                        {placeLabel(e.to_stage, e.to_track)}
                      </p>
                    ) : null}
                    {e.body ? <p className="whitespace-pre-wrap break-words text-sm">{e.body}</p> : null}
                  </div>
                  {canDelete ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      aria-label={`Remove ${KIND_LABEL[e.kind].toLowerCase()} from ${day(e.entry_date)}`}
                      onClick={() => delEntry.mutate(e.id)}
                      disabled={delEntry.isPending}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
            <Trash2 className="mr-1.5 h-4 w-4" aria-hidden="true" /> Remove from pathway
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {person.full_name} from the pathway?</AlertDialogTitle>
            <AlertDialogDescription>
              Their placement and every note, prayer update and milestone recorded here will be deleted. Planning Center is not changed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction onClick={() => delPerson.mutate()}>Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
