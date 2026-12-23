import RevealOnScroll from "@/components/RevealOnScroll";
import { weddingConfig } from "@/lib/wedding";

export default function WeddingTimeline() {
  const entries = weddingConfig.timeline.filter(
    (entry) => entry.time.trim() && entry.title.trim(),
  );

  if (entries.length === 0) return null;

  return (
    <RevealOnScroll direction="up" className="w-full">
      <section id="schedule" aria-labelledby="timeline-heading" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-40 lg:py-48">
        <div className="grid gap-14 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
          <div>
            <p className="font-[family-name:var(--font-outfit)] text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[var(--ink-muted)]">Ngày chung đôi</p>
            <h2 id="timeline-heading" className="mt-5 font-[family-name:var(--font-great-vibes)] text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.9] text-[var(--forest)]">Lịch trình ngày cưới</h2>
          </div>
          <ol className="border-t border-[var(--line)]">
            {entries.map((entry) => (
              <li key={`${entry.time}-${entry.title}`} className="grid grid-cols-[4.5rem_1fr] gap-5 border-b border-[var(--line)] py-7 sm:grid-cols-[6rem_1fr] sm:py-9">
                <time className="font-[family-name:var(--font-outfit)] text-sm font-semibold tabular-nums text-[var(--forest)]">{entry.time}</time>
                <div>
                  <h3 className="font-[family-name:var(--font-outfit)] text-xl font-medium tracking-[-0.02em] text-[var(--ink)]">{entry.title}</h3>
                  {entry.description ? <p className="mt-2 max-w-[52ch] text-sm leading-7 text-[var(--ink-muted)]">{entry.description}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </RevealOnScroll>
  );
}
