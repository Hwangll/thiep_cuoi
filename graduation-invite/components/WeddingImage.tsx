import Image from "next/image";

import type { WeddingImage as WeddingImageData } from "@/lib/wedding";

type WeddingImageProps = {
  image: WeddingImageData | null;
  label: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
};

export default function WeddingImage({ image, label, className = "", imageClassName = "", priority = false }: WeddingImageProps) {
  if (!image) {
    return (
      <div className={`relative overflow-hidden border border-[var(--line)] bg-[var(--surface-soft)] ${className}`}>
        <p className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center font-[family-name:var(--font-noto-serif)] text-sm italic leading-relaxed text-[var(--ink-muted)]">
          {label}
        </p>
      </div>
    );
  }

  return (
    <div className={`group relative overflow-hidden ${className}`}>
      <Image src={image.src} alt={image.alt} fill priority={priority} sizes="(max-width: 767px) 100vw, 60vw" className={imageClassName || "object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"} />
    </div>
  );
}
