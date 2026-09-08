import RevealOnScroll from "@/components/RevealOnScroll";
import { coupleNames } from "@/lib/wedding";

import { invitationCopy, splitGuestDisplayName, type InvitationCopy } from "@/lib/addressing";
type InvitationProps = { copy?: InvitationCopy };

export default function Invitation({ copy = invitationCopy() }: InvitationProps) {
  const guestHeading = splitGuestDisplayName(copy.displayName, copy.guest);

  return (
    <RevealOnScroll direction="up" className="w-full">
      <section id="invitation" className="mx-auto max-w-7xl px-5 py-28 text-center sm:px-8 sm:py-40 lg:py-48">
        <p className="font-[family-name:var(--font-outfit)] text-[0.68rem] font-semibold uppercase tracking-[0.26em] text-[var(--ink-muted)]">
          {copy.opening}
        </p>
        {guestHeading.honorific ? (
          <p className="mt-6 font-[family-name:var(--font-outfit)] text-[clamp(0.9rem,2vw,1.2rem)] font-medium tracking-[0.08em] text-[var(--forest)]">
            {guestHeading.honorific}
          </p>
        ) : null}
        <h2 className={`mx-auto max-w-[15ch] break-words font-[family-name:var(--font-great-vibes)] text-[clamp(3.3rem,9vw,6rem)] leading-[0.95] text-[var(--forest)] [overflow-wrap:anywhere] ${guestHeading.honorific ? "mt-2 sm:max-w-[38rem]" : "mt-6"}`}>
          {guestHeading.name}
        </h2>
        <p className="mx-auto mt-10 max-w-4xl text-balance font-[family-name:var(--font-outfit)] text-[clamp(1.5rem,4vw,3.6rem)] font-light leading-[1.2] tracking-[-0.035em] text-[var(--ink)]">
          {copy.invitation}
        </p>
        <p className="mt-8 font-[family-name:var(--font-great-vibes)] text-[clamp(3rem,8vw,6.4rem)] leading-[0.95] text-[var(--forest)]">
          {coupleNames}
        </p>
        <p className="mx-auto mt-10 max-w-[52ch] text-base leading-8 text-[var(--ink-muted)]">
          {copy.message}
        </p>
      </section>
      <div className="name-marquee overflow-hidden border-y border-[var(--line)] py-4" aria-hidden="true">
        <div className="name-marquee__track flex w-max items-center whitespace-nowrap font-[family-name:var(--font-outfit)] text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[var(--ink-muted)]">
          {Array.from({ length: 8 }, (_, index) => (
            <span key={index} className="flex items-center">
              {coupleNames}<span className="mx-5 size-1 rounded-full bg-[var(--sage)]" />Save the date<span className="mx-5 size-1 rounded-full bg-[var(--sage)]" />
            </span>
          ))}
        </div>
      </div>
    </RevealOnScroll>
  );
}
