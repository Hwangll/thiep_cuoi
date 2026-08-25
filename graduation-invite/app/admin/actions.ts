'use server';

import { refresh, revalidatePath } from "next/cache";

import { requireAdminRequest } from "@/lib/admin-auth-server";
import { parseGuestId, parseGuestName, parseGuestStatus } from "@/lib/guest-input";
import { createGuestId, readGuestStoreForAdmin } from "@/lib/guests";
import { createSupabaseAdminClient } from "@/lib/supabase";

export async function createGuestAction(formData: FormData) {
  await requireAdminRequest();
  const name = parseGuestName(formData.get("name"));

  if (!name) {
    return;
  }

  const store = await readGuestStoreForAdmin();
  const nextGuest = {
    id: createGuestId(
      name,
      store.data.map((guest) => guest.id),
    ),
    name,
    status: "pending" as const,
  };
  const supabase = createSupabaseAdminClient();

  const { error } = await supabase.from("guests").insert(nextGuest);

  if (error) {
    throw error;
  }

  revalidatePath("/admin");
  revalidatePath("/invite/[id]", "page");
  refresh();
}

export async function updateGuestAction(formData: FormData) {
  await requireAdminRequest();
  const id = parseGuestId(formData.get("id"));
  const name = parseGuestName(formData.get("name"));
  const status = parseGuestStatus(formData.get("status"));

  if (!id || !name || !status) {
    return;
  }

  const store = await readGuestStoreForAdmin();
  const guest = store.data.find((item) => item.id === id);

  if (!guest) {
    return;
  }

  const supabase = createSupabaseAdminClient();

  const { error } = await supabase
    .from("guests")
    .update({
      name,
      status,
    })
    .eq("id", guest.id);

  if (error) {
    throw error;
  }

  revalidatePath("/admin");
  revalidatePath("/invite/[id]", "page");
  refresh();
}

export async function deleteGuestAction(formData: FormData) {
  await requireAdminRequest();
  const id = parseGuestId(formData.get("id"));

  if (!id) {
    return;
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("guests").delete().eq("id", id);

  if (error) {
    throw error;
  }

  revalidatePath("/admin");
  revalidatePath("/invite/[id]", "page");
  refresh();
}
