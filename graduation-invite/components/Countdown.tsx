"use client";

import { useEffect, useState } from "react";

type CountdownProps = {
  targetDate: string | null;
};

type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

type CountdownState =
  | { status: "waiting" }
  | { status: "active"; parts: CountdownParts }
  | { status: "complete" };

function getCountdown(targetDate: string): CountdownState {
  const distance = new Date(targetDate).getTime() - Date.now();

  if (!Number.isFinite(distance)) return { status: "waiting" };
  if (distance <= 0) return { status: "complete" };

  const totalSeconds = Math.floor(distance / 1000);
  return {
    status: "active",
    parts: {
      days: Math.max(0, Math.floor(totalSeconds / 86400)),
      hours: Math.max(0, Math.floor((totalSeconds % 86400) / 3600)),
      minutes: Math.max(0, Math.floor((totalSeconds % 3600) / 60)),
      seconds: Math.max(0, totalSeconds % 60),
    },
  };
}

export default function Countdown({ targetDate }: CountdownProps) {
  const [countdown, setCountdown] = useState<CountdownState>({ status: "waiting" });

  useEffect(() => {
    if (!targetDate) {
      return;
    }

    const updateCountdown = () => setCountdown(getCountdown(targetDate));
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timer);
  }, [targetDate]);

  if (!targetDate) return null;

  if (countdown.status === "complete") {
    return (
      <section aria-label="Lễ cưới đã diễn ra" className="mx-auto w-full max-w-4xl px-5 py-24 text-center sm:px-8 sm:py-32">
        <p className="font-[family-name:var(--font-great-vibes)] text-5xl leading-none text-[var(--forest)] sm:text-6xl">Ngày vui đã trọn vẹn</p>
        <p className="mx-auto mt-6 max-w-[44ch] text-sm leading-7 text-[var(--ink-muted)]">Chân thành cảm ơn bạn đã gửi lời chúc và chung vui cùng hai gia đình.</p>
      </section>
    );
  }

  if (countdown.status === "waiting") {
    return <section aria-label="Đang chuẩn bị đếm ngược đến ngày cưới" className="h-48 w-full" />;
  }

  const units = [
    ["Ngày", countdown.parts.days],
    ["Giờ", countdown.parts.hours],
    ["Phút", countdown.parts.minutes],
    ["Giây", countdown.parts.seconds],
  ];

  return (
    <section aria-label="Đếm ngược đến ngày cưới" className="w-full bg-[var(--surface-warm)] px-5 py-24 sm:px-8 sm:py-32">
      <p className="text-center font-[family-name:var(--font-great-vibes)] text-5xl leading-none text-[var(--forest)] sm:text-6xl">Cùng đếm ngược</p>
      <div className="mx-auto mt-10 grid max-w-4xl grid-cols-4 border-l border-t border-[var(--line)]">
        {units.map(([label, value]) => (
          <div key={label} className="border-b border-r border-[var(--line)] bg-[var(--surface-paper)] px-1 py-6 text-center sm:py-9">
            <span className="block font-[family-name:var(--font-outfit)] text-[clamp(1.35rem,5vw,3.2rem)] font-light text-[var(--forest)] tabular-nums">
              {String(value).padStart(2, "0")}
            </span>
            <span className="mt-2 block font-[family-name:var(--font-outfit)] text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)] sm:text-[0.65rem]">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
