import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import InvitePageShell from "@/components/InvitePageShell";

test("wedding invitation preserves guest personalization and private fallbacks", () => {
  const html = renderToStaticMarkup(<InvitePageShell guestName="Khách Mời" />);

  assert.match(html, /Khách Mời/);
  assert.match(html, /CHƯA CẬP NHẬT/);
  assert.match(html, /Đường dẫn bản đồ sẽ được cập nhật sớm/);
});

test("very long guest names can wrap without being clipped on mobile", () => {
  const longGuestName = "Gia đình " + "Nguyễn".repeat(20);
  const html = renderToStaticMarkup(<InvitePageShell guestName={longGuestName} />);

  assert.match(html, /\[overflow-wrap:anywhere\]/);
  assert.match(html, new RegExp(longGuestName));
});

test("mobile invitation uses project imagery without horizontal overflow", () => {
  const html = renderToStaticMarkup(<InvitePageShell guestName="Khách Mời" />);

  assert.match(html, /stationery-hero\.webp/);
  assert.match(html, /floral-detail\.webp/);
  assert.match(html, /min-h-\[100dvh\]/);
  assert.match(html, /overflow-x-clip/);
  assert.doesNotMatch(html, /[—–]/);
});

test("admin keeps CRUD field names and adds a mobile-safe layout", async () => {
  const source = await readFile(new URL("../app/admin/page.tsx", import.meta.url), "utf8");

  for (const fieldName of ["name", "status", "id"]) {
    assert.match(source, new RegExp(`name=[{\"']${fieldName}`));
  }

  assert.match(source, /overflow-x-hidden/);
  assert.match(source, /aria-label="Quản lý khách mời"/);
});

test("dynamic invite route remains in place and resolves guest names", async () => {
  const source = await readFile(new URL("../app/invite/[id]/page.tsx", import.meta.url), "utf8");

  assert.match(source, /readGuestById/);
  assert.match(source, /guestName={guest\?\.name}/);
  assert.match(source, /getGuestInvitePath/);
});

test("renaming a guest keeps the existing invite id stable", async () => {
  const source = await readFile(new URL("../app/admin/actions.ts", import.meta.url), "utf8");
  const updateAction = source.slice(
    source.indexOf("export async function updateGuestAction"),
    source.indexOf("export async function deleteGuestAction"),
  );

  assert.doesNotMatch(updateAction, /createGuestId/);
  assert.doesNotMatch(updateAction, /id:\s*nextId/);
  assert.match(updateAction, /\.eq\("id", guest\.id\)/);
});
