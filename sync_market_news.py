"""Lấy tiêu đề, ngày, ảnh và link tin mới từ RSS của Commodities.vn vào data/market-news.js."""
import json
import re
import xml.etree.ElementTree as ET
from datetime import timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import Request, urlopen


FEED_URL = "https://commodities.vn/c/breaking-news/feed/"
OUTPUT_PATH = Path(__file__).parent / "data" / "market-news.js"
MAX_ARTICLES = 9
MAX_PAGES = 3  # RSS chỉ trả 6 bài mỗi trang
VIETNAM = timezone(timedelta(hours=7))


def on_site(url, host):
    parts = urlparse(url)
    return parts.scheme == "https" and parts.hostname == host


def parse(feed):
    articles = []
    for item in ET.fromstring(feed).iter("item"):
        url = item.findtext("link", "").strip()
        if not on_site(url, "commodities.vn"):
            continue
        image = re.search(r'<img[^>]*\bsrc="([^"]+)"', item.findtext("description", ""))
        image = image.group(1) if image and on_site(image.group(1), "media.commodities.vn") else ""
        categories = [c.text for c in item.findall("category") if c.text and c.text != "Breaking News"]
        articles.append({
            "title": item.findtext("title", "").strip(),
            "date": parsedate_to_datetime(item.findtext("pubDate")).astimezone(VIETNAM).date().isoformat(),
            "category": categories[0] if categories else "Tin thị trường",
            "url": url,
            "image": image,
        })
    return articles


if __name__ == "__main__":
    found = {}  # theo url: bài mới đăng giữa hai lần tải có thể đẩy bài cũ sang trang sau
    for page in range(1, MAX_PAGES + 1):
        with urlopen(Request(f"{FEED_URL}?paged={page}", headers={"User-Agent": "Mozilla/5.0"}), timeout=30) as response:
            for article in parse(response.read()):
                found.setdefault(article["url"], article)
        if len(found) >= MAX_ARTICLES:
            break
    articles = list(found.values())[:MAX_ARTICLES]
    if not articles:
        raise SystemExit("RSS không trả về bài nào, giữ nguyên dữ liệu cũ.")
    OUTPUT_PATH.write_text(
        "// File tự sinh bởi sync_market_news.py, không sửa tay.\nwindow.MARKET_NEWS = "
        + json.dumps(articles, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8", newline="\n",
    )
    print(f"{len(articles)} bài")
