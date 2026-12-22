// Left pillar: vessel identity, hull/fuel/heat bars, cargo grid, legal.
// Heat has no numeric source in the WS payload — semantic only
// (overheating flag → full red bar + pulsing label; otherwise 38% visual + NOMINAL, no tick).

export function ShipPillar({ status, loadout }) {
  const lo = loadout ?? {};
  const flags = status?.Flags ?? {};
  const name = (lo.ship_name || "").trim();
  const cls = lo.ship || "";
  const primary = name || cls;
  const secondary = name ? cls : null;

  const rebuy = Number(lo.rebuy) || 0;
  const balance = status?.Balance != null ? Number(status.Balance) : null;
  const rebuyOk = balance != null && balance >= rebuy;

  const hullPct =
    lo.hull_health != null && Number.isFinite(Number(lo.hull_health))
      ? Math.round(Number(lo.hull_health) * 100)
      : null;
  const hullLow = hullPct != null && hullPct < 50;

  const fuelMain = Number(status?.Fuel?.FuelMain) || 0;
  const fuelCap = Number(lo.fuel_capacity) || 0;
  const fuelPct = fuelCap > 0 ? Math.min(100, (fuelMain / fuelCap) * 100) : 0;

  const overheating = !!flags.is_overheating;

  const cargoNow = Number(status?.Cargo) || 0;
  const cargoCap = Number(lo.cargo_capacity) || 0;
  const cells = Array.from({ length: 32 }, (_, i) => {
    const filled = cargoCap > 0 ? Math.round((cargoNow / cargoCap) * 32) : 0;
    return <i key={i} className={i < filled ? "f" : undefined} />;
  });

  const legal = status?.LegalState;
  const clean = legal === "Clean" || legal == null;

  return (
    <aside className="pillar left" aria-label="Ship status">
      <div className="h">◈ Ship</div>
      {(primary || secondary || lo.ship_id || balance != null) && (
        <div className="vid">
          {primary && <div className="nm">{String(primary).toUpperCase()}</div>}
          {(secondary || lo.ship_id) && (
            <div className="cl">
              {[secondary, lo.ship_id ? `ID ${lo.ship_id}` : null].filter(Boolean).join(" · ")}
            </div>
          )}
          <div className="bal-l">Balance</div>
          <div className="bal-v">
            {balance != null ? (
              <>
                {balance.toLocaleString()} <span className="cr">CR</span>
              </>
            ) : (
              "—"
            )}
          </div>
          {rebuy > 0 && balance != null && (
            <div className={rebuyOk ? "pill ok" : "pill nok"}>
              <i />
              Rebuy {rebuyOk ? "OK" : "NOK"}
            </div>
          )}
        </div>
      )}
      <div className="grp">
        <div className="r">
          <span>Hull</span>
          <b className="o" style={hullLow ? { color: "#ff6a5a" } : undefined}>
            {hullPct != null ? `${hullPct}%` : "—"}
          </b>
        </div>
        <div className="bar o">
          <i
            style={{
              width: `${hullPct ?? 0}%`,
              ...(hullLow ? { background: "linear-gradient(90deg,#ff5a3c,#ff2b2b)" } : {}),
            }}
          />
        </div>
        <div className="r">
          <span>Fuel</span>
          <b>
            {Math.round(fuelPct)}%
            <span style={{ fontSize: "12px" }}> {fuelMain.toFixed(1)}T</span>
          </b>
        </div>
        <div className="bar">
          <i style={{ width: `${fuelPct}%` }} />
          <span className="tick" style={{ left: "25%" }} data-l="25%" />
        </div>
        <div className="r">
          <span>Heat</span>
          <b className="o">{overheating ? "HOT" : "38%"}</b>
        </div>
        <div className="bar heat">
          <i
            style={{
              width: overheating ? "100%" : "38%",
              ...(overheating
                ? { background: "linear-gradient(90deg,#ff2b2b,#ff7f2a)" }
                : {}),
            }}
          />
        </div>
        <div className="note">
          {overheating ? (
            <span
              className="warn"
              style={{ color: "var(--red)", animation: "pulse 1.1s ease-in-out infinite" }}
            >
              ● Overheating
            </span>
          ) : (
            <span className="warn">● Nominal</span>
          )}
        </div>
      </div>
      <div className="r">
        <span>Cargo</span>
        <b>
          {cargoNow.toFixed(1)}
          {cargoCap > 0 && <span style={{ fontSize: "12px" }}>/{cargoCap}T</span>}
        </b>
      </div>
      <div className="cgrid" aria-hidden="true">
        {cells}
      </div>
      <div className="r legal">
        <span>Legal</span>
        <b className={clean ? "c" : ""} style={clean ? undefined : { color: "#ff6a5a" }}>
          ● {legal ?? "—"}
        </b>
      </div>
    </aside>
  );
}
