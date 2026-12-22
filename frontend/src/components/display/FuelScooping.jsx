function formatEta(sec) {
  if (sec == null || !Number.isFinite(sec)) return "—";
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function FuelScooping({ ctxData }) {
  const main = ctxData?.fuel_main ?? 0;
  const cap = ctxData?.fuel_capacity ?? 0;
  const pct = cap > 0 ? Math.min(100, (main / cap) * 100) : 0;

  return (
    <div className="flex flex-col gap-[var(--space-md)] mt-[var(--space-md)]">
      <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim">
        Scooping at fully charged star
      </div>
      <div className="flex items-baseline gap-[var(--space-md)]">
        <span className="font-ed-mono font-bold text-[var(--text-xl)] text-ed-holo">
          {Number(main).toFixed(1)} <span className="text-[var(--text-md)] text-ed-holo-dim">/ {Number(cap).toFixed(1)} T</span>
        </span>
        <span className="font-ed-mono text-[var(--text-md)] text-ed-green">{Math.round(pct)}%</span>
      </div>
      <div className="h-[var(--space-md)] bg-ed-holo-dim/20">
        <div className="h-full bg-ed-green transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>
      <div className="grid grid-cols-2 gap-[var(--space-sm)]">
        <div className="border border-ed-holo-dim/30 bg-ed-panel/60 px-[var(--space-sm)] py-[var(--space-xs)]">
          <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim">Scoop rate</div>
          <div className="font-ed-mono text-[var(--text-md)] text-ed-holo">
            {ctxData?.scoop_rate != null ? `${Number(ctxData.scoop_rate).toFixed(2)} T/s` : "—"}
          </div>
        </div>
        <div className="border border-ed-holo-dim/30 bg-ed-panel/60 px-[var(--space-sm)] py-[var(--space-xs)]">
          <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim">ETA to full</div>
          <div className="font-ed-mono text-[var(--text-md)] text-ed-holo">{formatEta(ctxData?.eta_seconds)}</div>
        </div>
      </div>
    </div>
  );
}
