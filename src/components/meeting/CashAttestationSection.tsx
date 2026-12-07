import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertCircle, CheckCircle2, Circle, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { StandingSection, NotesField } from "@/components/meeting/MeetingSections";
import { listCashAttestations } from "@/lib/cash-attestation.functions";
import { CashDepositSummary } from "@/components/cash-giving/CashDepositSummary";

export function CashAttestationSection({ meetingId, meetingDate }: { meetingId: string; meetingDate: string }) {
  const fetcher = useServerFn(listCashAttestations);
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["cash-attestations", meetingId, meetingDate],
    queryFn: () => fetcher({ data: { meetingId, meetingDate } }),
    staleTime: 60_000,
  });

  const submissions = data?.submissions ?? [];
  const problem = isError ? ((error as Error)?.message ?? "Failed to load.") : data?.error;

  return (
    <StandingSection
      title="Cash Giving Attestation"
      subtitle="This week's cash giving attestation, submitted in Sunday Ops."
      defaultOpen={false}
      badge={
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-normal">
          {isLoading ? "…" : problem ? "unavailable" : submissions.length > 0 ? "submitted" : "not submitted"}
        </span>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : null}
            Refresh
          </Button>
          {data?.sinceLabel ? (
            <span className="text-xs text-muted-foreground">
              Since {format(new Date(`${data.sinceLabel}T12:00:00`), "EEE MMM d")}
            </span>
          ) : null}
        </div>

        {!isLoading && <CashDepositSummary meetingDate={meetingDate} />}

        {isLoading ? (
          <div className="text-sm text-muted-foreground flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading from Sunday Ops…
          </div>
        ) : problem ? (
          <div className="text-sm text-destructive flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {problem}
          </div>
        ) : submissions.length === 0 ? (
          <div className="text-sm text-muted-foreground">
            No attestation has been submitted since the last meeting.
          </div>
        ) : (
          <ul className="space-y-2">
            {submissions.map((s) => (
              <li key={s.id} className="rounded-md border border-border bg-card p-3 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="text-sm font-medium">{s.submitted_by ?? "Unknown submitter"}</div>
                  <div className="text-xs text-muted-foreground">
                    {s.created_at ? format(new Date(s.created_at), "EEE MMM d, p") : (s.submission_date ?? "")}
                  </div>
                </div>

                {s.entries.length === 0 && s.photos.length === 0 ? (
                  <div className="text-sm text-muted-foreground italic">No answers recorded.</div>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {s.entries.map((e, i) =>
                      e.kind === "check" ? (
                        <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 items-start">
                          {e.checked ? (
                            <CheckCircle2 className="w-4 h-4 mt-0.5 text-primary" aria-label="Confirmed" />
                          ) : (
                            <Circle className="w-4 h-4 mt-0.5 text-destructive" aria-label="Not confirmed" />
                          )}
                          <span className={e.checked ? "" : "text-destructive"}>
                            {e.label}
                            {e.checked ? "" : " (not confirmed)"}
                          </span>
                        </li>
                      ) : (
                        <li key={i}>
                          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{e.label}</div>
                          <div className="whitespace-pre-wrap break-words">
                            {e.value || <span className="text-muted-foreground italic">No answer</span>}
                          </div>
                        </li>
                      ),
                    )}
                  </ul>
                )}

                {s.photos.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {s.photos.map((url, i) => (
                      <a
                        key={i}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-md border border-border overflow-hidden hover:opacity-90 transition-opacity"
                      >
                        <img src={url} alt={`Attestation photo ${i + 1}`} className="h-28 w-28 object-cover" loading="lazy" />
                      </a>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        <NotesField meetingId={meetingId} sectionKey="cash_attestation" placeholder="Anything to follow up on…" />
      </div>
    </StandingSection>
  );
}
