export function Supercruise({ ctxData, navroute = [] }) {
  const next = navroute[0];
  const target = navroute.at(-1);
  const jumps = navroute.length;

  const cards = [
    { label: "NEXT HOP", value: next ? `${next.name} · ${Number(next.distance).toFixed(1)} LY` : "—" },
    { label: "TARGET", value: target?.name || "—" },
    { label: "JUMPS LEFT", value: jumps > 0 ? String(jumps) : "—" },
    {
      label: "NEXT STAR SCOOPABLE",
      value: next ? (next.scoopable ? next.class : `No — ${next.class}`) : "—",
    },
  ];

  return (
    <div className="flex flex-col gap-[var(--space-md)] mt-[var(--space-md)]">
      <div>
        <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim">
          Destination
        </div>
        <div className="text-[calc(var(--text-xl)*1.6)] font-bold tracking-wider text-ed-holo truncate">
          {ctxData?.destination || "Deep Space"}
        </div>
        {ctxData?.current_system && (
          <div className="text-[var(--text-sm)] text-ed-holo-dim mt-[var(--space-xs)] truncate">
            {ctxData.current_system}
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-[var(--space-sm)]">
        {cards.map((c) => (
          <div key={c.label} className="border border-ed-holo-dim/30 bg-ed-panel/60 px-[var(--space-sm)] py-[var(--space-xs)] min-w-0">
            <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim">{c.label}</div>
            <div className="text-[var(--text-md)] font-semibold text-ed-holo truncate">{c.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
