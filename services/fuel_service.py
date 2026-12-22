"""Fuel-range ESTIMATOR — pure functions, no I/O. All outputs are ESTIMATES.

Model (community approximation, NOT game-exact):
  burn(d) = F_ref * ((d * mass) / (MaxJumpRange * m_ref)) ** P,  P = 2.0
  - MaxJumpRange (from Loadout) is quoted at zero cargo with just enough
    fuel for one jump, so m_ref = unladen_mass + F_ref calibrates the curve:
    at d=MaxJumpRange and mass=m_ref, burn=F_ref by construction.
  - F_ref (max fuel per jump, tonnes) by FSD size digit parsed from the
    fitted item (int_hyperdrive_size<N>_class<C>): APPROX community values
    {3: 2.0, 4: 3.0, 5: 5.0, 6: 7.0, 7: 8.0}; unknown size -> 3.0.
  - mass = unladen + fuel(main, as it burns) + reservoir + cargo(constant).
  - simulate(): arriving at a scoopable hop refills the MAIN tank to
    capacity (if capacity known); reservoir is counted in mass and in
    direct-reach availability, but simulated burn draws on the main tank.

If unladen_mass or MaxJumpRange is unavailable, every estimator returns
None ("unavailable") — never fabricate a number.
"""

import re

P = 2.0
_F_REF_BY_SIZE = {3: 2.0, 4: 3.0, 5: 5.0, 6: 7.0, 7: 8.0}
_DEFAULT_F_REF = 3.0


def _f_ref(fsd_item):
    m = re.search(r"size(\d)", fsd_item or "")
    size = int(m.group(1)) if m else None
    return _F_REF_BY_SIZE.get(size, _DEFAULT_F_REF)


def _available(unladen_mass, max_jump_range):
    return bool(unladen_mass) and bool(max_jump_range) and float(max_jump_range) > 0


def burn_est(distance, mass, max_jump_range, m_ref, f_ref):
    """Estimated fuel burn (t) for one jump of `distance` LY at `mass`."""
    return f_ref * ((float(distance) * mass) / (float(max_jump_range) * m_ref)) ** P


def laden_range(fuel_now, fuel_reservoir, cargo_t, *, unladen_mass, max_jump_range, fsd_item=None):
    """Max direct range (LY) on current fuel, capped at one full-power jump.

    d_max = MaxJumpRange * (m_ref/mass) * ((burn_avail/F_ref) ** (1/P)),
    with burn_avail = min(fuel+reservoir, F_ref) — the cap is the range at
    burn=F_ref. Returns None when inputs are unavailable.
    """
    if not _available(unladen_mass, max_jump_range):
        return None
    f_ref = _f_ref(fsd_item)
    m_ref = float(unladen_mass) + f_ref
    mass = float(unladen_mass) + float(fuel_now) + float(fuel_reservoir) + float(cargo_t)
    burn_avail = min(float(fuel_now) + float(fuel_reservoir), f_ref)
    return float(max_jump_range) * (m_ref / mass) * ((burn_avail / f_ref) ** (1.0 / P))


def direct_reach(distance, fuel_now, *, fuel_reservoir=0.0, cargo_t=0.0,
                 unladen_mass=None, max_jump_range=0.0, fsd_item=None):
    """Estimate burn for a direct jump; reachable if burn <= fuel+reservoir."""
    if not _available(unladen_mass, max_jump_range):
        return None
    f_ref = _f_ref(fsd_item)
    m_ref = float(unladen_mass) + f_ref
    mass = float(unladen_mass) + float(fuel_now) + float(fuel_reservoir) + float(cargo_t)
    burn = burn_est(distance, mass, max_jump_range, m_ref, f_ref)
    return {"burnEst": round(burn, 3),
            "reachableEst": burn <= float(fuel_now) + float(fuel_reservoir)}


def simulate(route_hops, fuel_now, *, unladen_mass=None, fuel_reservoir=0.0,
             cargo_t=0.0, max_jump_range=0.0, fsd_item=None, fuel_capacity=0.0):
    """Simulate flying `route_hops` ([{distance, scoopable}, ...]) from `fuel_now`.

    Returns per-hop {distance, burnEst, fuelAfterEst} and segments between
    scoop anchors (start + scoopable hops + final hop), each
    {fromIndex, toIndex, totalDistLy, jumps, estFuelNeeded, sufficient,
    marginT} where indices are hop positions (-1 = current position) and
    sufficient means estFuelNeeded <= main fuel at segment start.
    `firstShortfallIndex` is the toIndex (hop) of the first insufficient
    segment, or None. Returns None when inputs are unavailable.
    """
    if not _available(unladen_mass, max_jump_range):
        return None
    unladen_mass = float(unladen_mass)
    fuel_reservoir = float(fuel_reservoir)
    cargo_t = float(cargo_t)
    fuel_capacity = float(fuel_capacity or 0.0)
    f_ref = _f_ref(fsd_item)
    m_ref = unladen_mass + f_ref

    fuel = float(fuel_now)
    hops_out = []
    segments = []
    seg_from = -1
    seg_start_fuel = fuel
    seg_dist = seg_burn = 0.0
    seg_jumps = 0

    def close_segment(to_index):
        segments.append({
            "fromIndex": seg_from,
            "toIndex": to_index,
            "totalDistLy": round(seg_dist, 1),
            "jumps": seg_jumps,
            "estFuelNeeded": round(seg_burn, 3),
            "sufficient": seg_burn <= seg_start_fuel,
            "marginT": round(seg_start_fuel - seg_burn, 3),
        })

    for i, hop in enumerate(route_hops):
        d = float(hop.get("distance") or 0.0)
        mass = unladen_mass + fuel + fuel_reservoir + cargo_t
        burn = burn_est(d, mass, max_jump_range, m_ref, f_ref)
        fuel -= burn
        hops_out.append({"distance": d, "burnEst": round(burn, 3),
                         "fuelAfterEst": round(fuel, 3)})
        seg_dist += d
        seg_burn += burn
        seg_jumps += 1
        if hop.get("scoopable"):
            close_segment(i)
            if fuel_capacity > 0:
                fuel = fuel_capacity  # refill main tank on arrival
            seg_start_fuel = fuel
            seg_from = i
            seg_dist = seg_burn = 0.0
            seg_jumps = 0
    if seg_jumps > 0:
        close_segment(len(route_hops) - 1)

    first_shortfall = next((s["toIndex"] for s in segments if not s["sufficient"]), None)
    return {"hops": hops_out, "segments": segments, "firstShortfallIndex": first_shortfall}
