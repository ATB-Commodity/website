"""Lấy các video công khai trong playlist YouTube của ATB vào data/youtube-videos.js."""
import json
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.request import Request, urlopen


PLAYLIST_ID = "PLOZ9c4bP4Vsc"
# shortcut: RSS của YouTube chỉ trả tối đa 15 video, chuyển sang YouTube Data API nếu playlist dài hơn.
FEED_URL = f"https://www.youtube.com/feeds/videos.xml?playlist_id={PLAYLIST_ID}"
OUTPUT_PATH = Path(__file__).parent / "data" / "youtube-videos.js"
NS = {"atom": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}


def parse(feed):
    # Chuỗi bài hướng dẫn: xếp video đăng trước lên trước (#1, #2, ...).
    entries = sorted(ET.fromstring(feed).findall("atom:entry", NS), key=lambda e: e.findtext("atom:published", namespaces=NS))
    return [
        {"id": entry.findtext("yt:videoId", namespaces=NS), "title": entry.findtext("atom:title", namespaces=NS)}
        for entry in entries
    ]


if __name__ == "__main__":
    with urlopen(Request(FEED_URL, headers={"User-Agent": "Mozilla/5.0"}), timeout=30) as response:
        videos = parse(response.read())
    if not videos:
        raise SystemExit("Playlist không trả về video nào, giữ nguyên dữ liệu cũ.")
    OUTPUT_PATH.write_text(
        "// File tự sinh bởi sync_youtube.py, không sửa tay.\nwindow.YOUTUBE_VIDEOS = "
        + json.dumps(videos, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8", newline="\n",
    )
    print(f"{len(videos)} video")
