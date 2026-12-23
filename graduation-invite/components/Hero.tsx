import Image from "next/image";

import FallingPetals from "@/components/FallingPetals";
import WeddingNav from "@/components/WeddingNav";
import {
  formatWeddingDate,
  weddingConfig,
} from "@/lib/wedding";

export default function Hero() {
  const heroImage = weddingConfig.heroImage;
  const weddingDate = formatWeddingDate();

  return (
    <section id="hero" className="relative min-h-[100svh] w-full overflow-hidden bg-[var(--forest-deep)] text-white">
      <WeddingNav />
      <FallingPetals />
      <div className="photo-edge-fade" />
      <div className="relative grid min-h-[calc(100lvh+var(--toolbar-bleed))] w-full content-start md:grid-cols-[0.92fr_1.08fr]">
        <div className="relative z-10 flex min-h-[100svh] flex-col items-center justify-end px-5 pb-14 pt-28 text-center sm:px-10 sm:pb-16 md:min-h-[100svh] md:items-start md:px-[clamp(3rem,7vw,7rem)] md:text-left md:pb-[clamp(4rem,10vh,8rem)]">
          <div className="pointer-events-none absolute -left-24 top-24 hidden md:block size-72 rounded-full bg-[#9cb39f]/15 blur-3xl" />
          <p className="relative font-[family-name:var(--font-outfit)] text-[0.68rem] font-semibold uppercase tracking-[0.3em] text-white [text-shadow:0_1px_10px_rgba(19,35,28,0.95)] md:text-white/68 md:[text-shadow:none]">
            We&apos;re getting married
          </p>
          <h1 className="relative mt-5 w-full max-w-6xl font-[family-name:var(--font-great-vibes)] text-[clamp(3.6rem,18vw,7.8rem)] leading-[0.86] md:text-[clamp(3.7rem,12vw,7.8rem)] md:leading-[0.82] tracking-[-0.035em]">
            <span className="block whitespace-nowrap">{weddingConfig.groomName}</span>
            <span className="mt-2 block whitespace-nowrap md:pl-[8%]">
              <span aria-hidden="true" className="mr-[0.12em] text-[0.6em] text-[#b8c8b9]">&amp;</span>
              {weddingConfig.brideName}
            </span>
          </h1>
          {weddingDate ? (
            <p className="relative mt-7 border-white/35 font-[family-name:var(--font-outfit)] text-sm font-medium capitalize tracking-[0.04em] text-white/90 md:mt-8 md:border-l md:pl-4 md:text-white/76">
              {weddingDate}
            </p>
          ) : (
            <p className="relative mt-7 border-white/35 font-[family-name:var(--font-outfit)] text-sm font-medium tracking-[0.08em] text-white/90 md:mt-8 md:border-l md:pl-4 md:text-white/70">
              Save the date
            </p>
          )}
        </div>

        <div className="absolute inset-0 overflow-hidden md:relative md:min-h-[100svh]">
          <Image
            src={heroImage.src}
            alt={heroImage.alt}
            fill
            priority
            sizes="(max-width: 767px) 100vw, 54vw"
            className="slow-zoom object-cover object-[46%_50%] md:object-[50%_22%]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(19,35,28,0.5)_0%,rgba(19,35,28,0)_22%,rgba(19,35,28,0)_42%,rgba(19,35,28,0.36)_58%,rgba(19,35,28,0.78)_74%,rgba(19,35,28,0.94)_100%)] md:bg-[linear-gradient(90deg,rgba(22,39,31,0.55)_0%,rgba(22,39,31,0.04)_32%,rgba(22,39,31,0.12)_100%)]" />
        </div>
      </div>
    </section>
  );
}
