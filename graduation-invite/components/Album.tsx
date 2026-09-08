"use client";

import { invitationCopy, type InvitationCopy } from "@/lib/addressing";
import { useGSAP } from "@gsap/react";
import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  type WeddingImage,
  weddingConfig,
  weddingPlaceholderImages,
} from "@/lib/wedding";

gsap.registerPlugin(ScrollTrigger);

type GalleryItem = {
  image: WeddingImage;
  sourceIndex: number | null;
};

const editorialClasses = [
  "col-span-2 aspect-[4/5] sm:col-span-4 sm:aspect-[4/5]",
  "col-span-1 aspect-[3/4] sm:col-span-2 sm:aspect-[3/4]",
  "col-span-1 aspect-[3/4] sm:col-span-2 sm:aspect-[3/4]",
  "col-span-2 aspect-[16/10] sm:col-span-4 sm:aspect-[16/10]",
  "col-span-1 aspect-[4/5] sm:col-span-3 sm:aspect-[4/5]",
  "col-span-1 aspect-[4/5] sm:col-span-3 sm:aspect-[4/5]",
];

function createGalleryItems(): GalleryItem[] {
  const configuredImages = weddingConfig.gallery.slice(0, 12);
  const requiredCount = Math.max(6, configuredImages.length);

  return Array.from({ length: requiredCount }, (_, index) => {
    const configuredImage = configuredImages[index];
    if (configuredImage) return { image: configuredImage, sourceIndex: index };

    return {
      image: weddingPlaceholderImages[index % weddingPlaceholderImages.length],
      sourceIndex: null,
    };
  });
}

export default function Album({ copy = invitationCopy() }: { copy?: InvitationCopy }) {
  const sectionRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);
  const galleryItems = useMemo(createGalleryItems, []);
  const activeImage = activeImageIndex === null ? null : weddingConfig.gallery[activeImageIndex];

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const media = gsap.matchMedia();
      media.add("(min-width: 768px)", () => {
        gsap.utils.toArray<HTMLElement>(".album-image").forEach((element) => {
          gsap.fromTo(
            element,
            { autoAlpha: 0, scale: 0.94, y: 24 },
            {
              autoAlpha: 1,
              scale: 1,
              y: 0,
              duration: 0.8,
              ease: "power2.out",
              scrollTrigger: {
                trigger: element,
                start: "top 92%",
                once: true,
              },
            },
          );
        });
      });

      return () => media.revert();
    },
    { scope: sectionRef },
  );

  useEffect(() => {
    if (activeImageIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveImageIndex(null);
      if (event.key === "ArrowLeft") showPreviousImage();
      if (event.key === "ArrowRight") showNextImage();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  });

  function showPreviousImage() {
    setActiveImageIndex((currentIndex) => {
      if (currentIndex === null || weddingConfig.gallery.length === 0) return null;
      return (currentIndex - 1 + weddingConfig.gallery.length) % weddingConfig.gallery.length;
    });
  }

  function showNextImage() {
    setActiveImageIndex((currentIndex) => {
      if (currentIndex === null || weddingConfig.gallery.length === 0) return null;
      return (currentIndex + 1) % weddingConfig.gallery.length;
    });
  }

  return (
    <section ref={sectionRef} id="album" aria-labelledby="album-heading" className="mx-auto grid w-full max-w-7xl gap-12 px-5 py-28 sm:px-8 sm:py-40 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20 lg:py-48">
      <div className="album-heading-wrap h-fit lg:pt-4">
        <p className="font-[family-name:var(--font-outfit)] text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[var(--ink-muted)]">Những khung hình yêu thương</p>
        <h2 id="album-heading" className="mt-5 font-[family-name:var(--font-great-vibes)] text-[clamp(4rem,8vw,7rem)] leading-[0.86] text-[var(--forest)]">Album ảnh cưới</h2>
        <p className="mt-7 max-w-[34ch] text-sm leading-7 text-[var(--ink-muted)]">
          {weddingConfig.gallery.length > 0
            ? copy.album
            : "Ảnh cưới thật sẽ được cập nhật tại đây. Các khung hiện tại giúp giữ đúng bố cục khi thay ảnh."}
        </p>
      </div>

      <div className="grid grid-flow-dense grid-cols-2 gap-2 sm:grid-cols-6 sm:gap-3">
        {galleryItems.map((item, index) => {
          const itemClassName = editorialClasses[index % editorialClasses.length];
          const image = (
            <>
              <Image
                src={item.image.src}
                alt={item.sourceIndex === null ? "Ảnh trang trí thay chỗ cho ảnh cưới đang chờ cập nhật" : item.image.alt}
                fill
                sizes="(max-width: 639px) 50vw, (max-width: 1023px) 66vw, 45vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              {item.sourceIndex === null ? (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(22,39,31,0.76)] to-transparent px-4 pb-4 pt-12 font-[family-name:var(--font-outfit)] text-[0.62rem] font-medium uppercase tracking-[0.16em] text-white/85">
                  Ảnh cưới đang cập nhật
                </div>
              ) : null}
            </>
          );

          return item.sourceIndex === null ? (
            <div key={`placeholder-${index}`} className={`album-image group relative overflow-hidden bg-[var(--surface-soft)] ${itemClassName}`}>{image}</div>
          ) : (
            <button key={`${item.image.src}-${index}`} type="button" onClick={() => setActiveImageIndex(item.sourceIndex)} aria-label={`Xem ảnh lớn: ${item.image.alt}`} className={`album-image group relative cursor-zoom-in overflow-hidden bg-[var(--surface-soft)] text-left focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--forest)] ${itemClassName}`}>
              {image}
            </button>
          );
        })}
      </div>

      {activeImage ? (
        <div role="dialog" aria-modal="true" aria-label={`Ảnh lớn: ${activeImage.alt}`} className="fixed inset-0 z-[70] flex items-center justify-center bg-[rgba(12,22,17,0.94)] p-4 sm:p-8" onMouseDown={(event) => {
          if (event.currentTarget === event.target) setActiveImageIndex(null);
        }}>
          <button ref={closeButtonRef} type="button" onClick={() => setActiveImageIndex(null)} aria-label="Đóng ảnh lớn" className="absolute right-4 top-4 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/35 text-white transition-colors hover:bg-white hover:text-[var(--forest-deep)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white sm:right-7 sm:top-7">
            <X aria-hidden="true" size={20} />
          </button>
          {weddingConfig.gallery.length > 1 ? (
            <>
              <button type="button" onClick={showPreviousImage} aria-label="Xem ảnh trước" className="absolute left-3 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/35 text-white transition-colors hover:bg-white hover:text-[var(--forest-deep)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white sm:left-7"><CaretLeft aria-hidden="true" size={22} /></button>
              <button type="button" onClick={showNextImage} aria-label="Xem ảnh tiếp theo" className="absolute right-3 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/35 text-white transition-colors hover:bg-white hover:text-[var(--forest-deep)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white sm:right-7"><CaretRight aria-hidden="true" size={22} /></button>
            </>
          ) : null}
          <div className="relative h-[82svh] w-[86vw] max-w-6xl">
            <Image src={activeImage.src} alt={activeImage.alt} fill sizes="90vw" className="object-contain" priority />
          </div>
        </div>
      ) : null}
    </section>
  );
}
