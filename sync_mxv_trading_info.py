import json
import re
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import Request, urlopen


BASE_URL = "https://mxv.com.vn"
MARGIN_URL = f"{BASE_URL}/vi/giao-dich/thong-tin-giao-dich?tab=margins"
FEES_URL = f"{BASE_URL}/vi/giao-dich/thong-tin-giao-dich?tab=fees"
ALLOWED_EXCHANGES = {"CBOT", "COMEX", "NYMEX", "ICE US", "ICE EU", "ACM"}
EXCHANGE_ORDER = ["ACM", "ICE EU", "ICE US", "CBOT", "COMEX", "NYMEX"]
OUTPUT_PATH = Path(__file__).parent / "data" / "mxv-trading-info.js"

# USD gained or lost when the quoted price changes by one full quoted unit.
USD_PER_PRICE = {
    "CP2CO": 1000,
    "PL1NY": 5,
    "SI5CO": 100,
    "KWE": 50,
    "MZC": 5,
    "MZL": 60,
    "MZM": 10,
    "MZS": 5,
    "MZW": 5,
    "XB": 10,
    "XC": 10,
    "XW": 10,
    "ZCE": 50,
    "ZLE": 600,
    "ZME": 100,
    "ZSE": 50,
    "ZWA": 50,
    "ALI": 25,
    "CPE": 25000,
    "MHG": 2500,
    "MQC": 12500,
    "MQI": 2500,
    "SIE": 5000,
    "SIL": 1000,
    "LRC": 10,
    "QW": 50,
    "CCE": 10,
    "CTE": 500,
    "KCE": 375,
    "SBE": 1120,
    "PLE": 50,
}


def clean_text(value):
    return re.sub(r"\s+", " ", value or "").strip()


class TradingTableParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.exchange = ""
        self.row = None
        self.cell = None
        self.capture = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = set((attrs.get("class") or "").split())
        if tag == "tbody" and "trading-info-table__exchange-group" in classes:
            self.exchange = attrs.get("aria-label", "")
        elif tag == "tr":
            self.row = {"exchange": self.exchange, "fields": {}}
            self.cell = None
            self.capture = None
            if "trading-info-table__ex-row" in classes:
                self.row["is_exchange_header"] = True
        elif tag == "td" and self.row is not None:
            self.cell = {
                "label": attrs.get("data-label", ""),
                "class": set((attrs.get("class") or "").split()),
                "text": [],
                "name": [],
                "group": [],
            }
        elif tag == "a" and self.cell is not None and "trading-info-table__link" in classes:
            self.capture = "name"
        elif tag == "span" and self.cell is not None and "trading-info-table__group-badge" in classes:
            self.capture = "group"

    def handle_data(self, data):
        if self.cell is None:
            return
        self.cell["text"].append(data)
        if self.capture:
            self.cell[self.capture].append(data)

    def handle_endtag(self, tag):
        if tag in {"a", "span"}:
            self.capture = None
        elif tag == "td" and self.cell is not None and self.row is not None:
            label = self.cell["label"]
            if label == "Mã HH":
                self.row["code"] = clean_text("".join(self.cell["text"]))
            elif label == "Mức ký quỹ ban đầu (VND/Lot)":
                self.row["margin"] = clean_text("".join(self.cell["text"]))
            elif label == "Biểu phí giao dịch (VND/Lot)":
                self.row["fee"] = clean_text("".join(self.cell["text"]))
            elif "trading-info-table__commodity" in self.cell["class"]:
                self.row["name"] = clean_text("".join(self.cell["name"]))
                self.row["group"] = clean_text("".join(self.cell["group"]))
            self.cell = None
        elif tag == "tr" and self.row is not None:
            if self.row.get("code") and self.row["exchange"] in ALLOWED_EXCHANGES:
                self.rows.append(self.row)
            self.row = None

    @property
    def rows(self):
        if not hasattr(self, "_rows"):
            self._rows = []
        return self._rows


def fetch_html(url):
    request = Request(url, headers={"User-Agent": "Mozilla/5.0 ATB-MXV-Table-Sync/1.0"})
    with urlopen(request, timeout=30) as response:
        return response.read().decode("utf-8")


def parse_table(page_html):
    parser = TradingTableParser()
    parser.feed(page_html)
    return parser.rows


def main():
    margins = {row["code"]: row for row in parse_table(fetch_html(MARGIN_URL))}
    fees = {row["code"]: row for row in parse_table(fetch_html(FEES_URL))}
    if not margins or set(margins) != set(fees):
        raise ValueError("MXV margin and fee product lists do not match or are empty")
    if set(margins) != set(USD_PER_PRICE):
        missing = sorted(set(margins) - set(USD_PER_PRICE))
        obsolete = sorted(set(USD_PER_PRICE) - set(margins))
        raise ValueError(f"Update USD_PER_PRICE before publishing. Missing={missing}; obsolete={obsolete}")

    records = []
    for code, margin in margins.items():
        fee = fees[code]
        if margin["exchange"] != fee["exchange"] or margin["name"] != fee["name"]:
            raise ValueError(f"MXV margin/fee details differ for {code}")
        mxv_margin_vnd = int(margin["margin"].replace(".", ""))
        records.append({
            "exchange": margin["exchange"],
            "code": code,
            "name": margin["name"],
            "group": margin["group"],
            "mxvInitialMarginVnd": mxv_margin_vnd,
            "requiredMarginVnd": (mxv_margin_vnd * 12 + 5) // 10,
            "feeVnd": int(fee["fee"].replace(".", "")),
            "usdPerPrice": USD_PER_PRICE[code],
        })

    exchange_rank = {exchange: index for index, exchange in enumerate(EXCHANGE_ORDER)}
    records.sort(key=lambda row: (exchange_rank[row["exchange"]], row["code"]))
    sources = {"margins": MARGIN_URL, "fees": FEES_URL}
    if OUTPUT_PATH.exists():
        existing_text = OUTPUT_PATH.read_text(encoding="utf-8")
        existing_match = re.search(r"window\.MXV_TRADING_INFO = (.*);\s*$", existing_text, re.S)
        if existing_match:
            existing_payload = json.loads(existing_match.group(1))
            if existing_payload.get("sources") == sources and existing_payload.get("items") == records:
                print("MXV trading information is unchanged")
                return

    payload = {
        "updatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "sources": sources,
        "contractSpecsSource": f"{BASE_URL}/vi/san-pham/chi-tiet/{{code}}",
        "exchanges": EXCHANGE_ORDER,
        "items": records,
    }
    output = "window.MXV_TRADING_INFO = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n"
    if OUTPUT_PATH.exists() and OUTPUT_PATH.read_text(encoding="utf-8") == output:
        print("MXV trading information is unchanged")
        return
    OUTPUT_PATH.write_text(output, encoding="utf-8")
    print(f"Updated {len(records)} MXV Futures products")
    print(f"ZWA: {next(row['usdPerPrice'] for row in records if row['code'] == 'ZWA')} USD/price")
    print(f"ZLE: {next(row['usdPerPrice'] for row in records if row['code'] == 'ZLE')} USD/price")


if __name__ == "__main__":
    main()