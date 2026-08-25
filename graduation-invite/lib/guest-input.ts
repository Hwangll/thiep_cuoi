import type { GuestStatus } from "@/lib/guests";

const MAXIMUM_GUEST_NAME_LENGTH = 120;
const MAXIMUM_GUEST_ID_LENGTH = 160;
const CONTROL_CHARACTER_PATTERN = /[\u0000-\u001f\u007f]/;
const GUEST_ID_PATTERN = /^[A-Za-z0-9_-]+$/;

export function parseGuestName(value: unknown) {
  if (typeof value !== "string" || CONTROL_CHARACTER_PATTERN.test(value)) return null;

  const normalizedName = value.trim().replace(/\s+/g, " ").normalize("NFC");
  if (!normalizedName || normalizedName.length > MAXIMUM_GUEST_NAME_LENGTH) return null;

  return normalizedName;
}

export function parseGuestId(value: unknown) {
  if (typeof value !== "string") return null;

  const normalizedId = value.trim();
  if (
    !normalizedId ||
    normalizedId.length > MAXIMUM_GUEST_ID_LENGTH ||
    !GUEST_ID_PATTERN.test(normalizedId)
  ) {
    return null;
  }

  return normalizedId;
}

export function parseGuestStatus(value: unknown): GuestStatus | null {
  if (typeof value !== "string") return null;

  const normalizedStatus = value.trim().toLowerCase();
  if (
    normalizedStatus === "pending" ||
    normalizedStatus === "attending" ||
    normalizedStatus === "not-attending"
  ) {
    return normalizedStatus;
  }

  return null;
}
