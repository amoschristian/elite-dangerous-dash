export function LowFuel({ ctxData, navroute = [] }) {
  const pct = ctxData?.fuel_pct ?? 0;
  const lit = Math.max(0, Math.min(20, Math.round(pct / 5)));
  const next = navroute[0];
  const target = navroute.at(-1);

  const guidance = !next
    ? "Scoop at the next scoopable star — before the next jump."
    : next.scoopable
      ? `Scoop at ${next.name} before the next jump.`
      : `Scoop at the next scoopable star — ${next.name} (${next.class}) cannot be scooped; plan a diversion.`;

  return (
    <div className="flex gap-[var(--space-md)] items-start mt-[var(--space-md)]">
      <div className="flex-1 min-w-0">
        <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-danger">Fuel remaining</div>
        <div className="font-ed-mono font-bold leading-none text-ed-danger" style={{ fontSize: "calc(var(--text-xl) * 2.2)" }}>
          {Number(pct).toFixed(1)}%
        </div>
        <div className="flex gap-[var(--space-xs)] my-[var(--space-sm)]">
          {Array.from({ length: 20 }, (_, i) => (
            <span
              key={i}
              className="flex-1 h-[var(--space-md)]"
              style={{
                backgroundColor: i < lit ? "var(--color-ed-danger)" : "var(--color-ed-panel)",
                border: "1px solid var(--color-ed-holo-dim)",
                opacity: i < lit - 1 ? 1 : i < lit ? 0.6 : 1,
              }}
            />
          ))}
        </div>
        <div className="font-ed-mono text-[var(--text-md)] text-ed-holo">
          {Number(ctxData?.fuel_main ?? 0).toFixed(1)} / {Number(ctxData?.fuel_capacity ?? 0).toFixed(1)} T
        </div>
        <div className="text-[var(--text-sm)] text-ed-holo mt-[var(--space-sm)]">{guidance}</div>
      </div>

      <div className="w-[34%] shrink-0 border border-ed-holo-dim/30 bg-ed-panel/60 p-[var(--space-sm)]">
        <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-danger">Diversion</div>
        {next ? (
          <div className="mt-[var(--space-sm)] flex flex-col gap-[var(--space-xs)] text-[var(--text-sm)]">
            <div className="flex items-center justify-between gap-[var(--space-sm)]">
              <span className="truncate text-ed-holo">{next.name} — {next.class}</span>
              <span className={`shrink-0 text-[var(--text-xs)] font-bold px-[var(--space-xs)] border ${next.scoopable ? "text-ed-green border-ed-green-dim" : "text-ed-danger border-ed-danger"}`}>
                {next.scoopable ? "SCOOPABLE" : "NOT SCOOPABLE"}
              </span>
            </div>
            {target && target !== next && (
              <div className="flex items-center justify-between gap-[var(--space-sm)]">
                <span className="truncate text-ed-holo">{target.name}</span>
                <span className="shrink-0 font-ed-mono text-ed-holo-dim">{Number(target.distance).toFixed(1)} LY</span>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-[var(--space-sm)] text-[var(--text-sm)] text-ed-holo-dim">No route data</div>
        )}
        <div className="mt-[var(--space-sm)] text-[var(--text-xs)] text-ed-holo-dim">{guidance}</div>
      </div>
    </div>
  );
}
