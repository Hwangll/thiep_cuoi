import type { CSSProperties } from "react";

/** Vị trí cố định để HTML tĩnh và trình duyệt luôn khớp nhau. */
const PETALS = [
  { left: 6, size: 13, duration: 13, delay: -2, drift: 60 },
  { left: 18, size: 9, duration: 17, delay: -11, drift: -40 },
  { left: 31, size: 11, duration: 15, delay: -6, drift: 70 },
  { left: 44, size: 8, duration: 19, delay: -15, drift: -55 },
  { left: 57, size: 12, duration: 14, delay: -9, drift: 45 },
  { left: 69, size: 9, duration: 18, delay: -4, drift: -65 },
  { left: 81, size: 14, duration: 16, delay: -13, drift: 40 },
  { left: 93, size: 10, duration: 20, delay: -7, drift: -50 },
];

export default function FallingPetals() {
  return (
    <div aria-hidden="true" className="petals">
      {PETALS.map(({ left, size, duration, delay, drift }) => (
        <span
          key={left}
          className="petal"
          style={{ left: `${left}%`, width: size, height: size * 0.72, animationDuration: `${duration}s`, animationDelay: `${delay}s`, "--drift": `${drift}px` } as CSSProperties}
        />
      ))}
    </div>
  );
}
