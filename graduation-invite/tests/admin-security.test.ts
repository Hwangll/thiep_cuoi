import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { parseGuestId, parseGuestName, parseGuestStatus } from "@/lib/guest-input";

test("guest mutation inputs are constrained at the server boundary", () => {
  assert.equal(parseGuestName("  Nguyễn   Văn A  "), "Nguyễn Văn A");
  assert.equal(parseGuestName("a".repeat(121)), null);
  assert.equal(parseGuestName("Guest\u0000Name"), null);

  assert.equal(parseGuestId("guest_nguyen_van_a"), "guest_nguyen_van_a");
  assert.equal(parseGuestId("../../admin"), null);
  assert.equal(parseGuestId("guest id"), null);

  assert.equal(parseGuestStatus("attending"), "attending");
  assert.equal(parseGuestStatus("not-attending"), "not-attending");
  assert.equal(parseGuestStatus("unexpected"), null);
});

test("admin page and guest mutation actions require application authentication", async () => {
  const [pageSource, actionSource] = await Promise.all([
    readFile(new URL("../app/admin/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/actions.ts", import.meta.url), "utf8"),
  ]);

  assert.match(pageSource, /requireAdminRequest/);
  assert.match(actionSource, /requireAdminRequest/);
});
