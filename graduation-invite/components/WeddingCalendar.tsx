import { Heart } from "@phosphor-icons/react/dist/ssr";

import type { WeddingDateParts } from "@/lib/wedding";

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

/** Lịch tháng cưới, đánh dấu trái tim vào ngày cưới. */
export default function WeddingCalendar({ date }: { date: WeddingDateParts }) {
  const { day, month, year } = date;
  const dayCount = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const mondayFirstOffset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;

  return (
    <div className="mx-auto w-full max-w-xs" role="img" aria-label={`Lịch tháng ${month} năm ${year}, ngày cưới là ngày ${day}`}>
      <div aria-hidden="true" className="grid grid-cols-7 gap-y-1 text-center font-[family-name:var(--font-outfit)] text-sm tabular-nums text-[var(--ink)]">
        {WEEKDAYS.map((weekday) => <span key={weekday} className="pb-2 text-[0.7rem] font-semibold text-[var(--ink-muted)]">{weekday}</span>)}
        {Array.from({ length: mondayFirstOffset }, (_, index) => <span key={`blank-${index}`} />)}
        {Array.from({ length: dayCount }, (_, index) => index + 1).map((value) => (
          <span key={value} className="relative flex h-9 items-center justify-center">
            {value === day ? <Heart weight="fill" size={36} className="wedding-heart absolute text-[var(--forest)]" /> : null}
            <span className={`relative ${value === day ? "text-xs font-semibold text-white" : ""}`}>{value}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
