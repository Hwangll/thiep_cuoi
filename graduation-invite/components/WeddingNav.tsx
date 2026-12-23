import { coupleNames, weddingConfig } from "@/lib/wedding";

const navItems = [
  { href: "#invitation", label: "Lời mời" },
  { href: "#details", label: "Thời gian" },
  ...(weddingConfig.timeline.length > 0 ? [{ href: "#schedule", label: "Lịch trình" }] : []),
  { href: "#album", label: "Album" },
  { href: "#location", label: "Địa điểm" },
];

export default function WeddingNav() {
  return (
    <nav aria-label="Điều hướng thiệp cưới" className="absolute inset-x-0 top-0 z-30 px-[max(1rem,env(safe-area-inset-left))] pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-[max(2rem,env(safe-area-inset-left))] sm:py-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between text-white">
        <a href="#hero" className="font-[family-name:var(--font-great-vibes)] whitespace-nowrap text-[clamp(1.2rem,6vw,1.5rem)] leading-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          {coupleNames}
        </a>
        <div className="hidden items-center gap-6 font-[family-name:var(--font-outfit)] text-xs font-medium tracking-[0.06em] sm:flex">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className="text-white/76 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              {item.label}
            </a>
          ))}
        </div>
        <a href="#location" className="whitespace-nowrap rounded-full border border-white/60 px-4 py-2.5 font-[family-name:var(--font-outfit)] text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[var(--forest-deep)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          Chỉ đường
        </a>
      </div>
    </nav>
  );
}
