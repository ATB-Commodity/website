"""Tích lũy giá đóng cửa Robusta từ Saigon Futures để vẽ biểu đồ ở mục "Nhận định từ ATB Commodity".

Chỉ ghi data/robusta-prices.js. Lấy qua Worker của ATB (worker/sfi-prices.js).
SFI không ghi ngày phiên, nên chỉ chạy khi sàn London đã đóng và tự suy ra ngày.
"""
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.request import Request, urlopen


OUTPUT_PATH = Path(__file__).parent / "data" / "robusta-prices.js"
URL = "https://gia-hang-hoa.cskh-t4u.workers.dev/"
KEEP = 60


def session_date(now):
    """Ngày của phiên vừa đóng; None nếu sàn đang mở (09:00-17:30 London) hoặc cuối tuần."""
    utc = now.astimezone(timezone.utc)
    if 8 <= utc.hour < 18:
        return None
    day = utc.date() if utc.hour >= 18 else utc.date() - timedelta(days=1)
    return day.isoformat() if day.weekday() < 5 else None


def close_of(bar):
    return bar[4] if len(bar) == 6 else bar[1]


def merge(history, groups, day):
    """Thêm phiên `day` cho mọi kỳ hạn Robusta có trong dữ liệu. Trả về các kỳ hạn đã ghi."""
    saved = []
    rows = {row["symbol"]: row for group in groups.values() for row in group if row["symbol"].startswith("LRC")}
    for symbol, row in rows.items():
        close, volume = row["lastPrice"], row["volume"]
        if not close or close <= 0 or not volume:
            continue
        older = [bar for bar in history.get(symbol, []) if bar[0] < day]
        # Đã có nến đủ mở, cao, thấp thì không ghi đè bằng giá đóng cửa.
        if any(bar[0] == day and len(bar) == 6 for bar in history.get(symbol, [])):
            continue
        # Ngày nghỉ: SFI vẫn hiện số của phiên trước.
        if older and [close_of(older[-1]), older[-1][-1]] == [close, volume]:
            continue
        if older and abs(close / close_of(older[-1]) - 1) > 0.2:
            raise ValueError(f"{symbol}: giá {close} lệch quá 20% so với phiên {older[-1][0]}")
        history[symbol] = (older + [[day, close, volume]])[-KEEP:]
        saved.append(symbol)
    return saved


def load():
    if not OUTPUT_PATH.exists():
        return {}
    return json.loads(OUTPUT_PATH.read_text(encoding="utf-8").split("window.ROBUSTA_CLOSES =", 1)[1].strip().removesuffix(";"))


def write(history):
    lines = [f"  {json.dumps(symbol)}: {json.dumps(bars)}" for symbol, bars in sorted(history.items())]
    OUTPUT_PATH.write_text(
        "// File tự sinh bởi sync_robusta.py, không sửa tay.\n"
        "// Mỗi phiên: [ngày, giá đóng cửa, khối lượng] từ SFI Research, hoặc [ngày, mở, cao, thấp, đóng, khối lượng].\n"
        "// Nến đến 31/12/2026 do chủ website cung cấp; trước 21/12/2026 là giá của kỳ hạn trước.\n"
        "window.ROBUSTA_CLOSES = {\n" + ",\n".join(lines) + "\n};\n",
        encoding="utf-8", newline="\n",
    )


if __name__ == "__main__":
    day = session_date(datetime.now(timezone.utc))
    if not day:
        raise SystemExit(print("San dang mo hoac cuoi tuan, bo qua."))
    with urlopen(Request(URL, headers={"User-Agent": "Mozilla/5.0"}), timeout=30) as response:
        groups = json.load(response)["groups"]
    history = load()
    saved = merge(history, groups, day)
    if saved:
        write(history)
    print(day, saved or "khong co phien moi")
