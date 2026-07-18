# 訪問国インタラクティブ世界地図の実装

## 概要
世界地図を表示し、旅行で訪れたことのある国だけ色を変えてクリックできるようにした。
クリックするとその国の写真ギャラリーページ（現状は準備中プレースホルダー）に切り替わる。

## 実装内容

### 地図データ
- 出典：[flekschas/simple-world-map](https://github.com/flekschas/simple-world-map)
- ライセンス：**CC BY-SA 3.0 Unported**（著作者表示必須・商用/改変可・改変物は同一ライセンス）
  - 著作者：Al MacDonald（原作者）/ Fritz Lekschas（編集者）
- `assets/world-map.svg`：取得したSVGの参照・出典管理用の控え（ファイル先頭に出典・著作者・
  ライセンス・取得日をコメントで記載）。**このファイルは実行時には読み込まれない**
  （`fetch`/`<object>`で読み込むと `file://` で直接開いたときにCORSで壊れるため）。
- `index.html` の `#map-view` 内に、同じSVGの `<svg>...</svg>` をそのまま直接埋め込んでいる。
  **地図を更新する場合は `assets/world-map.svg` と `index.html` 内の埋め込みコピーの
  両方を書き換えること**（二重管理になっている点に注意）。
- SVGの構造：単独の国は `<path id="jp">` のように直接idを持ち、離島などがある国は
  `<g id="it">` が複数の`<path>`をまとめる形。どちらも1枚の`<g>`の直下に並んでいる。

### データ管理
- `travel-data.js`（新規）：訪問国と写真の唯一の情報源。
  ```js
  const travelData = {
    jp: { name: "日本", photos: [] },
  };
  ```
  - キーはISO 3166-1 alpha-2（小文字、地図のid属性と一致させる）
  - このオブジェクトに載っている国 = 訪問済み（一覧を二重管理しない）
  - `photos` が空配列の間は「写真は準備中です」のプレースホルダーが表示される
  - 実際の写真ができたら `{src: "画像パス", caption: "説明"}` を追加するだけでよい

### 表示切り替えロジック
- `travel.js`（新規）：
  - `#world-map` 内の国要素（`:scope > g > [id]` で、単独パスも複数パーツの国も両方拾う）を
    走査し、`travelData` に対応するキーがあれば `.visited` クラス・`role="button"`・
    `tabindex="0"`・`aria-label`・クリックおよびEnter/Spaceキーで
    `location.hash = "country=" + code` を設定するイベントを付与
  - `travelData` にあるが地図上に見つからない国コードは `console.warn`（タイプミス検知）
  - `render()`：`location.hash` を `#country=xx` のパターンでパースし、`#map-view` /
    `#country-view` を表示切り替え。写真が空なら準備中プレースホルダーを表示
  - `hashchange` イベントと初回読み込み時に `render()` を呼び、`index.html#country=jp` の
    ような直リンクにも対応
  - 「← 地図にもどる」ボタンは `location.hash = ""` で地図表示に戻す

### マークアップ・見た目
- `index.html`：「興味のあること」と「リンク」の間に `<section class="card travel-card">` を追加。
  地図ビュー（SVG＋出典クレジット）と、`hidden`属性で隠した国別ビュー（国名＋写真グリッド＋
  戻るボタン）を持つ
- `style.css`：`.travel-card` だけ `max-width: 960px` / `width: 100vw` でブレイクアウトさせ、
  カード自体の白背景・角丸・影は保ったまま地図を広く使う。中央寄せは
  `left: 50%; transform: translateX(-50%);` 方式（`max-width` で実際の幅が960pxに
  制限されても、要素自身の幅を基準に中央寄せされるため画面中央からズレない）。
  見出しや詳細ビューは `max-width: 640px` で読みやすい行長を維持。訪問済みの国は
  既存パレット（`#4f46e5` → hoverで `#06b6d4`）で色付け

## 変更・追加ファイル一覧
- `assets/world-map.svg`（新規、参照用の控え）
- `travel-data.js`（新規）
- `travel.js`（新規）
- `index.html`（変更：地図セクション追加、`travel-data.js`/`travel.js` 読み込み追加）
- `style.css`（追記：`.travel-card` 関連スタイル）
- `docs/20260717_VisitedCountriesMap.md`（本ファイル）

## 動作確認方法
- `index.html` を `file://` で直接開いても動作すること（`fetch`を使わないため）
- 日本（訪問済み・青色）をクリック、または `index.html#country=jp` を直接開く →
  国別ビューに切り替わり、「日本」と「写真は準備中です」のプレースホルダーが表示される
- 「← 地図にもどる」で地図表示に戻り、ハッシュがクリアされる
- 未訪問（グレー）の国をクリックしても何も起きない
- 画面幅を狭くしても横スクロールが出ず、カード全体の見た目が破綻しないこと

## 旅行した国が増えた場合の手順

編集するのは基本的に **`travel-data.js` 1ファイルだけ**。`travel.js` や `index.html` は
`travelData` を自動で読みに行く作りなので、他のファイルは触らなくてよい。

### 国を追加する
`travelData` オブジェクトに1行追加する：

```js
const travelData = {
  jp: { name: "日本", photos: [] },
  // ↓ ここに追加する
  us: { name: "アメリカ", photos: [] },
};
```

- キー（`us` の部分）は **ISO 3166-1 alpha-2**（国コード、小文字2文字）。
  日本=`jp`、アメリカ=`us`、韓国=`kr`、フランス=`fr` など
- このキーが `assets/world-map.svg` 内の国の `id`（`<path id="us">` や `<g id="us">`）と
  一致していないと、地図上でクリックできる状態にならない。正しいコードか不安な場合は
  `assets/world-map.svg` を開いて該当国のidを検索して確認する
- キーが地図側のidと一致しない（typoなど）場合は、ブラウザの開発者ツールの
  コンソールに `travel-data.js の "xx" に対応する国が地図内に見つかりません`
  という警告が出る（`travel.js` 内の検知ロジックによるもの）

### 写真を追加する（任意）
写真ができたら `photos` 配列に追加する：

```js
us: {
  name: "アメリカ",
  photos: [
    { src: "assets/photos/us/01.jpg", caption: "グランドキャニオン" },
    { src: "assets/photos/us/02.jpg", caption: "ニューヨーク" },
  ],
},
```

- `src` は画像ファイルへの相対パス。`assets/photos/<国コード>/` のようなフォルダを
  作り、そこに写真ファイル（jpg/pngなど）を置いてパスを指定する
- `caption` は省略可能
- `photos` が空配列 `[]` のままなら「写真は準備中です」の表示のまま

## 対応コミット
このファイルは、上記コード変更と同じコミットに含めてコミットしている。
