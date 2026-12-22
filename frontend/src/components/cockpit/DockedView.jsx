import { useEffect, useRef, useState } from "preact/hooks";
import { Stage } from "./Stage.jsx";
import { API_BASE } from "../../api.js";
import { playClick } from "../../sound.js";

// Curated player-relevant station services, in display order.
// Journal ids are raw lowercase; internal ids (dock, autodock, …) never shown.
const CHIPMAP = [
  ["refuel", "REFUEL"],
  ["repair", "REPAIR"],
  ["rearm", "REARM"],
  ["outfitting", "OUTFITTING"],
  ["shipyard", "SHIPYARD"],
  ["exploration", "CARTOGRAPHICS"],
  ["commodities", "COMMODITIES"],
  ["contacts", "CONTACTS"],
  ["blackmarket", "BLACK MARKET"],
  ["livery", "LIVERY"],
];

function ckData(data) {
  const st = data?.status ?? {};
  const lo = data?.state?.loadout ?? {};
  const ctxd = data?.context?.data ?? {};
  const flags = st.Flags ?? {};
  const fuelCap = Number(lo.fuel_capacity) || 0;
  const fuelMain = Number(st.Fuel?.FuelMain) || 0;
  const fuelPct = fuelCap > 0 ? (fuelMain / fuelCap) * 100 : 100;
  const hullPct = lo.hull_health != null ? Number(lo.hull_health) * 100 : 100;
  const services = new Set((ctxd.services || []).map((s) => String(s).toLowerCase()));
  const has = (s) => services.has(s);
  const cargoNow = Number(st.Cargo) || 0;
  const cargoCap = Number(lo.cargo_capacity) || 0;
  const route = Array.isArray(data?.navroute) ? data.navroute : [];
  const dest = route[0] || null;
  const legal = st.LegalState || "Clean";

  const rows = [
    {
      l: "Refuel",
      d: `${fuelPct.toFixed(0)}% · ${fuelMain.toFixed(1)}T${fuelPct < 100 && !has("refuel") ? " · NO SERVICE" : ""}`,
      s: fuelPct >= 100 ? "OK" : has("refuel") ? "NEED" : "CHECK",
    },
    { l: "Repair", d: `${hullPct.toFixed(0)}%`, s: hullPct >= 100 ? "OK" : "CHECK" },
    { l: "Rearm", d: "", s: has("rearm") ? "OPT" : "NA", optional: true },
    { l: "Cargo", d: `${cargoNow.toFixed(1)}${cargoCap > 0 ? `/${cargoCap}T` : "T"}`, s: "OK" },
    {
      l: "Destination",
      d: dest
        ? `${dest.name} · ${Number(dest.distance).toFixed(1)} LY · ${dest.scoopable ? "SCOOP " + dest.class : "NO SCOOP"}`
        : "",
      s: dest ? "OK" : "NONE",
    },
    { l: `Missions (${(data?.state?.missions || []).length})`, d: "", s: "OPT", optional: true },
    {
      l: "Hardpoints",
      d: flags.is_hardpoints_deployed ? "DEPLOYED" : "STOWED",
      s: flags.is_hardpoints_deployed ? "NEED" : "OK",
    },
    {
      l: "Legal",
      d: "",
      s: legal === "Clean" ? "CLN" : "WARN",
      w: legal === "Clean" ? "CLN" : legal.replace(/([a-z])([A-Z])/g, "$1 $2").toUpperCase(),
    },
  ];
  const req = rows.filter((r) => !r.optional);
  return {
    rows,
    need: req.filter((r) => r.s === "NEED").length,
    ready: req.filter((r) => r.s === "OK" || r.s === "CLN").length,
    total: req.length,
  };
}

const ST_CLS = { OK: "ok", CLN: "ok", NEED: "need", CHECK: "chk", NA: "opt", OPT: "opt", NONE: "need", WARN: "chk" };
const ST_GLY = { OK: "✓", CLN: "✓", NEED: "!", CHECK: "!", NA: "–", OPT: "–", NONE: "!", WARN: "!" };

export function DockedView({ data }) {
  const ctxd = data?.context?.data ?? {};
  const station = ctxd.station || data?.state?.location?.station || "—";
  const sub = [ctxd.type, ctxd.faction].filter(Boolean).join(" · ");
  const services = new Set((ctxd.services || []).map((s) => String(s).toLowerCase()));
  const chips = CHIPMAP.filter(([id]) => services.has(id));

  const { rows, need, ready, total } = ckData(data);

  const [open, setOpen] = useState(false);
  const [view, setView] = useState("A");
  const [armed, setArmed] = useState(false);
  const [acked, setAcked] = useState(false);
  const popRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const b = popRef.current?.querySelector("button");
    if (b) b.focus({ preventScroll: true });
  }, [open, view]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    setOpen(false);
    setArmed(false);
    setView("A");
  }

  function onAck() {
    if (need > 0 && !armed) {
      setArmed(true); // focus stays on the (same) button element
      return;
    }
    playClick();
    fetch(`${API_BASE}/focus`).catch(() => {});
    setAcked(true);
    setView("B");
  }

  const rowsH = rows.map((r, i) => (
    <div key={i} className={`ckr${r.s === "NEED" ? " pulse" : ""}${r.optional ? " optrow" : ""}`}>
      <span className="ckl">{r.l}</span>
      {r.d ? <span className="ckd">{r.d}</span> : null}
      <span className="leader" />
      <span className={`st ${ST_CLS[r.s]}`}>
        <i>{ST_GLY[r.s]}</i>
        {r.w || (r.s === "NA" ? "N/A" : r.s)}
      </span>
    </div>
  ));

  return (
    <>
      <main className="centre" aria-live="polite">
        <Stage kind="docked" />
        <div id="hero">
          <div className="maininfo">
            <div className="kicker">Docked</div>
            <div className="hero" style={{ fontSize: "clamp(28px,4vw,76px)" }}>
              <span className="datum" style={{ fontSize: "1em" }}>{station}</span>
            </div>
            {sub && <div className="sub">{sub}</div>}
          </div>
          <div className="rows dockpanel">
            <div className="ph">Station Services</div>
            <div className="chips">
              {chips.map(([id, label]) => (
                <span key={id} className={id === "blackmarket" ? "chip bm" : "chip"}>
                  {label}
                </span>
              ))}
            </div>
            <button className={`ckbtn${acked ? " done" : ""}`} onClick={() => setOpen(true)}>
              {acked ? (
                <span>✓ Checklist Complete</span>
              ) : (
                <>
                  <span>Pre-Launch Checklist</span>
                  {need > 0 ? (
                    <span className="bdg">{need} Need{need === 1 ? "s" : ""} Action</span>
                  ) : (
                    <span className="bdg" style={{ color: "#34e07a", animation: "none" }}>
                      All Ready
                    </span>
                  )}
                </>
              )}
            </button>
          </div>
        </div>
      </main>
      {open && (
        <div
          className="pop open"
          ref={popRef}
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div className={`panel${armed && view === "A" ? " armed" : ""}`} role="dialog" aria-modal="true" aria-label="Pre-launch checklist">
            <i className="cn tl" />
            <i className="cn tr" />
            <i className="cn bl" />
            <i className="cn br" />
            {view === "A" ? (
              <>
                <div className="ph clh">
                  <span>Pre-Launch Checklist</span>
                  <span className="att">
                    {need > 0
                      ? `${need} Item${need === 1 ? " Needs" : "s Need"} Action · ${ready}/${total} Ready`
                      : `${ready}/${total} Ready`}
                  </span>
                </div>
                {rowsH}
                <button className={`ackbtn${armed ? " armed" : ""}`} onClick={onAck}>
                  <span>{armed ? "Confirm Override" : "Acknowledge"}</span>
                  {need > 0 && <small>{armed ? "⚠ Launch Anyway?" : "⚠ Override"}</small>}
                </button>
              </>
            ) : (
              <div className="succ">
                <div className="ok-big">✓ All Systems Nominal</div>
                <div className="sub2">Ready for Departure</div>
                <button className="closebtn" onClick={close}>
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
