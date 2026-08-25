import Image from "next/image";

import WeddingNav from "@/components/WeddingNav";
import {
  formatWeddingDate,
  weddingConfig,
  weddingPlaceholderImages,
} from "@/lib/wedding";

export default function Hero() {
  const heroImage = weddingConfig.heroImage ?? weddingPlaceholderImages[0];
  const weddingDate = formatWeddingDate();

  return (
    <section id="hero" className="relative min-h-[100svh] w-full overflow-hidden bg-[var(--forest-deep)] text-white">
      <WeddingNav />
      <div className="grid min-h-[100svh] w-full md:grid-cols-[0.92fr_1.08fr]">
        <div className="relative z-10 flex min-h-[54svh] flex-col justify-end px-5 pb-12 pt-28 sm:px-10 sm:pb-16 md:min-h-[100svh] md:px-[clamp(3rem,7vw,7rem)] md:pb-[clamp(4rem,10vh,8rem)]">
          <div className="pointer-events-none absolute -left-24 top-24 size-72 rounded-full bg-[#9cb39f]/15 blur-3xl" />
          <p className="relative font-[family-name:var(--font-outfit)] text-[0.68rem] font-semibold uppercase tracking-[0.3em] text-white/68">
            We&apos;re getting married
          </p>
          <h1 className="relative mt-5 w-full max-w-6xl font-[family-name:var(--font-great-vibes)] text-[clamp(3.7rem,12vw,7.8rem)] leading-[0.82] tracking-[-0.035em]">
            <span className="block whitespace-nowrap">{weddingConfig.groomName}</span>
            <span className="mt-2 block whitespace-nowrap pl-[8%]">
              <span aria-hidden="true" className="mr-[0.12em] text-[0.6em] text-[#b8c8b9]">&amp;</span>
              {weddingConfig.brideName}
            </span>
          </h1>
          {weddingDate ? (
            <p className="relative mt-8 border-l border-white/35 pl-4 font-[family-name:var(--font-outfit)] text-sm font-medium capitalize tracking-[0.04em] text-white/76">
              {weddingDate}
            </p>
          ) : (
            <p className="relative mt-8 border-l border-white/35 pl-4 font-[family-name:var(--font-outfit)] text-sm font-medium tracking-[0.08em] text-white/70">
              Save the date
            </p>
          )}
        </div>

        <div className="group relative min-h-[46svh] overflow-hidden md:min-h-[100svh]">
          <Image
            src={heroImage.src}
            alt={heroImage.alt}
            fill
            priority
            sizes="(max-width: 767px) 100vw, 54vw"
            className="object-cover object-center transition-transform duration-[1600ms] ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,26,20,0.05),rgba(13,26,20,0.22))] md:bg-[linear-gradient(90deg,rgba(22,39,31,0.55)_0%,rgba(22,39,31,0.04)_32%,rgba(22,39,31,0.12)_100%)]" />
          {!weddingConfig.heroImage ? (
            <p className="absolute bottom-4 right-5 font-[family-name:var(--font-outfit)] text-[0.62rem] uppercase tracking-[0.18em] text-white/70">
              Ảnh cưới sẽ được cập nhật
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
