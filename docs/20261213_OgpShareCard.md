# SNSで共有したときのカード表示（OGP）

## 概要
XやLINEなどにURLを貼ったとき、画像付きのカードで表示されるように、
トップページとゲームのページに OGP（Open Graph Protocol）の設定と共有用画像を追加した。

## 実装内容
### 共有用画像（1200×630のPNG）
- `img/og.png`（トップページ用）：朝のドット絵の風景に、タイトル窓（アバター＋「丁寧な生活」）
  - 紹介文は今後変えるかもしれないので画像には入れず、サイト名だけにした
- `sharoushi-quest/img/og.png`（ゲーム用）：こげ茶の背景にゲーム名・紹介文・「あそんでみる」ボタンと、
  クイズ画面・マップ画面のスクリーンショット
- どちらも、画像用のHTMLを作ってヘッダレスChromeで撮影した。SNSの多くはSVGを表示できないためPNGにしている

### `<head>` に追加したタグ
- `description`：検索結果などに出る説明文
- `og:type` / `og:site_name` / `og:title` / `og:description` / `og:url` / `og:image`（＋幅・高さ）/ `og:locale`
- `twitter:card`：`summary_large_image`（Xで大きな画像のカードにする）
- `og:image` と `og:url` は、SNS側が読みに来るため `https://yuya0421.github.io/yuya0421.github.op/...` の完全なURLで書いた

## 変更ファイル一覧
- `img/og.png`（新規）
- `sharoushi-quest/img/og.png`（新規）
- `index.html`（変更）
- `sharoushi-quest/index.html`（変更）
- `docs/20261213_OgpShareCard.md`（本ファイル）

## 動作確認方法
- 公開後、XやLINEにトップページとゲームのURLを貼り、画像付きのカードが出ることを確認
  （SNS側が古い情報を覚えていることがあり、反映まで時間がかかる場合がある）

## 対応コミット
このファイルは、上記コード変更と同じコミットに含めてコミットしている。
