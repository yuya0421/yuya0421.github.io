// graph.js : 「わたしを表す100のこと」を、Obsidian のグラフビューのような図にする
// トップページの 04 と、100/ のページの両方で使う（id="graph" と id="graph-legend" の場所に描く）
// データは ../me100.js（言葉）と graph-data.js（グループ・つながり）。外部のライブラリは使わない。
//
// しくみ（力学モデル）：
//   ・言葉どうしは反発しあう（重ならないように）
//   ・線でつながった言葉は、ばねで引き寄せあう
//   ・同じグループの言葉は、グループの中心へ少し集まる
// これを少しずつ計算して、落ち着いた形を描く。
// 操作：言葉にマウスを乗せる（スマホはタップ）と、つながっている言葉だけが明るくなる。言葉はドラッグで動かせる。

(function () {
  const box = document.getElementById("graph");
  if (!box || typeof ME100 === "undefined" || typeof GROUPS === "undefined") return;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  // 図の説明（読み上げ用）。置くページごとに data-label で変えられる
  canvas.setAttribute("aria-label", box.dataset.label || "わたしを表す100のことを、近いもの同士を線でつないだ図。言葉の一覧はこの下にあります。");
  box.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- 種を固定した乱数（毎回同じ形になるように） ----
  let seed = 100;
  function rnd() {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // ---- 点（言葉）と線を作る ----
  const groupOf = {};
  GROUPS.forEach((g, gi) => g.words.forEach((w) => (groupOf[w] = gi)));
  const nodes = ME100.filter((w) => w in groupOf).map((w) => {
    const gi = groupOf[w];
    const a = (gi / GROUPS.length) * Math.PI * 2;   // グループごとに円周上の違う場所から始める
    return {
      word: w, g: gi, hub: GROUPS[gi].hub === w,
      x: Math.cos(a) * 260 + (rnd() - 0.5) * 120,
      y: Math.sin(a) * 260 + (rnd() - 0.5) * 120,
      vx: 0, vy: 0, deg: 0, fixed: false,
    };
  });
  const byWord = {};
  nodes.forEach((n) => (byWord[n.word] = n));

  const edges = [];
  const seen = new Set();
  function link(a, b, len) {
    const A = byWord[a], B = byWord[b];
    if (!A || !B || A === B) return;
    const key = [a, b].sort().join("\u0000");
    if (seen.has(key)) return;
    seen.add(key);
    edges.push({ a: A, b: B, len: len });
    A.deg++; B.deg++;
  }
  GROUPS.forEach((g) => g.words.forEach((w) => link(g.hub, w, 70)));   // グループの中心とつなぐ
  LINKS.forEach(([a, b]) => link(a, b, 90));

  const neighbors = new Map(nodes.map((n) => [n, new Set([n])]));
  edges.forEach((e) => { neighbors.get(e.a).add(e.b); neighbors.get(e.b).add(e.a); });

  // ---- 力学モデルを1歩すすめる ----
  let alpha = 1;   // 動きの強さ。だんだん小さくして落ち着かせる
  let aspect = 1.5;   // 枠の横÷縦（resize で更新）
  function tick() {
    const cx = [], cy = [], cn = [];
    GROUPS.forEach((_, i) => { cx[i] = 0; cy[i] = 0; cn[i] = 0; });
    nodes.forEach((n) => { cx[n.g] += n.x; cy[n.g] += n.y; cn[n.g]++; });

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {   // 反発
        const b = nodes[j];
        let dx = a.x - b.x, dy = a.y - b.y;
        let d2 = dx * dx + dy * dy || 0.01;
        if (d2 > 160000) continue;
        // 近すぎるとき（言葉が重なりそうなとき）は強く押し返す
        const f = ((d2 < 2500 ? 5200 : 2600) / d2) * alpha;
        const d = Math.sqrt(d2);
        dx /= d; dy /= d;
        a.vx += dx * f; a.vy += dy * f;
        b.vx -= dx * f; b.vy -= dy * f;
      }
      // 中心と、グループの中心へ少し引き寄せる。
      // 枠が横長なら横には弱く・縦には強く引いて、枠の形に合わせて広げる
      a.vx += (-a.x * 0.005 / aspect + (cx[a.g] / cn[a.g] - a.x) * 0.004) * alpha;
      a.vy += (-a.y * 0.005 * aspect + (cy[a.g] / cn[a.g] - a.y) * 0.004) * alpha;
    }
    edges.forEach((e) => {   // ばね
      const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
      const f = ((d - e.len) / d) * 0.04 * alpha;
      e.a.vx += dx * f; e.a.vy += dy * f;
      e.b.vx -= dx * f; e.b.vy -= dy * f;
    });
    nodes.forEach((n) => {
      if (n.fixed) { n.vx = n.vy = 0; return; }
      n.vx *= 0.82; n.vy *= 0.82;
      n.x += n.vx; n.y += n.vy;
    });
    alpha = Math.max(alpha * 0.985, 0.002);
  }

  // ---- 画面に合わせた拡大縮小（図全体が枠に収まるように） ----
  let W = 0, H = 0, dpr = 1;
  const view = { s: 1, x: 0, y: 0 };
  function fitTarget() {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    nodes.forEach((n) => { x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x); y1 = Math.max(y1, n.y); });
    const pad = W < 600 ? 32 : 56;
    const s = Math.min((W - pad * 2) / (x1 - x0 || 1), (H - pad * 2) / (y1 - y0 || 1), 1.6);
    return { s: s, x: W / 2 - ((x0 + x1) / 2) * s, y: H / 2 - ((y0 + y1) / 2) * s };
  }
  function fit(smooth) {
    const t = fitTarget();
    const k = smooth ? 0.08 : 1;
    view.s += (t.s - view.s) * k; view.x += (t.x - view.x) * k; view.y += (t.y - view.y) * k;
  }
  const toScreen = (n) => [n.x * view.s + view.x, n.y * view.s + view.y];

  function resize() {
    // 窓が閉じていて大きさが0のとき（トップページの places.js）は測らない。0÷0 で配置が壊れるのを防ぐ
    if (!box.clientWidth || !box.clientHeight) return;
    dpr = window.devicePixelRatio || 1;
    W = box.clientWidth; H = box.clientHeight;
    const was = aspect;
    aspect = Math.max(0.6, Math.min(2.2, W / H));
    // 枠の形が大きく変わったら（窓を開いて初めて大きさが決まったときなど）、形を組み直す
    if (Math.abs(aspect - was) > 0.3) wake(0.6);
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    fit(false);
    draw();
  }

  // ---- 描く ----
  let hover = null;        // マウスを乗せている言葉
  let pinned = null;       // タップ・クリックで選んだ言葉
  let focusGroup = null;   // 凡例で選んだグループ
  const radius = (n) => (n.hub ? 6 : 3) + Math.sqrt(n.deg) * 1.1;

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const active = hover || pinned;
    const near = active ? neighbors.get(active) : null;
    const lit = (n) => (near ? near.has(n) : focusGroup === null || n.g === focusGroup);

    // 線
    ctx.lineWidth = 1;
    edges.forEach((e) => {
      const on = near ? (e.a === active || e.b === active) : focusGroup === null || (e.a.g === focusGroup && e.b.g === focusGroup);
      const [x1, y1] = toScreen(e.a), [x2, y2] = toScreen(e.b);
      ctx.strokeStyle = on && (near || focusGroup !== null) ? GROUPS[active ? active.g : focusGroup].color : "rgba(217, 222, 234, " + (on ? 0.18 : 0.05) + ")";
      ctx.globalAlpha = on && (near || focusGroup !== null) ? 0.85 : 1;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    });
    ctx.globalAlpha = 1;

    // 点と言葉
    const small = W < 600;
    nodes.forEach((n) => {
      const [x, y] = toScreen(n);
      const on = lit(n);
      ctx.globalAlpha = on ? 1 : 0.18;
      ctx.fillStyle = GROUPS[n.g].color;
      ctx.beginPath(); ctx.arc(x, y, radius(n), 0, Math.PI * 2); ctx.fill();
      if (n === active) {   // 選んだ言葉には輪を付ける
        ctx.strokeStyle = GROUPS[n.g].color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, y, radius(n) + 5, 0, Math.PI * 2); ctx.stroke();
      }
      // スマホの狭い枠では、グループの中心の言葉と、選んだ言葉のまわりだけ名前を出す
      if (small && !n.hub && !(near && near.has(n)) && !(focusGroup !== null && n.g === focusGroup)) return;
      ctx.font = (n.hub || n === active ? "700 " : "500 ") + (small ? 11 : n.hub ? 13 : 11) + 'px "M PLUS 1p", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = n === active ? "#ffffff" : on ? "rgba(234, 245, 254, 0.86)" : "rgba(234, 245, 254, 0.5)";
      ctx.fillText(n.word, x, y + radius(n) + (small ? 11 : 13));
    });
    ctx.globalAlpha = 1;
  }

  // ---- 動かす（落ち着いたら止めて、操作されたらまた動かす） ----
  let running = false;
  function loop() {
    tick(); fit(true); draw();
    if (alpha > 0.01 || dragging) requestAnimationFrame(loop);
    else running = false;
  }
  function wake(strength) {
    alpha = Math.max(alpha, strength);
    if (reduceMotion) { for (let i = 0; i < 60; i++) tick(); fit(false); draw(); return; }
    if (!running) { running = true; requestAnimationFrame(loop); }
  }

  // ---- マウス・タッチの操作 ----
  let dragging = null, moved = false;
  function pointAt(ev) {
    const r = canvas.getBoundingClientRect();
    return [ev.clientX - r.left, ev.clientY - r.top];
  }
  function nodeAt(px, py) {
    let best = null, bd = 18 * 18;
    nodes.forEach((n) => {
      const [x, y] = toScreen(n);
      const d = (x - px) ** 2 + (y - py) ** 2;
      if (d < bd) { bd = d; best = n; }
    });
    return best;
  }
  canvas.addEventListener("pointermove", (ev) => {
    const [px, py] = pointAt(ev);
    if (dragging) {
      moved = true;
      dragging.x = (px - view.x) / view.s; dragging.y = (py - view.y) / view.s;
      wake(0.3);
      return;
    }
    if (ev.pointerType !== "mouse") return;
    const n = nodeAt(px, py);
    canvas.style.cursor = n ? "grab" : "default";
    if (n !== hover) { hover = n; draw(); }
  });
  canvas.addEventListener("pointerleave", () => { if (!dragging && hover) { hover = null; draw(); } });
  canvas.addEventListener("pointerdown", (ev) => {
    const [px, py] = pointAt(ev);
    const n = nodeAt(px, py);
    moved = false;
    if (n && ev.pointerType === "mouse") {
      dragging = n; n.fixed = true;
      canvas.setPointerCapture(ev.pointerId);
      canvas.style.cursor = "grabbing";
    }
  });
  canvas.addEventListener("pointerup", (ev) => {
    if (dragging) { dragging.fixed = false; dragging = null; canvas.style.cursor = "grab"; wake(0.2); }
    if (moved) return;
    // タップ・クリックで、その言葉を選んだままにする（もう一度押すか、何もない所で外す）
    const [px, py] = pointAt(ev);
    const n = nodeAt(px, py);
    pinned = n && n !== pinned ? n : null;
    draw();
  });

  // ---- 凡例（色とグループ名）。乗せるとそのグループだけ明るくなる ----
  const legend = document.getElementById("graph-legend");
  if (legend) {
    GROUPS.forEach((g, gi) => {
      const li = document.createElement("li");
      const dot = document.createElement("span");
      dot.className = "graph-dot";
      dot.style.background = g.color;
      li.appendChild(dot);
      li.appendChild(document.createTextNode(g.name));
      li.addEventListener("mouseenter", () => { focusGroup = gi; draw(); });
      li.addEventListener("mouseleave", () => { focusGroup = null; draw(); });
      legend.appendChild(li);
    });
  }

  // ---- はじめる ----
  aspect = Math.max(0.6, Math.min(2.2, box.clientWidth / (box.clientHeight || 1)));
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(box);
  else window.addEventListener("resize", resize);
  if (reduceMotion) {
    for (let i = 0; i < 500; i++) tick();   // 動きを減らす設定では、落ち着いた形だけを描く
    resize();
  } else {
    for (let i = 0; i < 120; i++) tick();   // 最初の大きな動きは見せずに済ませ、残りをアニメーションで見せる
    resize();
    wake(alpha);
  }
  if (document.fonts) document.fonts.ready.then(draw);
})();
