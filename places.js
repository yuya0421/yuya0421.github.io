// places.js : トップページの風景の中に、4つの入口を置く
//
// ・はじめまして … 家の前の看板
// ・作ったもの   … 木の下の小さなお店
// ・note        … 柵の前の郵便ポスト
// ・100のこと    … 大きな木（風景にもとからある木。絵は描き足さない）
// ・名前は、カーソルを乗せたときだけ出す（家の窓の「のぞく」と同じ）
// ・押せる物（看板・お店・ポスト・大きな木・家の窓）は、5秒に1回ぐらい、ぶるぶる震えて「押せる」ことを知らせる。
//   木と窓は風景の絵の一部なので、その部分を絵から切り出して、1ドット左右にずらして重ねる
// ・入口を押すと、その中身（index.html の <section>）を、ドット絵の枠の窓に入れて開く
// ・URLの #about などで開いたときや、ほかのページから ../#me100 で来たときも、その窓を開く
// ・看板・ポスト・お店の色は、時間帯に合わせて風景と同じくらいの明るさにする（dog.js と同じ値）
// ・JavaScript が動かないときは、このファイルが動かないので、中身はふつうのページとして下に並ぶ
(function () {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const root = document.documentElement;

  // ---- 描き足す物の絵。1文字が1ドット、. は透明 ----
  const ART = {
    sign: { // 看板（はじめまして）
      pal: { b: "#9a6a3e", w: "#f3e6c8", k: "#5a4a3a", p: "#7d5330" },
      rows: [
        "bbbbbbbbb",
        "bwwwwwwwb",
        "bwkkwkkwb",
        "bwwwwwwwb",
        "bwkkkwkwb",
        "bbbbbbbbb",
        "....p....",
        "....p....",
        "....p....",
      ],
    },
    post: { // 郵便ポスト（note）
      pal: { r: "#d0453c", R: "#a8322b", k: "#3a2a2a", w: "#fbf7ee", p: "#7d5330" },
      rows: [
        ".rrrr.",
        "rrrrrr",
        "rkwwkr",
        "rrrrrr",
        "rrrrrr",
        "RRRRRR",
        "..pp..",
        "..pp..",
        "..pp..",
      ],
    },
    shop: { // 小さなお店（作ったもの）。カップ・画面・豆の袋を並べている
      pal: { a: "#7a97df", W: "#f6f3ea", p: "#8a5a3a", k: "#30333a", s: "#9fd3fa", c: "#f6f3ea", y: "#c89b6d", t: "#b07a4a", T: "#9a6a3e", d: "#7d5330" },
      rows: [
        "aaWWaaWWaaWWaaWWaa",
        "aaWWaaWWaaWWaaWWaa",
        ".p..............p.",
        ".p..............p.",
        ".p.......kkkk...p.",
        ".p..cc...kssk...p.",
        ".p.cccc..kkkk.y.p.",
        ".p..cc....kk.yy.p.",
        "tttttttttttttttttt",
        ".TTTTTTTTTTTTTTTT.",
        ".TddTTTTTTTTTTddT.",
        ".TTTTTTTTTTTTTTTT.",
        ".d..............d.",
      ],
    },
  };
  // 昼を1としたときの、風景の明るさ（R, G, B）
  const TINT = { morning: [0.98, 0.97, 0.93], day: [1, 1, 1], evening: [0.94, 0.87, 0.81], night: [0.44, 0.43, 0.6] };

  // ---- 入口の場所（img/hero-*.png のドット座標）。box は押せる範囲 ----
  const IMG_W = 400, IMG_H = 216;
  const PLACES = [
    { id: "about", name: "はじめまして", art: "sign", x: 48, y: 165 },
    { id: "works", name: "作ったもの", art: "shop", x: 113, y: 163 },
    { id: "note", name: "note", art: "post", x: 84, y: 162 },
    { id: "me100", name: "100のこと", box: { x: 92, y: 128, w: 26, h: 34 } },
  ].filter((p) => document.getElementById(p.id));
  PLACES.forEach((p) => {
    if (p.art) p.box = { x: p.x, y: p.y, w: ART[p.art].rows[0].length, h: ART[p.art].rows.length };
  });

  // 震わせる、風景の絵の中の部分（木と、room.js の「のぞく」の窓）
  const CUTS = [{ x: 92, y: 127, w: 27, h: 36 }, { x: 47, y: 152, w: 15, h: 15 }];
  const HERO_V = "20261228";   // style.css の風景の絵の ?v= と同じにする
  const pics = {};
  function heroImage(t) {
    if (!pics[t]) { pics[t] = new Image(); pics[t].src = "img/hero-" + t + ".png?v=" + HERO_V; }
    return pics[t];
  }

  // ---- 描き足す物のキャンバス（看板・お店・ポスト・木・窓がすべて入る範囲） ----
  const X0 = 44, Y0 = 126, NX = 96, NY = 52;
  const canvas = document.createElement("canvas");
  canvas.width = NX;
  canvas.height = NY;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;z-index:-1;pointer-events:none;image-rendering:pixelated";
  hero.style.isolation = "isolate";
  hero.prepend(canvas);   // 先頭に入れるので、犬（dog.js）より奥に描かれる
  const g = canvas.getContext("2d");

  function hex(c) { return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); }
  let shake = 0;   // 震えているときの左右のずれ（ドット）
  function draw() {
    const time = root.getAttribute("data-time") || "day";
    const t = TINT[time] || TINT.day;
    g.clearRect(0, 0, NX, NY);
    if (shake) {
      const img = heroImage(time);
      if (img.complete && img.naturalWidth) CUTS.forEach((c) => g.drawImage(img, c.x, c.y, c.w, c.h, c.x - X0 + shake, c.y - Y0, c.w, c.h));
    }
    PLACES.forEach((p) => {
      if (!p.art) return;
      const a = ART[p.art];
      a.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const ch = row[i];
          if (ch === ".") continue;
          const [r, gg, b] = hex(a.pal[ch]);
          g.fillStyle = `rgb(${Math.round(r * t[0])},${Math.round(gg * t[1])},${Math.round(b * t[2])})`;
          g.fillRect(p.x - X0 + shake + i, p.y - Y0 + j, 1, 1);
        }
      });
    });
  }
  draw();
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ["data-time"] });

  // 5秒に1回ぐらい、ぶるぶるさせる（動きを減らす設定の人と、画面を見ていないときは震わせない）
  const STEPS = [1, -1, 1, -1, 1, 0];
  function wiggle() {
    setTimeout(wiggle, 4500 + Math.random() * 1000);
    if (document.hidden) return;
    STEPS.forEach((d, i) => setTimeout(() => { shake = d; draw(); }, i * 70));
  }
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    heroImage(root.getAttribute("data-time") || "day");
    setTimeout(wiggle, 2500);
  }

  // ---- 入口のボタン。物の上に透明なボタンを重ね、名前の札をその上に出す ----
  PLACES.forEach((p) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "place";
    b.innerHTML = '<span class="place-tag">' + p.name + "</span>";
    b.addEventListener("click", () => open(p.id));
    hero.appendChild(b);
    p.button = b;
    p.tag = b.firstChild;
  });

  // 背景は background-size: cover / position: 15% 100%。同じ計算で重ねる
  function place() {
    const w = hero.clientWidth, h = hero.clientHeight;
    const s = Math.max(w / IMG_W, h / IMG_H);
    const left = (w - IMG_W * s) * 0.15, top = h - IMG_H * s;
    Object.assign(canvas.style, { left: left + X0 * s + "px", top: top + Y0 * s + "px", width: NX * s + "px", height: NY * s + "px" });
    PLACES.forEach((p) => {
      Object.assign(p.button.style, {
        left: left + p.box.x * s + "px", top: top + p.box.y * s + "px",
        width: p.box.w * s + "px", height: p.box.h * s + "px",
      });
      p.tag.style.transform = "";
    });
    // 名前が画面の端からはみ出さないように、ずらす
    PLACES.forEach((p) => {
      const r = p.tag.getBoundingClientRect();
      const dx = r.left < 8 ? 8 - r.left : r.right > w - 8 ? w - 8 - r.right : 0;
      if (dx) p.tag.style.transform = `translateX(calc(-50% + ${dx}px))`;
    });
  }
  place();
  if ("ResizeObserver" in window) new ResizeObserver(place).observe(hero);
  else window.addEventListener("resize", place);
  if (document.fonts) document.fonts.ready.then(place);   // 文字が読み込まれると札の幅が変わる

  // ---- 中身を開く窓 ----
  const dlg = document.createElement("dialog");
  dlg.className = "panel";
  dlg.innerHTML = '<button type="button" class="panel-close">とじる</button><div class="panel-body"></div>';
  document.body.appendChild(dlg);
  const body = dlg.querySelector(".panel-body");
  body.tabIndex = -1;
  const home = document.querySelector("main");

  function open(id) {
    const sec = document.getElementById(id);
    if (!sec) return;
    // 前に開いていた中身は、もとの場所（main）に戻す
    Array.from(body.children).forEach((c) => home.appendChild(c));
    body.appendChild(sec);
    dlg.setAttribute("aria-labelledby", id + "-title");
    const h2 = sec.querySelector("h2");
    if (h2) h2.id = id + "-title";
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); }
    dlg.scrollTop = 0;
    body.focus();   // とじるボタンではなく中身から読み始める
    if (location.hash !== "#" + id) history.replaceState(null, "", "#" + id);
  }
  dlg.querySelector(".panel-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });   // 窓の外を押したら閉じる
  dlg.addEventListener("close", () => {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  });

  // URLの # で開く
  function fromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (PLACES.some((p) => p.id === id)) open(id);
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
