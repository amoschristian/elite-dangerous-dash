import json
import tempfile
import unittest
from pathlib import Path

from services.context_service import ContextService
from services.navroute_service import NavRouteService
from services.state_service import StateService
from services.status_service import StatusService


class Stub:
    def __init__(self, cache):
        self._cache = cache

    def get_cache(self):
        return self._cache


def location_event(system):
    return {
        "event": "Location",
        "StarSystem": system,
        "SystemAddress": 1,
        "StarPos": [0, 0, 0],
    }


class TestContextSwitching(unittest.TestCase):
    def test_docking_denied_then_supercruise_exit_clears(self):
        state = StateService()
        state._on_event({"event": "DockingDenied", "Reason": "TooLarge"})
        self.assertTrue(state.get_cache()["docking"]["reason"])
        state._on_event({"event": "SupercruiseExit"})
        self.assertEqual(state.get_cache()["docking"]["reason"], "")
        self.assertFalse(state.get_cache()["docking"]["is_granted"])

        status = Stub({"Flags": {"is_supercruise": True}})
        ctx = ContextService(status, state)
        ctx.handle()
        self.assertEqual(ctx.get_cache()["context"], "supercruise")

    def test_docking_granted_then_requested_clears(self):
        state = StateService()
        state._on_event({"event": "DockingGranted", "LandingPad": "07"})
        self.assertTrue(state.get_cache()["docking"]["is_granted"])
        state._on_event({"event": "DockingRequested"})
        self.assertFalse(state.get_cache()["docking"]["is_granted"])
        self.assertEqual(state.get_cache()["docking"]["landing_pad"], "")

    def test_fsd_jump_clears_jump(self):
        state = StateService()
        state._on_event({"event": "StartJump", "JumpType": "Hyperspace", "StarSystem": "Sol"})
        self.assertEqual(state.get_cache()["jump"]["type"], "Hyperspace")
        state._on_event({
            "event": "FSDJump",
            "StarSystem": "Sol",
            "SystemAddress": 1,
            "StarPos": [0, 0, 0],
        })
        self.assertEqual(state.get_cache()["jump"]["type"], "")

    def test_fsd_charging_label_uses_jump_type(self):
        status = Stub({
            "Flags": {"is_fsd_charging": True},
            "Destination": {"Name": "Target", "System": 12345},
        })
        state = StateService()
        ctx = ContextService(status, state)

        state._on_event({"event": "StartJump", "JumpType": "Supercruise"})
        ctx.handle()
        self.assertEqual(ctx.get_cache()["data"]["jump_type"], "Supercruise")

        state._on_event({"event": "StartJump", "JumpType": "Hyperspace"})
        ctx.handle()
        self.assertEqual(ctx.get_cache()["data"]["jump_type"], "Hyperspace")

    def test_status_flags_zero_clears(self):
        svc = StatusService()
        with tempfile.TemporaryDirectory() as td:
            path = Path(td) / "Status.json"
            path.write_text(json.dumps({"Flags": 1}))
            svc.handle(path)
            self.assertTrue(svc.get_cache()["Flags"]["is_docked"])
            path.write_text(json.dumps({"Flags": 0}))
            svc.handle(path)
            self.assertFalse(svc.get_cache()["Flags"]["is_docked"])
            self.assertFalse(any(svc.get_cache()["Flags"].values()))

    def test_poison_journal_does_not_wedge(self):
        state = StateService()
        with tempfile.TemporaryDirectory() as td:
            path = Path(td) / "Journal.log"
            lines = [
                "{not json",
                json.dumps({"event": "Docked", "StationName": "Station"}),
                json.dumps(location_event("ValidSystem")),
            ]
            path.write_text("\n".join(lines) + "\n")
            state.handle(path)  # must not raise
            self.assertEqual(
                state.get_cache()["location"]["system"]["StarSystem"],
                "ValidSystem",
            )

    def test_missions_event(self):
        state = StateService()
        active = [{"MissionID": 1, "Name": "Deliver"}]
        state._on_event({"event": "Missions", "Active": active})
        self.assertEqual(state.get_cache()["missions"], active)

    def test_journal_path_switch_resets_offset(self):
        state = StateService()
        with tempfile.TemporaryDirectory() as td:
            p1 = Path(td) / "Journal.1.log"
            p2 = Path(td) / "Journal.2.log"
            p1.write_text(json.dumps(location_event("SystemOne")) + "\n")
            p2.write_text(json.dumps(location_event("SystemTwo")) + "\n")
            state.handle(p1)
            self.assertEqual(state.get_cache()["location"]["system"]["StarSystem"], "SystemOne")
            state.handle(p2)
            self.assertEqual(state.get_cache()["location"]["system"]["StarSystem"], "SystemTwo")

    def test_navroute_leg_distances(self):
        svc = NavRouteService()
        with tempfile.TemporaryDirectory() as td:
            path = Path(td) / "NavRoute.json"
            path.write_text(json.dumps({"Route": [
                {"StarSystem": "A", "StarClass": "G", "StarPos": [0, 0, 0]},
                {"StarSystem": "B", "StarClass": "TTS", "StarPos": [3, 4, 0]},
                {"StarSystem": "C", "StarClass": "K", "StarPos": [3, 4, 12]},
            ]}))
            svc.handle(path)
            cache = svc.get_cache()
            self.assertEqual([r["name"] for r in cache], ["B", "C"])
            self.assertEqual([r["distance"] for r in cache], [5.0, 12.0])

    def test_denied_reason_key_flow(self):
        state = StateService()
        state._on_event({"event": "DockingDenied", "Reason": "Distance"})
        ctx = ContextService(Stub({"Flags": {}}), state)
        ctx.handle()
        self.assertEqual(ctx.get_cache()["context"], "docking_denied")
        self.assertEqual(ctx.get_cache()["data"]["reason_key"], "Distance")
        state._on_event({"event": "SupercruiseExit"})
        self.assertEqual(state.get_cache()["docking"]["reason_key"], "")

    def test_loadout_cargo_capacity(self):
        state = StateService()
        state._on_event({
            "event": "Loadout", "Ship": "hauler", "ShipName": "Bus",
            "ShipIdent": "BL-20H", "Rebuy": 6721, "CargoCapacity": 42,
        })
        self.assertEqual(state.get_cache()["loadout"]["cargo_capacity"], 42)

    def test_fsd_charging_fallback_without_jump_type(self):
        state = StateService()
        state._on_event({
            "event": "Location", "StarSystem": "HIP 97950",
            "SystemAddress": 12345, "StarPos": [0, 0, 0],
        })
        # (a) in-system target (dest == current system) -> Supercruise
        status = Stub({
            "Flags": {"is_fsd_charging": True},
            "Destination": {"Name": "Somewhere Local", "System": 12345},
        })
        ctx = ContextService(status, state)
        ctx.handle()
        self.assertEqual(ctx.get_cache()["data"]["jump_type"], "Supercruise")
        # (b) different system -> Hyperspace
        status = Stub({
            "Flags": {"is_fsd_charging": True},
            "Destination": {"Name": "Rainbinan", "System": 99999},
        })
        ctx = ContextService(status, state)
        ctx.handle()
        self.assertEqual(ctx.get_cache()["data"]["jump_type"], "Hyperspace")


if __name__ == "__main__":
    unittest.main()
