export function Danger({ ctxData, hullHealth, shieldsUp, flags }) {
  const interdicted = !!ctxData?.interdicted;
  const overheating = !!flags?.is_overheating;
  const headline = interdicted ? "INTERDICTION DETECTED" : overheating ? "OVERHEATING — COOL DOWN" : "DANGER";
  const hullPct = hullHealth != null ? Math.round(hullHealth * 100) : null;

  const steps = interdicted
    ? ["Boost away", "Break line of sight", "Check contacts"]
    : ["Check contacts · manage heat · prepare to jump"];

  return (
    <div className="flex flex-col gap-[var(--space-md)] mt-[var(--space-md)]">
      <div className="border border-ed-danger p-[var(--space-xs)]">
        <div className="border border-ed-danger bg-ed-danger/10 px-[var(--space-md)] py-[var(--space-sm)] text-center">
          <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-danger">Warning</div>
          <div className="font-bold tracking-wider text-ed-danger" style={{ fontSize: "calc(var(--text-xl) * 1.4)" }}>
            {headline}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-[var(--space-sm)]">
        <span className="w-[18%] shrink-0 text-[var(--text-xs)] uppercase tracking-widest text-ed-danger">Hull</span>
        <div className="flex-1 h-[var(--space-sm)] bg-ed-holo-dim/20">
          <div className="h-full bg-ed-danger" style={{ width: `${hullPct ?? 0}%` }} />
        </div>
        <span className="font-ed-mono text-[var(--text-sm)] text-ed-danger">{hullPct != null ? `${hullPct}%` : "—"}</span>
      </div>

      <div className="flex items-center gap-[var(--space-sm)]">
        <span className="w-[18%] shrink-0 text-[var(--text-xs)] uppercase tracking-widest text-ed-accent">Shields</span>
        <span className={`text-[var(--text-xs)] font-bold px-[var(--space-xs)] border ${shieldsUp ? "text-ed-accent border-ed-accent" : "text-ed-holo-dim border-ed-holo-dim"}`}>
          {shieldsUp ? "UP" : "DOWN"}
        </span>
      </div>

      <div className="flex items-center gap-[var(--space-sm)]">
        <span className="w-[18%] shrink-0 text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim">Heat</span>
        <span className={`text-[var(--text-sm)] font-bold uppercase tracking-wider ${overheating ? "text-ed-danger" : "text-ed-holo"}`}>
          {overheating ? "Overheating" : "Nominal"}
        </span>
      </div>

      <div className="border border-ed-holo-dim/30 bg-ed-panel/60 px-[var(--space-sm)] py-[var(--space-xs)]">
        <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-danger">Guidance</div>
        <div className="mt-[var(--space-xs)] flex flex-col gap-[var(--space-xs)]">
          {steps.map((s, i) => (
            <div key={i} className="text-[var(--text-sm)] text-ed-holo">
              {interdicted && <span className="text-ed-danger font-bold mr-[var(--space-xs)]">{i + 1}</span>}
              {s}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
