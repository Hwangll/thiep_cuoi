import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import Countdown from "@/components/Countdown";
import InvitePageShell from "@/components/InvitePageShell";

function renderInvitationContent(guestName = "Khách Mời") {
  // Render the actual server-composed children behind the interactive cover.
  const experience = InvitePageShell({ guestName });
  return renderToStaticMarkup(experience.props.children);
}

test("wedding invitation preserves guest personalization and private fallbacks", () => {
  const coverHtml = renderToStaticMarkup(<InvitePageShell guestName="Khách Mời" />);
  const contentHtml = renderInvitationContent();

  assert.match(coverHtml, /Khách Mời/);
  assert.match(contentHtml, /Đang cập nhật/);
  assert.match(contentHtml, /Gia đình sẽ cập nhật địa chỉ chính thức/);
  assert.match(contentHtml, /Đếm ngược đến năm mới/);
});

test("very long guest names can wrap without being clipped on mobile", () => {
  const longGuestName = "Gia đình " + "Nguyễn".repeat(20);
  const html = renderToStaticMarkup(<InvitePageShell guestName={longGuestName} />);

  assert.match(html, /\[overflow-wrap:anywhere\]/);
  assert.match(html, new RegExp(longGuestName));
});

test("invitation retains project imagery and mobile layout safeguards", async () => {
  const coverHtml = renderToStaticMarkup(<InvitePageShell guestName="Khách Mời" />);
  const contentHtml = renderInvitationContent();
  const shellSource = await readFile(
    new URL("../components/InvitePageShell.tsx", import.meta.url),
    "utf8",
  );

  assert.match(coverHtml, /stationery-hero\.webp/);
  assert.match(contentHtml, /floral-detail\.webp/);
  assert.match(shellSource, /min-h-\[100dvh\]/);
  assert.match(shellSource, /overflow-x-hidden/);
  assert.doesNotMatch(`${coverHtml}${contentHtml}${shellSource}`, /[—–]/);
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

test("invitation falls back to a Vietnam New Year countdown", async () => {
  const shellSource = await readFile(
    new URL("../components/InvitePageShell.tsx", import.meta.url),
    "utf8",
  );
  const countdownSource = await readFile(
    new URL("../components/Countdown.tsx", import.meta.url),
    "utf8",
  );

  assert.doesNotMatch(shellSource, /getNextVietnamNewYear/);
  assert.match(countdownSource, /getNextVietnamNewYear/);
  assert.match(shellSource, /occasion={weddingDate \? "wedding" : "new-year"}/);
  assert.match(countdownSource, /Đếm ngược đến năm mới/);
  assert.match(countdownSource, /Chúc mừng năm mới/);
  const fallback = renderToStaticMarkup(<Countdown targetDate={null} occasion="new-year" />);
  assert.match(fallback, /Đếm ngược đến năm mới/);
  assert.match(fallback, /role="timer"/);
  assert.match(fallback, /aria-live="off"/);
});

test("countdown keeps the wedding presentation and handles a missing date", () => {
  const weddingCountdown = renderToStaticMarkup(
    <Countdown
      targetDate="2026-12-20T04:00:00.000Z"
      occasion="wedding"
    />,
  );
  const hiddenCountdown = renderToStaticMarkup(<Countdown targetDate={null} />);

  assert.match(weddingCountdown, /Cùng đếm ngược/);
  assert.match(weddingCountdown, /Đếm ngược đến ngày cưới/);
  assert.equal(hiddenCountdown, "");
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
