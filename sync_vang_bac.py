"""Lấy giá vàng, giá bạc từ API Nhịp Số cho khung trang chủ và trang gia-vang-bac.html.

Ghi data/vang-bac/gold.json, silver.json (giá hiện tại, mỗi lần chạy) và data/vang-bac/lich-su/<id>.json (1 năm, mỗi ngày một lần).
Cần biến môi trường NHIPSO_SECRET_KEY (GitHub: Settings > Secrets and variables > Actions). Không ghi khóa vào file nào.
Hạn mức gói Free: 10.000 lượt/tháng, 60 lượt/phút. Lịch hiện tại tốn khoảng 2.200 lượt/tháng.
"""
import json
import os
import re
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from statistics import median
from urllib.request import Request, urlopen


ROOT = Path(__file__).parent / "data" / "vang-bac"
API = "https://api.nhipso.vn/v1"
# Thương hiệu hiện trên web; đổi thì sửa cả METALS trong assets/vang-bac.js.
BRANDS = {
    "gold": ["SJC", "DOJI", "BTMC", "BTMH", "KITCO"],
    "silver": ["PHUQUY", "DOJI", "BTMC", "BTMH", "KITCO"],
}


def fetch(path, key):
    request = Request(API + path, headers={"x-api-key": key, "User-Agent": "Mozilla/5.0"})
    for attempt in range(3):
        try:
            with urlopen(request, timeout=30) as response:
                return json.load(response)["data"]
        except Exception:
            if attempt == 2:
                raise
            time.sleep(5 * (attempt + 1))


def price(value):
    return value if isinstance(value, (int, float)) and value > 0 else 0


def clean_types(rows, brands):
    """Giữ các trường web cần, xếp theo thứ tự thương hiệu."""
    types = [{
        "id": row["id"], "name": row["name"], "code": row["source"]["code"], "brand": row["source"]["name"],
        "unit": row["source"]["unitLabel"], "buy": price(row["buy"]), "sell": price(row["sell"]),
        "change": row["sellChange"] or 0, "updatedAt": row["updatedAt"],
    } for row in rows if row["source"]["code"] in brands and re.fullmatch(r"\d+", row["id"])]
    missing = set(brands) - {item["code"] for item in types}
    if missing:
        raise ValueError(f"thiếu thương hiệu {sorted(missing)}")
    return sorted(types, key=lambda item: brands.index(item["code"]))


def clean_history(rows):
    """[ngày, mua, bán]; bỏ ngày thiếu giá và ngày nguồn ghi sai đơn vị (ví dụ 2.151 thay vì 2.151.000)."""
    days = [[row["date"], row["buy"], row["sell"]] for row in rows if price(row.get("buy")) and price(row.get("sell"))]
    if not days:
        return []
    middle = median(day[2] for day in days)
    return [day for day in days if all(middle / 5 < value < middle * 5 for value in day[1:])]


def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")


def with_today(history, item, today):
    """Điểm cuối luôn là giá hiện tại. Nhờ vậy file có ngày hôm nay, và lần chạy sau không gọi lại lịch sử."""
    return [day for day in history if day[0] < today] + [[today, item["buy"], item["sell"]]]


def main(key, today):
    for metal, brands in BRANDS.items():
        types = clean_types(fetch(f"/{metal}/types?pageSize=100", key), brands)
        write(ROOT / f"{metal}.json", types)
        for item in types:
            path = ROOT / "lich-su" / f"{item['id']}.json"
            if not item["buy"] or not item["sell"]:
                continue
            history = json.loads(path.read_text(encoding="utf-8")) if path.exists() else []
            if not history or history[-1][0] < today:
                time.sleep(1.1)  # giới hạn 60 lượt/phút
                history = clean_history(fetch(f"/{metal}/history?range=1y&type={item['id']}", key))
            write(path, with_today(history, item, today))
        print(metal, len(types))


if __name__ == "__main__":
    secret = os.environ.get("NHIPSO_SECRET_KEY")
    if not secret:
        raise SystemExit(print("Chua co NHIPSO_SECRET_KEY, bo qua."))
    main(secret, datetime.now(timezone(timedelta(hours=7))).date().isoformat())
