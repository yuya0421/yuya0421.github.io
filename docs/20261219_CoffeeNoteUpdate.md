# コーヒーノートを新しい版に更新

## 概要
`coffee-note/` のアプリを、ユーザーが `coffee-note-artifact/` に置いた新しい版に入れ替えた。
デザインが変わったので、トップページの紹介カードのスクリーンショット・色・共有用画像も作り直した。

## 背景
コーヒーノートのアーティファクト版が更新された（`docs/20261213_CoffeeNote.md` で公開した版の次）。主な変化：
- 配色：エスプレッソ色の帯＋チェリーの赤 → 白地（#FAFBFE）＋紺の文字（#1E2A44）＋空色（#44A8F4）のアクセント
- 「相談」タブ（記録をもとにClaudeに質問できる）を追加

今回受け取ったのはアーティファクト版（Claudeのデータベースと相談機能を使う版）。
claude.ai の外で開くと記録はブラウザ（localStorage）に保存される作りなので、そのまま GitHub Pages で使える。

## 実装内容
### アプリ（`coffee-note/`）
- `index.html` を新しい版に入れ替え。公開前に中身を確認した：個人情報・記録データ・APIキーは含まれていない。
  外部への通信は Google Fonts と同じフォルダの `world.json` だけ。Claude関連の処理は claude.ai の中でだけ動く
- 前回と同じ追加を付け直した：トップへ戻るリンク「◀ 丁寧な生活」（新しい明るいヘッダーに合わせて文字色を変更）、説明文とOGP
- 「相談」タブは claude.ai の外では使えないため、`window.claude` がないときはタブを隠す小さなスクリプトを末尾に追加
  （`#chat` で開かれたときは「記録」タブに切り替える）
- `LICENSE`：ユーザーの指示で、受け取ったまま（`YOUR NAME`）にした
- `README.md`：「できること」に、相談タブが claude.ai 上だけの機能であることを追記
- `world.json`・`tools/` は前の版と同じ内容だったので変更なし

### スクリーンショットと共有用画像（`coffee-note/img/`）
- `shot-notes.webp`・`shot-map.webp`・`shot-level.webp` を新しいデザインで撮り直した（撮影用のコピーにだけ見本の記録10件を入れた）
- `og.png` を新しい配色（白地・紺・空色の縦線）で作り直した

### トップページ
- `style.css`：`.coffee` の色を、紺の背景＋淡い空色のスクショ背景＋空色のボタンに変更。タイトルにアプリと同じ空色の縦線を付けた
- `index.html`：地図のスクショの説明（alt）を新しい色に合わせて修正。`style.css` の `?v=` を `20261219` に更新

### そのほか
- `.gitignore` に `coffee-note-artifact/` を追加（更新版の受け取り場所。公開用は `coffee-note/` にコピーする）

## 変更ファイル一覧
- `coffee-note/index.html`・`LICENSE`・`README.md`（変更）
- `coffee-note/img/shot-notes.webp`・`shot-map.webp`・`shot-level.webp`・`og.png`（変更）
- `index.html`・`style.css`・`.gitignore`（変更）
- `docs/20261219_CoffeeNoteUpdate.md`（本ファイル）

## 動作確認方法
- `…/coffee-note/` を開き、新しいデザインで表示され、下のタブに「相談」が出ないことを確認
- 記録の追加・地図の表示ができ、「◀ 丁寧な生活」でトップに戻れることを確認
- トップページのコーヒーノートのカードが紺と空色で表示されることを確認

## 対応コミット
このファイルは、上記コード変更と同じコミットに含めてコミットしている。
