import unittest

from sync_youtube import parse


class ParseTest(unittest.TestCase):
    def test_keeps_order_and_decodes_titles(self):
        feed = """<feed xmlns="http://www.w3.org/2005/Atom" xmlns:yt="http://www.youtube.com/xml/schemas/2015">
          <title>Playlist</title>
          <entry><yt:videoId>a1</yt:videoId><title>Lãi &amp; lỗ</title></entry>
          <entry><yt:videoId>b2</yt:videoId><title>Bài 2</title></entry></feed>"""
        self.assertEqual(parse(feed), [{"id": "a1", "title": "Lãi & lỗ"}, {"id": "b2", "title": "Bài 2"}])


if __name__ == "__main__":
    unittest.main()
