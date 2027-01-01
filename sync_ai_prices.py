"""Cập nhật giá, biểu đồ, hỗ trợ/kháng cự và xu hướng cho mục "Nhận định từ ATB Commodity".

Chỉ ghi data/ai-prices.js. Phần chữ trong data/ai-analysis.js do tác vụ hẹn giờ "nhan-dinh-atb" viết, script không đụng tới.
Một mã lỗi thì dừng và không ghi gì, website giữ nguyên số liệu cũ kèm ngày cũ.
"""
import json
import time
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.request import Request, urlopen


OUTPUT_PATH = Path(__file__).parent / "data" / "ai-prices.js"
MONTH_CODES = "FGHJKMNQUVXZ"
CHART_BARS = 40
# mã: (gốc Yahoo, sàn, các tháng kỳ hạn thanh khoản cao).
# Bạc Micro và Đồng Micro dùng giá hợp đồng chuẩn SI, HG: cùng mức giá, khác độ lớn hợp đồng.
PRODUCTS = {
    "SI": ("SI", "CMX", "HKNUZ"),
    "HG": ("HG", "CMX", "HKNUZ"),
    "PL": ("PL", "NYM", "FJNV"),
    "ZC": ("ZC", "CBT", "HKNUZ"),
    "ZS": ("ZS", "CBT", "FHKNX"),
    "ZM": ("ZM", "CBT", "FHKNZ"),
    "ZL": ("ZL", "CBT", "FHKNZ"),
    "ZW": ("ZW", "CBT", "HKNUZ"),
    "SB": ("SB", "NYB", "HKNV"),
    "CT": ("CT", "NYB", "HKNZ"),
}


def pick_contract(months, today):
    """Kỳ hạn gần nhất; chuyển kỳ hạn từ ngày 15 của tháng trước tháng đáo hạn."""
    for offset in range(1, 25):
        year, month = divmod(today.year * 12 + today.month - 1 + offset, 12)
        if offset == 1 and today.day >= 15:
            continue
        code = MONTH_CODES[month]
        if code in months:
            return code, month + 1, year
    raise ValueError(f"Không tìm được kỳ hạn cho {months}")


def fetch(symbol):
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{symbol}?range=6mo&interval=1d"
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=30) as response:
                return json.load(response)["chart"]["result"][0]
        except Exception:
            if attempt == 2:
                raise
            time.sleep(5 * (attempt + 1))


def completed_bars(result, now):
    """Bỏ phiên chưa đóng: phiên ngày D kết thúc lúc 17:00 giờ New York (Yahoo dùng giờ này cho mọi sàn)."""
    zone = timezone(timedelta(seconds=result["meta"]["gmtoffset"]))
    local = now.astimezone(zone)
    last_day = local.date() if local.hour >= 17 else local.date() - timedelta(days=1)
    quote = result["indicators"]["quote"][0]
    bars = []
    for stamp, *prices, volume in zip(result["timestamp"], *(quote[key] for key in ("open", "high", "low", "close", "volume"))):
        # +6 giờ: giữ đúng ngày khi đổi giờ mùa hè, và tính phiên tối (mở từ 18:00) sang ngày kế tiếp.
        day = (datetime.fromtimestamp(stamp, zone) + timedelta(hours=6)).date()
        if day > last_day or None in prices:
            continue
        open_, high, low, close = (round(price, 4) for price in prices)
        # Yahoo đôi khi trả giá mở/đóng nằm ngoài biên độ phiên.
        high, low = max(high, close), min(low, close)
        bars.append([day.isoformat(), min(max(open_, low), high), high, low, close, volume or 0])
    return bars


def summarize(bars):
    closes = [bar[4] for bar in bars]
    # Yahoo thường để khối lượng phiên mới nhất bằng 0, nên bỏ số 0 và lấy trung bình 20 phiên.
    volumes = [bar[5] for bar in bars[-20:] if bar[5]]
    close, sma20, sma50 = closes[-1], sum(closes[-20:]) / 20, sum(closes[-50:]) / 50
    trend = "Tăng" if close > max(sma20, sma50) else "Giảm" if close < min(sma20, sma50) else "Trung tính"
    return {
        "date": bars[-1][0],
        "trend": trend,
        "close": close,
        "change": round((close / closes[-2] - 1) * 100, 2),
        "sma20": round(sma20, 4),
        "sma50": round(sma50, 4),
        "support": min(bar[3] for bar in bars[-20:]),
        "resistance": max(bar[2] for bar in bars[-20:]),
        "volume": round(sum(volumes) / len(volumes)) if volumes else None,
        "bars": [bar[:5] for bar in bars[-CHART_BARS:]],
    }


def build(now):
    items = {}
    for key, (root, exchange, months) in PRODUCTS.items():
        code, month, year = pick_contract(months, now.date())
        symbol = f"{root}{code}{year % 100:02d}.{exchange}"
        bars = completed_bars(fetch(symbol), now)
        if len(bars) < 50:
            raise ValueError(f"{symbol}: chỉ có {len(bars)} phiên, cần ít nhất 50")
        if min(bar[3] for bar in bars[-50:]) <= 0:
            raise ValueError(f"{symbol}: có giá không hợp lệ")
        if now.date() - date.fromisoformat(bars[-1][0]) > timedelta(days=7):
            raise ValueError(f"{symbol}: phiên mới nhất là {bars[-1][0]}, quá cũ")
        items[key] = {"contract": f"{month}/{year}", "source": symbol, **summarize(bars)}
        print(symbol, items[key]["date"], items[key]["close"], items[key]["trend"])
    return items


def write(items):
    lines = [f"  {json.dumps(key)}: {json.dumps(item, ensure_ascii=False)}" for key, item in items.items()]
    OUTPUT_PATH.write_text(
        "// File tự sinh bởi sync_ai_prices.py, không sửa tay.\nwindow.AI_PRICES = {\n" + ",\n".join(lines) + "\n};\n",
        encoding="utf-8", newline="\n",
    )


if __name__ == "__main__":
    write(build(datetime.now(timezone.utc)))
