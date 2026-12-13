"""noteのRSSから新着記事を取り出して data/notes.json に保存する。

GitHub Actions（.github/workflows/update-note.yml）が毎朝これを実行し、
変更があればコミットする。トップページの note.js がこのJSONを読んで表示する。

手元で試すとき: python scripts/fetch_note.py
Python標準ライブラリだけで動く（追加のインストール不要）。
"""

import json
import os
import urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

RSS_URL = "https://note.com/chige18/rss"
OUT_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "notes.json")
MAX_ITEMS = 6  # トップページに並べる件数

# RSSの中で使われている名前空間（サムネイル画像は media:thumbnail に入っている）
NS = {"media": "http://search.yahoo.com/mrss/"}


def fetch_rss(url):
    req = urllib.request.Request(url, headers={"User-Agent": "teinei-na-seikatsu-homepage"})
    with urllib.request.urlopen(req, timeout=30) as res:
        return res.read()


def parse_items(xml_bytes):
    root = ET.fromstring(xml_bytes)
    items = []
    for item in root.findall("./channel/item")[:MAX_ITEMS]:
        pub = item.findtext("pubDate")
        items.append({
            "title": (item.findtext("title") or "").strip(),
            "url": (item.findtext("link") or "").strip(),
            # 表示用に「2026-08-11」の形にする
            "date": parsedate_to_datetime(pub).strftime("%Y-%m-%d") if pub else "",
            "thumbnail": (item.findtext("media:thumbnail", namespaces=NS) or "").strip(),
        })
    # タイトルかURLが空のものは表示できないので除く
    return [i for i in items if i["title"] and i["url"].startswith("https://note.com/")]


def main():
    items = parse_items(fetch_rss(RSS_URL))
    data = {"source": "https://note.com/chige18", "items": items}
    text = json.dumps(data, ensure_ascii=False, indent=2) + "\n"

    # 中身が変わらないときはファイルを書き換えない（Actionsが無駄なコミットをしないように）
    path = os.path.normpath(OUT_PATH)
    old = open(path, encoding="utf-8").read() if os.path.exists(path) else None
    if old == text:
        print("変更なし")
        return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    print(f"{len(items)}件を書き込みました: {path}")


if __name__ == "__main__":
    main()
