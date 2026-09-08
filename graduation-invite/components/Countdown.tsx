"use client";

import { invitationCopy, type InvitationCopy } from "@/lib/addressing";
import { useEffect, useState } from "react";
import { getWeddingCountdownState, type CountdownState } from "@/lib/countdown";

type CountdownProps = { targetDate: string | null; copy?: InvitationCopy };

export default function Countdown({ targetDate, copy = invitationCopy() }: CountdownProps) {
  const [countdown, setCountdown] = useState<CountdownState>({ status: "waiting" });

  useEffect(() => {
    let timer: number | undefined;
    const updateCountdown = () => {
      window.clearTimeout(timer);
      const next = getWeddingCountdownState(targetDate);
      setCountdown(next);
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
  }, [targetDate]);

  if (countdown.status === "complete") {
    return (
      <section aria-label="Lễ cưới đã diễn ra" className="mx-auto w-full max-w-4xl px-5 py-24 text-center sm:px-8 sm:py-32">
        <p className="font-[family-name:var(--font-great-vibes)] text-5xl leading-[1.15] text-[var(--forest)] sm:text-6xl">
          Ngày vui đã trọn vẹn
        </p>
        <p className="mx-auto mt-6 max-w-[48ch] text-sm leading-7 text-[var(--ink-muted)]">
          {copy.completed}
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
    <section aria-label="Đếm ngược đến ngày cưới" className="w-full bg-[var(--forest-deep)] px-5 py-24 text-white sm:px-8 sm:py-32">
      <div className="mx-auto max-w-4xl text-center">
        <p className="font-[family-name:var(--font-outfit)] text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-white/60">
          Cùng chờ ngày chung đôi
        </p>
        <h2 className="mt-5 font-[family-name:var(--font-great-vibes)] text-[clamp(2.5rem,10vw,3rem)] leading-[1.15] sm:text-6xl">
          Đếm ngược đến ngày cưới
        </h2>
        <p className="mx-auto mt-5 max-w-[46ch] text-sm leading-7 text-white/65">
          {copy.countdown}
        </p>
      </div>
      <div role="timer" aria-live="off" className="mx-auto mt-12 grid max-w-4xl grid-cols-4 border-l border-t border-white/18">
        {units.map(({ label, value }) => (
          <div key={label} className="border-b border-r border-white/18 bg-white/[0.04] px-1 py-7 text-center sm:py-10">
            <span className="block font-[family-name:var(--font-outfit)] text-[clamp(1.45rem,5vw,3.2rem)] font-light tabular-nums">
              {value === null ? "--" : String(value).padStart(2, "0")}
            </span>
            <span className="mt-2 block font-[family-name:var(--font-outfit)] text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-white/60">
              {label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
