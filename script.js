// script.js : マウスカーソルを目が追いかける演出と、時間帯のボタン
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
    buttons.forEach((b) => { new Image().src = "img/hero-" + b.dataset.t + ".png?v=20261228b"; });
  });
})();
