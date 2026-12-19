# リポジトリ名を yuya0421.github.io に変更（公開URLの短縮）

## 概要
リポジトリ名を `yuya0421.github.op` から `yuya0421.github.io` に変え、公開URLを短くした。

| | 変更前 | 変更後 |
|---|---|---|
| トップ | `https://yuya0421.github.io/yuya0421.github.op/` | `https://yuya0421.github.io/` |
| ゲーム | `…/yuya0421.github.op/sharoushi-quest/` | `https://yuya0421.github.io/sharoushi-quest/` |
| コーヒーノート | `…/yuya0421.github.op/coffee-note/` | `https://yuya0421.github.io/coffee-note/` |

## 背景
- リポジトリ名を「ユーザー名.github.io」にすると、GitHub Pages の「ユーザーサイト」として扱われ、URLからリポジトリ名の部分が消える
- 元の名前 `yuya0421.github.op` は作成時の打ち間違い（`.io` → `.op`）と思われる
- ドメイン（`yuya0421.github.io`）は変わらないので、ブラウザに保存されたコーヒーノートの記録やゲームの進み具合はそのまま残る
  （独自ドメインに移すと保存場所が変わって見えなくなるため、今回は見送った）

## 作業
- GitHub上でのリポジトリ名の変更（Settings → General → Repository name）は、ユーザーが行った
- コード側：URLを完全な形で書いている共有用の設定（`og:url`・`og:image`）を新しいURLに書き換えた
  - `index.html`・`sharoushi-quest/index.html`・`coffee-note/index.html`
- サイト内のリンクはすべて相対パス（`sharoushi-quest/`・`../` など）なので変更不要
- アクセスカウンタの `page_id`（`yuya0421.yuya0421-homepage`）はURLではなく識別名なので変更しない（変えると数がリセットされる）
- `README.md` に公開URLを追記
- 手元のGitの送り先（remote）を新しいリポジトリのURLに変更

## 注意
- GitHub Pages は、リポジトリ名を変えても古いURLから新しいURLへ転送しない。古いURL（`…/yuya0421.github.op/`）を共有していた場合は、新しいURLを伝え直す
- SNSは共有カードの情報をしばらく覚えているので、新しいURLのカードが出るまで時間がかかることがある
- `docs/` の過去の説明ファイルに書かれた古いURLは、当時の記録としてそのまま残している

## 変更ファイル一覧
- `index.html`・`sharoushi-quest/index.html`・`coffee-note/index.html`（変更）
- `README.md`（変更）
- `docs/20261219_RenameRepoToUserSite.md`（本ファイル）

## 動作確認方法
- `https://yuya0421.github.io/`・`/sharoushi-quest/`・`/coffee-note/` が開くことを確認
- 各ページのHTMLの `og:url`・`og:image` が新しいURLになっていることを確認

## 対応コミット
このファイルは、上記コード変更と同じコミットに含めてコミットしている。
