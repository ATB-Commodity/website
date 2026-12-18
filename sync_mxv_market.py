import html
import json
import re
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen


BASE_URL = "https://mxv.com.vn"
SOURCE_URL = "https://mxv.com.vn/vi/tin-tuc?tab=market"
OUTPUT_PATH = Path(__file__).parent / "data" / "mxv-market-news.js"
MAX_ARTICLES = 5


class ScriptCollector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_script = False
        self.current_script = []
        self.scripts = []

    def handle_starttag(self, tag, attrs):
        if tag == "script":
            self.in_script = True
            self.current_script = []

    def handle_endtag(self, tag):
        if tag == "script" and self.in_script:
            self.scripts.append("".join(self.current_script))
            self.in_script = False

    def handle_data(self, data):
        if self.in_script:
            self.current_script.append(data)


def get_page():
    request = Request(SOURCE_URL, headers={"User-Agent": "ATB-MXV-Market-Sync/1.0"})
    with urlopen(request, timeout=30) as response:
        return response.read().decode("utf-8")


def extract_articles(page_html):
    collector = ScriptCollector()
    collector.feed(page_html)
    decoder = json.JSONDecoder()

    for script in collector.scripts:
        if '"categoryKey"' not in script and "categoryKey" not in script:
            continue

        normalized = re.sub(r"\\+\"", '"', html.unescape(script))
        for match in re.finditer(r'"items"\s*:\s*\[', normalized):
            try:
                records, _ = decoder.raw_decode(normalized, match.end() - 1)
            except json.JSONDecodeError:
                continue

            if not isinstance(records, list):
                continue

            articles = []
            for record in records:
                if not isinstance(record, dict) or record.get("categoryKey") is None:
                    continue
                if record.get("stream") != "market" or record.get("status") != "PUBLISHED":
                    continue

                article_url = urljoin(BASE_URL, f"/vi/tin-tuc/{record.get('slug', '')}")
                image_url = urljoin(BASE_URL, record.get("image", ""))
                if urlparse(article_url).hostname != "mxv.com.vn":
                    continue
                if urlparse(image_url).hostname != "mxv.com.vn":
                    image_url = ""

                articles.append({
                    "title": record.get("title", ""),
                    "date": record.get("date", ""),
                    "category": record.get("category", "Tin thị trường"),
                    "url": article_url,
                    "image": image_url,
                })

            if articles:
                articles.sort(key=lambda item: item["date"], reverse=True)
                return articles[:MAX_ARTICLES]

    raise ValueError("No published MXV market articles found")


def main():
    articles = extract_articles(get_page())
    if len(articles) != MAX_ARTICLES:
        raise ValueError(f"Expected {MAX_ARTICLES} articles, found {len(articles)}")

    if OUTPUT_PATH.exists():
        existing_text = OUTPUT_PATH.read_text(encoding="utf-8")
        existing_match = re.search(r"window\.MXV_MARKET_NEWS = (.*);\s*$", existing_text, re.S)
        if existing_match:
            existing_payload = json.loads(existing_match.group(1))
            if existing_payload.get("source") == SOURCE_URL and existing_payload.get("articles") == articles:
                print("MXV market news is unchanged")
                return

    payload = {
        "updatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "source": SOURCE_URL,
        "articles": articles,
    }
    OUTPUT_PATH.write_text(
        "window.MXV_MARKET_NEWS = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"Updated {len(articles)} MXV market articles")
    for article in articles:
        print(f"{article['date']} | {article['category']} | {article['title']} | {article['url']}")


if __name__ == "__main__":
    main()