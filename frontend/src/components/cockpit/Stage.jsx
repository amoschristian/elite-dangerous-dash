// SVG projections ported verbatim from the cockpit mockup (PROJ strings).
// Rendered as raw HTML so mockup svg attributes (class, stroke-width…) survive intact.

function supercruiseSvg(distLabel) {
  return `<svg viewBox='0 0 600 600' style='color:#ff7f2a'><g transform='translate(0,-46)'><g transform='rotate(-16 300 300)'><g class='spin-orbit'><ellipse cx='300' cy='300' rx='220' ry='78'/><ellipse cx='300' cy='300' rx='165' ry='56'/></g></g><ellipse cx='300' cy='300' rx='240' ry='95' transform='rotate(-16 300 300)' stroke-dasharray='280 820' opacity='.85'/><circle cx='300' cy='300' r='46'/><circle cx='300' cy='300' r='26'/><circle cx='300' cy='300' r='4' fill='currentColor' stroke='none'/><circle cx='69' cy='366' r='6' fill='#e8dcc3' stroke='none'/><circle cx='326' cy='391' r='6'/><circle cx='513' cy='288' r='14' opacity='.45'/><circle cx='513' cy='288' r='8' stroke='#ff7f2a'/><text x='513' y='264' text-anchor='middle' fill='currentColor' stroke='none' font-family='monospace' font-size='15' letter-spacing='3'>${distLabel}</text><g stroke='#00d4ff'><circle cx='531' cy='234' r='12' fill='none'/><line x1='513' y1='234' x2='549' y2='234'/><line x1='531' y1='216' x2='531' y2='252'/></g></g></svg>`;
}

function scoopingSvg(fuelPct) {
  const filled = Math.round((Math.min(100, Math.max(0, fuelPct || 0)) / 100) * 1068);
  return `<svg viewBox='0 0 600 600' style='color:#00d4ff'><defs><radialGradient id='starGrad2'><stop offset='0' stop-color='#fff200'/><stop offset='.45' stop-color='#ff7f2a'/><stop offset='1' stop-color='#ff7f2a' stop-opacity='0'/></radialGradient></defs><circle cx='300' cy='300' r='150' fill='url(#starGrad2)' stroke='none' opacity='.9'/><circle cx='300' cy='300' r='150'/><g class='spin-orbit'><circle cx='300' cy='300' r='190' stroke-dasharray='10 14'/></g><circle cx='300' cy='300' r='170' opacity='.18'/><circle cx='300' cy='300' r='170' stroke='#ff7f2a' stroke-dasharray='${filled} ${1068 - filled}' transform='rotate(-90 300 300)'/><line x1='300' y1='118' x2='300' y2='142' stroke='#ff7f2a'/></svg>`;
}

const DOCKING = `<svg viewBox='0 0 600 600' style='color:#00d4ff'><path d='M30 78 V30 H78'/><path d='M522 30 H570 V78'/><path d='M570 522 V570 H522'/><path d='M78 570 H30 V522'/><g class='spin-station'><circle cx='300' cy='300' r='150'/><circle cx='300' cy='300' r='110' stroke-dasharray='8 10'/><circle cx='300' cy='300' r='34'/><circle cx='300' cy='300' r='12'/><line x1='300' y1='266' x2='300' y2='190'/><line x1='300' y1='334' x2='300' y2='410'/><line x1='266' y1='300' x2='190' y2='300'/><line x1='334' y1='300' x2='410' y2='300'/><rect x='282' y='138' width='36' height='24'/><circle cx='406' cy='194' r='5' fill='currentColor' stroke='none'/><circle cx='406' cy='406' r='5' fill='currentColor' stroke='none'/><circle cx='194' cy='406' r='5' fill='currentColor' stroke='none'/><circle cx='194' cy='194' r='5' fill='currentColor' stroke='none'/></g></svg>`;

const DANGER = `<svg viewBox='0 0 600 600' style='color:#ff2b2b'><path d='M30 78 V30 H78'/><path d='M522 30 H570 V78'/><path d='M570 522 V570 H522'/><path d='M78 570 H30 V522'/><circle cx='300' cy='300' r='155' stroke-dasharray='110 30 55 30 180 30'/><circle cx='300' cy='300' r='120'/><circle cx='300' cy='300' r='36'/><line x1='300' y1='160' x2='300' y2='182'/><line x1='300' y1='418' x2='300' y2='440'/><line x1='160' y1='300' x2='182' y2='300'/><line x1='418' y1='300' x2='440' y2='300'/><line x1='70' y1='70' x2='190' y2='190'/><line x1='530' y1='70' x2='410' y2='190'/><line x1='70' y1='530' x2='190' y2='410'/><polyline points='170,190 190,190 190,170' fill='none'/><polyline points='430,190 410,190 410,170' fill='none'/><polyline points='170,410 190,410 190,430' fill='none'/></svg>`;

const AMBIENT = `<svg viewBox='0 0 600 600' style='color:#ff7f2a;opacity:.55'><circle cx='300' cy='300' r='92'/><circle cx='300' cy='300' r='58'/><circle cx='300' cy='300' r='4' fill='currentColor' stroke='none'/><ellipse cx='300' cy='300' rx='235' ry='82' transform='rotate(-14 300 300)'/><circle cx='442' cy='176' r='14'/></svg>`;

const DOCKED = `<svg viewBox='0 0 600 600' style='color:#00d4ff'><g class='spin-station'><circle cx='300' cy='300' r='170'/><circle cx='300' cy='300' r='125' stroke-dasharray='8 10'/><circle cx='300' cy='300' r='42'/><circle cx='300' cy='300' r='14'/><line x1='300' y1='258' x2='300' y2='175'/><line x1='300' y1='342' x2='300' y2='425'/><line x1='258' y1='300' x2='175' y2='300'/><line x1='342' y1='300' x2='425' y2='300'/><rect x='280' y='117' width='40' height='26'/><circle cx='420' cy='180' r='6' fill='currentColor' stroke='none'/><circle cx='420' cy='420' r='6' fill='currentColor' stroke='none'/><circle cx='180' cy='420' r='6' fill='currentColor' stroke='none'/><circle cx='180' cy='180' r='6' fill='currentColor' stroke='none'/></g></svg>`;

const DENIED = `<svg viewBox='0 0 600 600' style='color:#ff2b2b'><path d='M30 78 V30 H78'/><path d='M522 30 H570 V78'/><path d='M570 522 V570 H522'/><path d='M78 570 H30 V522'/><circle cx='300' cy='300' r='130'/><line x1='185' y1='185' x2='415' y2='415'/><line x1='415' y1='185' x2='185' y2='415'/><circle cx='300' cy='300' r='34'/></svg>`;

const JUMP = `<svg viewBox='0 0 600 600' style='color:#00d4ff'><circle cx='300' cy='300' r='190'/><circle cx='300' cy='300' r='150'/><circle cx='300' cy='300' r='110'/><circle cx='300' cy='300' r='70'/><circle cx='300' cy='300' r='38' stroke='#ff7f2a'/><line x1='360' y1='300' x2='545' y2='300'/><line x1='240' y1='300' x2='55' y2='300'/><line x1='300' y1='360' x2='300' y2='545'/><line x1='300' y1='240' x2='300' y2='55'/><line x1='343' y1='343' x2='472' y2='472'/><line x1='257' y1='257' x2='128' y2='128'/><line x1='257' y1='343' x2='128' y2='472'/><line x1='343' y1='257' x2='472' y2='128'/></svg>`;

const CHARGING = `<svg viewBox='0 0 600 600' style='color:#ff7f2a'><circle cx='300' cy='300' r='20'/><circle cx='300' cy='300' r='8' fill='currentColor' stroke='none'/><circle cx='300' cy='300' r='90' stroke-dasharray='380 185' transform='rotate(-90 300 300)'/><circle cx='300' cy='300' r='130' stroke-dasharray='520 297' transform='rotate(40 300 300)'/><circle cx='300' cy='300' r='170' stroke-dasharray='430 638' transform='rotate(160 300 300)'/></svg>`;

function lowfuelSvg(fuelPct) {
  const filled = Math.round((Math.min(100, Math.max(0, fuelPct || 0)) / 100) * 1068);
  return `<svg viewBox='0 0 600 600' style='color:#ffb347'><circle cx='300' cy='300' r='170' opacity='.18'/><circle cx='300' cy='300' r='170' stroke='#ff5a3c' stroke-width='7' stroke-dasharray='${filled} ${1068 - filled}' transform='rotate(-90 300 300)'/><circle cx='300' cy='300' r='70'/><circle cx='300' cy='300' r='8' fill='currentColor' stroke='none'/></svg>`;
}

const APPROACH_BODY = `<svg viewBox='0 0 600 600' style='color:#ff7f2a'><circle cx='300' cy='770' r='490'/><circle cx='300' cy='300' r='190' stroke='#00d4ff' stroke-dasharray='8 10'/><circle cx='300' cy='300' r='30'/></svg>`;

const SETTLEMENT = `<svg viewBox='0 0 600 600' style='color:#00d4ff'><circle cx='300' cy='830' r='530' opacity='.6'/><line x1='300' y1='300' x2='300' y2='520'/><line x1='185' y1='300' x2='115' y2='520'/><line x1='415' y1='300' x2='485' y2='520'/><line x1='150' y1='400' x2='450' y2='400'/><line x1='95' y1='475' x2='505' y2='475'/><path d='M225 265 V225 H265'/><path d='M335 225 H375 V265'/><path d='M375 335 V375 H335'/><path d='M265 375 H225 V335'/></svg>`;

export function Stage({ kind = "ambient", distLabel = "—", fuelPct = 0 }) {
  const svg =
    kind === "supercruise" ? supercruiseSvg(distLabel)
    : kind === "scooping" ? scoopingSvg(fuelPct)
    : kind === "docking" ? DOCKING
    : kind === "danger" ? DANGER
    : kind === "docked" ? DOCKED
    : kind === "denied" ? DENIED
    : kind === "jump" ? JUMP
    : kind === "charging" ? CHARGING
    : kind === "lowfuel" ? lowfuelSvg(fuelPct)
    : kind === "approach_body" ? APPROACH_BODY
    : kind === "settlement" ? SETTLEMENT
    : AMBIENT;
  return <div className="stage" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
}
