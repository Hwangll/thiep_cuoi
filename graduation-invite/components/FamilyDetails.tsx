import RevealOnScroll from "@/components/RevealOnScroll";
import {
  hasFamilyDetails,
  type FamilyDetails as FamilyDetailsData,
  weddingConfig,
} from "@/lib/wedding";

type FamilyPanelProps = {
  family: FamilyDetailsData;
  title: string;
  tone: "light" | "dark";
};

function FamilyPanel({ family, title, tone }: FamilyPanelProps) {
  const isDark = tone === "dark";

  return (
    <article className={`family-panel group relative min-h-80 flex-1 overflow-hidden px-7 py-10 transition-[flex] duration-700 ease-out hover:flex-[1.12] sm:px-12 sm:py-14 ${isDark ? "bg-[var(--forest)] text-white" : "bg-[var(--surface-warm)] text-[var(--ink)]"}`}>
      <div className="relative z-10 flex h-full flex-col justify-between">
        <h3 className="font-[family-name:var(--font-great-vibes)] text-5xl leading-none">{title}</h3>
        <dl className={`mt-16 space-y-5 font-[family-name:var(--font-outfit)] ${isDark ? "text-white/78" : "text-[var(--ink-muted)]"}`}>
          {family.fatherName ? (
            <div>
              <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] opacity-65">Thân phụ</dt>
              <dd className="mt-1 text-base font-medium tracking-[0.02em]">{family.fatherName}</dd>
            </div>
          ) : null}
          {family.motherName ? (
            <div>
              <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] opacity-65">Thân mẫu</dt>
              <dd className="mt-1 text-base font-medium tracking-[0.02em]">{family.motherName}</dd>
            </div>
          ) : null}
          {family.address ? (
            <div>
              <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] opacity-65">Gia đình</dt>
              <dd className="mt-1 max-w-[38ch] text-sm leading-7">{family.address}</dd>
            </div>
          ) : null}
        </dl>
      </div>
      <div className={`pointer-events-none absolute -bottom-24 -right-24 size-60 rounded-full blur-3xl transition-transform duration-700 group-hover:scale-125 ${isDark ? "bg-white/10" : "bg-[#a9b9a8]/30"}`} />
    </article>
  );
}

export default function FamilyDetails() {
  const showGroomFamily = hasFamilyDetails(weddingConfig.groomFamily);
  const showBrideFamily = hasFamilyDetails(weddingConfig.brideFamily);

  if (!showGroomFamily && !showBrideFamily) return null;

  return (
    <RevealOnScroll direction="up" className="w-full">
      <section aria-labelledby="family-heading" className="mx-auto max-w-7xl px-5 py-28 sm:px-8 sm:py-40 lg:py-48">
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <h2 id="family-heading" className="max-w-3xl font-[family-name:var(--font-outfit)] text-[clamp(2.7rem,6vw,5.5rem)] font-light leading-[0.95] tracking-[-0.045em] text-[var(--forest)]">
            Hai gia đình
          </h2>
          <p className="max-w-[34ch] text-sm leading-7 text-[var(--ink-muted)]">Trân trọng báo tin vui và kính mời quý khách đến chung vui.</p>
        </div>
        <div className="flex flex-col overflow-hidden border border-[var(--line)] md:flex-row">
          {showGroomFamily ? <FamilyPanel family={weddingConfig.groomFamily} title="Nhà trai" tone="dark" /> : null}
          {showBrideFamily ? <FamilyPanel family={weddingConfig.brideFamily} title="Nhà gái" tone="light" /> : null}
        </div>
      </section>
    </RevealOnScroll>
  );
}
