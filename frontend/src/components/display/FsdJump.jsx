const RAYS = [
  [10, 15], [120, 0], [240, 4], [480, 4], [600, 0], [710, 15],
  [5, 122], [715, 122],
  [10, 230], [120, 245], [240, 241], [480, 241], [600, 245], [710, 230],
];

export function FsdJump({ ctxData }) {
  const parts = [];
  if (ctxData?.destination) parts.push(`DESTINATION ${ctxData.destination.toUpperCase()}`);
  if (ctxData?.star_class) parts.push(`CLASS ${ctxData.star_class}`);

  return (
    <div className="flex flex-col items-center gap-[var(--space-sm)] mt-[var(--space-md)]">
      <svg
        viewBox="0 0 720 245"
        className="w-full ed-tunnel-pulse"
        preserveAspectRatio="none"
        fill="none"
        stroke="var(--color-ed-holo)"
        stroke-width="1.6"
        aria-hidden="true"
      >
        <g opacity="0.85">
          {RAYS.map(([x, y], i) => (
            <line key={i} x1="360" y1="122" x2={x} y2={y} />
          ))}
        </g>
        <circle cx="360" cy="122" r="7" fill="var(--color-ed-accent)" stroke="none" />
      </svg>
      <div className="font-bold tracking-[0.2em] text-ed-holo" style={{ fontSize: "calc(var(--text-xl) * 1.3)" }}>
        HYPERSPACE JUMP
      </div>
      {parts.length > 0 && (
        <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim">
          {parts.join(" · ")}
        </div>
      )}
    </div>
  );
}
