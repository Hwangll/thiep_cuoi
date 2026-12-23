"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { getWeddingCountdownState, type CountdownState } from "@/lib/countdown";
import { invitationCopy as copy } from "@/lib/invitation-copy";
import { weddingConfig } from "@/lib/wedding";

type CountdownProps = { targetDate: string | null };

export default function Countdown({ targetDate }: CountdownProps) {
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
    <section aria-label="Đếm ngược đến ngày cưới" className="photo-section text-white">
      <Image src={weddingConfig.countdownImage.src} alt={weddingConfig.countdownImage.alt} fill sizes="100vw" className="object-cover object-[58%_50%] md:object-[50%_27%]" />
      <div className="photo-section__shade" />
      <div className="photo-section__content">
        <p className="font-[family-name:var(--font-outfit)] text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-white/90">
          Cùng chờ ngày chung đôi
        </p>
        <h2 className="mt-4 font-[family-name:var(--font-great-vibes)] text-[clamp(2.1rem,10.4vw,4rem)] leading-[1.15]">
          Đếm ngược đến ngày cưới
        </h2>
        <p className="mt-3 max-w-[30ch] text-balance font-[family-name:var(--font-serif)] text-[clamp(1.2rem,5vw,1.6rem)] leading-[1.35] text-white/95">
          {copy.countdown}
        </p>
        <div role="timer" aria-live="off" className="mt-auto grid w-full max-w-xl grid-cols-4 gap-2 sm:gap-4 md:mt-8">
          {units.map(({ label, value }) => (
            <div key={label} className="rounded-2xl border border-white/20 bg-[rgba(24,44,35,0.78)] px-1 pb-4 pt-3 text-center">
              <span className="block font-[family-name:var(--font-serif)] text-[clamp(2.3rem,11vw,3.5rem)] leading-none tabular-nums [font-feature-settings:'lnum','tnum']">
                {value === null ? "--" : String(value).padStart(2, "0")}
              </span>
              <span className="mt-2 block font-[family-name:var(--font-outfit)] text-xs text-white/80">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
