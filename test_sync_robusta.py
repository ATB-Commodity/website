import unittest
from datetime import datetime, timezone

from sync_robusta import merge, session_date


def groups(close, volume, symbol="LRCH27"):
    row = {"symbol": symbol, "lastPrice": close, "volume": volume}
    return {"": [], "Nguyên liệu công nghiệp": [row, {"symbol": "SBEH27", "lastPrice": 17, "volume": 9}]}


class SyncRobustaTest(unittest.TestCase):
    def test_session_date(self):
        at = lambda day, hour: session_date(datetime(2027, 1, day, hour, 7, tzinfo=timezone.utc))
        self.assertEqual(at(4, 23), "2027-01-04")  # tối thứ 2
        self.assertEqual(at(5, 4), "2027-01-04")  # rạng sáng thứ 3, trước giờ mở cửa
        self.assertIsNone(at(5, 12))  # sàn đang mở
        self.assertIsNone(at(3, 23))  # chủ nhật
        self.assertEqual(at(2, 4), "2027-01-01")

    def test_merge(self):
        history = {}
        self.assertEqual(merge(history, groups(2849, 12221), "2026-12-31"), ["LRCH27"])
        self.assertEqual(merge(history, groups(2849, 12221), "2027-01-01"), [])  # ngày nghỉ
        merge(history, groups(2900, 50), "2027-01-04")
        merge(history, groups(2901, 60), "2027-01-04")  # chạy lại trong ngày: ghi đè
        self.assertEqual(history, {"LRCH27": [["2026-12-31", 2849, 12221], ["2027-01-04", 2901, 60]]})
        self.assertEqual(merge(history, groups(2950, 0), "2027-01-05"), [])  # chưa có khối lượng
        candle = {"LRCH27": [["2026-12-31", 2833, 2856, 2794, 2849, 12221]]}
        self.assertEqual(merge(candle, groups(2850, 9), "2026-12-31"), [])  # không ghi đè nến
        self.assertEqual(merge(candle, groups(2849, 12221), "2027-01-01"), [])  # ngày nghỉ sau một nến
        self.assertEqual(merge(candle, groups(2900, 50), "2027-01-04"), ["LRCH27"])
        with self.assertRaises(ValueError):
            merge(history, groups(29, 70), "2027-01-05")


if __name__ == "__main__":
    unittest.main()
