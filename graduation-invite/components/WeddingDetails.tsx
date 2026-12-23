import Ornament from "@/components/Ornament";
import RevealOnScroll from "@/components/RevealOnScroll";
import WeddingCalendar from "@/components/WeddingCalendar";
import { invitationCopy as copy } from "@/lib/invitation-copy";
import { getWeddingDate, getWeddingDateParts, weddingConfig } from "@/lib/wedding";

export default function WeddingDetails() {
  const weddingDate = getWeddingDate();
  const date = weddingDate ? getWeddingDateParts(weddingDate) : null;
  const times = [
    { label: "Đón khách", value: weddingConfig.guestArrivalTime },
    { label: "Làm lễ", value: weddingConfig.ceremonyTime },
    { label: "Khai tiệc", value: weddingConfig.partyTime },
  ].filter(({ value }) => value);

  return (
    <RevealOnScroll direction="up" className="w-full">
      <section id="details" aria-labelledby="details-heading" className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8 sm:py-32">
        <p className="font-[family-name:var(--font-outfit)] text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-[var(--ink-muted)]">Thời gian và nghi lễ</p>
        <h2 id="details-heading" className="mx-auto mt-5 max-w-[14ch] text-balance font-[family-name:var(--font-great-vibes)] text-[clamp(2.7rem,12.5vw,5.5rem)] leading-[1.05] text-[var(--forest)]">{copy.details}</h2>

        <div className="mt-10 rounded-[2rem] border border-[var(--line)] bg-[var(--surface-warm)] p-2 sm:mt-14">
          <div className="rounded-[1.5rem] border border-white bg-[var(--surface-paper)] px-4 py-10 sm:px-10 sm:py-14">
            {date ? (
              <>
                <div className="mx-auto grid max-w-md grid-cols-[1fr_auto_1fr] items-center gap-4 font-[family-name:var(--font-outfit)] sm:gap-7">
                  <p className="border-y border-[var(--line)] py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink)] sm:text-sm">{date.weekday}</p>
                  <p className="font-[family-name:var(--font-serif)] text-[clamp(4.5rem,22vw,7rem)] leading-none text-[var(--forest)] lining-nums tabular-nums">{String(date.day).padStart(2, "0")}</p>
                  <p className="border-y border-[var(--line)] py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink)] sm:text-sm">Tháng {date.month}</p>
                </div>
                <p className="mt-2 font-[family-name:var(--font-serif)] text-2xl lining-nums tracking-[0.2em] text-[var(--ink-muted)]">{date.year}</p>
                <Ornament className="mx-auto my-8 text-[var(--sage)]" />
                <WeddingCalendar date={date} />
              </>
            ) : (
              <>
                <p className="font-[family-name:var(--font-great-vibes)] text-[clamp(2.8rem,13vw,4.5rem)] leading-none text-[var(--forest)]">Save the date</p>
                <Ornament className="mx-auto my-7 text-[var(--sage)]" />
                <p className="mx-auto max-w-[30ch] text-balance font-[family-name:var(--font-serif)] text-[1.35rem] leading-[1.5] text-[var(--ink)]">
                  Ngày giờ chính thức sẽ được gia đình cập nhật tại đây.
                </p>
              </>
            )}
            {times.length > 0 ? (
              <dl className="mx-auto mt-10 flex max-w-lg justify-center divide-x divide-[var(--line)]">
                {times.map(({ label, value }) => (
                  <div key={label} className="flex-1 px-2">
                    <dt className="font-[family-name:var(--font-outfit)] text-xs text-[var(--ink-muted)]">{label}</dt>
                    <dd className="mt-2 font-[family-name:var(--font-serif)] text-3xl text-[var(--forest)] lining-nums tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </div>
      </section>
    </RevealOnScroll>
  );
}
