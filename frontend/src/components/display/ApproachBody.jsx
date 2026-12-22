import { useState } from "preact/hooks";
import { useSpanshBody, formatCredits } from "../../hooks/useSpansh.js";

/* ── SVG Approach Gauge ───────────────────────────────── */
function ApproachGauge({ altitude, maxAlt }) {
  const ratio = Math.min(Math.max(altitude / maxAlt, 0), 1);
  const cx = 110, baseY = 175;
  const planetR = 60, cruiseR = 105, outerR = 150;
  const shipFar = baseY - outerR;
  const shipNear = baseY - planetR;
  const shipY = shipFar + (1 - ratio) * (shipNear - shipFar);
  const shipX = cx;

  const semicircle = (r) => `M ${cx - r} ${baseY} A ${r} ${r} 0 0 1 ${cx + r} ${baseY}`;

  return (
    <svg viewBox="0 0 220 200" className="w-full max-w-[170px]">
      <path d={semicircle(outerR)} fill="none"
        stroke="var(--color-ed-holo)" stroke-width="0.8" stroke-dasharray="5 8" opacity="0.4" />
      <path d={semicircle(cruiseR)} fill="none"
        stroke="var(--color-ed-holo)" stroke-width="0.7" stroke-dasharray="3 6" opacity="0.35" />
      <path d={`${semicircle(planetR)} Z`}
        fill="var(--color-ed-holo)" opacity="0.08"
        stroke="var(--color-ed-holo)" stroke-width="1" />

      <line x1={shipX + 18} y1={shipY} x2={shipX + 18} y2={baseY - planetR}
        stroke="var(--color-ed-holo)" stroke-width="0.6" opacity="0.3" />
      <line x1={shipX + 15} y1={shipY} x2={shipX + 21} y2={shipY}
        stroke="var(--color-ed-holo)" stroke-width="0.6" opacity="0.35" />
      <line x1={shipX + 15} y1={baseY - planetR} x2={shipX + 21} y2={baseY - planetR}
        stroke="var(--color-ed-holo)" stroke-width="0.6" opacity="0.35" />

      <polygon
        points={`${shipX - 7},${shipY - 5} ${shipX + 7},${shipY - 5} ${shipX},${shipY + 8}`}
        fill="var(--color-ed-accent)" stroke="var(--color-ed-holo)" stroke-width="1"
        className="animate-pulse"
      />
    </svg>
  );
}

/* ── Planet info rows ────────────────────────────────── */
function InfoRow({ label, children, mono, valueClassName = "" }) {
  return (
    <div className="flex items-baseline justify-between gap-[var(--space-sm)]">
      <span className="shrink-0 text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim">{label}</span>
      <span className={`text-right text-[var(--text-sm)] font-bold text-ed-holo ${mono ? "font-ed-mono" : ""} ${valueClassName}`}>
        {children}
      </span>
    </div>
  );
}

function PlanetInfo({ data, loading, error, bodyName, radius }) {
  if (loading) {
    return (
      <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim/60 animate-pulse mt-[var(--space-xs)]">
        LOADING PLANET INFO…
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-[var(--space-xs)]">
        <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim mt-[var(--space-xs)]">
          PLANET DATA UNAVAILABLE
        </div>
        {bodyName && (
          <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim/60 mt-[var(--space-xs)] truncate">
            {bodyName}
          </div>
        )}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim/40 mt-[var(--space-xs)]">
        NO BODY DATA
      </div>
    );
  }

  const s = data;

  return (
    <>
      <InfoRow label="Type">{s.body_type || "—"}</InfoRow>

      {s.gravity != null && (
        <InfoRow label="Gravity" mono>{s.gravity.toFixed(2)} G</InfoRow>
      )}

      {s.atmosphere && (
        <InfoRow label="Atmosphere">{s.atmosphere}</InfoRow>
      )}

      {s.surface_temp != null && (
        <InfoRow label="Surface temp" mono>{Number(s.surface_temp).toFixed(0)} K</InfoRow>
      )}

      {radius > 0 && (
        <InfoRow label="Radius" mono>{Math.round(Number(radius)).toLocaleString()} m</InfoRow>
      )}

      {typeof s.landable === "boolean" && (
        <InfoRow label="Landable" valueClassName={s.landable ? "text-ed-green" : "text-ed-danger"}>
          {s.landable ? "YES" : "NO"}
        </InfoRow>
      )}

      {(s.bio_signals > 0 || s.geo_signals > 0) && (
        <InfoRow label="Signals" mono>
          {s.bio_signals > 0 && `${s.bio_signals} bio`}
          {s.bio_signals > 0 && s.geo_signals > 0 && " · "}
          {s.geo_signals > 0 && `${s.geo_signals} geo`}
        </InfoRow>
      )}

      {s.materials.length > 0 && (
        <InfoRow label="Materials" valueClassName="max-w-[62%] leading-tight">
          {s.materials.join(" · ")}
        </InfoRow>
      )}

      {s.landmark_value > 0 && (
        <InfoRow label="Value" mono valueClassName="text-ed-accent">
          {formatCredits(s.landmark_value)}
        </InfoRow>
      )}
    </>
  );
}

/* ── Exported component ───────────────────────────────── */
export function ApproachBody({ ctxData, hideTitle }) {
  const body = ctxData?.body || "Unknown";
  const altitude = ctxData?.altitude ?? 0;
  const radius = ctxData?.planet_radius ?? 1;
  const systemAddress = ctxData?.system_address ?? 0;
  const bodyId = ctxData?.body_id ?? 0;

  const { data, loading, error } = useSpanshBody(systemAddress, bodyId);
  const [maxAlt] = useState(() => Math.max(altitude, radius * 0.1));

  return (
    <div>
      {!hideTitle && (
        <div className="text-[calc(var(--text-xl)*1.6)] font-bold tracking-wider text-ed-holo mb-[var(--space-md)]">
          {body}
        </div>
      )}

      <div className="flex gap-[var(--space-lg)] items-stretch">
        <div className="w-[38%] shrink-0 border border-ed-holo-dim/30 bg-ed-panel/60 p-[var(--space-sm)] flex flex-col h-full">
          <div className="text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim">Planet data</div>
          <div className="flex-1 flex flex-col justify-between mt-[var(--space-sm)]">
            <PlanetInfo data={data} loading={loading} error={error} bodyName={body} radius={ctxData?.planet_radius} />
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center h-full">
          <ApproachGauge altitude={altitude} maxAlt={maxAlt} />
          <div className="font-ed-mono font-bold text-ed-holo text-center leading-tight" style={{ fontSize: "clamp(20px, 2.2vw, 32px)" }}>
            {altitude.toLocaleString()} m
          </div>
          <div className="font-ed-mono text-[var(--text-xs)] uppercase tracking-widest text-ed-holo-dim mt-[var(--space-xs)]">
            ALTITUDE · SPEED {Math.round(Number(ctxData?.speed) || 0)} m/s
          </div>
        </div>
      </div>
    </div>
  );
}
