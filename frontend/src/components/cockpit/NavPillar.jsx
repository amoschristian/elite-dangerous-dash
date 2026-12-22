// Right pillar: system, security, active mission, govt/economy, controlling faction, target.
// Security dot colours ported from display/Normal.jsx SECURITY_COLOR map.

const SECURITY_COLOR = {
  Anarchy: "#ff2b2b",
  "Low Security": "#ffb347",
  "Medium Security": "#cfeef8",
  "High Security": "#34e07a",
};

export function NavPillar({ data }) {
  const sys = data?.state?.location?.system ?? {};
  const loc = data?.state?.location ?? {};
  const missions = Array.isArray(data?.state?.missions) ? data.state.missions : [];
  const route = Array.isArray(data?.navroute) ? data.navroute : [];
  const mission = missions[0];

  const secColor = SECURITY_COLOR[sys.Security] ?? "#cfeef8";
  const economyText = sys.SecondEconomy
    ? `${sys.Economy || ""} / ${sys.SecondEconomy}`
    : sys.Economy || "";
  const govEco = [sys.Government, economyText].filter(Boolean).join(" · ");
  const target = route.length ? route[route.length - 1] : null;
  const totalDist = route.reduce((a, r) => a + (Number(r.distance) || 0), 0);

  return (
    <aside className="pillar right" aria-label="Navigation">
      <div className="h c">⬢ Nav</div>
      <div className="sys">{sys.StarSystem || "—"}</div>
      {sys.Security && (
        <div className="sec" style={{ color: secColor }}>
          <span
            className="dot"
            style={{ background: secColor, boxShadow: `0 0 8px ${secColor}` }}
          />
          {sys.Security}
        </div>
      )}
      <div className="mission">
        <span>Mission</span>
        {mission ? (
          <>
            {mission.LocalisedName || mission.Name || "Mission"}
            {mission.DestinationSystem && (
              <>
                <br />→ {mission.DestinationSystem}
              </>
            )}
            {mission.Reward != null && (
              <>
                <br />
                <span className="cr">{Number(mission.Reward).toLocaleString()} CR</span>
              </>
            )}
          </>
        ) : (
          <span style={{ display: "inline", fontSize: "inherit", letterSpacing: "inherit", color: "var(--dim)" }}>
            No Active Missions
          </span>
        )}
      </div>
      <div className="rinfo">
        {govEco && (
          <div className="ir">
            <span>Govt / Economy</span>
            <b>{govEco}</b>
          </div>
        )}
        {loc.faction && (
          <div className="ir">
            <span>Controlling</span>
            <b>
              {loc.faction}
              {loc.factionState ? ` (${loc.factionState})` : ""}
            </b>
          </div>
        )}
        {target && (
          <div className="ir tgt">
            <span>Target</span>
            <b>
              {target.name} · {totalDist.toFixed(1)} LY
            </b>
          </div>
        )}
      </div>
    </aside>
  );
}
