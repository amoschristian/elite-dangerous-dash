const REASONS = {
  Distance: {
    headline: "TOO FAR FROM STATION",
    quote: "“Docking request denied: please approach to 7500m”",
    steps: (station) => [
      `Close to within 7.5 km of ${station || "the station"}`,
      "Request docking again",
    ],
  },
  NoSpace: {
    headline: "NO AVAILABLE LANDING PADS",
    steps: () => ["Hold clear of the station", "Request docking again when a pad frees up"],
  },
  TooLarge: {
    headline: "SHIP TOO LARGE FOR THIS STATION",
    steps: () => ["Find a station with large landing pads", "Request docking there"],
  },
  Hostile: {
    headline: "STATION HOSTILE",
    steps: () => ["Leave the station area", "Improve standing / use another station"],
  },
  Offences: {
    headline: "OUTSTANDING FINES OR BOUNTIES",
    steps: () => ["Clear fines/bounties (e.g. Interstellar Factors)", "Request docking again"],
  },
  ActiveFighter: {
    headline: "FIGHTER DEPLOYED",
    steps: () => ["Retract deployed fighter(s)", "Request docking again"],
  },
};

function RangeSchematic() {
  return (
    <div className="border border-ed-holo-dim/30 bg-ed-panel/60 px-[var(--space-sm)] py-[var(--space-xs)]">
      <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim">Range to station</div>
      <div className="relative h-[4.2vw] mt-[var(--space-xs)]">
        <div className="absolute left-[1%] right-[1%] top-[45%] h-[2px] bg-ed-holo-dim" />
        <div
          className="absolute w-[var(--space-sm)] h-[var(--space-sm)] bg-ed-accent"
          style={{ left: "1%", top: "calc(45% - var(--space-sm) / 2)", transform: "rotate(45deg)" }}
        />
        <div className="absolute border-l-2 border-ed-accent" style={{ left: "62%", top: "12%", height: "58%" }} />
        <div className="absolute font-ed-mono text-[var(--text-xs)] text-ed-accent whitespace-nowrap" style={{ left: "62%", top: 0, transform: "translateX(-50%)" }}>
          7.5 km RANGE
        </div>
        <div
          className="absolute"
          style={{ left: "88%", top: "calc(45% - var(--space-xs))", transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "7px solid transparent", borderRight: "7px solid transparent", borderBottom: "10px solid var(--color-ed-holo)" }}
        />
        <div className="absolute font-ed-mono text-[var(--text-xs)] text-ed-holo whitespace-nowrap" style={{ left: "88%", bottom: 0, transform: "translateX(-50%)" }}>
          OUTSIDE RANGE
        </div>
        <div className="absolute font-ed-mono text-[var(--text-xs)] text-ed-accent" style={{ left: "calc(1% + 16px)", bottom: 0 }}>
          STATION
        </div>
      </div>
    </div>
  );
}

export function DockingDenied({ ctxData }) {
  const station = ctxData?.station || "";
  const known = REASONS[ctxData?.reason_key];
  const headline = known?.headline || ctxData?.reason || "DOCKING REQUEST DENIED";
  const steps = known ? known.steps(station) : ["Withdraw and re-request docking"];

  return (
    <div className="flex flex-col gap-[var(--space-sm)] mt-[var(--space-md)]">
      {station && (
        <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim truncate">{station}</div>
      )}
      <div className="font-bold tracking-wider text-ed-danger" style={{ fontSize: "calc(var(--text-xl) * 1.3)" }}>
        {headline}
      </div>
      <div className="flex items-center gap-[var(--space-sm)] flex-wrap">
        {ctxData?.reason_key && (
          <span className="text-[var(--text-xs)] font-bold px-[var(--space-xs)] border border-ed-danger text-ed-danger">
            REASON · {ctxData.reason_key}
          </span>
        )}
        {known?.quote && <span className="text-[var(--text-sm)] text-ed-holo-dim italic">{known.quote}</span>}
      </div>
      {ctxData?.reason && (
        <div className="text-[var(--text-sm)] text-ed-holo-dim">{ctxData.reason}</div>
      )}
      <div className="flex flex-col gap-[var(--space-xs)]">
        {steps.map((s, i) => (
          <div key={i} className="border border-ed-holo-dim/30 bg-ed-panel/60 px-[var(--space-sm)] py-[var(--space-xs)] text-[var(--text-sm)] text-ed-holo">
            <span className="text-ed-holo font-bold mr-[var(--space-xs)]">{i + 1}</span>
            {s}
          </div>
        ))}
      </div>
      {ctxData?.reason_key === "Distance" && <RangeSchematic />}
    </div>
  );
}
