import { invitationCopy, type InvitationCopy } from "@/lib/addressing";
import { coupleNames, formatWeddingDate } from "@/lib/wedding";

export default function ThankYou({ copy = invitationCopy() }: { copy?: InvitationCopy }) {
  const weddingDate = formatWeddingDate();

  return (
    <footer className="relative w-full overflow-hidden bg-[var(--forest-deep)] px-5 py-28 text-center text-white sm:px-8 sm:py-40">
      <div className="pointer-events-none absolute left-1/2 top-1/2 size-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/8" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 size-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/8" />
      <div className="relative mx-auto max-w-3xl">
        <p className="font-[family-name:var(--font-outfit)] text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-white/55">Trân trọng cảm ơn</p>
        <p className="mx-auto mt-8 max-w-[48ch] text-base leading-8 text-white/75 sm:text-lg">{copy.thanks}</p>
        <p className="mt-10 font-[family-name:var(--font-great-vibes)] text-[clamp(3.4rem,9vw,6.5rem)] leading-none text-white">{coupleNames}</p>
        {weddingDate ? <p className="mt-7 font-[family-name:var(--font-outfit)] text-xs font-medium capitalize tracking-[0.14em] text-white/55">{weddingDate}</p> : null}
      </div>
    </footer>
  );
}
