// Server-only Planning Center Services API wrapper.
// Reuses the existing PCO_APP_ID / PCO_SECRET basic auth credentials.

const PCO_SERVICES_BASE = "https://api.planningcenteronline.com/services/v2";

function authHeader() {
  const id = process.env.PCO_APP_ID;
  const secret = process.env.PCO_SECRET;
  if (!id || !secret) {
    throw new Error("Planning Center is not configured (missing PCO_APP_ID / PCO_SECRET).");
  }
  const token = Buffer.from(`${id}:${secret}`).toString("base64");
  return `Basic ${token}`;
}

async function pcoFetch(path: string, init?: RequestInit) {
  const url = path.startsWith("http") ? path : `${PCO_SERVICES_BASE}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: authHeader(),
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`PCO Services ${res.status}: ${body.slice(0, 300)}`);
  }
  return res.json();
}

export async function getServiceType(serviceTypeId: string): Promise<{ id: string; name: string }> {
  const json: any = await pcoFetch(`/service_types/${serviceTypeId}`);
  return { id: String(json.data?.id), name: json.data?.attributes?.name ?? "(unnamed)" };
}

// Find the next upcoming plan with sort_date >= fromIso (YYYY-MM-DD).
// Used to target the next Sunday plan following the staff meeting date.
export async function findNextUpcomingPlan(
  serviceTypeId: string,
  fromIso: string,
): Promise<{ id: string; title: string | null; sort_date: string } | null> {
  let next: string | null = `/service_types/${serviceTypeId}/plans?filter=future&per_page=25&order=sort_date`;
  while (next) {
    const json: any = await pcoFetch(next);
    for (const p of json.data ?? []) {
      const sortDate: string | null = p.attributes?.sort_date ?? null;
      if (!sortDate) continue;
      const datePart = sortDate.slice(0, 10);
      if (datePart >= fromIso) {
        return { id: String(p.id), title: p.attributes?.title ?? null, sort_date: sortDate };
      }
    }
    next = json.links?.next ?? null;
  }
  return null;
}

export type PcoPlanItem = {
  id: string;
  title: string;
  description: string | null;
  sequence: number | null;
};

export async function listPlanItems(serviceTypeId: string, planId: string): Promise<PcoPlanItem[]> {
  const items: PcoPlanItem[] = [];
  let next: string | null = `/service_types/${serviceTypeId}/plans/${planId}/items?per_page=100`;
  while (next) {
    const json: any = await pcoFetch(next);
    for (const it of json.data ?? []) {
      const seq = it.attributes?.sequence;
      items.push({
        id: String(it.id),
        title: it.attributes?.title ?? "",
        description: it.attributes?.description ?? null,
        sequence: typeof seq === "number" ? seq : null,
      });
    }
    next = json.links?.next ?? null;
  }
  return items;
}

export async function updatePlanItemDescription(
  serviceTypeId: string,
  planId: string,
  itemId: string,
  description: string,
) {
  await pcoFetch(`/service_types/${serviceTypeId}/plans/${planId}/items/${itemId}`, {
    method: "PATCH",
    body: JSON.stringify({
      data: {
        type: "Item",
        id: itemId,
        attributes: { description },
      },
    }),
  });
}

export async function createPlanItem(
  serviceTypeId: string,
  planId: string,
  title: string,
  description: string,
  sequence?: number | null,
) {
  const attributes: Record<string, unknown> = { title, description, item_type: "item" };
  if (typeof sequence === "number") attributes.sequence = sequence;
  await pcoFetch(`/service_types/${serviceTypeId}/plans/${planId}/items`, {
    method: "POST",
    body: JSON.stringify({ data: { type: "Item", attributes } }),
  });
}

export type PcoPlanSong = { title: string; author: string | null; arrangement: string | null };

// Songs in plan order, with the song's author and the chosen arrangement name.
export async function listPlanSongs(serviceTypeId: string, planId: string): Promise<PcoPlanSong[]> {
  const songs: Array<PcoPlanSong & { seq: number }> = [];
  let next: string | null = `/service_types/${serviceTypeId}/plans/${planId}/items?per_page=100&include=song,arrangement`;
  while (next) {
    const json: any = await pcoFetch(next);
    const included = new Map<string, any>();
    for (const inc of json.included ?? []) included.set(`${inc.type}:${inc.id}`, inc);
    for (const it of json.data ?? []) {
      if (it.attributes?.item_type !== "song") continue;
      const songRel = it.relationships?.song?.data;
      const arrRel = it.relationships?.arrangement?.data;
      const song = songRel ? included.get(`Song:${songRel.id}`) : null;
      const arr = arrRel ? included.get(`Arrangement:${arrRel.id}`) : null;
      songs.push({
        title: song?.attributes?.title ?? it.attributes?.title ?? "",
        author: song?.attributes?.author ?? null,
        arrangement: arr?.attributes?.name ?? null,
        seq: typeof it.attributes?.sequence === "number" ? it.attributes.sequence : 0,
      });
    }
    next = json.links?.next ?? null;
  }
  return songs.filter((s) => s.title).sort((a, b) => a.seq - b.seq).map(({ seq: _s, ...s }) => s);
}

// ---- Congregation Order of Service (mirrors the Church Center public plan view) ----

import type { OrderOfService, OrderOfServiceSection } from "@/lib/order-of-service-pdf";

export type PcoRawPlanItem = {
  item_type: string | null;
  title: string | null;
  description: string | null;
  sequence: number | null;
  service_position: string | null;
};

function formatPlanDate(sortDate: string): string {
  // PCO sort_date carries the service's local wall-clock time, so format it as-is.
  const d = new Date(sortDate);
  if (Number.isNaN(d.getTime())) return sortDate.slice(0, 10);
  const day = d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  const h = d.getUTCHours();
  const m = d.getUTCMinutes();
  if (h === 0 && m === 0) return day;
  const time = `${h % 12 === 0 ? 12 : h % 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
  return `${day}  ·  ${time}`;
}

// Public view rules: only items that happen during the service, grouped under
// their headers; pre/post-service items and media cues are never printed.
export function buildOrderOfService(
  plan: { series_title: string | null; title: string | null; sort_date: string },
  serviceName: string,
  items: PcoRawPlanItem[],
): OrderOfService {
  const sections: OrderOfServiceSection[] = [];
  const ordered = [...items].sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));
  for (const it of ordered) {
    if ((it.service_position ?? "during") !== "during") continue;
    const title = (it.title ?? "").trim();
    if (it.item_type === "header") {
      if (title) sections.push({ heading: title, items: [] });
      continue;
    }
    if (it.item_type !== "song" && it.item_type !== "item") continue;
    if (!title) continue;
    let section = sections[sections.length - 1];
    if (!section) { section = { heading: "", items: [] }; sections.push(section); }
    section.items.push({
      kind: it.item_type,
      title,
      description: (it.description ?? "").replace(/<[^>]+>/g, "").trim(),
    });
  }
  return {
    seriesTitle: (plan.series_title ?? "").trim(),
    title: (plan.title ?? "").trim(),
    serviceName,
    dateLabel: formatPlanDate(plan.sort_date),
    dateIso: plan.sort_date.slice(0, 10),
    sections: sections.filter((s) => s.items.length > 0),
  };
}

// Switches on the plan's public (Church Center) view when it is off.
// Returns true only when this call changed it; never switches it off.
export async function ensurePlanPublic(serviceTypeId: string, planId: string): Promise<boolean> {
  const path = `/service_types/${serviceTypeId}/plans/${planId}`;
  const json: any = await pcoFetch(path);
  if (json.data?.attributes?.public === true) return false;
  const updated: any = await pcoFetch(path, {
    method: "PATCH",
    body: JSON.stringify({ data: { type: "Plan", id: planId, attributes: { public: true } } }),
  });
  if (updated.data?.attributes?.public !== true) throw new Error("PCO did not switch on the public view.");
  return true;
}

export async function getPlanOrderOfService(serviceTypeId: string, planId: string): Promise<OrderOfService> {
  const [planJson, serviceType]: [any, { name: string }] = await Promise.all([
    pcoFetch(`/service_types/${serviceTypeId}/plans/${planId}`),
    getServiceType(serviceTypeId),
  ]);
  const items: PcoRawPlanItem[] = [];
  let next: string | null = `/service_types/${serviceTypeId}/plans/${planId}/items?per_page=100`;
  while (next) {
    const json: any = await pcoFetch(next);
    for (const it of json.data ?? []) {
      const a = it.attributes ?? {};
      items.push({
        item_type: a.item_type ?? null,
        title: a.title ?? null,
        description: a.description ?? null,
        sequence: typeof a.sequence === "number" ? a.sequence : null,
        service_position: a.service_position ?? null,
      });
    }
    next = json.links?.next ?? null;
  }
  const a = planJson.data?.attributes ?? {};
  return buildOrderOfService(
    { series_title: a.series_title ?? null, title: a.title ?? null, sort_date: a.sort_date ?? "" },
    serviceType.name,
    items,
  );
}

// ---------- Service type files ----------

export type PcoServiceTypeFile = { id: string; filename: string | null };

// Planning Center keeps files as attachments under an owner: a service type, or one item of one plan.
const serviceTypeFilesPath = (serviceTypeId: string) => `/service_types/${serviceTypeId}/attachments`;
const planItemFilesPath = (serviceTypeId: string, planId: string, itemId: string) =>
  `/service_types/${serviceTypeId}/plans/${planId}/items/${itemId}/attachments`;

async function listFiles(path: string): Promise<PcoServiceTypeFile[]> {
  const out: PcoServiceTypeFile[] = [];
  let next: string | null = `${path}?per_page=100`;
  while (next) {
    const json: any = await pcoFetch(next);
    for (const a of json.data ?? []) out.push({ id: String(a.id), filename: a.attributes?.filename ?? null });
    next = json.links?.next ?? null;
  }
  return out;
}

/** Uploads a file to Planning Center and attaches it under the given owner. Returns the new file's id. */
async function addFile(path: string, filename: string, bytes: Uint8Array, contentType: string): Promise<string> {
  const form = new FormData();
  form.append("file", new Blob([bytes as BlobPart], { type: contentType }), filename);
  const up = await fetch("https://upload.planningcenteronline.com/v2/files", {
    method: "POST",
    headers: { Authorization: authHeader(), Accept: "application/json" },
    body: form,
  });
  if (!up.ok) {
    const body = await up.text().catch(() => "");
    throw new Error(`PCO upload ${up.status}: ${body.slice(0, 300)}`);
  }
  const uploaded: any = await up.json();
  const uploadId: string | undefined = uploaded.data?.[0]?.id;
  if (!uploadId) throw new Error("PCO upload returned no file id");
  const json: any = await pcoFetch(path, {
    method: "POST",
    body: JSON.stringify({ data: { type: "Attachment", attributes: { file_upload_identifier: uploadId, filename } } }),
  });
  const id = json.data?.id;
  if (!id) throw new Error("PCO attachment returned no id");
  return String(id);
}

async function deleteFile(path: string, attachmentId: string): Promise<void> {
  const res = await fetch(`${PCO_SERVICES_BASE}${path}/${attachmentId}`, {
    method: "DELETE",
    headers: { Authorization: authHeader(), Accept: "application/json" },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`PCO Services ${res.status}: ${body.slice(0, 300)}`);
  }
}

export const listServiceTypeFiles = (serviceTypeId: string) => listFiles(serviceTypeFilesPath(serviceTypeId));
export const deleteServiceTypeFile = (serviceTypeId: string, attachmentId: string) =>
  deleteFile(serviceTypeFilesPath(serviceTypeId), attachmentId);

export const listPlanItemFiles = (serviceTypeId: string, planId: string, itemId: string) =>
  listFiles(planItemFilesPath(serviceTypeId, planId, itemId));
export const addPlanItemFile = (
  serviceTypeId: string, planId: string, itemId: string, filename: string, bytes: Uint8Array, contentType: string,
) => addFile(planItemFilesPath(serviceTypeId, planId, itemId), filename, bytes, contentType);
export const deletePlanItemFile = (serviceTypeId: string, planId: string, itemId: string, attachmentId: string) =>
  deleteFile(planItemFilesPath(serviceTypeId, planId, itemId), attachmentId);
