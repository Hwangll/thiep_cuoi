import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { guestDatabaseError } from "@/lib/guest-errors";
import { parseAddressing, type Addressing } from "@/lib/addressing";
import { createSupabaseAdminClient } from "@/lib/supabase";

export type GuestStatus = "pending" | "attending" | "not-attending";
export type Guest = { id: string; name: string; status: GuestStatus; addressing?: Addressing | null };
export type GuestStore = { data: Guest[]; total: number; unavailable?: boolean; error?: string };

export function isAddressingColumnMissing(error: { code?: string; message?: string } | null): boolean {
  return Boolean(error && ["42703", "PGRST204"].includes(error.code ?? "") && /addressing/i.test(error.message ?? ""));
}

function isGuestStatus(value: unknown): value is GuestStatus { return value === "pending" || value === "attending" || value === "not-attending"; }
function normalizeGuest(row: Record<string, unknown>): Guest | null {
  if (typeof row.id !== "string" || typeof row.name !== "string" || !isGuestStatus(row.status)) return null;
  return { id: row.id, name: row.name, status: row.status, addressing: parseAddressing(row.addressing) };
}
function normalizeGuests(rows: Record<string, unknown>[] | null): Guest[] { return Array.isArray(rows) ? rows.map(normalizeGuest).filter((guest): guest is Guest => guest !== null) : []; }

export function guestStorageMode(): "sqlite" | "supabase" {
  const mode = process.env.GUEST_STORAGE || "sqlite";
  if (mode !== "sqlite" && mode !== "supabase") throw new Error("Invalid GUEST_STORAGE");
  return mode;
}

async function withLocalDatabase<T>(run: (database: ReturnType<typeof import("./guest-sqlite").openGuestDatabase>) => T): Promise<T> {
  const { openGuestDatabase } = await import("./guest-sqlite");
  const seedPath = resolve(process.cwd(), "data/guests.json");
  const seed: unknown = existsSync(seedPath) ? JSON.parse(readFileSync(seedPath, "utf8")) : null;
  const rows = seed && typeof seed === "object" && "data" in seed && Array.isArray(seed.data) ? seed.data : [];
  const database = openGuestDatabase(resolve(/* turbopackIgnore: true */ process.env.GUEST_SQLITE_PATH || "data/guests.sqlite"), normalizeGuests(rows));
  try { return run(database); } finally { database.close(); }
}

export async function insertGuest(guest: Guest) {
  if (guestStorageMode() === "sqlite") return withLocalDatabase(database => database.insert(guest));
  const { error } = await createSupabaseAdminClient().from("guests").insert(guest);
  if (error) throw error;
}

export async function updateGuest(id: string, changes: Omit<Guest, "id">) {
  if (guestStorageMode() === "sqlite") return withLocalDatabase(database => database.update(id, changes));
  const { error } = await createSupabaseAdminClient().from("guests").update(changes).eq("id", id);
  if (error) throw error;
}

export async function deleteGuest(id: string) {
  if (guestStorageMode() === "sqlite") return withLocalDatabase(database => database.remove(id));
  const { error } = await createSupabaseAdminClient().from("guests").delete().eq("id", id);
  if (error) throw error;
}

export async function readGuestStoreForAdmin(): Promise<GuestStore> {
  try {
    if (guestStorageMode() === "sqlite") {
      const guests = await withLocalDatabase(database => database.list());
      return { data: guests, total: guests.length };
    }
    const client = createSupabaseAdminClient();
    const result = await client.from("guests").select("id, name, status, addressing").order("created_at", { ascending: false });
    const { data, error } = isAddressingColumnMissing(result.error)
      ? await client.from("guests").select("id, name, status").order("created_at", { ascending: false })
      : result;
    if (error) throw error;
    const guests = normalizeGuests((data ?? []) as Record<string, unknown>[]);
    return { data: guests, total: guests.length };
  } catch (error) { return { data: [], total: 0, unavailable: true, error: guestDatabaseError(error) }; }
}

export async function readGuestById(id: string): Promise<Guest | null> {
  let decodedId = id;
  try { decodedId = decodeURIComponent(id); } catch { /* Preserve a malformed value and return the friendly fallback below. */ }
  try {
    if (guestStorageMode() === "sqlite") return withLocalDatabase(database => database.find(decodedId));
    const client = createSupabaseAdminClient();
    const result = await client.from("guests").select("id, name, status, addressing").eq("id", decodedId).maybeSingle();
    const { data, error } = isAddressingColumnMissing(result.error)
      ? await client.from("guests").select("id, name, status").eq("id", decodedId).maybeSingle()
      : result;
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
