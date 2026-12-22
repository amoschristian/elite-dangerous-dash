import unittest

from services.fuel_service import direct_reach, laden_range, simulate

# unladen 100t, range 20 LY, size5 FSD (F_ref=5.0) -> m_ref=105
KW = dict(unladen_mass=100.0, fuel_reservoir=0.0, cargo_t=0.0,
          max_jump_range=20.0, fsd_item="int_hyperdrive_size5_class5", fuel_capacity=32.0)


class TestFuelEstimator(unittest.TestCase):
    def test_full_tank_reaches_scoopable_segment(self):
        route = [{"distance": 10.0, "scoopable": False},
                 {"distance": 10.0, "scoopable": True},
                 {"distance": 10.0, "scoopable": False}]
        sim = simulate(route, 32.0, **KW)
        self.assertTrue(sim["segments"][0]["sufficient"])
        self.assertGreater(sim["hops"][1]["fuelAfterEst"], 0)
        self.assertIsNone(sim["firstShortfallIndex"])

    def test_low_fuel_shortfall_flagged_on_correct_segment(self):
        route = [{"distance": 10.0, "scoopable": False},
                 {"distance": 10.0, "scoopable": False}]
        sim = simulate(route, 2.0, **KW)
        self.assertEqual(len(sim["segments"]), 1)
        self.assertFalse(sim["segments"][0]["sufficient"])
        self.assertEqual(sim["firstShortfallIndex"], 1)

    def test_refill_at_scoopable_resets_sufficiency(self):
        route = [{"distance": 10.0, "scoopable": True},
                 {"distance": 10.0, "scoopable": False},
                 {"distance": 10.0, "scoopable": False}]
        sim = simulate(route, 3.0, **KW)
        self.assertEqual(len(sim["segments"]), 2)
        self.assertTrue(sim["segments"][0]["sufficient"])
        self.assertTrue(sim["segments"][1]["sufficient"])
        self.assertEqual(sim["segments"][1]["fromIndex"], 0)
        self.assertIsNone(sim["firstShortfallIndex"])

    def test_unavailable_without_mass_or_range(self):
        route = [{"distance": 10.0, "scoopable": False}]
        self.assertIsNone(simulate(route, 10.0, unladen_mass=None, max_jump_range=20.0))
        self.assertIsNone(simulate(route, 10.0, unladen_mass=100.0, max_jump_range=0.0))
        self.assertIsNone(direct_reach(10.0, 10.0, unladen_mass=None, max_jump_range=20.0))
        self.assertIsNone(laden_range(10.0, 0.0, 0.0, unladen_mass=None, max_jump_range=20.0))

    def test_direct_reach_and_laden_range_sanity(self):
        r = direct_reach(20.0, 5.0, unladen_mass=100.0, max_jump_range=20.0,
                         fsd_item="int_hyperdrive_size5_class5")
        # mass=105=m_ref at d=R -> burn=F_ref=5.0 by construction
        self.assertAlmostEqual(r["burnEst"], 5.0, places=2)
        self.assertTrue(r["reachableEst"])
        lr = laden_range(32.0, 0.0, 0.0, unladen_mass=100.0, max_jump_range=20.0,
                         fsd_item="int_hyperdrive_size5_class5")
        self.assertAlmostEqual(lr, 20.0 * (105.0 / 132.0), places=1)


if __name__ == "__main__":
    unittest.main()
