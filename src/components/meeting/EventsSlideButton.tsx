import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CloudUpload, Download, ImageIcon, Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { saveEventsSlideToPco } from "@/lib/events-slide.functions";
import { SLIDE, eventFromAnnouncement, layoutSlide, type SlideEvent } from "@/lib/events-slide";
import lateSerif from "@/assets/late-serif-variable.ttf.asset.json";
import template from "@/assets/upcoming-events-template.png.asset.json";

const TITLE_FONT = "Late Serif Slide";
type Resources = { background: ImageBitmap };
let resources: Promise<Resources> | null = null;

function loadResources(): Promise<Resources> {
  resources ??= (async () => {
    const face = new FontFace(TITLE_FONT, `url(${lateSerif.url})`, { weight: "400 900" });
    document.fonts.add(await face.load());
    await document.fonts.load(`400 ${SLIDE.dateSize}px Inter`);
    const res = await fetch(template.url);
    if (!res.ok) throw new Error("Couldn't load the slide background");
    return { background: await createImageBitmap(await res.blob()) };
  })().catch((e) => { resources = null; throw e; });
  return resources;
}

function fontFor(kind: "title" | "date", size: number) {
  return kind === "title" ? `400 ${size}px "${TITLE_FONT}"` : `400 ${size}px Inter, sans-serif`;
}

function draw(canvas: HTMLCanvasElement, background: ImageBitmap, events: SlideEvent[]) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  ctx.drawImage(background, 0, 0, SLIDE.width, SLIDE.height);
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "alphabetic";
  const layout = layoutSlide(events, (text, size) => {
    ctx.font = fontFor("title", size);
    return ctx.measureText(text).width;
  });
  for (const line of layout.lines) {
    ctx.font = fontFor(line.kind, line.size);
    ctx.fillText(line.text, line.x, line.baseline);
  }
  return layout.shrunk;
}

export function EventsSlideButton({ sundayIso, announcements }: { sundayIso: string; announcements: string[] }) {
  const [open, setOpen] = useState(false);
  const [events, setEvents] = useState<SlideEvent[]>([]);
  const [ready, setReady] = useState<Resources | null>(null);
  const [shrunk, setShrunk] = useState(false);
  const [saving, setSaving] = useState(false);
  const saveFn = useServerFn(saveEventsSlideToPco);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  function openDialog() {
    const filled = announcements.filter((a) => a.trim()).map(eventFromAnnouncement);
    setEvents(filled.length > 0 ? filled : [{ title: "", date: "" }]);
    setOpen(true);
    loadResources().then(setReady).catch((e) => {
      console.error(e);
      toast.error("Couldn't load the slide background or fonts. Please try again.");
    });
  }

  useEffect(() => {
    if (!open || !ready || !canvasRef.current) return;
    setShrunk(draw(canvasRef.current, ready.background, events));
  }, [open, ready, events]);

  function update(i: number, patch: Partial<SlideEvent>) {
    setEvents((list) => list.map((e, n) => (n === i ? { ...e, ...patch } : e)));
  }

  function download() {
    canvasRef.current?.toBlob((blob) => {
      if (!blob) { toast.error("Couldn't create the slide image."); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Upcoming-Events-${sundayIso}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
      toast.success("Events slide downloaded — drag it onto the slide in ProPresenter.");
    }, "image/jpeg", 0.92);
  }

  async function saveToPco() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSaving(true);
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
      if (!blob) { toast.error("Couldn't create the slide image."); return; }
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
      const res = await saveFn({ data: { sundayIso, jpgBase64: dataUrl.slice(dataUrl.indexOf(",") + 1) } });
      if (!res.ok) { toast.error(res.error); return; }
      toast.success(`Attached to Announcement 1 in the ${res.planDate} plan in Planning Center.`, { description: res.filename });
    } catch (e) {
      console.error(e);
      toast.error("Couldn't save the slide to Planning Center. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const hasEvent = events.some((e) => e.title.trim());

  return (
    <>
      <Button size="sm" variant="outline" onClick={openDialog}>
        <ImageIcon className="w-3.5 h-3.5 mr-1.5" />
        Events Slide
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Upcoming Events slide</DialogTitle>
            <DialogDescription>
              Filled in from this Sunday's announcements. Edit anything, then download the image or attach it to Announcement 1 in this Sunday's plan in Planning Center.
            </DialogDescription>
          </DialogHeader>

          <div className="relative w-full">
            <canvas
              ref={canvasRef}
              width={SLIDE.width}
              height={SLIDE.height}
              className="block h-auto w-full rounded-md border border-border bg-muted"
              aria-label="Slide preview"
            />
            {!ready && (
              <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Loading preview…
              </div>
            )}
          </div>
          {shrunk && (
            <p className="text-xs text-muted-foreground">
              These events are too long for the usual text size, so the text was made smaller to fit.
            </p>
          )}

          <div className="space-y-3">
            {events.map((ev, i) => (
              <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-md border border-border p-3">
                <div className="grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                  <div className="space-y-1">
                    <Label htmlFor={`slide-title-${i}`}>Event {i + 1} name</Label>
                    <Textarea
                      id={`slide-title-${i}`}
                      rows={2}
                      value={ev.title}
                      onChange={(e) => update(i, { title: e.target.value })}
                      placeholder="Event name"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor={`slide-date-${i}`}>Event {i + 1} date</Label>
                    <Input
                      id={`slide-date-${i}`}
                      value={ev.date}
                      onChange={(e) => update(i, { date: e.target.value })}
                      placeholder="December 5"
                    />
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="shrink-0"
                  aria-label={`Remove event ${i + 1}`}
                  disabled={events.length === 1}
                  onClick={() => setEvents((list) => list.filter((_, n) => n !== i))}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
            {events.length < SLIDE.maxEvents && (
              <Button size="sm" variant="outline" onClick={() => setEvents((list) => [...list, { title: "", date: "" }])}>
                <Plus className="w-3.5 h-3.5 mr-1.5" /> Add event
              </Button>
            )}
          </div>

          <DialogFooter className="gap-2 sm:space-x-0">
            <Button variant="ghost" onClick={() => setOpen(false)}>Close</Button>
            <Button variant="outline" onClick={saveToPco} disabled={!ready || !hasEvent || saving}>
              {saving ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <CloudUpload className="w-3.5 h-3.5 mr-1.5" />}
              Save to Planning Center
            </Button>
            <Button onClick={download} disabled={!ready || !hasEvent}>
              <Download className="w-3.5 h-3.5 mr-1.5" /> Download slide
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
