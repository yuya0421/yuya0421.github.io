// dog.js : ヘッダーの家のまわりを、ポメラニアンがうろうろする
//
// ・風景の絵は 800×432 の細かいドット。位置は元の 400×216 のドット（シーン単位）で考え、犬の絵は細かいドットで描く
// ・家の前の草地で、行き先を決めて歩く → 着いたら座って休む、をくり返す
// ・犬を押すと、ぴょんと跳ねる
// ・色は時間帯（朝・昼・夕方・夜）に合わせて、風景と同じくらいの明るさにする
// ・夜は玄関まで歩いて家に入り、外からは見えなくなる（家の中で寝ている姿は room.js）。朝になると玄関から出てくる
// ・動きを減らす設定の人には、家の前に座っている絵を1枚だけ描く（夜は描かない）
(function () {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- 犬の絵（右向き）。O 毛 / L 明るい毛 / D 影 / W 胸の白い毛 / K 目と鼻 / P 舌。1文字が細かいドット1つ ----
  const SPRITES = {
    walk1: [
      "..............D..D..",
      ".............DOD.DOD",
      "..LLL........OOOOOOO",
      ".LLOLL......OOOOOKOO",
      "LLOOOLL....OOOOOOOOK",
      ".LOOOOLOOOOOOOWWOOO.",
      "..LOOOOOOOOOOWWWWP..",
      "..OOOOOOOOOOOWWWW...",
      ".DOOOOOOOOOOOOWWO...",
      ".DOOOOOOOOOOOOOOO...",
      "..DOOOOOOOOOOOOOD...",
      "...DDDDDDDDDDDDD....",
      "...OO.OO....OO.OO...",
      "...DD.DD....DD.DD...",
    ],
    walk2: [
      "..............D..D..",
      ".............DOD.DOD",
      "..LLL........OOOOOOO",
      ".LLOLL......OOOOOKOO",
      "LLOOOLL....OOOOOOOOK",
      ".LOOOOLOOOOOOOWWOOO.",
      "..LOOOOOOOOOOWWWWP..",
      "..OOOOOOOOOOOWWWW...",
      ".DOOOOOOOOOOOOWWO...",
      ".DOOOOOOOOOOOOOOO...",
      "..DOOOOOOOOOOOOOD...",
      "...DDDDDDDDDDDDD....",
      "..OO...OO..OO...OO..",
      "..DD...DD..DD...DD..",
    ],
    sit: [
      "..............D..D..",
      ".............DOD.DOD",
      "..LLL........OOOOOOO",
      ".LLOLL......OOOOOKOO",
      "LLOOOLL.....OOOOOOOK",
      ".LOOOOL....OOOOWWOO.",
      "..LOOOOOOOOOOOWWWWP.",
      "..OOOOOOOOOOOOWWWW..",
      ".DOOOOOOOOOOOOWWW...",
      ".DOOOOOOOOOOOOOWO...",
      ".DOOOOOOOOOOOOOOO...",
      "..DOOOOOOOOOOOOOO...",
      "..DDOOO.....OO.OO...",
      "...DDDD.....DD.DD...",
    ],
  };
  const SW = 20, SH = 14;   // 細かいドットの数（シーン単位では 10×7）
  const BASE = { O: [232, 146, 58], L: [248, 196, 120], D: [186, 104, 36], W: [252, 234, 196], K: [40, 28, 22], P: [232, 106, 122] };
  // 昼を1としたときの、風景の明るさ（家の壁の色から求めた。R, G, B）
  const TINT = { morning: [0.98, 0.97, 0.93], day: [1, 1, 1], evening: [0.94, 0.87, 0.81], night: [0.44, 0.43, 0.6] };

  // ---- 風景の中の位置（シーン単位。img/hero-*.png の細かいドット2つが1） ----
  const IMG_W = 400, IMG_H = 216;
  const X0 = 20, Y0 = 150, NX = 112, NY = 26;   // 描く範囲
  const AREA = { x1: 30, x2: 118, y1: 167, y2: 172 };   // 足もとが動ける範囲（家の前の草地）
  const DOOR = { x: 68, y: 167 };   // 玄関の前
  const isNight = () => document.documentElement.getAttribute("data-time") === "night";

  const canvas = document.createElement("canvas");
  canvas.width = NX * 2;
  canvas.height = NY * 2;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;z-index:-1;pointer-events:none;image-rendering:pixelated";
  hero.style.isolation = "isolate";   // z-index:-1 を「背景の上・文字の下」に収める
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
  }
  place();
  if ("ResizeObserver" in window) new ResizeObserver(place).observe(hero);
  else window.addEventListener("resize", place);

  // ---- 犬の様子 ----
  const rand = (a, b) => a + Math.random() * (b - a);
  // state：walk 歩く / sit 座って休む / home 家の中（夜）
  const dog = { x: 56, y: 170, tx: 56, ty: 170, right: true, state: isNight() ? "home" : "sit", wait: rand(1, 3), legs: 0, hop: 0, going: false };

  function nextTarget() {
    // 今いる所から近すぎず遠すぎない場所を選ぶ
    let tx;
    do tx = rand(AREA.x1, AREA.x2); while (Math.abs(tx - dog.x) < 10);
    dog.tx = tx;
    dog.ty = Math.round(rand(AREA.y1, AREA.y2));
    dog.state = "walk";
  }

  function update(dt) {
    if (dog.hop > 0) dog.hop = Math.max(0, dog.hop - dt);
    // 夜になったら玄関へ向かう。朝・昼・夕方になったら玄関から出てくる
    if (isNight() && dog.state !== "home" && !dog.going) {
      dog.going = true;
      dog.tx = DOOR.x; dog.ty = DOOR.y; dog.state = "walk";
    }
    if (!isNight() && dog.state === "home") {
      dog.x = DOOR.x; dog.y = DOOR.y; dog.state = "sit"; dog.wait = rand(0.8, 1.5);
    }
    if (!isNight()) dog.going = false;
    if (dog.state === "home") return;
    if (dog.state === "sit") {
      dog.wait -= dt;
      if (dog.wait <= 0) nextTarget();
      return;
    }
    const dx = dog.tx - dog.x, dy = dog.ty - dog.y, dist = Math.hypot(dx, dy);
    const speed = 7;   // ドット/秒。とことこ歩く
    if (dist < 0.5) {
      if (dog.going) { dog.state = "home"; dog.going = false; return; }
      dog.state = "sit";
      dog.wait = Math.random() < 0.3 ? rand(4, 7) : rand(1.2, 3);
      return;
    }
    const step = Math.min(dist, speed * dt);
    dog.x += (dx / dist) * step;
    dog.y += (dy / dist) * step;
    if (Math.abs(dx) > 0.3) dog.right = dx > 0;
    dog.legs += dt;
  }

  // 押されたら跳ねる（0.45秒）
  const HOP = 0.45;
  function hopHeight() {
    const t = 1 - dog.hop / HOP;   // 0 → 1
    return dog.hop > 0 ? Math.round(4 * t * (1 - t) * 6) : 0;   // いちばん高いところで細かいドット6つ（シーン単位で3）
  }

  // ---- 描く ----
  function colors() {
    const t = TINT[document.documentElement.getAttribute("data-time")] || TINT.day;
    const out = {};
    for (const k in BASE) out[k] = "rgb(" + BASE[k].map((c, i) => Math.round(c * t[i])).join(",") + ")";
    return out;
  }
  function draw() {
    g.clearRect(0, 0, NX * 2, NY * 2);
    if (dog.state === "home" || (still && isNight())) return;
    const pal = colors();
    const rows = dog.state === "sit" && dog.hop === 0 ? SPRITES.sit : Math.floor(dog.legs / 0.16) % 2 ? SPRITES.walk2 : SPRITES.walk1;
    const ox = Math.round(dog.x * 2) - SW / 2 - X0 * 2;   // 細かいドットの座標
    const oy = Math.round(dog.y * 2) + 2 - SH - Y0 * 2 - hopHeight();
    for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) {
      const c = rows[j][dog.right ? i : SW - 1 - i];
      if (c === ".") continue;
      g.fillStyle = pal[c];
      g.fillRect(ox + i, oy + j, 1, 1);
    }
  }

  // 犬を押したら跳ねる。犬の絵のまわり1ドットまでを当たりにする
  hero.addEventListener("click", (e) => {
    if (still || e.target.closest("a, button")) return;
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left - left) / scale + X0, y = (e.clientY - r.top - top) / scale + Y0;
    if (dog.state !== "home" && Math.abs(x - dog.x) <= SW / 4 + 1 && y >= dog.y - SH / 2 - 1 && y <= dog.y + 1) dog.hop = HOP;
  });

  // 時間帯のボタンで data-time が変わったら、色を塗り直す
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-time"] });

  draw();
  if (still) return;

  // ---- 動かす：1秒に約15回描き直す。ヘッダーが画面の外にあるときは止める ----
  let visible = true, prev = 0, stock = 0;
  if ("IntersectionObserver" in window) new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; }).observe(hero);
  requestAnimationFrame(function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - prev) / 1000);
    prev = now;
    if (!visible) return;
    stock += dt;
    if (stock < 1 / 15) return;
    update(stock);
    stock = 0;
    draw();
  });
})();
