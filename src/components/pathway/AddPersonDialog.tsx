import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { addPathwayPerson } from "@/lib/pathway.functions";
import { STAGES, TRACK_KEYS, TRACK_LABEL, isStage, isTrack, placement, stageHasTrack, type StageKey, type TrackKey } from "@/lib/pathway";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** People on the elder care list who are not on the pathway yet. */
  available: { id: string; name: string }[];
  listError: string | null;
  congregations: string[];
  onAdded: () => void;
}

export function AddPersonDialog({ open, onOpenChange, available, listError, congregations, onAdded }: Props) {
  const add = useServerFn(addPathwayPerson);
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<{ id: string; name: string } | null>(null);
  const [stage, setStage] = useState<StageKey>("discover");
  const [track, setTrack] = useState<TrackKey>("macro");
  const [congregation, setCongregation] = useState(congregations[0] ?? "");

  const matches = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (needle ? available.filter((p) => p.name.toLowerCase().includes(needle)) : available).slice(0, 40);
  }, [q, available]);

  const save = useMutation({
    mutationFn: () => {
      if (!picked) throw new Error("Choose a person first.");
      return add({ data: { pcoPersonId: picked.id, stage, track: placement(stage, track).track, congregation } });
    },
    onSuccess: () => {
      toast.success(`${picked?.name ?? "Person"} added to the pathway`);
      setPicked(null);
      setQ("");
      onAdded();
      onOpenChange(false);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Couldn't add that person."),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add someone to the pathway</DialogTitle>
          <DialogDescription>People come from the same Planning Center list used for elder care.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="pathway-add-search">Person</Label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <Input
                id="pathway-add-search"
                className="pl-8"
                placeholder="Search the elder care list"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            {listError ? (
              <p className="text-sm text-destructive">{listError}</p>
            ) : (
              <ul className="max-h-44 overflow-y-auto rounded-md border border-border divide-y divide-border" aria-label="Matching people">
                {matches.length === 0 ? (
                  <li className="px-3 py-2 text-sm text-muted-foreground">
                    {available.length === 0 ? "Everyone on the elder care list is already on the pathway." : "No one matches that search."}
                  </li>
                ) : (
                  matches.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => setPicked(p)}
                        aria-pressed={picked?.id === p.id}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-muted aria-pressed:bg-accent/50"
                      >
                        <span className="truncate">{p.name}</span>
                        {picked?.id === p.id ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
                      </button>
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Stage</Label>
              <Select value={stage} onValueChange={(v) => isStage(v) && setStage(v)}>
                <SelectTrigger aria-label="Stage"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STAGES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Track</Label>
              <Select value={placement(stage, track).track} onValueChange={(v) => isTrack(v) && setTrack(v)}>
                <SelectTrigger aria-label="Track"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TRACK_KEYS.filter((t) => stageHasTrack(stage, t)).map((t) => (
                    <SelectItem key={t} value={t}>{TRACK_LABEL[t]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pathway-add-congregation">Congregation</Label>
            <Input
              id="pathway-add-congregation"
              list="pathway-congregations"
              value={congregation}
              maxLength={80}
              onChange={(e) => setCongregation(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => save.mutate()} disabled={!picked || save.isPending}>
            {save.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            Add to pathway
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
