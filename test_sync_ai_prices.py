import unittest
from datetime import date, datetime, timezone

from sync_ai_prices import completed_bars, pick_contract, summarize


class SyncAiPricesTest(unittest.TestCase):
    def test_contract_rolls_on_the_15th_of_the_previous_month(self):
        self.assertEqual(pick_contract("HKNUZ", date(2027, 2, 14)), ("H", 3, 2027))
        self.assertEqual(pick_contract("HKNUZ", date(2027, 2, 15)), ("K", 5, 2027))
        self.assertEqual(pick_contract("FJNV", date(2026, 12, 14)), ("F", 1, 2027))
        self.assertEqual(pick_contract("FJNV", date(2026, 12, 27)), ("J", 4, 2027))
        self.assertEqual(pick_contract("HKNUZ", date(2026, 11, 20)), ("H", 3, 2027))

    def test_open_session_is_dropped_and_bad_open_is_clamped(self):
        midnight = [datetime(2026, 12, day, 5, tzinfo=timezone.utc).timestamp() for day in (23, 24)]
        result = {"meta": {"gmtoffset": -18000}, "timestamp": midnight, "indicators": {"quote": [
            {"open": [9, 10], "high": [12, 12], "low": [10, 9], "close": [11, 11], "volume": [500, None]}]}}
        before = completed_bars(result, datetime(2026, 12, 24, 21, 59, tzinfo=timezone.utc))
        after = completed_bars(result, datetime(2026, 12, 24, 22, 0, tzinfo=timezone.utc))
        self.assertEqual(before, [["2026-12-23", 10, 12, 10, 11, 500]])
        self.assertEqual([bar[5] for bar in after], [500, 0])

    def test_dates_across_dst_and_evening_session(self):
        stamps = [datetime(2026, 10, 29, 4, tzinfo=timezone.utc).timestamp(),  # nửa đêm New York, giờ mùa hè
                  datetime(2026, 12, 23, 5, tzinfo=timezone.utc).timestamp(),
                  datetime(2026, 12, 24, 1, 30, tzinfo=timezone.utc).timestamp()]  # phiên tối 23/12 = phiên 24/12
        result = {"meta": {"gmtoffset": -18000}, "timestamp": stamps,
                  "indicators": {"quote": [{key: [10, 10, 10] for key in ("open", "high", "low", "close", "volume")}]}}
        days = [bar[0] for bar in completed_bars(result, datetime(2026, 12, 23, 22, 43, tzinfo=timezone.utc))]
        self.assertEqual(days, ["2026-10-29", "2026-12-23"])

    def test_trend_and_levels(self):
        bars = [["2026-01-01", v, v + 1, v - 1, v, v] for v in range(100, 160)]
        rising, falling = summarize(bars), summarize(bars[::-1])
        self.assertEqual((rising["trend"], rising["support"], rising["resistance"]), ("Tăng", 139, 160))
        self.assertEqual(falling["trend"], "Giảm")

    def test_volume_is_20_session_average_without_zeros(self):
        bars = [["2026-01-01", 5, 6, 4, 5, 900]] * 40 + [["2026-01-01", 5, 6, 4, 5, 100]] * 10 + [["2026-01-01", 5, 6, 4, 5, 300]] * 9
        latest = ["2026-01-02", 5, 6, 4, 5, 0]
        item = summarize(bars + [latest])
        self.assertEqual(item["volume"], round((10 * 100 + 9 * 300) / 19))
        self.assertEqual(item["bars"][-1], latest[:5])
        self.assertIsNone(summarize([latest] * 60)["volume"])


if __name__ == "__main__":
    unittest.main()
