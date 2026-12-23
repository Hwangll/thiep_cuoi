import Image from "next/image";

import Ornament from "@/components/Ornament";
import { invitationCopy as copy } from "@/lib/invitation-copy";
import { coupleNames, formatWeddingDate, weddingConfig } from "@/lib/wedding";

export default function ThankYou() {
  const weddingDate = formatWeddingDate();

  return (
    <footer className="photo-section text-white">
      <Image src={weddingConfig.closingImage.src} alt={weddingConfig.closingImage.alt} fill sizes="100vw" className="object-cover object-[45%_50%] md:object-[50%_36%]" />
      <div className="photo-section__shade" />
      <div className="photo-section__content">
        <p className="font-[family-name:var(--font-outfit)] text-[0.72rem] font-semibold uppercase tracking-[0.26em] text-white/90">Trân trọng cảm ơn</p>
        <p className="mt-5 max-w-[24ch] text-balance font-[family-name:var(--font-serif)] text-[clamp(1.45rem,6vw,2.1rem)] leading-[1.35] text-white md:max-w-[36ch]">{copy.thanks}</p>
        <div className="mt-auto flex flex-col items-center md:mt-8">
          <Ornament className="text-white/80" />
          <p className="mt-4 whitespace-nowrap font-[family-name:var(--font-great-vibes)] text-[clamp(1.8rem,9.2vw,5rem)] leading-[1.15] text-white">{coupleNames}</p>
          {weddingDate ? <p className="mt-3 font-[family-name:var(--font-outfit)] text-sm font-medium capitalize text-white/90">{weddingDate}</p> : null}
        </div>
      </div>
    </footer>
  );
}
