import Image from "next/image";

import Ornament from "@/components/Ornament";
import RevealOnScroll from "@/components/RevealOnScroll";
import { invitationCopy as copy } from "@/lib/invitation-copy";
import { coupleNames, weddingConfig } from "@/lib/wedding";

export default function Invitation() {
  const photo = weddingConfig.invitationImage;

  return (
    <section id="invitation" className="w-full">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-24 sm:px-8 sm:py-36 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <RevealOnScroll direction="up" className="text-center">
          <p className="font-[family-name:var(--font-outfit)] text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-[var(--ink-muted)]">
            {copy.opening}
          </p>
          <h2 className="mt-5 font-[family-name:var(--font-great-vibes)] text-[clamp(3.8rem,18vw,6.5rem)] leading-[1] text-[var(--forest)]">
            {copy.guest}
          </h2>
          <Ornament className="mx-auto mt-6 text-[var(--sage)]" />
          <p className="mx-auto mt-7 max-w-[26ch] text-balance font-[family-name:var(--font-serif)] text-[clamp(1.55rem,6.4vw,2.5rem)] leading-[1.35] text-[var(--ink)]">
            {copy.invitation}
          </p>
          <p className="mt-7 whitespace-nowrap font-[family-name:var(--font-great-vibes)] text-[clamp(1.8rem,9.4vw,4.4rem)] leading-[1.15] text-[var(--forest)] lg:text-[clamp(3rem,4.6vw,4rem)]">
            {coupleNames}
          </p>
          <p className="mx-auto mt-7 max-w-[40ch] text-balance text-base leading-8 text-[var(--ink-muted)]">
            {copy.message}
          </p>
        </RevealOnScroll>

        <RevealOnScroll className="mx-auto w-[82%] max-w-md lg:w-full">
          <div className="arch-frame">
            <div className="relative aspect-[2/3] bg-[var(--surface-soft)]">
              <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 1023px) 82vw, 28rem" className="object-cover" />
            </div>
          </div>
        </RevealOnScroll>
      </div>

      <div className="name-marquee overflow-hidden border-y border-[var(--line)] py-4" aria-hidden="true">
        <div className="name-marquee__track flex w-max items-center whitespace-nowrap font-[family-name:var(--font-serif)] text-lg italic text-[var(--ink-muted)]">
          {Array.from({ length: 8 }, (_, index) => (
            <span key={index} className="flex items-center">
              {coupleNames}<span className="mx-6 size-1 rounded-full bg-[var(--sage)]" />Save the date<span className="mx-6 size-1 rounded-full bg-[var(--sage)]" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
