// note.js : noteの新着記事を data/notes.json から読み込んで、カードで並べる
// notes.json は GitHub Actions が毎朝作り直している（scripts/fetch_note.py）。
// 読み込めなかったときは何も表示しない（下の「noteで記事をすべて読む」リンクだけ残る）。

(function () {
  const list = document.getElementById("note-list");
  if (!list) return;

  // 記事1件ぶんのカードを作る。
  // 文字は textContent で入れる（記事タイトルをHTMLとして解釈させないため）
  function makeCard(item) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "note-card";
    a.href = item.url;
    a.target = "_blank";
    a.rel = "noopener";

    if (item.thumbnail) {
      const img = document.createElement("img");
      img.src = item.thumbnail;
      img.alt = "";            // タイトルを下に書くので、画像の説明は省略
      img.loading = "lazy";
      img.width = 800;
      img.height = 419;
      a.appendChild(img);
    }

    const date = document.createElement("span");
    date.className = "note-date";
    date.textContent = item.date.replaceAll("-", ".");
    a.appendChild(date);

    const title = document.createElement("span");
    title.className = "note-title";
    title.textContent = item.title;
    a.appendChild(title);

    li.appendChild(a);
    return li;
  }

  // ?t= を付けて、ブラウザに古いJSONが残っていても新しいものを取りに行く
  fetch("data/notes.json?t=" + Date.now())
    .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
    .then((data) => {
      const items = (data.items || []).filter((i) => i.url && i.url.startsWith("https://note.com/"));
      items.forEach((item) => list.appendChild(makeCard(item)));
      list.hidden = items.length === 0;
    })
    .catch(() => {
      list.hidden = true;
    });
})();
