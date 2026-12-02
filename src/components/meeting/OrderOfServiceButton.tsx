import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { FileDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getOrderOfService } from "@/lib/order-of-service.functions";
import coahMark from "@/assets/coah-mark.png.asset.json";

async function bytes(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Couldn't load ${url}`);
  return new Uint8Array(await res.arrayBuffer());
}

function save(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function OrderOfServiceButton({ sundayIso }: { sundayIso: string }) {
  const loadFn = useServerFn(getOrderOfService);
  const [busy, setBusy] = useState(false);

  async function generate() {
    setBusy(true);
    try {
      const r = await loadFn({ data: { sundayIso } });
      if (!r.ok) { toast.error(r.error); return; }
      const [{ buildOrderOfServicePdf }, serif, serifBold, sans, mark] = await Promise.all([
        import("@/lib/order-of-service-pdf"),
        bytes("/fonts/SourceSerif4-Regular.ttf"),
        bytes("/fonts/SourceSerif4-Semibold.ttf"),
        bytes("/fonts/PlusJakartaSans-Bold.ttf"),
        bytes(coahMark.url),
      ]);
      const pdf = await buildOrderOfServicePdf(r.order, { serif, serifBold, sans, mark });
      const blob = new Blob([pdf.bytes as BlobPart], { type: "application/pdf" });
      const filename = `Order-of-Service-${r.order.dateIso}.pdf`;
      save(blob, filename);
      const sheet = pdf.pages === 1 ? "1 page" : "2 pages (front and back)";
      const publicNote = r.publicView === "switched_on" ? "Public view switched on in Planning Center."
        : r.publicView === "failed" ? "Couldn't switch on the public view in Planning Center — turn it on there if you need it."
        : undefined;
      if (pdf.truncated) {
        toast.warning("This service is too long for one sheet, so the end was cut off. Shorten the plan's text in Planning Center and try again.", {
          duration: 15000, ...(publicNote ? { description: publicNote } : {}), action: { label: "Download", onClick: () => save(blob, filename) },
        });
      } else {
        toast.success(`Order of Service ready — ${sheet}.`, { ...(publicNote ? { description: publicNote } : {}), action: { label: "Download again", onClick: () => save(blob, filename) } });
      }
    } catch (e) {
      console.error(e);
      toast.error("Couldn't create the Order of Service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button size="sm" variant="outline" onClick={generate} disabled={busy}>
      {busy ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5 mr-1.5" />}
      Order Of Service
    </Button>
  );
}
