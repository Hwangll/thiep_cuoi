import assert from "node:assert/strict";
import { test } from "node:test";

import {
  getCountdownState,
  getNextVietnamNewYear,
  getVietnamYear,
} from "@/lib/countdown";

test("next New Year starts at midnight in Vietnam", () => {
  const now = new Date("2026-08-27T12:00:00.000Z");

  const target = getNextVietnamNewYear(now);

  assert.equal(target.toISOString(), "2026-12-31T17:00:00.000Z");
});

test("the final fraction of a second remains visible until midnight", () => {
  const target = "2026-12-31T17:00:00.000Z";
  assert.deepEqual(getCountdownState(target, Date.parse(target) - 1), {
    status: "active",
    parts: { days: 0, hours: 0, minutes: 0, seconds: 1 },
  });
});

test("Vietnam year labels and targets respect both sides of midnight", () => {
  assert.equal(getVietnamYear("2026-12-31T17:00:00.000Z"), 2027);
  assert.equal(getVietnamYear("2026-12-31T16:59:59.999Z"), 2026);
  assert.equal(getVietnamYear("invalid"), null);
  assert.equal(
    getNextVietnamNewYear(new Date("2026-12-31T16:59:59.999Z")).toISOString(),
    "2026-12-31T17:00:00.000Z",
  );
});

test("next New Year rolls forward after Vietnam reaches midnight", () => {
  const newYearInVietnam = new Date("2026-12-31T17:00:00.000Z");

  const target = getNextVietnamNewYear(newYearInVietnam);

  assert.equal(target.toISOString(), "2027-12-31T17:00:00.000Z");
});

test("countdown splits the remaining duration into Vietnamese clock units", () => {
  const now = new Date("2026-12-30T15:57:56.000Z").getTime();

  const countdown = getCountdownState("2026-12-31T17:00:00.000Z", now);

  assert.deepEqual(countdown, {
    status: "active",
    parts: { days: 1, hours: 1, minutes: 2, seconds: 4 },
  });
});

test("countdown completes at the target and waits for invalid input", () => {
  const target = "2026-12-31T17:00:00.000Z";
  const targetTime = new Date(target).getTime();

  assert.deepEqual(getCountdownState(target, targetTime), { status: "complete" });
  assert.deepEqual(getCountdownState(target, targetTime + 60_000), { status: "complete" });
  assert.deepEqual(getCountdownState("not-a-date", targetTime), { status: "waiting" });
  assert.deepEqual(getCountdownState(target, Number.NaN), { status: "waiting" });
});

test("the countdown includes leap day without depending on the browser timezone", () => {
  assert.deepEqual(getCountdownState(
    "2029-01-01T00:00:00+07:00",
    Date.parse("2028-01-01T00:00:00+07:00"),
  ), {
    status: "active",
    parts: { days: 366, hours: 0, minutes: 0, seconds: 0 },
  });
});
