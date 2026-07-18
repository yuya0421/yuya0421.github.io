// travel-data.js : 訪問した国と写真のデータ
// キー: ISO 3166-1 alpha-2 の国コード（小文字。assets/world-map.svg の
//       <g id="..."> / <path id="..."> と一致させる）
// このオブジェクトに載っている国 = 訪問済み。一覧を二重管理しない。
// photos が空配列 [] の間は、地図の国別ページで「準備中」の表示になる。
// 写真ができたら、ここに {src, caption} を追加するだけでよい（地図側の変更は不要）。

const travelData = {
  jp: {
    name: "日本",
    photos: [],
  },
};
