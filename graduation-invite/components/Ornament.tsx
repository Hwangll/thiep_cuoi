const LEAVES = [
  { x: 60, tilt: -34 },
  { x: 50, tilt: 34 },
  { x: 40, tilt: -30 },
  { x: 30, tilt: 30 },
  { x: 20, tilt: -26 },
];

function Branch() {
  return (
    <>
      <path d="M70 12C54 12 34 13.5 8 11" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
      {LEAVES.map(({ x, tilt }) => (
        <path key={x} d="M0 0C-3.5-2.6-8.5-2.4-11 0C-8.5 2.4-3.5 2.6 0 0Z" fill="currentColor" transform={`translate(${x} 12.2) rotate(${tilt})`} />
      ))}
    </>
  );
}

/** Cành ô liu trang trí, dùng để ngăn cách các đoạn nội dung. */
export default function Ornament({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 160 24" className={`h-6 w-40 ${className}`}>
      <Branch />
      <circle cx="80" cy="12" r="1.8" fill="currentColor" />
      <g transform="translate(160 0) scale(-1 1)"><Branch /></g>
    </svg>
  );
}
