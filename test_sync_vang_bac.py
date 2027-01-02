import json
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import sync_vang_bac as sync


def row(code, number="1", buy=10, sell=12):
    return {"id": number, "name": "Loại", "buy": buy, "sell": sell, "sellChange": None, "updatedAt": "2027-01-02T01:00:00Z",
            "source": {"code": code, "name": code, "unitLabel": "VNĐ/lượng"}}


class SyncVangBacTest(unittest.TestCase):
    def test_types_are_filtered_and_ordered(self):
        types = sync.clean_types([row("B", "2"), row("X", "3"), row("A"), row("A", "../../x")], ["A", "B"])
        self.assertEqual([(item["code"], item["id"], item["change"]) for item in types], [("A", "1", 0), ("B", "2", 0)])
        with self.assertRaises(ValueError):
            sync.clean_types([row("A")], ["A", "B"])

    def test_history_drops_days_without_price(self):
        self.assertEqual(sync.clean_history([{"date": "2026-01-02"}, {"date": "2026-01-03", "buy": 1, "sell": 2}]), [["2026-01-03", 1, 2]])
        self.assertEqual(sync.clean_history([]), [])

    def test_history_drops_wrong_unit_days(self):
        rows = [{"date": f"2026-08-0{day}", "buy": buy, "sell": buy + 50} for day, buy in enumerate((2155000, 2151, 2135000), 1)]
        self.assertEqual([day[0] for day in sync.clean_history(rows)], ["2026-08-01", "2026-08-03"])

    def test_history_is_fetched_once_a_day(self):
        calls = []

        def fake(path, key):
            calls.append(path)
            if "types" in path:
                return [row("A"), row("A", "2", sell=0)]
            return [{"date": "2027-01-01", "buy": 1, "sell": 2}]
        with tempfile.TemporaryDirectory() as folder, mock.patch.object(sync, "ROOT", Path(folder)), \
                mock.patch.object(sync, "BRANDS", {"gold": ["A"]}), mock.patch.object(sync, "fetch", fake), mock.patch("time.sleep"), mock.patch("builtins.print"):
            sync.main("khoa", "2027-01-02")
            sync.main("khoa", "2027-01-02")
            self.assertEqual(len(calls), 3)  # 2 lần bảng giá, 1 lần lịch sử; loại không có giá bán thì bỏ qua
            sync.main("khoa", "2027-01-03")
            self.assertEqual(len(calls), 5)
            self.assertEqual(json.loads((Path(folder) / "lich-su" / "1.json").read_text()), [["2027-01-01", 1, 2], ["2027-01-03", 10, 12]])


if __name__ == "__main__":
    unittest.main()
