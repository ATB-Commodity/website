import copy
import unittest
from datetime import date

from check_ai_analysis import PATH, errors, load


class CheckTest(unittest.TestCase):
    def setUp(self):
        self.data = load(PATH.read_text(encoding="utf-8"))
        self.today = date.fromisoformat(self.data["date"])
        for item in self.data["items"]:
            if "manualPrice" in item:
                item["manualPrice"].update(date="2026-01-02", close=100, change=1, sma20=90, sma50=95, support=80, resistance=110, trend="Tăng")

    def test_accepts_valid_data(self):
        self.assertEqual(errors(self.data, self.today), [])

    def test_rejects_bad_edits(self):
        def broken(change):
            data = copy.deepcopy(self.data)
            change(data, next(i for i in data["items"] if "manualPrice" in i))
            return errors(data, self.today)
        self.assertTrue(broken(lambda d, r: d.update(date="2020-01-01")))
        self.assertTrue(broken(lambda d, r: d["items"].pop()))
        self.assertTrue(broken(lambda d, r: r.update(note="<b>Tin tức rất dài ở đây</b>")))
        self.assertTrue(broken(lambda d, r: r["sources"][0].update(url="javascript:alert(1)")))
        self.assertTrue(broken(lambda d, r: r["manualPrice"].update(trend="Giảm")))
        self.assertTrue(broken(lambda d, r: r["manualPrice"].update(resistance=99)))
        self.assertTrue(broken(lambda d, r: r["manualPrice"].update(date=self.today.isoformat())))


if __name__ == "__main__":
    unittest.main()
