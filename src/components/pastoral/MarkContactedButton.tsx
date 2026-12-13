import { useRef, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function MarkContactedButton({ personName, onLog }: {
  personName: string;
  onLog: () => Promise<void>;
}) {
  const pending = useRef(false);
  const [saving, setSaving] = useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      className="min-h-11 shrink-0 gap-1.5 px-2 text-xs sm:px-3"
      aria-label={`Mark ${personName} contacted`}
      disabled={saving}
      onClick={async (event) => {
        event.stopPropagation();
        if (pending.current) return;
        pending.current = true;
        setSaving(true);
        try {
          await onLog();
          toast.success(`Contact logged for ${personName}`);
        } catch {
          toast.error("Contact could not be saved. Please try again.");
        } finally {
          pending.current = false;
          setSaving(false);
        }
      }}
    >
      {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
      {saving ? "Saving…" : "Mark Contacted"}
    </Button>
  );
}