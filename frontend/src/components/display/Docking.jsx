function Pill({ ok, text }) {
  return (
    <span className={`shrink-0 text-[var(--text-xs)] font-bold px-[var(--space-xs)] border ${ok ? "text-ed-green border-ed-green-dim" : "text-ed-danger border-ed-danger"}`}>
      {text}
    </span>
  );
}

export function Docking({ ctxData, gearDown, lightsOn, station, speed }) {
  const pad = String(ctxData?.landing_pad ?? "--").padStart(2, "0");
  const spd = Math.round(Number(speed) || 0);
  const envelopePct = Math.min(100, Math.max(0, spd));

  return (
    <div className="flex items-center gap-[var(--space-md)] mt-[var(--space-md)]">
      <div className="w-[27%] shrink-0 text-center min-w-0">
        <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-accent">Landing pad</div>
        <div className="font-ed-mono font-bold leading-none text-ed-accent" style={{ fontSize: "calc(var(--text-xl) * 3)" }}>
          {pad}
        </div>
        <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim mt-[var(--space-xs)] truncate">
          {station || "—"}
        </div>
      </div>

      <div className="shrink-0 flex justify-center">
        <svg width="70" height="240" viewBox="0 0 70 240" fill="none" aria-hidden="true">
          <line x1="25" y1="10" x2="25" y2="205" stroke="var(--color-ed-holo-dim)" stroke-width="2" />
          {[40, 90, 140, 190].map((y) => (
            <line key={y} x1="8" y1={y} x2="42" y2={y} stroke="var(--color-ed-holo-dim)" stroke-width="2" />
          ))}
          <line x1="4" y1="215" x2="46" y2="215" stroke="var(--color-ed-accent)" stroke-width="3" />
          <text x="25" y="235" fill="var(--color-ed-accent)" font-family="monospace" font-size="12" text-anchor="middle">PAD</text>
        </svg>
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-[var(--space-sm)]">
        <div className="flex items-center gap-[var(--space-sm)] border border-ed-holo-dim/30 bg-ed-panel/60 px-[var(--space-sm)] py-[var(--space-xs)]">
          <span className="flex-1 text-[var(--text-sm)] uppercase tracking-wider text-ed-holo">Landing gear</span>
          <Pill ok={!!gearDown} text={gearDown ? "DOWN" : "UP"} />
        </div>
        <div className="flex items-center gap-[var(--space-sm)] border border-ed-holo-dim/30 bg-ed-panel/60 px-[var(--space-sm)] py-[var(--space-xs)]">
          <span className="flex-1 text-[var(--text-sm)] uppercase tracking-wider text-ed-holo">Lights</span>
          <Pill ok={!!lightsOn} text={lightsOn ? "ON" : "OFF"} />
        </div>
        <div className="border border-ed-holo-dim/30 bg-ed-panel/60 px-[var(--space-sm)] py-[var(--space-xs)]">
          <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim">Speed envelope</div>
          <div className="h-[var(--space-sm)] bg-ed-holo-dim/20 mt-[var(--space-xs)]">
            <div className="h-full bg-ed-accent" style={{ width: `${envelopePct}%` }} />
          </div>
          <div className="flex justify-between mt-[var(--space-xs)] text-[var(--text-xs)] text-ed-holo-dim font-ed-mono">
            <span>{spd} m/s</span>
            <span>KEEP BELOW 100 m/s</span>
          </div>
        </div>
      </div>
    </div>
  );
}
