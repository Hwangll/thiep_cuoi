import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase";

export type GuestStatus = "pending" | "attending" | "not-attending";
export type Guest = { id: string; name: string; status: GuestStatus };
export type GuestStore = { data: Guest[]; total: number; unavailable?: boolean };

function isGuestStatus(value: unknown): value is GuestStatus { return value === "pending" || value === "attending" || value === "not-attending"; }
function normalizeGuest(row: Record<string, unknown>): Guest | null {
  if (typeof row.id !== "string" || typeof row.name !== "string" || !isGuestStatus(row.status)) return null;
  return { id: row.id, name: row.name, status: row.status };
}
function normalizeGuests(rows: Record<string, unknown>[] | null): Guest[] { return Array.isArray(rows) ? rows.map(normalizeGuest).filter((guest): guest is Guest => guest !== null) : []; }

export async function readGuestStoreForAdmin(): Promise<GuestStore> {
  try {
    const { data, error } = await createSupabaseAdminClient().from("guests").select("id, name, status").order("created_at", { ascending: false });
    if (error) throw error;
    const guests = normalizeGuests((data ?? []) as Record<string, unknown>[]);
    return { data: guests, total: guests.length };
  } catch { return { data: [], total: 0, unavailable: true }; }
}

export async function readGuestById(id: string): Promise<Guest | null> {
  let decodedId = id;
  try { decodedId = decodeURIComponent(id); } catch { /* Preserve a malformed value and return the friendly fallback below. */ }
  try {
    const { data, error } = await createSupabaseAdminClient().from("guests").select("id, name, status").eq("id", decodedId).maybeSingle();
    if (error) throw error;
    return data ? normalizeGuest(data as Record<string, unknown>) : null;
  } catch { return null; }
}

export function getGuestInvitePath(id: string) { return `/invite/${encodeURIComponent(id)}`; }
export function getAppUrl() { return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || (process.env.NODE_ENV === "development" ? "http://localhost:3000" : ""); }
export function getGuestInviteUrl(id: string) { const appUrl = getAppUrl(); const path = getGuestInvitePath(id); return appUrl ? `${appUrl}${path}` : path; }

function normalizeGuestIdSegment(name: string) {
  const normalized = name.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  return normalized || "guest";
}
export function createGuestId(name: string, existingIds: string[]) {
  const baseSlug = `guest_${normalizeGuestIdSegment(name)}`;
  const existingIdSet = new Set(existingIds);
  if (!existingIdSet.has(baseSlug)) return baseSlug;
  let suffix = 2;
  while (existingIdSet.has(`${baseSlug}_${suffix}`)) suffix += 1;
  return `${baseSlug}_${suffix}`;
}
