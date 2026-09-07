"use client";

import { useEffect, useState } from "react";
import {
  getCountdownState,
  getNextVietnamNewYear,
  getVietnamYear,
  type CountdownState,
} from "@/lib/countdown";

type CountdownProps = {
  targetDate: string | null;
  occasion?: "wedding" | "new-year";
};

const NEW_YEAR_FALLBACK = "năm mới";

export default function Countdown({
  targetDate,
  occasion = "wedding",
}: CountdownProps) {
  const [{ countdown, resolvedTarget }, setSnapshot] = useState<{
    countdown: CountdownState;
    resolvedTarget: string | null;
  }>({ countdown: { status: "waiting" }, resolvedTarget: null });

  useEffect(() => {
    // Resolve the fallback in the browser so a cached page cannot pin an old year.
    // Keep this target for the lifetime of the effect to celebrate at midnight.
    const target = targetDate ?? (occasion === "new-year"
      ? getNextVietnamNewYear().toISOString()
      : null);
    if (!target) return;

    let timer: number | undefined;
    const updateCountdown = () => {
      window.clearTimeout(timer);
      const next = getCountdownState(target);
      setSnapshot({ countdown: next, resolvedTarget: target });
      if (next.status === "active") {
        timer = window.setTimeout(updateCountdown, 1000);
      }
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") updateCountdown();
    };
    updateCountdown();
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [targetDate, occasion]);

  if (!targetDate && occasion === "wedding") return null;

  const isNewYear = occasion === "new-year";
  const targetYear = getVietnamYear(resolvedTarget ?? targetDate ?? "");
  const occasionLabel = targetYear
    ? `Tết Dương lịch ${targetYear}`
    : NEW_YEAR_FALLBACK;

  if (countdown.status === "complete") {
    return (
      <section
        aria-label={isNewYear ? "Chúc mừng năm mới" : "Lễ cưới đã diễn ra"}
        className={isNewYear
          ? "w-full bg-[var(--forest-deep)] px-5 py-24 text-center text-white sm:px-8 sm:py-32"
          : "mx-auto w-full max-w-4xl px-5 py-24 text-center sm:px-8 sm:py-32"}
      >
        <p className={`font-[family-name:var(--font-great-vibes)] text-5xl leading-none sm:text-6xl ${isNewYear ? "text-white" : "text-[var(--forest)]"}`}>
          {isNewYear ? "Chúc mừng năm mới" : "Ngày vui đã trọn vẹn"}
        </p>
        <p className={`mx-auto mt-6 max-w-[48ch] text-sm leading-7 ${isNewYear ? "text-white/68" : "text-[var(--ink-muted)]"}`}>
          {isNewYear
            ? "Chúc bạn và gia đình một năm mới bình an, hạnh phúc và ngập tràn những khoảnh khắc đáng nhớ."
            : "Chân thành cảm ơn bạn đã gửi lời chúc và chung vui cùng hai gia đình."}
        </p>
      </section>
    );
  }

  const units = [
    { label: "Ngày", value: countdown.status === "active" ? countdown.parts.days : null },
    { label: "Giờ", value: countdown.status === "active" ? countdown.parts.hours : null },
    { label: "Phút", value: countdown.status === "active" ? countdown.parts.minutes : null },
    { label: "Giây", value: countdown.status === "active" ? countdown.parts.seconds : null },
  ];

  return (
    <section
      aria-label={isNewYear ? `Đếm ngược đến ${occasionLabel}` : "Đếm ngược đến ngày cưới"}
      className={isNewYear
        ? "relative isolate w-full overflow-hidden bg-[var(--forest-deep)] px-5 py-24 text-white sm:px-8 sm:py-32"
        : "w-full bg-[var(--surface-warm)] px-5 py-24 sm:px-8 sm:py-32"}
    >
      {isNewYear && targetYear ? (
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 text-center font-[family-name:var(--font-outfit)] text-[clamp(8rem,28vw,20rem)] font-extralight leading-none tracking-[-0.08em] text-white/[0.025]">
          {targetYear}
        </span>
      ) : null}
      <div className="mx-auto max-w-4xl text-center">
        {isNewYear ? (
          <p className="font-[family-name:var(--font-outfit)] text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-white/55">
            {occasionLabel}
          </p>
        ) : null}
        <p className={`font-[family-name:var(--font-great-vibes)] text-[clamp(2.5rem,10vw,3rem)] leading-[1.15] sm:text-6xl ${isNewYear ? "mt-5 text-white" : "text-[var(--forest)]"}`}>
          {isNewYear ? "Đếm ngược đến năm mới" : "Cùng đếm ngược"}
        </p>
        {isNewYear ? (
          <p className="mx-auto mt-5 max-w-[46ch] text-sm leading-7 text-white/62">
            Cùng chờ khoảnh khắc giao thừa và mở ra một chương mới thật nhiều niềm vui.
          </p>
        ) : null}
      </div>
      <div
        role="timer"
        aria-live="off"
        className={`mx-auto grid max-w-4xl grid-cols-4 border-l border-t ${isNewYear ? "mt-12 border-white/18" : "mt-10 border-[var(--line)]"}`}
      >
        {units.map(({ label, value }) => (
          <div
            key={label}
            className={isNewYear
              ? "border-b border-r border-white/18 bg-white/[0.04] px-1 py-7 text-center sm:py-10"
              : "border-b border-r border-[var(--line)] bg-[var(--surface-paper)] px-1 py-6 text-center sm:py-9"}
          >
            <span className={`block font-[family-name:var(--font-outfit)] text-[clamp(1.45rem,5vw,3.2rem)] font-light tabular-nums ${isNewYear ? "text-white" : "text-[var(--forest)]"}`}>
              {value === null ? "--" : String(value).padStart(2, "0")}
            </span>
            <span className={`mt-2 block font-[family-name:var(--font-outfit)] text-[0.65rem] font-semibold uppercase tracking-[0.16em] ${isNewYear ? "text-white/60" : "text-[var(--ink-muted)]"}`}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
