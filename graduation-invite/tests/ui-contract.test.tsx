import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import Countdown from "@/components/Countdown";
import CopyInviteLinkButton from "@/components/CopyInviteLinkButton";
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
  assert.match(contentHtml, /Bát Tràng/);
  assert.match(contentHtml, /Bát Tràng, Gia Lâm, Hà Nội/);
  assert.match(contentHtml, /Xem trên Google Maps/);
  assert.match(contentHtml, /Đếm ngược đến ngày cưới/);
  assert.doesNotMatch(contentHtml, /Tết Dương lịch|năm mới|giao thừa/);
});

test("very long guest names can wrap without being clipped on mobile", () => {
  const longGuestName = "Gia đình " + "Nguyễn".repeat(20);
  const html = renderToStaticMarkup(<InvitePageShell guestName={longGuestName} />);

  assert.match(html, /\[overflow-wrap:anywhere\]/);
  assert.match(html, /sm:max-w-\[38rem\]/);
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

test("location stays fully visible and provides the confirmed venue", async () => {
  const source = await readFile(new URL("../components/Location.tsx", import.meta.url), "utf8");

  assert.doesNotMatch(source, /RevealOnScroll|reveal-base/);
  assert.match(source, /text-\[var\(--forest-deep\)\]/);
  assert.match(source, /font-medium leading-7 text-\[var\(--ink\)\]/);
});

test("admin keeps CRUD field names and adds a mobile-safe layout", async () => {
  const source = await readFile(new URL("../app/admin/page.tsx", import.meta.url), "utf8");

  const fieldsSource = await readFile(new URL("../components/GuestAddressingFields.tsx", import.meta.url), "utf8");
  for (const fieldName of ["name", "status", "id"]) {
    assert.match(source + fieldsSource, new RegExp(`name=[{\"']${fieldName}`));
  }

  assert.match(source, /overflow-x-hidden/);
  assert.match(source, /aria-label="Quản lý khách mời"/);
});

test("admin provides a one-click prepared invitation message", async () => {
  const buttonHtml = renderToStaticMarkup(
    <CopyInviteLinkButton link="/invite/lan" message={'Cháu xin gửi cô Lan thiệp mời đám cưới của chúng cháu ạ.\nRất mong cô và gia đình đến chung vui cùng chúng cháu!\n\n/invite/lan'} />,
  );
  const adminSource = await readFile(new URL("../app/admin/page.tsx", import.meta.url), "utf8");
  const buttonSource = await readFile(new URL("../components/CopyInviteLinkButton.tsx", import.meta.url), "utf8");

  assert.match(buttonHtml, /Sao chép tin nhắn/);
  assert.match(adminSource, /buildInviteShareMessage/);
  assert.match(buttonSource, /new FormData/);
  assert.match(buttonSource, /buildInviteShareMessage/);
  assert.match(buttonSource, /clipboard\.writeText\(currentMessage\)/);
});

test("dynamic invite route remains in place and resolves guest names", async () => {
  const source = await readFile(new URL("../app/invite/[id]/page.tsx", import.meta.url), "utf8");

  assert.match(source, /readGuestById/);
  assert.match(source, /guestName={guest\?\.name}/);
  assert.match(source, /getGuestInvitePath/);
});

test("a temporary target retains the wedding countdown presentation", () => {
  const fallback = renderToStaticMarkup(<Countdown targetDate={null} />);
  assert.match(fallback, /Đếm ngược đến ngày cưới/);
  assert.doesNotMatch(fallback, /Tết Dương lịch|năm mới|giao thừa|Ngày vui đã trọn vẹn/);
  assert.match(fallback, /role="timer"/);
  assert.match(fallback, /aria-live="off"/);
});

test("countdown keeps the wedding presentation and handles a missing date", () => {
  const weddingCountdown = renderToStaticMarkup(
    <Countdown
      targetDate="2026-12-20T04:00:00.000Z"
    />,
  );
  assert.match(weddingCountdown, /Đếm ngược đến ngày cưới/);
  assert.doesNotMatch(weddingCountdown, /Tết Dương lịch|năm mới|giao thừa/);
});

test("renaming a guest keeps the existing invite id stable", async () => {
  const source = await readFile(new URL("../app/admin/actions.ts", import.meta.url), "utf8");
  const updateAction = source.slice(
    source.indexOf("export async function updateGuestAction"),
    source.indexOf("export async function deleteGuestAction"),
  );

  assert.doesNotMatch(updateAction, /createGuestId/);
  assert.doesNotMatch(updateAction, /id:\s*nextId/);
  assert.match(updateAction, /updateGuest\(guest\.id/);
});
