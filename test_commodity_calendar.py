import json
import unittest
from datetime import datetime
from pathlib import Path

TAGS = {"Nông sản", "NLCN", "Kim loại", "Năng lượng", "Vĩ mô", "Địa chính trị"}


class CalendarTest(unittest.TestCase):
    def test_rows_are_valid(self):
        text = (Path(__file__).parent / "data" / "commodity-calendar.js").read_text(encoding="utf-8")
        data = json.loads(text.split("window.COMMODITY_CALENDAR =", 1)[1].strip().removesuffix(";"))
        self.assertEqual(data["rows"], sorted(set(data["rows"])))
        for row in data["rows"]:
            day, time, code = row.split("|")
            datetime.fromisoformat(f"{day}T{time}")
            self.assertIn(code, data["reports"])
            report = data["reports"][code]
            self.assertTrue(report.get("holiday") or set(report["tags"]) <= TAGS and report["tags"], code)
            # Tin Mỹ không công bố ban đêm giờ Chicago: bắt lỗi gõ giờ như 03:30.
            if not report.get("allDay") and "zone" not in report:
                self.assertTrue("07:00" <= time <= "16:00", row)


if __name__ == "__main__":
    unittest.main()
