import type { CSSProperties, ReactNode } from "react";

type RevealOnScrollProps = {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  direction?: "up" | "down" | "left" | "right";
};

const DIRECTION_CLASS: Record<NonNullable<RevealOnScrollProps["direction"]>, string> = {
  up: "reveal-from-up",
  down: "reveal-from-down",
  left: "reveal-from-left",
  right: "reveal-from-right",
};

export default function RevealOnScroll({
  children,
  className = "",
  delayMs = 0,
  direction = "down",
}: RevealOnScrollProps) {
  return (
    <div
      className={[
        "reveal-base",
        DIRECTION_CLASS[direction],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ "--reveal-delay": `${delayMs}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}
