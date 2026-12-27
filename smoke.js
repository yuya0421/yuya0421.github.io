// smoke.js : ヘッダーの家の煙突から、流体計算で動くドット絵の煙を出す
//
// 使い方：index.html の script.js の次に、この1行を足すだけ。
//   <script src="smoke.js?v=20261227c"></script>
//
// 計算の1マス = 風景（400×216ドット）の1ドット。単位はドットと秒。
// 1コマの順番：外力（浮力・風・渦の補強）→ 圧力で発散を消す → 速度の移流 → 煙の移流
// 粘性項は入れていない。動きを減らす設定の人には動かさず、絵に描いてある煙のままにする。
(function () {
  const hero = document.querySelector(".hero");
  if (!hero || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // ---- 調整するところ ----
  const RISE = 11;        // 煙突から出る速さ（ドット/秒）
  const BUOYANCY = 9;     // 浮力の強さ
  const SWIRL = 5;        // 渦の補強の強さ
  const FADE = 0.22;      // 煙が消える速さ（1/秒）
  const WIND = 8;         // 右へ流すそよ風の平均の速さ（ドット/秒）
  const COLORS = {        // [影, 明るいところ]
    morning: ["#d3d6e8", "#ffffff"],
    day: ["#d5eafc", "#ffffff"],
    evening: ["#c99db2", "#f9cdbb"],
    night: ["#3d4c75", "#6d7ca8"],
  };
  const option = (window.HeroSmoke = window.HeroSmoke || { method: "maccormack" }); // "semi" で1次精度の移流

  // ---- 風景の中の位置（img/hero-*.png のドット座標） ----
  const IMG_W = 400, IMG_H = 216;
  const X0 = 6, Y0 = 73, NX = 136, NY = 64;     // 計算する範囲。下端が煙突の口（y = 137）
  const MOUTH = [66 - X0, 69 - X0];             // 煙突の口の左端と右端
  // 絵に描いてある煙のドット [x, y, 幅]。二重に見えないように、12ドット左の空で隠す
  const PAINTED = [[70, 118, 1], [71, 122, 2], [69, 125, 1], [67, 128, 2], [69, 131, 1], [68, 134, 2]];

  const canvas = document.createElement("canvas");
  canvas.width = NX;
  canvas.height = NY;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;z-index:-1;pointer-events:none;image-rendering:pixelated";
  hero.style.isolation = "isolate";             // z-index:-1 を「背景の上・文字の下」に収める
  hero.style.overflow = "hidden";
  hero.prepend(canvas);
  const g = canvas.getContext("2d");

  // 背景は background-size: cover / position: 15% 100%。同じ計算で重ねる
  let scale = 1, left = 0, top = 0;
  function place() {
    const w = hero.clientWidth, h = hero.clientHeight;
    scale = Math.max(w / IMG_W, h / IMG_H);
    left = (w - IMG_W * scale) * 0.15 + X0 * scale;
    top = h - IMG_H * scale + Y0 * scale;
    Object.assign(canvas.style, { left: left + "px", top: top + "px", width: NX * scale + "px", height: NY * scale + "px" });
    avoidText();
  }

  // 題名とひとことの後ろでは煙をすばやく消し、文字を読みやすく保つ。guard はマスごとの消える速さ
  const guard = new Float32Array(NX * NY);
  function avoidText() {
    guard.fill(0);
    const base = hero.getBoundingClientRect();
    hero.querySelectorAll("h1, .tagline").forEach((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      const x1 = (r.left - base.left - left) / scale, x2 = (r.right - base.left - left) / scale;
      const y1 = (r.top - base.top - top) / scale, y2 = (r.bottom - base.top - top) / scale;
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const far = Math.hypot(Math.max(x1 - i, 0, i - x2), Math.max(y1 - j, 0, j - y2));   // 文字までの距離
        const k = j * NX + i;
        guard[k] = Math.max(guard[k], 9 * Math.max(0, 1 - far / 3));
      }
    });
  }
  place();
  if (document.fonts) document.fonts.ready.then(place);
  if ("ResizeObserver" in window) new ResizeObserver(place).observe(hero);
  else window.addEventListener("resize", place);

  // ---- 計算用の配列。速度はマスの境目に置く（スタガード格子）。y は下向き ----
  const F = (n) => new Float32Array(n);
  let u = F((NX + 1) * NY), v = F(NX * (NY + 1)), u2 = F(u.length), v2 = F(v.length);
  let s = F(NX * NY), s2 = F(s.length);
  const a1 = F(s.length), p = F(s.length), curl = F(s.length);
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

  // 双線形補間。(x, y) は配列の番号の座標
  function pick(f, w, h, x, y) {
    x = clamp(x, 0, w - 1.001); y = clamp(y, 0, h - 1.001);
    const i = x | 0, j = y | 0, a = x - i, b = y - j, k = j * w + i;
    return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + w] * (1 - a) + f[k + w + 1] * a) * b;
  }
  const uAt = (x, y) => pick(u, NX + 1, NY, x, y - 0.5);
  const vAt = (x, y) => pick(v, NX, NY + 1, x - 0.5, y);

  function moveVelocity(dt) {
    for (let j = 0; j < NY; j++) for (let i = 0; i <= NX; i++) {
      const x = i, y = j + 0.5, k = j * (NX + 1) + i;
      u2[k] = uAt(x - dt * u[k], y - dt * vAt(x, y));
    }
    for (let j = 0; j <= NY; j++) for (let i = 0; i < NX; i++) {
      const x = i + 0.5, y = j, k = j * NX + i;
      v2[k] = vAt(x - dt * uAt(x, y), y - dt * v[k]);
    }
    [u, u2] = [u2, u]; [v, v2] = [v2, v];
  }

  // 煙の移流。MacCormack法：1回進めて戻し、そのずれの半分で補正する。
  // 行き過ぎは、出発点のまわり4マスの最大・最小で止める
  function moveSmoke(dt) {
    const back = (out, f, d) => {
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const k = j * NX + i, ux = (u[j * (NX + 1) + i] + u[j * (NX + 1) + i + 1]) / 2, vy = (v[k] + v[k + NX]) / 2;
        const x = i - d * ux, y = j - d * vy;
        out[k] = x < -1 || x > NX || y < -1 ? 0 : pick(f, NX, NY, x, y);
      }
    };
    back(s2, s, dt);
    if (option.method !== "semi") {
      back(a1, s2, -dt);
      for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {
        const k = j * NX + i, ux = (u[j * (NX + 1) + i] + u[j * (NX + 1) + i + 1]) / 2, vy = (v[k] + v[k + NX]) / 2;
        const q = (clamp(j - dt * vy, 0, NY - 1.001) | 0) * NX + (clamp(i - dt * ux, 0, NX - 1.001) | 0);
        const lo = Math.min(s[q], s[q + 1], s[q + NX], s[q + NX + 1]), hi = Math.max(s[q], s[q + 1], s[q + NX], s[q + NX + 1]);
        a1[k] = clamp(s2[k] + (s[k] - a1[k]) / 2, lo, hi);
      }
      for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) s2[j * NX + i] = a1[j * NX + i];
    }
    [s, s2] = [s2, s];
  }

  // 圧力のポアソン方程式（SOR法）。左右と上は開いた境界（p = 0）、下は地面側の壁
  function project() {
    for (let i = 0; i < NX; i++) v[NY * NX + i] = 0;
    const flow = -RISE * (1 + 0.25 * Math.sin(time * 5.1) + 0.2 * Math.sin(time * 8.7));
    for (let i = MOUTH[0]; i <= MOUTH[1]; i++) v[NY * NX + i] = flow;
    for (let n = 0; n < 24; n++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, c = j * (NX + 1) + i;
      const div = u[c + 1] - u[c] + v[k + NX] - v[k];
      const sum = (i ? p[k - 1] : 0) + (i < NX - 1 ? p[k + 1] : 0) + (j ? p[k - NX] : 0) + (j < NY - 1 ? p[k + NX] : 0);
      p[k] += 1.7 * ((sum - div) / (j < NY - 1 ? 4 : 3) - p[k]);
    }
    for (let j = 0; j < NY; j++) for (let i = 0; i <= NX; i++)
      u[j * (NX + 1) + i] -= (i < NX ? p[j * NX + i] : 0) - (i ? p[j * NX + i - 1] : 0);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++)
      v[j * NX + i] -= p[j * NX + i] - (j ? p[(j - 1) * NX + i] : 0);
  }

  function forces(dt) {
    // 浮力は煙の濃さに比例
    for (let j = 1; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i;
      v[k] -= dt * BUOYANCY * (s[k] + s[k - NX]) / 2;
    }
    // そよ風。上ほど強く、ゆっくり強弱が変わる
    const wind = WIND * (1 + 0.35 * Math.sin(time * 0.31) + 0.25 * Math.sin(time * 0.83));
    const calm = Math.exp(-dt * 0.35);
    for (let j = 0; j < NY; j++) {
      const w = wind * Math.min(1, (NY - j) / 24);
      for (let i = 0; i <= NX; i++) { const k = j * (NX + 1) + i; u[k] = w + (u[k] - w) * calm; }
    }
    for (let k = 0; k < v.length; k++) v[k] *= calm;
    // 渦の補強（vorticity confinement）
    for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {
      const x = i + 0.5, y = j + 0.5;
      curl[j * NX + i] = (vAt(x + 1, y) - vAt(x - 1, y) - uAt(x, y + 1) + uAt(x, y - 1)) / 2;
    }
    for (let j = 2; j < NY - 2; j++) for (let i = 2; i < NX - 2; i++) {
      const k = j * NX + i;
      if (s[k] < 0.02) continue;
      const gx = Math.abs(curl[k + 1]) - Math.abs(curl[k - 1]), gy = Math.abs(curl[k + NX]) - Math.abs(curl[k - NX]);
      const m = SWIRL * dt * curl[k] / (Math.hypot(gx, gy) + 1e-4);
      u[j * (NX + 1) + i] += gy * m;
      v[k] -= gx * m;
    }
  }

  let time = 0;
  function step(dt) {
    time += dt;
    forces(dt);
    project();
    moveVelocity(dt);
    moveSmoke(dt);
    const fade = Math.exp(-dt * FADE);
    for (let k = 0; k < s.length; k++) s[k] *= guard[k] ? fade * Math.exp(-dt * guard[k]) : fade;
    const puff = 0.8 + 0.25 * Math.sin(time * 2.3);
    for (let i = MOUTH[0]; i <= MOUTH[1]; i++) for (let j = NY - 2; j < NY; j++) s[j * NX + i] = Math.max(s[j * NX + i], puff);
  }

  // ---- カーソルやタップで起こす風 ----
  function toCell(e) {
    const r = hero.getBoundingClientRect();
    return [(e.clientX - r.left - left) / scale, (e.clientY - r.top - top) / scale];
  }
  function blow(x, y, radius, fn) {
    for (let j = Math.max(0, y - radius * 2 | 0); j < Math.min(NY, y + radius * 2); j++)
      for (let i = Math.max(0, x - radius * 2 | 0); i < Math.min(NX, x + radius * 2); i++) {
        const dx = i - x, dy = j - y;
        fn(j * (NX + 1) + i, j * NX + i, dx, dy, Math.exp(-(dx * dx + dy * dy) / (radius * radius)));
      }
  }
  let last = null;
  hero.addEventListener("pointermove", (e) => {
    const [x, y] = toCell(e), now = performance.now();
    if (last && now > last.now && now - last.now < 120) {
      const dt = (now - last.now) / 1000, vx = clamp((x - last.x) / dt, -70, 70), vy = clamp((y - last.y) / dt, -70, 70);
      blow(x, y, 7, (a, b, dx, dy, w) => { u[a] += (vx - u[a]) * w * 0.35; v[b] += (vy - v[b]) * w * 0.35; });
    }
    last = { x, y, now };
  }, { passive: true });
  hero.addEventListener("pointerdown", (e) => {
    const [x, y] = toCell(e);
    blow(x, y, 9, (a, b, dx, dy, w) => { const m = 60 * w / (Math.hypot(dx, dy) + 1); u[a] += dx * m; v[b] += dy * m; });
  }, { passive: true });

  // ---- 煙を押すと「この煙は計算で動いています」と出す ----
  const note = document.createElement("p");
  note.className = "smoke-note";
  note.setAttribute("role", "status");
  hero.appendChild(note);
  let noteTimer = 0;
  hero.addEventListener("click", (e) => {
    if (e.target.closest("a")) return;
    const [x, y] = toCell(e);
    let near = 0;   // 押した所のまわり（±3マス）でいちばん濃い煙
    for (let j = Math.round(y) - 3; j <= Math.round(y) + 3; j++)
      for (let i = Math.round(x) - 3; i <= Math.round(x) + 3; i++)
        if (i >= 0 && j >= 0 && i < NX && j < NY) near = Math.max(near, s[j * NX + i]);
    if (near < 0.1) return;
    const r = hero.getBoundingClientRect();
    note.textContent = "この煙は計算で動いています";
    note.style.left = e.clientX - r.left + "px";
    note.style.top = e.clientY - r.top + "px";
    note.classList.add("is-shown");
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => note.classList.remove("is-shown"), 2600);
  });

  // ---- 描く：濃さを段階に分け、薄いところは市松のディザにする ----
  let time4 = "", back = null;
  function backdrop() {
    const t = document.documentElement.getAttribute("data-time") || "morning";
    if (t === time4) return;
    time4 = t;
    const url = /url\("?(.+?)"?\)/.exec(getComputedStyle(hero).backgroundImage);
    back = null;
    if (!url) return;
    const img = new Image();
    img.onload = () => { if (time4 === t) back = img; };
    img.src = url[1];
  }
  function draw() {
    backdrop();
    g.clearRect(0, 0, NX, NY);
    if (back) PAINTED.forEach(([x, y, w]) => g.drawImage(back, x - 12, y, w, 1, x - X0, y - Y0, w, 1));
    const [shade, light] = COLORS[time4] || COLORS.morning;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, d = s[k];
      if (d < 0.07 || (d < 0.15 && (i + j) % 2)) continue;
      // 左上から光が当たる。左上が薄ければ明るい縁、濃ければ影
      const lit = d - (i > 1 && j > 1 ? s[k - 2 * NX - 2] : 0);
      g.fillStyle = d > 0.2 && (lit > -0.04 || (lit > -0.12 && (i + j) % 2)) ? light : shade;
      g.fillRect(i, j, 1, 1);
    }
  }

  // ---- 動かす：計算は1秒30回、描くのは15回。画面の外では止める ----
  const DT = 1 / 30;
  for (let n = 0; n < 150; n++) step(DT);       // 開いた瞬間から煙が出ているように、先に5秒分進める
  draw();
  let visible = true, prev = 0, stock = 0, count = 0;
  if ("IntersectionObserver" in window) new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; }).observe(hero);
  requestAnimationFrame(function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - prev) / 1000);
    prev = now;
    if (!visible) return;
    stock += dt;
    while (stock >= DT) { stock -= DT; step(DT); if (++count % 2 === 0) draw(); }
  });
})();
