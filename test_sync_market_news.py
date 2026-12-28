import unittest

from sync_market_news import parse


class ParseTest(unittest.TestCase):
    def test_reads_items_and_drops_foreign_urls(self):
        feed = """<rss><channel>
          <item><title>Vàng &amp; bạc</title><link>https://commodities.vn/a/</link><pubDate>Mon, 28 Dec 2026 18:30:00 +0000</pubDate>
            <category>Breaking News</category><category>Kim loại</category>
            <description><![CDATA[<img width="1" src="https://media.commodities.vn/a.jpg" />Nội dung]]></description></item>
          <item><title>B</title><link>https://commodities.vn/b/</link><pubDate>Mon, 28 Dec 2026 01:00:00 +0000</pubDate>
            <description><![CDATA[<img src="https://evil.example/b.jpg" />]]></description></item>
          <item><title>C</title><link>javascript:alert(1)</link><pubDate>Mon, 28 Dec 2026 01:00:00 +0000</pubDate></item>
        </channel></rss>"""
        self.assertEqual(parse(feed), [
            {"title": "Vàng & bạc", "date": "2026-12-29", "category": "Kim loại", "url": "https://commodities.vn/a/", "image": "https://media.commodities.vn/a.jpg"},
            {"title": "B", "date": "2026-12-28", "category": "Tin thị trường", "url": "https://commodities.vn/b/", "image": ""},
        ])


if __name__ == "__main__":
    unittest.main()
