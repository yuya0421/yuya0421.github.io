// script.js : マウスカーソルを目が追いかける演出
// .eye（白目）の中にある .pupil（黒目）を、マウスの方向に合わせて動かします。

// 黒目が白目からはみ出さないように動かせる最大距離（px）。
// 白目24px・黒目12pxの四角なので、中心から縦横それぞれ6pxまで動ける
const MAX_PUPIL_OFFSET = 6;

// ドット絵らしく、黒目は3px単位でカクカク動かす
const PIXEL_STEP = 3;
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
