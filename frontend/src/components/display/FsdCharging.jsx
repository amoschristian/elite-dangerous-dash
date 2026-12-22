import { StarBadge } from "./StarBadge.jsx";

function Corner({ pos, color }) {
  const base = "absolute w-[var(--space-md)] h-[var(--space-md)]";
  const styles = {
    tl: { top: 0, left: 0, borderTop: `3px solid ${color}`, borderLeft: `3px solid ${color}` },
    tr: { top: 0, right: 0, borderTop: `3px solid ${color}`, borderRight: `3px solid ${color}` },
    bl: { bottom: 0, left: 0, borderBottom: `3px solid ${color}`, borderLeft: `3px solid ${color}` },
    br: { bottom: 0, right: 0, borderBottom: `3px solid ${color}`, borderRight: `3px solid ${color}` },
  };
  return <span className={base} style={styles[pos]} />;
}

export function FsdCharging({ ctxData }) {
  const jumpType = ctxData?.jump_type || "";
  const isHyperspace = jumpType ? jumpType === "Hyperspace" : !ctxData?.destination;
  const color = isHyperspace ? "var(--color-ed-holo)" : "var(--color-ed-accent)";
  const typeLine = isHyperspace
    ? "HYPERSPACE CHARGING · INTERSYSTEM"
    : "SUPERCRUISE CHARGING · IN-SYSTEM TARGET";
  const destination = ctxData?.destination || "—";
  const subline = isHyperspace
    ? `DRIVE CHARGING · ${ctxData?.star_class || destination}`
    : `DRIVE CHARGING · ${destination}`;

  return (
    <div className="flex flex-col items-center gap-[var(--space-md)] mt-[var(--space-md)]">
      <div className="relative px-[var(--space-lg)] py-[var(--space-sm)] text-center max-w-full">
        <Corner pos="tl" color={color} />
        <Corner pos="tr" color={color} />
        <Corner pos="bl" color={color} />
        <Corner pos="br" color={color} />
        <div className="text-[var(--text-xs)] uppercase tracking-widest" style={{ color }}>
          {typeLine}
        </div>
        <div className="font-bold tracking-wider text-ed-holo truncate mt-[var(--space-xs)]" style={{ fontSize: "calc(var(--text-xl) * 1.3)" }}>
          {destination}
          {isHyperspace && <StarBadge starClass={ctxData?.star_class} />}
        </div>
      </div>

      <svg viewBox="0 0 120 120" className="w-[20%] max-w-[120px]" aria-hidden="true">
        <circle cx="60" cy="60" r="48" fill="none" stroke="var(--color-ed-holo-dim)" stroke-width="7" opacity="0.35" />
        <circle
          cx="60"
          cy="60"
          r="48"
          fill="none"
          stroke={color}
          stroke-width="7"
          stroke-linecap="round"
          stroke-dasharray="80 222"
          className="ed-ring-spin"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        />
      </svg>

      <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim">{subline}</div>
    </div>
  );
}
