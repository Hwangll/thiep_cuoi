"use client";

import { type CSSProperties, useEffect, useRef } from "react";

/** Vị trí cố định để HTML tĩnh và trình duyệt luôn khớp nhau. */
const PETALS = [
  { left: 6, size: 13, fall: 13, delay: -2, drift: 22 },
  { left: 18, size: 9, fall: 17, delay: -11, drift: -18 },
  { left: 31, size: 11, fall: 15, delay: -6, drift: 24 },
  { left: 44, size: 8, fall: 19, delay: -15, drift: -20 },
  { left: 57, size: 12, fall: 14, delay: -9, drift: 19 },
  { left: 69, size: 9, fall: 18, delay: -4, drift: -23 },
  { left: 81, size: 14, fall: 16, delay: -13, drift: 17 },
  { left: 93, size: 10, fall: 20, delay: -7, drift: -19 },
];

export default function FallingPetals() {
  const containerRef = useRef<HTMLDivElement>(null);

  // Kéo qua khỏi ảnh thì dừng cánh hoa, để phần còn lại của thiệp cuộn nhẹ hơn.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(([entry]) => {
      container.classList.toggle("petals--paused", !entry.isIntersecting);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} aria-hidden="true" className="petals">
      {PETALS.map(({ left, size, fall, delay, drift }) => (
        <span
          key={left}
          className="petal"
          style={{ left: `${left}%`, width: size, height: size * 0.72, animationDuration: `${fall}s`, animationDelay: `${delay}s`, "--drift": `${drift}px` } as CSSProperties}
        />
      ))}
    </div>
  );
}
