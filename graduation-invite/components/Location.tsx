import { ArrowUpRight, MapPin } from "@phosphor-icons/react/dist/ssr";

import RevealOnScroll from "@/components/RevealOnScroll";
import { hasGoogleMapsUrl, weddingConfig } from "@/lib/wedding";

export default function Location() {
  const hasMaps = hasGoogleMapsUrl();
  const hasVenue = Boolean(weddingConfig.venueName || weddingConfig.venueAddress);

  return (
    <RevealOnScroll direction="up" className="w-full">
      <section id="location" aria-labelledby="location-heading" className="mx-auto max-w-7xl px-5 py-28 sm:px-8 sm:py-40 lg:py-48">
        <div className="grid overflow-hidden border border-[var(--line)] bg-[var(--surface-warm)] lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative min-h-72 overflow-hidden bg-[var(--forest)] p-8 text-white sm:min-h-96 sm:p-14">
            <div className="map-contour absolute inset-0 opacity-35" aria-hidden="true" />
            <MapPin aria-hidden="true" size={38} weight="light" className="relative" />
            <p className="relative mt-20 max-w-sm font-[family-name:var(--font-outfit)] text-[clamp(2.2rem,5vw,4.6rem)] font-light leading-[0.98] tracking-[-0.04em]">
              Hẹn gặp bạn tại ngày vui của chúng mình
            </p>
          </div>
          <div className="flex flex-col justify-between bg-[var(--surface-paper)] p-8 sm:p-14">
            <div>
              <p className="font-[family-name:var(--font-outfit)] text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[var(--forest)]">Địa điểm tổ chức</p>
              <h2 id="location-heading" className="mt-5 font-[family-name:var(--font-great-vibes)] text-[clamp(3rem,6vw,4rem)] leading-[1.1] text-[var(--forest-deep)]">
                {weddingConfig.venueName || "Sẽ được cập nhật"}
              </h2>
              <p className="mt-6 max-w-[42ch] font-[family-name:var(--font-outfit)] text-base font-medium leading-7 text-[var(--ink)]">
                {weddingConfig.venueAddress || "Gia đình sẽ cập nhật địa chỉ chính thức trong thời gian sớm nhất."}
              </p>
            </div>
            {hasMaps ? (
              <a href={weddingConfig.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="group mt-12 inline-flex min-h-12 w-fit items-center gap-3 bg-[var(--forest-deep)] px-6 font-[family-name:var(--font-outfit)] text-sm font-bold text-white shadow-[0_8px_20px_rgba(24,44,35,0.18)] transition-[transform,background-color] duration-300 hover:-translate-y-1 hover:bg-[var(--forest)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--forest)]">
                Xem trên Google Maps
                <ArrowUpRight aria-hidden="true" size={18} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ) : (
              <button type="button" disabled className="mt-12 inline-flex min-h-12 w-fit cursor-not-allowed items-center bg-[var(--line)] px-6 font-[family-name:var(--font-outfit)] text-sm font-semibold text-[var(--ink-muted)]" aria-label={hasVenue ? "Đường dẫn Google Maps đang được cập nhật" : "Địa điểm và đường dẫn Google Maps đang được cập nhật"}>
                Chỉ đường đang cập nhật
              </button>
            )}
          </div>
        </div>
      </section>
    </RevealOnScroll>
  );
}
