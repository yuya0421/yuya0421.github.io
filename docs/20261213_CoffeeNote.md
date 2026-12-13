# コーヒーノートをホームページで公開

## 概要
飲んだコーヒーを記録するWebアプリ「コーヒーノート」を `coffee-note/` に置いて公開し、
トップページの「作ったもの」に紹介カードを追加した。公開URLは `…/yuya0421.github.op/coffee-note/`。

## 背景
claude.ai のアーティファクトとして作ったアプリを、GitHub Pages でも使えるようにしたい。
手元の `アーティファクト/` フォルダには2つの版がある。
- `coffee-note-artifact`：Claudeのデータベースと相談機能を使う版（claude.ai 上で使う）
- `coffee-note-github`：ブラウザだけで動く版（記録は localStorage に保存）

公開には GitHub 用の版を使った。社労士ドリップクエストと同じく、新しいリポジトリは作らずホームページの中に置いた。

## 実装内容
### アプリ（`coffee-note/`）
- `アーティファクト/coffee-note-github/coffee-note-github/` の中身をそのままコピー
  （`index.html`・`world.json`・`tools/`・`package.json`・`README.md`・`LICENSE`・`.gitignore`）
- 公開前に中身を確認した：個人情報・記録データ・APIキーは含まれていない。
  外部への通信は Google Fonts と同じフォルダの `world.json` の読み込みだけ
- `LICENSE` の著作者名を `YOUR NAME` から `yuya0421` に修正
- `index.html` に追加：
  - ヘッダー左上に、トップページへ戻るリンク「◀ 丁寧な生活」
  - 説明文と、SNSで共有したときのカード表示（OGP）。共有用画像は `coffee-note/img/og.png`
- `coffee-note/.gitignore` で、書き出した記録（`coffee-notes-*.json`・`*.csv`）と `node_modules/` を除外している

### スクリーンショット（`coffee-note/img/`）
- `shot-notes.webp`・`shot-map.webp`・`shot-level.webp`（各480×864）と `og.png`（1200×630）
- ヘッドレスChromeで撮影。画面が空にならないよう、撮影用のコピーにだけ見本の記録10件を入れた
  （公開するファイルには見本の記録は入っていない）

### トップページ
- `index.html`：「作ったもの」に、ゲームと同じ形の紹介カード（スクショ3枚・紹介文・特徴タグ・「つかってみる」ボタン）を追加
- `style.css`：`.coffee` でカードの色をアプリに合わせた（エスプレッソ色＋チェリーの赤）。`?v=` を `20261213b` に更新

### そのほか
- `.gitignore` に `アーティファクト/` を追加（アーティファクト版を誤って公開しないため）

## 注意点（GitHub Pages 版の制限）
- 記録はそのブラウザの中だけに保存される。スマホとPCで共有されない
  → アプリの「ノート」→「記録を書き出す／読み込む」で移す
- Claudeへの相談タブはない（アーティファクト版だけの機能）

## 変更ファイル一覧
- `coffee-note/` 一式（新規）
- `coffee-note/img/shot-notes.webp`・`shot-map.webp`・`shot-level.webp`・`og.png`（新規）
- `index.html`（変更）
- `style.css`（変更）
- `.gitignore`（変更）
- `docs/20261213_CoffeeNote.md`（本ファイル）

## 動作確認方法
- `…/coffee-note/` を開き、記録の追加・地図の表示ができることを確認
- 左上の「◀ 丁寧な生活」でトップに戻れることを確認
- トップページの「作ったもの」にコーヒーノートのカードが表示され、クリックでアプリが開くことを確認

## 対応コミット
このファイルは、上記コード変更と同じコミットに含めてコミットしている。
