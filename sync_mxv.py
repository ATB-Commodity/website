import html
import json
import re
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen


BASE_URL = "https://mxv.com.vn"
SOURCES = {
    "ky-quy": "https://mxv.com.vn/vi/van-ban-dieu-hanh?cat=ky-quy",
    "lich-nghi": "https://mxv.com.vn/vi/van-ban-dieu-hanh?cat=lich-nghi",
}
OUTPUT_PATH = Path(__file__).parent / "data" / "mxv-documents.js"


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


def get_page(url):
    request = Request(url, headers={"User-Agent": "ATB-MXV-Notice-Sync/1.0"})
    with urlopen(request, timeout=30) as response:
        return response.read().decode("utf-8")


def extract_records(page_html, category):
    collector = ScriptCollector()
    collector.feed(page_html)
    decoder = json.JSONDecoder()

    for script in collector.scripts:
        if "fileUrl" not in script:
            continue

        normalized = re.sub(r"\\+\"", '"', html.unescape(script))
        for match in re.finditer(r'"items"\s*:\s*\[', normalized):
            try:
                records, _ = decoder.raw_decode(normalized, match.end() - 1)
            except json.JSONDecodeError:
                continue

            if not isinstance(records, list) or not records:
                continue

            valid_records = []
            for record in records:
                if not isinstance(record, dict) or not record.get("number"):
                    continue
                if category not in record.get("categories", []):
                    continue

                source_url = urljoin(BASE_URL, record.get("fileUrl", ""))
                parsed_url = urlparse(source_url)
                if parsed_url.hostname != "mxv.com.vn" or not parsed_url.path.lower().endswith(".pdf"):
                    continue

                valid_records.append({
                    "id": record.get("id", ""),
                    "category": category,
                    "number": record["number"],
                    "title": record.get("title", ""),
                    "date": record.get("date", ""),
                    "summary": record.get("summary", ""),
                    "url": source_url,
                })

            if valid_records:
                return valid_records

    raise ValueError(f"No MXV documents found for category: {category}")


def main():
    documents = []
    for category, source_url in SOURCES.items():
        records = extract_records(get_page(source_url), category)
        documents.extend(records)

    documents.sort(key=lambda item: (item["date"], item["number"]), reverse=True)
    sources = SOURCES
    if OUTPUT_PATH.exists():
        existing_text = OUTPUT_PATH.read_text(encoding="utf-8")
        existing_match = re.search(r"window\.MXV_DOCUMENTS = (.*);\s*$", existing_text, re.S)
        if existing_match:
            existing_payload = json.loads(existing_match.group(1))
            if existing_payload.get("sources") == sources and existing_payload.get("documents") == documents:
                print("MXV notices are unchanged")
                return

    payload = {
        "updatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "sources": sources,
        "documents": documents,
    }
    OUTPUT_PATH.write_text(
        "window.MXV_DOCUMENTS = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"Updated {len(documents)} MXV notices in {OUTPUT_PATH}")


if __name__ == "__main__":
    main()