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
