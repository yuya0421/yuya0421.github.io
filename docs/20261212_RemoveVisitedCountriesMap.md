# 訪問国マップの削除

## 概要
トップページの「行ったことのある国」カード（インタラクティブ世界地図）を削除した。
`docs/20260717_VisitedCountriesMap.md` で追加した機能を取り除く変更。

## 背景
ユーザーの判断で、ホームページから世界地図は不要になった。

## 実装内容
- `index.html`：「行ったことのある国」カード（`<section class="card travel-card">`、地図SVGを含む）と、
  `travel-data.js` / `travel.js` の `<script>` 読み込みを削除
- `style.css`：世界地図・国別写真ページ用のスタイル一式を削除
  （`.travel-card`、`#world-map`、`#country-view`、`.photo-grid` など。地図用に入れていた `body { overflow-x: hidden; }` も削除）
- `travel.js`・`travel-data.js`・`assets/world-map.svg` を削除（`assets/` は空になったためフォルダごとなくなった）

## 変更ファイル一覧
- `index.html`（変更）
- `style.css`（変更）
- `travel.js`・`travel-data.js`・`assets/world-map.svg`（削除）
- `docs/20261212_RemoveVisitedCountriesMap.md`（本ファイル）

## 動作確認方法
- トップページで「興味のあること」の次に「作ったもの」カードが表示され、地図がないことを確認
- ブラウザの開発者ツールのコンソールに、存在しないファイルの読み込みエラーが出ていないことを確認

## 対応コミット
このファイルは、上記コード変更と同じコミットに含めてコミットしている。
