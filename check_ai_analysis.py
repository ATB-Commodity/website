"""Chặn đăng data/ai-analysis.js nếu bản tự động viết sai cấu trúc. Chạy: python check_ai_analysis.py"""
import json
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlparse


PATH = Path(__file__).parent / "data" / "ai-analysis.js"
# Đổi danh mục hàng hóa trên web thì sửa ở đây.
NAMES = ["Bạc Micro", "Đồng Micro", "Bạch Kim", "Ngô", "Đậu Tương", "Khô Đậu Tương", "Dầu Đậu Tương", "Lúa Mỳ",
         "Robusta", "Đường 11", "Cotton"]


def load(text):
    return json.loads(text.split("window.AI_ANALYSIS =", 1)[1].strip().removesuffix(";"))


def errors(data, today):
    found = []
    if data["date"] != today.isoformat():
        found.append(f"date phải là {today}, đang là {data['date']}")
    if [item["name"] for item in data["items"]] != NAMES:
        found.append("danh sách mặt hàng bị thay đổi")
    for item in data["items"]:
        name = item["name"]
        for field in ("note", "risk"):
            if not 20 <= len(item[field]) <= 260 or "<" in item[field]:
                found.append(f"{name}: {field} phải dài 20-260 ký tự và không chứa HTML")
        if not 1 <= len(item["sources"]) <= 3:
            found.append(f"{name}: cần 1-3 nguồn")
        for source in item["sources"]:
            url = urlparse(source["url"])
            if url.scheme != "https" or not url.hostname or not source["name"]:
                found.append(f"{name}: nguồn không hợp lệ {source}")
        price = item.get("manualPrice")
        if not price and not item.get("price"):
            found.append(f"{name}: thiếu giá")
        if price:
            close, averages = price["close"], (price["sma20"], price["sma50"])
            trend = "Tăng" if close > max(averages) else "Giảm" if close < min(averages) else "Trung tính"
            if price["trend"] != trend:
                found.append(f"{name}: trend phải là {trend}")
            if not 0 < price["support"] <= close <= price["resistance"]:
                found.append(f"{name}: close nằm ngoài hỗ trợ/kháng cự")
            if abs(price["change"]) > 15:
                found.append(f"{name}: change {price['change']}% bất thường")
            if date.fromisoformat(price["date"]) >= today:
                found.append(f"{name}: phiên {price['date']} chưa đóng")
    return found


if __name__ == "__main__":
    today = datetime.now(timezone(timedelta(hours=7))).date()
    problems = errors(load(PATH.read_text(encoding="utf-8")), today)
    if problems:
        raise SystemExit("KHONG DANG:\n" + "\n".join(map(ascii, problems)))
    print("OK")
