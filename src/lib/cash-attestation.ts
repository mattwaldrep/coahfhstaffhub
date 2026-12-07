/**
 * Pure helpers for the Cash Giving Attestation card in the staff meeting.
 * The form itself lives in Sunday Ops; the Hub only reads and displays it.
 */

export type AttestationEntry =
  | { kind: "check"; label: string; checked: boolean }
  | { kind: "field"; label: string; value: string };

export type AttestationSubmission = {
  id: string;
  submitted_by: string | null;
  created_at: string;
  submission_date: string | null;
  entries: AttestationEntry[];
  photos: string[];
};

export type AttestationResponse = {
  submissions: AttestationSubmission[];
  sinceLabel: string;
  error?: string;
};

function text(v: unknown): string {
  if (v == null) return "";
  if (Array.isArray(v)) return v.map((x) => text(x)).filter(Boolean).join(", ");
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (typeof v === "object") return "";
  return String(v).trim();
}

/** Interpret the raw `checked_items` rows stored by the Sunday Ops form renderer. */
export function parseAttestationItems(raw: unknown): { entries: AttestationEntry[]; photos: string[] } {
  const entries: AttestationEntry[] = [];
  const photos: string[] = [];
  for (const item of Array.isArray(raw) ? raw : []) {
    if (!item || typeof item !== "object") continue;
    const it = item as Record<string, unknown>;
    const type = typeof it["type"] === "string" ? (it["type"] as string) : "checkbox";
    const label = text(it["label"] ?? it["text"] ?? it["question"] ?? it["title"]) || "Answer";

    if (type === "photo") {
      const urls = Array.isArray(it["urls"]) ? it["urls"] : [];
      for (const u of urls) if (typeof u === "string" && u) photos.push(u);
      continue;
    }
    if (type === "checkbox") {
      entries.push({ kind: "check", label, checked: it["checked"] === true });
      continue;
    }
    if (type === "table") {
      const cols = Array.isArray(it["columns"]) ? (it["columns"] as Record<string, unknown>[]) : [];
      const rows = Array.isArray(it["rows"]) ? (it["rows"] as Record<string, unknown>[]) : [];
      const lines = rows
        .map((r) =>
          cols
            .map((c) => {
              const v = text(r?.[String(c?.["key"] ?? "")]);
              return v ? `${text(c?.["label"])}: ${v}` : "";
            })
            .filter(Boolean)
            .join(" · "),
        )
        .filter(Boolean);
      if (lines.length) entries.push({ kind: "field", label, value: lines.join("\n") });
      continue;
    }
    const value = text(it["value"] ?? it["selected"] ?? it["answer"] ?? it["response"]);
    // Unanswered questions stay visible: a blank on an attestation matters.
    entries.push({ kind: "field", label, value });
  }
  return { entries, photos };
}

/**
 * Submissions belong to a meeting when they arrived after the previous meeting
 * and no later than the end of the meeting day (Central time), so an older
 * meeting keeps showing its own week's attestation.
 */
export function attestationUntil(meetingDate: string): string {
  const d = new Date(`${meetingDate}T06:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString();
}
