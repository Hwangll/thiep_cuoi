import { invitationCopy, type InvitationCopy } from "@/lib/addressing";
import RevealOnScroll from "@/components/RevealOnScroll";
import { formatWeddingDate, weddingConfig } from "@/lib/wedding";

export default function WeddingDetails({ copy = invitationCopy() }: { copy?: InvitationCopy }) {
  const detailItems = [
    { label: "Ngày cưới", value: formatWeddingDate() },
    { label: "Đón khách", value: weddingConfig.guestArrivalTime },
    { label: "Làm lễ", value: weddingConfig.ceremonyTime },
    { label: "Khai tiệc", value: weddingConfig.partyTime },
  ];

  return (
    <RevealOnScroll direction="up" className="w-full">
      <section aria-labelledby="details-heading" className="mx-auto max-w-7xl px-5 py-28 sm:px-8 sm:py-40 lg:py-48">
        <div className="grid gap-14 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
          <div>
            <p className="font-[family-name:var(--font-outfit)] text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[var(--ink-muted)]">Thời gian và nghi lễ</p>
            <h2 id="details-heading" className="mt-5 max-w-[8ch] font-[family-name:var(--font-great-vibes)] text-[clamp(3.8rem,8vw,7rem)] leading-[0.88] text-[var(--forest)]">{copy.details}</h2>
          </div>

          <div className="grid grid-flow-dense grid-cols-2 border-l border-t border-[var(--line)]">
            {detailItems.map((item) => (
              <div key={item.label} className="min-h-40 border-b border-r border-[var(--line)] bg-[var(--surface-paper)] p-5 sm:min-h-48 sm:p-8">
                <p className="font-[family-name:var(--font-outfit)] text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[var(--ink-muted)]">{item.label}</p>
                <p className={`mt-9 font-[family-name:var(--font-outfit)] leading-tight ${item.value ? "text-[clamp(1rem,2.6vw,1.55rem)] font-medium text-[var(--ink)]" : "text-sm font-normal italic text-[var(--ink-muted)]"}`}>
                  {item.value || "Đang cập nhật"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </RevealOnScroll>
  );
}
