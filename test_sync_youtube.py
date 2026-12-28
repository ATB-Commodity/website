import unittest

from sync_youtube import parse


class ParseTest(unittest.TestCase):
    def test_orders_oldest_first_and_decodes_titles(self):
        feed = """<feed xmlns="http://www.w3.org/2005/Atom" xmlns:yt="http://www.youtube.com/xml/schemas/2015">
          <title>Playlist</title>
          <entry><yt:videoId>b2</yt:videoId><title>Bài 2</title><published>2026-12-28T05:00:37+00:00</published></entry>
          <entry><yt:videoId>a1</yt:videoId><title>Lãi &amp; lỗ</title><published>2026-12-27T07:56:19+00:00</published></entry></feed>"""
        self.assertEqual(parse(feed), [{"id": "a1", "title": "Lãi & lỗ"}, {"id": "b2", "title": "Bài 2"}])


if __name__ == "__main__":
    unittest.main()
