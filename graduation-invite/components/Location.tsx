import { invitationCopy as copy } from "@/lib/invitation-copy";
import { ArrowUpRight, MapPin } from "@phosphor-icons/react/dist/ssr";

import { hasGoogleMapsUrl, weddingConfig } from "@/lib/wedding";

export default function Location() {
  const hasMaps = hasGoogleMapsUrl();
  const hasVenue = Boolean(weddingConfig.venueName || weddingConfig.venueAddress);

  return (
    <section id="location" aria-labelledby="location-heading" className="mx-auto w-full max-w-5xl px-5 pb-24 sm:px-8 sm:pb-36">
      <div className="rounded-[2rem] border border-[var(--line)] bg-[var(--surface-warm)] p-2">
        <div className="grid overflow-hidden rounded-[1.5rem] md:grid-cols-2">
          <div className="relative flex flex-col items-center justify-center overflow-hidden bg-[var(--forest)] px-6 py-14 text-center text-white">
            <div className="map-contour absolute inset-0 opacity-35" aria-hidden="true" />
            <span className="relative flex size-16 items-center justify-center rounded-full border border-white/35">
              <MapPin aria-hidden="true" size={28} weight="light" />
            </span>
            <p className="relative mt-6 max-w-[16ch] text-balance font-[family-name:var(--font-serif)] text-[clamp(1.8rem,7.5vw,2.6rem)] leading-[1.25]">
              {copy.location}
            </p>
          </div>
          <div className="flex flex-col items-center justify-center bg-[var(--surface-paper)] px-3 py-12 sm:px-6 text-center sm:py-16">
            <p className="font-[family-name:var(--font-outfit)] text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[var(--forest)]">Địa điểm tổ chức</p>
            <h2 id="location-heading" className="mt-4 font-[family-name:var(--font-great-vibes)] text-[clamp(3.4rem,16vw,4.5rem)] leading-[1.1] text-[var(--forest-deep)]">
              {weddingConfig.venueName || "Sẽ được cập nhật"}
            </h2>
            <p className="mt-3 max-w-[42ch] font-[family-name:var(--font-outfit)] text-base font-medium leading-7 text-[var(--ink)]">
              {weddingConfig.venueAddress || "Gia đình sẽ cập nhật địa chỉ chính thức trong thời gian sớm nhất."}
            </p>
            {hasMaps ? (
              <a href={weddingConfig.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="group mt-8 inline-flex min-h-14 items-center gap-2.5 whitespace-nowrap rounded-full bg-[var(--forest-deep)] py-2 pl-5 pr-2 min-[360px]:gap-4 min-[360px]:pl-6 font-[family-name:var(--font-outfit)] text-sm font-semibold text-white transition-[transform,background-color] duration-500 hover:bg-[var(--forest)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--forest)]">
                Xem trên Google Maps
                <span className="flex size-10 items-center justify-center rounded-full bg-white/14 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight aria-hidden="true" size={18} />
                </span>
              </a>
            ) : (
              <button type="button" disabled className="mt-8 inline-flex min-h-14 cursor-not-allowed items-center rounded-full bg-[var(--line)] px-6 font-[family-name:var(--font-outfit)] text-sm font-semibold text-[var(--ink-muted)]" aria-label={hasVenue ? "Đường dẫn Google Maps đang được cập nhật" : "Địa điểm và đường dẫn Google Maps đang được cập nhật"}>
                Chỉ đường đang cập nhật
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
