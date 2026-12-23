import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import Countdown from "@/components/Countdown";
import InvitePageShell from "@/components/InvitePageShell";
import WeddingCalendar from "@/components/WeddingCalendar";
import { getWeddingDateParts, weddingConfig } from "@/lib/wedding";

function renderInvitationContent() {
  // Render the actual server-composed children behind the interactive cover.
  const experience = InvitePageShell();
  return renderToStaticMarkup(experience.props.children);
}

test("every section addresses the guest as quý khách", () => {
  const coverHtml = renderToStaticMarkup(<InvitePageShell />);
  const contentHtml = renderInvitationContent();

  assert.match(coverHtml, /Quý khách<\/h1>/);
  assert.match(contentHtml, /Quý khách<\/h2>/);
  assert.match(contentHtml, /Chúng tôi rất mong quý khách đến chung vui/);
  assert.match(contentHtml, /Sự hiện diện của quý khách/);
  assert.match(contentHtml, /Hẹn gặp quý khách/);
  assert.doesNotMatch(`${coverHtml}${contentHtml}`, /chúng mình|chúng cháu|chúng em|của bạn|gặp bạn/i);
});

test("invitation keeps the venue and wedding countdown", () => {
  const contentHtml = renderInvitationContent();

  assert.match(contentHtml, /Bát Tràng, Gia Lâm, Hà Nội/);
  assert.match(contentHtml, /Xem trên Google Maps/);
  assert.match(contentHtml, /Đếm ngược đến ngày cưới/);
  assert.doesNotMatch(contentHtml, /Tết Dương lịch|năm mới|giao thừa/);
});

test("cover, hero and album use the real wedding photos", async () => {
  const coverHtml = renderToStaticMarkup(<InvitePageShell />);
  const contentHtml = renderInvitationContent();
  // next/image may encode the path, so match on the file name.
  const fileName = (src: string) => src.split("/").at(-1) ?? src;
  const photos = [weddingConfig.coverImage, weddingConfig.heroImage, ...weddingConfig.gallery];

  assert.ok(coverHtml.includes(fileName(weddingConfig.coverImage.src)));
  assert.ok(contentHtml.includes(fileName(weddingConfig.heroImage.src)));
  assert.equal(weddingConfig.gallery.length, 8);
  for (const photo of photos) await access(new URL(`../public${photo.src}`, import.meta.url));
  for (const photo of weddingConfig.gallery) assert.ok(contentHtml.includes(fileName(photo.src)), photo.src);
  assert.doesNotMatch(contentHtml, /Ảnh cưới (đang|sẽ được) cập nhật/);
});

test("page keeps its mobile layout safeguards", async () => {
  const source = await readFile(new URL("../components/InvitePageShell.tsx", import.meta.url), "utf8");

  assert.match(source, /min-h-\[100dvh\]/);
  assert.match(source, /overflow-x-hidden/);
  assert.doesNotMatch(`${renderInvitationContent()}${source}`, /[—–]/);
});

test("location stays fully visible and provides the confirmed venue", async () => {
  const source = await readFile(new URL("../components/Location.tsx", import.meta.url), "utf8");

  assert.doesNotMatch(source, /RevealOnScroll|reveal-base/);
  assert.match(source, /text-\[var\(--forest-deep\)\]/);
  assert.match(source, /font-medium leading-7 text-\[var\(--ink\)\]/);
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


test("wedding calendar uses the Vietnam date and a Monday-first month", () => {
  // 18:00 UTC on the 19th is already the 20th in Vietnam.
  const date = getWeddingDateParts(new Date("2027-02-19T18:00:00Z"));
  assert.deepEqual({ day: date.day, month: date.month, year: date.year }, { day: 20, month: 2, year: 2027 });

  const html = renderToStaticMarkup(<WeddingCalendar date={date} />);
  assert.match(html, /ngày cưới là ngày 20/);
  assert.equal(html.match(/<svg/g)?.length, 1);
  assert.match(html, />28</);
  assert.doesNotMatch(html, />29</);
});
