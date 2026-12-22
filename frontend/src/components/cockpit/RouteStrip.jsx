// Full-width route strip under the centre row. Segment widths ∝ jump distance.
// navroute cache excludes the current system — entry 0 is the NEXT hop
// (orange name/node + "NEXT" tag), not the ship's position.

export function RouteStrip({ route, advisor }) {
  const hops = Array.isArray(route) ? route : [];
  const total = hops.reduce((a, r) => a + (Number(r.distance) || 0), 0);
  const warnSet = new Set();
  for (const seg of advisor?.segments || []) {
    if (seg.sufficient) continue;
    for (let i = Math.max(0, seg.fromIndex + 1); i <= seg.toIndex; i++) warnSet.add(i);
  }

  return (
    <section className="route-strip" aria-label="Route">
      <div className="rs-head">
        <span>
          Route — {hops.length ? `${total.toFixed(1)} LY · ${hops.length} Jump${hops.length === 1 ? "" : "s"} Left` : "No Navroute Set"}
        </span>
        <span className="rs-leg">
          <i />
          Scoopable
        </span>
      </div>
      {hops.length === 0 ? (
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--dim)",
            letterSpacing: ".3em",
            fontSize: "clamp(11px,1.15vw,14px)",
          }}
        >
          NO NAVROUTE SET
        </div>
      ) : (
        <div className="segs">
          {hops.map((s, i) => {
            const last = i === hops.length - 1;
            const cls = `${i === 0 ? "seg cur" : last ? "seg final" : "seg next"}${warnSet.has(i) ? " seg-warn" : ""}`;
            return (
              <div key={`${s.name}-${i}`} className={cls} style={{ flex: `${Number(s.distance) || 0} 1 0` }}>
                <span className="node" />
                <div className="sg-nm">{s.name}</div>
                <div className="sg-ds">
                  {(Number(s.distance) || 0).toFixed(1)} LY ·{" "}
                  {s.scoopable ? (
                    <span className="tagc">Scoop {s.class}</span>
                  ) : (
                    <span className="taga">No Scoop</span>
                  )}
                  {i === 0 && <span className="cur-next"> · Next</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
