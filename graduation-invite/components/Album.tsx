"use client";

import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import Image from "next/image";
import { type TouchEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { invitationCopy as copy } from "@/lib/invitation-copy";
import { weddingConfig } from "@/lib/wedding";

const SWIPE_DISTANCE_PX = 45;
const photos = weddingConfig.gallery;

const controlClassName = "flex size-12 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white transition-colors duration-300 hover:bg-white hover:text-[var(--forest-deep)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white";

type LightboxProps = { index: number; onChange: (index: number) => void; onClose: () => void };

function Lightbox({ index, onChange, onClose }: LightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const photo = photos[index];

  const showPrevious = () => onChange((index - 1 + photos.length) % photos.length);
  const showNext = () => onChange((index + 1) % photos.length);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  function handleTouchStart(event: TouchEvent) {
    // Ignore pinch-zoom gestures.
    const touch = event.touches.length === 1 ? event.touches[0] : null;
    touchStartRef.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  }

  function handleTouchEnd(event: TouchEvent) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;

    const deltaX = event.changedTouches[0].clientX - start.x;
    const deltaY = event.changedTouches[0].clientY - start.y;
    if (Math.abs(deltaX) < SWIPE_DISTANCE_PX || Math.abs(deltaX) < Math.abs(deltaY)) return;
    if (deltaX > 0) showPrevious();
    else showNext();
  }

  // Rendered on <body> so no transformed ancestor can change what "fixed" is relative to.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Ảnh lớn: ${photo.alt}`}
      className="lightbox fixed inset-0 z-[70] flex flex-col bg-[rgba(12,22,17,0.97)]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="flex justify-end px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <button ref={closeButtonRef} type="button" onClick={onClose} aria-label="Đóng ảnh lớn" className={controlClassName}>
          <X aria-hidden="true" size={20} />
        </button>
      </div>
      <div className="relative my-3 min-h-0 flex-1" onClick={onClose}>
        <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="100vw" className="lightbox__photo object-contain px-3" />
      </div>
      <div className="flex items-center justify-center gap-7 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <button type="button" onClick={showPrevious} aria-label="Xem ảnh trước" className={controlClassName}><CaretLeft aria-hidden="true" size={22} /></button>
        <p aria-live="polite" className="min-w-12 text-center font-[family-name:var(--font-outfit)] text-sm tabular-nums text-white/85">{index + 1}/{photos.length}</p>
        <button type="button" onClick={showNext} aria-label="Xem ảnh tiếp theo" className={controlClassName}><CaretRight aria-hidden="true" size={22} /></button>
      </div>
    </div>,
    document.body,
  );
}

export default function Album() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <section id="album" aria-labelledby="album-heading" className="mx-auto w-full max-w-7xl px-4 pb-24 pt-20 sm:px-8 sm:pb-36 sm:pt-32">
      <div className="text-center">
        <p className="font-[family-name:var(--font-outfit)] text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[var(--ink-muted)]">Những khung hình yêu thương</p>
        <h2 id="album-heading" className="mt-4 font-[family-name:var(--font-great-vibes)] text-[clamp(3.2rem,15.5vw,6.5rem)] leading-[1.05] text-[var(--forest)]">Album ảnh cưới</h2>
        <p className="mx-auto mt-4 max-w-[34ch] text-balance text-base leading-7 text-[var(--ink-muted)]">{copy.album}</p>
      </div>

      {/* Cột chẵn lệch xuống để tạo nhịp so le; ảnh giữ nguyên tỉ lệ 2:3, không bị cắt. */}
      <ul className="mt-10 grid grid-cols-2 gap-3 pb-10 sm:mt-16 sm:gap-5 md:grid-cols-4 md:pb-16">
        {photos.map((photo, index) => (
          <li key={photo.src} className="relative even:top-10 md:even:top-16">
            <div className="reveal-base reveal-from-down">
              <button type="button" onClick={() => setActiveIndex(index)} aria-label={`Xem ảnh lớn: ${photo.alt}`} className="group relative block aspect-[2/3] w-full cursor-zoom-in overflow-hidden rounded-2xl bg-[var(--surface-soft)] transition-transform duration-500 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--forest)]">
                <Image src={photo.src} alt="" fill sizes="(max-width: 767px) 50vw, 25vw" className="object-cover transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      {activeIndex !== null ? <Lightbox index={activeIndex} onChange={setActiveIndex} onClose={() => setActiveIndex(null)} /> : null}
    </section>
  );
}
