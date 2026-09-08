'use server';

import { guestDatabaseError, type GuestMutationResult } from "@/lib/guest-errors";
import { refresh, revalidatePath } from "next/cache";

import { parseAddressing } from "@/lib/addressing";
import { requireAdminRequest } from "@/lib/admin-auth-server";
import { parseGuestId, parseGuestName, parseGuestStatus } from "@/lib/guest-input";
import { createGuestId, readGuestStoreForAdmin, insertGuest, updateGuest, deleteGuest } from "@/lib/guests";

class GuestInputError extends Error {}

function readAddressing(formData: FormData) {
  const raw = formData.get("addressing");
  if (raw === null || raw === "") return null;
  if (typeof raw !== "string" || raw.length > 4000) {
    throw new GuestInputError("Cấu hình xưng hô không hợp lệ. Vui lòng kiểm tra lại.");
  }
  try {
    const value: unknown = JSON.parse(raw);
    if (value === null) return null;
    const addressing = parseAddressing(value);
    if (!addressing) throw new Error("Invalid addressing");
    return addressing;
  } catch {
    throw new GuestInputError("Cấu hình xưng hô không hợp lệ. Vui lòng kiểm tra lại.");
  }
}

export async function createGuestAction(formData: FormData): Promise<GuestMutationResult> {
  await requireAdminRequest();
  try {
    const name = parseGuestName(formData.get("name"));
    const addressing = readAddressing(formData);

    if (!name) {
      throw new GuestInputError("Tên khách mời không hợp lệ.");
    }

    const store = await readGuestStoreForAdmin();
    if (store.unavailable) return { error: store.error ?? guestDatabaseError(null) };
    const nextGuest = {
      id: createGuestId(
        name,
        store.data.map((guest) => guest.id),
      ),
      name,
      status: "pending" as const,
      addressing,
    };
    await insertGuest(nextGuest);

  } catch (error) {
    return { error: error instanceof GuestInputError ? error.message : guestDatabaseError(error) };
  }
  revalidatePath("/admin");
  revalidatePath("/invite/[id]", "page");
  refresh();
  return {};

}


export async function updateGuestAction(formData: FormData): Promise<GuestMutationResult> {
  await requireAdminRequest();
  try {
    const id = parseGuestId(formData.get("id"));
    const name = parseGuestName(formData.get("name"));
    const addressing = readAddressing(formData);
    const status = parseGuestStatus(formData.get("status"));

    if (!id || !name || !status) {
      throw new GuestInputError("Thông tin khách mời không hợp lệ.");
    }

    const store = await readGuestStoreForAdmin();
    if (store.unavailable) return { error: store.error ?? guestDatabaseError(null) };
    const guest = store.data.find((item) => item.id === id);

    if (!guest) {
      throw new GuestInputError("Khách mời không còn tồn tại. Vui lòng tải lại trang.");
    }

    await updateGuest(guest.id, {
      name,
      status,
      ...(formData.has("addressing") ? { addressing } : {}),
    });

  } catch (error) {
    return { error: error instanceof GuestInputError ? error.message : guestDatabaseError(error) };
  }
  revalidatePath("/admin");
  revalidatePath("/invite/[id]", "page");
  refresh();
  return {};

}


export async function deleteGuestAction(formData: FormData) {
  await requireAdminRequest();
  const id = parseGuestId(formData.get("id"));

  if (!id) {
    return;
  }

  await deleteGuest(id);

  revalidatePath("/admin");
  revalidatePath("/invite/[id]", "page");
  refresh();
}
