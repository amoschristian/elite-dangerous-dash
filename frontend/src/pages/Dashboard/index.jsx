import { useState, useEffect } from "preact/hooks";
import { API_BASE, WS_URL } from "../../api.js";
import { ShipPillar } from "../../components/cockpit/ShipPillar.jsx";
import { NavPillar } from "../../components/cockpit/NavPillar.jsx";
import { RouteStrip } from "../../components/cockpit/RouteStrip.jsx";
import { ContextStage } from "../../components/cockpit/ContextStage.jsx";

const SIG_CLASS = {
  danger: "danger",
  docking: "dock",
  docked: "dock",
  docking_denied: "dock",
  fsd_jump: "jump",
  fsd_charging: "jump",
  low_fuel: "lowfuel",
};

export function Dashboard() {
  const [data, setData] = useState(null);
  const [advisor, setAdvisor] = useState(null);

  useEffect(() => {
    let cancelled = false, timer, ws;
    let delay = 1000;
    const connect = () => {
      if (cancelled) return;
      ws = new WebSocket(WS_URL);

      ws.onopen = () => { delay = 1000; };

      ws.onmessage = (e) => {
        if (cancelled) return;
        const d = JSON.parse(e.data);
        setData(d);
      };

      ws.onerror = () => {
        fetch(`${API_BASE}/`).then(r => r.json()).then(d => { if (!cancelled) setData(d); }).catch(() => {});
      };

      ws.onclose = () => {
        if (!cancelled) {
          clearTimeout(timer);
          timer = setTimeout(connect, delay);
          delay = Math.min(delay * 2, 5000);
        }
      };
    };
    connect();

    return () => {
      cancelled = true;
      clearTimeout(timer);
      ws?.close();
    };
  }, []);

  const ctx = data?.context?.context || "normal";
  const sig = SIG_CLASS[ctx] || "";
  const sysName = data?.state?.location?.system?.StarSystem || "";
  const routeSig = (data?.navroute || []).map((h) => `${h.name}:${h.distance}`).join("|");
  const fuelRound = ctx === "low_fuel" ? Math.round(Number(data?.status?.Fuel?.FuelMain) || 0) : null;

  useEffect(() => {
    if (!sysName) {
      setAdvisor(null);
      return undefined;
    }
    const ac = new AbortController();
    fetch(`${API_BASE}/api/scoop-advisor`, { signal: ac.signal })
      .then((r) => {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then((d) => {
        if (!ac.signal.aborted) setAdvisor(d);
      })
      .catch(() => {
        if (!ac.signal.aborted) setAdvisor(null);
      });
    return () => ac.abort();
  }, [sysName, routeSig, ctx, fuelRound]);

  return (
    <div className={`app${sig ? ` ${sig}` : ""}`} data-ctx={ctx}>
      <div className="limb" aria-hidden="true" />
      <ShipPillar status={data?.status} loadout={data?.state?.loadout} />
      <ContextStage data={data} advisor={advisor} />
      <NavPillar data={data} />
      <RouteStrip route={data?.navroute} advisor={advisor} />
    </div>
  );
}
