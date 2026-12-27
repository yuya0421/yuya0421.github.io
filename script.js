// script.js : マウスカーソルを目が追いかける演出
// .eye（白目）の中にある .pupil（黒目）を、マウスの方向に合わせて動かします。

// 黒目が白目からはみ出さないように動かせる最大距離（px）。
// 白目16px・黒目8pxの四角なので、中心から縦横それぞれ4pxまで動ける
const MAX_PUPIL_OFFSET = 4;

// ドット絵らしく、黒目は2px単位でカクカク動かす
const PIXEL_STEP = 2;
const snap = (v) => Math.round(v / PIXEL_STEP) * PIXEL_STEP;

const eyes = document.querySelectorAll(".eye");

// 黒目を指定した座標(clientX, clientY)の方向へ動かす
function movePupils(clientX, clientY) {
  eyes.forEach((eye) => {
    const pupil = eye.querySelector(".pupil");
    const rect = eye.getBoundingClientRect();

    // 目の中心座標
    const eyeCenterX = rect.left + rect.width / 2;
    const eyeCenterY = rect.top + rect.height / 2;

    // 目の中心からカーソルへの角度を求める
    const dx = clientX - eyeCenterX;
    const dy = clientY - eyeCenterY;
    const angle = Math.atan2(dy, dx);

    // 黒目の移動距離は最大値でクランプする（目からはみ出させないため）
    const distance = Math.min(MAX_PUPIL_OFFSET, Math.hypot(dx, dy));
    const offsetX = snap(Math.cos(angle) * distance);
    const offsetY = snap(Math.sin(angle) * distance);

    pupil.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
  });
}

window.addEventListener("mousemove", (event) => {
  movePupils(event.clientX, event.clientY);
});

// ページ読み込み直後（マウスがまだ動いていない状態）は黒目を中央にしておく
movePupils(window.innerWidth / 2, window.innerHeight / 2);

// ---- スクロールで出てくる演出 ----
// class="reveal" の要素が画面に入ったら .is-visible を付ける（見た目は style.css）。
// IntersectionObserver が使えない古いブラウザでは、最初から全部見せる。
(function () {
  const targets = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);   // 一度出たら、もう隠さない
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px" }
  );
  targets.forEach((el) => io.observe(el));
})();

// ---- 本文の背景に「わたしを表す100のこと」をうっすら散らす ----
// リストは me100.js の ME100。言葉は飾りなので、読み上げ（aria-hidden）やクリックの対象にしない。
// 並びと位置は毎回同じになるよう、種を固定した乱数で決める。
(function () {
  const main = document.querySelector("main");
  if (!main || typeof ME100 === "undefined") return;

  const field = document.createElement("div");
  field.className = "wordfield";
  field.setAttribute("aria-hidden", "true");
  main.prepend(field);

  // 種を固定した乱数（mulberry32）
  function seeded(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 関係の近い言葉が固まらないように、並びを混ぜる
  const rnd = seeded(100);
  const words = ME100.slice();
  for (let i = words.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }
  const sizes = ["s", "s", "m", "m", "m", "l", "l", "xl"];   // 小さめの言葉を多めに
  const spans = words.map((w) => {
    const span = document.createElement("span");
    span.textContent = w;
    span.className = "w-" + sizes[Math.floor(rnd() * sizes.length)] + (rnd() < 0.35 ? " w-alt" : "");
    field.appendChild(span);
    return span;
  });

  // 文字や画像のある場所。言葉はここを避けて、空いているところにだけ置く
  const AVOID = ".eyebrow, h2, .lead, .intro-text, .sub-head, .interests li, " +
    ".app-shot, .app-body, .note-list li, .more, .graph, .graph-legend, .graph-hint";
  const PAD = 10;   // 本文との間に空けるすき間（px）

  function hits(a, b) {
    return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  }

  // 本文の大きさに合わせて置き直す。1語ずつ、空いている場所が見つかるまで候補を試す
  function layout() {
    const base = main.getBoundingClientRect();
    const w = main.clientWidth;
    const h = main.scrollHeight;
    const blocks = Array.from(main.querySelectorAll(AVOID)).map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - base.left - PAD, y: r.top - base.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 };
    });
    const placed = [];
    const pick = seeded(7);   // 毎回同じ配置になるように
    spans.forEach((span, i) => {
      span.hidden = false;   // 前回出さなかった言葉も、大きさを測れるように一度戻す
      const sw = span.offsetWidth;
      const sh = span.offsetHeight;
      // 縦は100語に均等に割り振った帯の中から試し、見つからなければページ全体から探す
      const band = h / spans.length;
      let spot = null;
      for (let t = 0; t < 80 && !spot; t++) {
        const y = t < 30 ? i * band + pick() * band * 3 - band : pick() * (h - sh);
        const box = { x: pick() * Math.max(0, w - sw), y: Math.max(0, Math.min(h - sh, y)), w: sw, h: sh };
        const near = { x: box.x - 8, y: box.y - 8, w: box.w + 16, h: box.h + 16 };
        if (!blocks.some((b) => hits(near, b)) && !placed.some((b) => hits(near, b))) spot = box;
      }
      span.hidden = !spot;   // 空きが見つからない言葉は出さない（スマホで起きやすい）
      if (!spot) return;
      placed.push(spot);
      span.style.left = spot.x + sw / 2 + "px";
      span.style.top = spot.y + sh / 2 + "px";
    });
  }

  let queued = false;
  function queueLayout() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; layout(); });
  }
  layout();
  // noteの記事が読み込まれたり、画面の幅が変わったりして本文の高さが変わったら置き直す
  if ("ResizeObserver" in window) new ResizeObserver(queueLayout).observe(main);
  else window.addEventListener("resize", queueLayout);
})();

// ---- 時間帯のボタン ----
// 押すと <html data-time="..."> を変え、ヘッダーの風景を朝・昼・夕方・夜に切り替える。
// 最初は今の時刻の時間帯（index.html の <head> で決めたもの）が選ばれている。煙の色は smoke.js が data-time を見て合わせる
(function () {
  const box = document.querySelector(".timeswitch");
  if (!box) return;
  const buttons = box.querySelectorAll("button");
  function select(t) {
    document.documentElement.setAttribute("data-time", t);
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.t === t)));
  }
  buttons.forEach((b) => b.addEventListener("click", () => select(b.dataset.t)));
  select(document.documentElement.getAttribute("data-time") || "morning");
  box.hidden = false;
  // 切り替えた瞬間に絵が出ないことがないよう、ほかの時間帯の風景も先に読み込んでおく
  window.addEventListener("load", () => {
    buttons.forEach((b) => { new Image().src = "img/hero-" + b.dataset.t + ".png"; });
  });
})();
