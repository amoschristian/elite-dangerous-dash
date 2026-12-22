import { Stage } from "./Stage.jsx";
import { DockedView } from "./DockedView.jsx";

function formatEta(sec) {
  if (sec == null || !Number.isFinite(sec)) return null;
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function Row({ label, children, valueStyle }) {
  return (
    <div className="r">
      <span>{label}</span>
      <b style={valueStyle}>{children}</b>
    </div>
  );
}

export function ContextStage({ data }) {
  const ctx = data?.context?.context || "normal";
  const ctxData = data?.context?.data ?? {};
  const flags = data?.status?.Flags ?? {};
  const route = Array.isArray(data?.navroute) ? data.navroute : [];
  const loadout = data?.state?.loadout ?? {};

  if (ctx === "docked" && data) {
    const stationKey = ctxData.station || data?.state?.location?.station || "docked";
    return <DockedView key={stationKey} data={data} />;
  }

  let stage = <Stage kind="ambient" />;
  let body = null;

  if (!data) {
    body = (
      <div className="maininfo c1">
        <div className="kicker">Standby</div>
      </div>
    );
  } else if (ctx === "normal") {
    body = null; // ambient only — pillars carry the info
  } else if (ctx === "supercruise") {
    const next = route[0];
    const last = route.length ? route[route.length - 1] : null;
    const dist = next ? Number(next.distance).toFixed(1) : "—";
    stage = <Stage kind="supercruise" distLabel={`${dist} LY`} />;
    body = (
      <div className="maininfo c1">
        <div className="kicker">Supercruise</div>
        <div className="hero">
          NEXT HOP
          <br />
          <span className="datum">
            {dist} LY <span className="arr">→</span>
          </span>
        </div>
        <div className="sub">
          {last ? `${last.name} · ${route.length} Jump${route.length === 1 ? "" : "s"}` : "No Navroute Set"}
        </div>
      </div>
    );
  } else if (ctx === "fuel_scooping") {
    const fuelMain = Number(ctxData.fuel_main ?? data?.status?.Fuel?.FuelMain) || 0;
    const fuelCap = Number(ctxData.fuel_capacity ?? loadout.fuel_capacity) || 0;
    const pct = fuelCap > 0 ? Math.min(100, (fuelMain / fuelCap) * 100) : 0;
    const eta = formatEta(ctxData.eta_seconds);
    const rate = Number(ctxData.scoop_rate) || 0;
    stage = <Stage kind="scooping" fuelPct={pct} />;
    body = (
      <>
        <div className="maininfo">
          <div className="kicker">Refuelling · Scooping</div>
          <div className="hero">
            FULL IN
            <br />
            <span className="datum">{eta ?? `${Math.round(pct)}%`}</span>
          </div>
          <div className="sub c">
            Fuel Scoop Active
            {flags.is_overheating && <span style={{ color: "#ffb347" }}> · Heat Rising</span>}
          </div>
        </div>
        <div className="bar bigfuel">
          <i style={{ width: `${pct}%` }} />
          <span className="tick" style={{ left: "25%" }} data-l="25%" />
        </div>
        <div className="note">
          Tank {fuelMain.toFixed(1)}% · Scoop Rate {rate > 0 ? `${rate.toFixed(2)} T/s` : "—"}
        </div>
      </>
    );
  } else if (ctx === "docking") {
    const pad = String(ctxData.landing_pad ?? "--").padStart(2, "0");
    const station = data?.state?.location?.station || "";
    stage = <Stage kind="docking" />;
    body = (
      <>
        <div className="maininfo">
          <div className="kicker">Docking · Request Granted</div>
          <div className="hero">
            PAD
            <br />
            <span className="datum">{pad}</span>
          </div>
        </div>
        <div className="rows">
          <Row label="Gear">
            <span className={flags.is_landing_gear_down ? "o" : undefined} style={flags.is_landing_gear_down ? { color: "var(--org2)" } : undefined}>
              {flags.is_landing_gear_down ? "Down" : "Up"}
            </span>
          </Row>
          <Row label="Lights">{flags.is_lights_on ? "On" : "Off"}</Row>
          <Row label="Speed">{Math.round(Number(data?.status?.Speed) || 0)} m/s</Row>
          {station && <div className="note" style={{ textAlign: "right" }}>{station}</div>}
        </div>
      </>
    );
  } else if (ctx === "danger") {
    const overheating = !!flags.is_overheating;
    const headline = ctxData.interdicted ? "INTERDICTION" : overheating ? "OVERHEATING" : "DANGER";
    const hullPct =
      loadout.hull_health != null && Number.isFinite(Number(loadout.hull_health))
        ? Math.round(Number(loadout.hull_health) * 100)
        : null;
    stage = <Stage kind="danger" />;
    body = (
      <>
        <div className="maininfo">
          <div className="kicker">⚠ Warning</div>
          <div className="hero" style={{ fontSize: "clamp(30px,4.6vw,84px)" }}>
            <span className="datum" style={{ fontSize: "1em" }}>{headline}</span>
          </div>
          <div className="sub">Shields {flags.is_shields_up ? "Up" : "Down"}</div>
        </div>
        <div className="rows">
          <Row label="Hull" valueStyle={{ color: "#ff6a5a" }}>
            {hullPct != null ? `${hullPct}%` : "—"}
          </Row>
          <Row label="Heat" valueStyle={overheating ? { color: "#ff6a5a" } : undefined}>
            {overheating ? "Overheat" : "Nominal"}
          </Row>
        </div>
      </>
    );
  } else if (ctx === "docking_denied") {
    const reasonText = ctxData.reason_key
      ? ctxData.reason_key.replace(/_/g, " ").toUpperCase()
      : ctxData.reason || "Request Denied";
    stage = <Stage kind="denied" />;
    body = (
      <>
        <div className="maininfo">
          <div className="kicker" style={{ color: "var(--red)", textShadow: "0 0 12px rgba(255,43,43,.8)" }}>
            ⚠ Docking Denied
          </div>
          <div className="hero" style={{ textShadow: "0 0 3px rgba(0,0,0,.9),0 0 26px rgba(255,43,43,.7),0 0 70px rgba(255,43,43,.4)" }}>
            <span className="datum" style={{ color: "var(--red)" }}>Denied</span>
          </div>
          <div className="sub">{reasonText}</div>
        </div>
        <div className="rows">
          <Row label="Station">{ctxData.station || "—"}</Row>
          <Row label="Reason">{ctxData.reason || ctxData.reason_key || "—"}</Row>
          <Row label="Legal" valueStyle={data?.status?.LegalState && data.status.LegalState !== "Clean" ? { color: "#ff6a5a" } : undefined}>
            {data?.status?.LegalState || "—"}
          </Row>
        </div>
      </>
    );
  } else if (ctx === "fsd_jump") {
    const dest = ctxData.destination || "";
    const starClass = ctxData.star_class || "";
    const scoopable = ["O", "B", "A", "F", "G", "K", "M"].includes(starClass.charAt(0));
    const dist =
      route[0] && dest && route[0].name === dest ? `${Number(route[0].distance).toFixed(1)} LY` : "—";
    stage = <Stage kind="jump" />;
    body = (
      <>
        <div className="maininfo">
          <div className="kicker">Hyperspace Jump</div>
          <div className="hero" style={{ fontSize: "clamp(28px,4.2vw,80px)" }}>
            <span className="datum" style={{ fontSize: "1em" }}>{dest || "—"}</span>
          </div>
          <div className="sub">
            Star Class {starClass || "—"} ·{" "}
            <span style={{ color: scoopable ? "var(--cyn)" : "#ffb347" }}>
              {scoopable ? "Scoopable" : "Not Scoopable"}
            </span>
          </div>
        </div>
        <div className="rows">
          <Row label="Destination">{dest || "—"}</Row>
          <Row label="Distance">{dist}</Row>
          <Row label="Star Class">{starClass || "—"}</Row>
        </div>
      </>
    );
  } else if (ctx === "fsd_charging") {
    stage = <Stage kind="charging" />;
    body = (
      <>
        <div className="maininfo">
          <div className="kicker">FSD Charging</div>
          <div className="hero" style={{ fontSize: "clamp(28px,4.2vw,80px)" }}>
            <span className="datum" style={{ fontSize: "1em" }}>{ctxData.destination || "—"}</span>
          </div>
          <div className="sub c">{ctxData.jump_type ? `${ctxData.jump_type} Charging` : "Charging"}</div>
        </div>
        <div className="bar bigfuel chargebar">
          <i />
        </div>
        <div className="note">
          Aligning · Mass Lock {flags.is_fsd_mass_locked ? "Locked" : "Clear"}
        </div>
      </>
    );
  } else if (ctx === "low_fuel") {
    const pct = Number(ctxData.fuel_pct) || 0;
    const ns = route.find((r) => r.scoopable);
    const nsText = ns ? `${ns.name} · ${Number(ns.distance).toFixed(1)} LY` : "No Scoopable Star In Route";
    stage = <Stage kind="lowfuel" fuelPct={pct} />;
    body = (
      <>
        <div className="maininfo">
          <div className="kicker">⚠ Low Fuel</div>
          <div className="hero">
            <span className="datum">{pct.toFixed(0)}%</span>
          </div>
          <div className="sub">{nsText}</div>
        </div>
        <div className="rows">
          <Row label="Fuel">
            {Number(ctxData.fuel_main || 0).toFixed(1)} / {Number(ctxData.fuel_capacity || 0).toFixed(1)} T
          </Row>
          <Row label="Reserve" valueStyle={{ color: "#ffb347" }}>Below 25%</Row>
          <Row label="Next Scoop">{ns ? nsText : "—"}</Row>
        </div>
      </>
    );
  } else if (ctx === "approach_body") {
    stage = <Stage kind="approach_body" />;
    body = (
      <>
        <div className="maininfo">
          <div className="kicker">Approaching</div>
          <div className="hero" style={{ fontSize: "clamp(28px,4vw,76px)" }}>
            <span className="datum" style={{ fontSize: "1em" }}>{ctxData.body || "—"}</span>
          </div>
          <div className="sub c">Planetary Approach</div>
        </div>
        <div className="rows">
          <Row label="Altitude">{Number(ctxData.altitude || 0).toLocaleString()} m</Row>
          <Row label="Speed">
            {Number(ctxData.speed || 0).toLocaleString(undefined, { maximumFractionDigits: 1 })} m/s
          </Row>
          <Row label="Radius">
            {Math.round((Number(ctxData.planet_radius) || 0) / 1000).toLocaleString()} km
          </Row>
        </div>
      </>
    );
  } else if (ctx === "approach_settlement") {
    const svcs = (ctxData.services || [])
      .map((s) => (typeof s === "string" ? s : s?.Name || s?.name || ""))
      .filter(Boolean)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .slice(0, 2);
    const subParts = [ctxData.economy, ...svcs].filter(Boolean);
    const slat = data?.state?.approach_settlement?.lat;
    const slon = data?.state?.approach_settlement?.lon;
    const lat = data?.status?.Latitude;
    const lon = data?.status?.Longitude;
    const radius = Number(data?.status?.PlanetRadius) || 0;
    let distText = "—";
    if (slat != null && slon != null && lat != null && lon != null && radius > 0) {
      const rad = Math.PI / 180;
      const p1 = lat * rad, p2 = slat * rad, dl = (slon - lon) * rad;
      const ang = Math.acos(Math.min(1, Math.max(-1, Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl))));
      distText = `${((radius * ang) / 1000).toLocaleString(undefined, { maximumFractionDigits: 1 })} km`;
    }
    stage = <Stage kind="settlement" />;
    body = (
      <>
        <div className="maininfo">
          <div className="kicker">Approaching Settlement</div>
          <div className="hero" style={{ fontSize: "clamp(26px,3.8vw,72px)" }}>
            <span className="datum" style={{ fontSize: "1em" }}>{ctxData.settlement || "—"}</span>
          </div>
          {subParts.length > 0 && <div className="sub">{subParts.join(" · ")}</div>}
        </div>
        <div className="rows">
          <Row label="Altitude">{Number(ctxData.altitude || 0).toLocaleString()} m</Row>
          <Row label="Distance">{distText}</Row>
          <Row label="Services">
            {Array.isArray(ctxData.services) && ctxData.services.length
              ? `${ctxData.services.length} Available`
              : "—"}
          </Row>
        </div>
      </>
    );
  } else {
    // Unknown/future context: temporary ambient stage + context-name datum.
    const name = ctx.replace(/_/g, " ");
    body = (
      <div className="maininfo c1">
        <div className="kicker">{name}</div>
        <div className="hero" style={{ fontSize: "clamp(26px,3.8vw,72px)" }}>
          <span className="datum" style={{ fontSize: "1em" }}>{name}</span>
        </div>
      </div>
    );
  }

  return (
    <main className="centre" aria-live="polite">
      {stage}
      <div id="hero">{body}</div>
    </main>
  );
}
