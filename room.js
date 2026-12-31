// room.js : ヘッダーの家の窓を押すと、家の中（ドット絵の部屋）をのぞける
//
// ・部屋の家具はいつも同じ。置いてある物が、時間帯（朝・昼・夕方・夜）で入れ替わる
// ・置いてある物は「わたしを表す100のこと」（me100.js の ME100）から選んでいる
// ・物を押すと、その言葉と、100のことの何番かが出る
// ・置いてある物は、数秒に1回、どれか1つの角で小さな星が「きらっ」と光り、「押せる」ことを知らせる
// ・夜はポメラニアンが家に帰ってきて、ラグの上で寝ている（外を歩く犬は dog.js）
// ・夜は壁にカレンダーが掛かっていて、押すと自分だけの日記（合言葉で入る別のサイト）を開く
(function () {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- 風景の中の窓の位置（シーン単位。img/hero-*.png の細かいドット2つが1） ----
  const IMG_W = 400, IMG_H = 216;
  const WIN = { x: 48, y: 153, w: 13, h: 13 };

  // 窓の上に、透明なボタンを重ねる（キーボードでも開けるように）
  const peek = document.createElement("button");
  peek.type = "button";
  peek.className = "peek";
  peek.setAttribute("aria-label", "家の中をのぞく");
  hero.appendChild(peek);
  function place() {
    const w = hero.clientWidth, h = hero.clientHeight;
    const s = Math.max(w / IMG_W, h / IMG_H);
    const left = (w - IMG_W * s) * 0.15, top = h - IMG_H * s;
    Object.assign(peek.style, {
      left: left + WIN.x * s + "px", top: top + WIN.y * s + "px",
      width: WIN.w * s + "px", height: WIN.h * s + "px",
    });
  }
  place();
  if ("ResizeObserver" in window) new ResizeObserver(place).observe(hero);
  else window.addEventListener("resize", place);

  // ---- 部屋の大きさ（ドット） ----
  const W = 160, H = 96;
  const NAMES = { morning: "朝", day: "昼", evening: "夕方", night: "夜" };

  // ---- 置いてある物の絵。1文字が1ドット、. は透明 ----
  const ART = {
    bag: { // エチオピア（コーヒー豆の袋）
      pal: { b: "#c89b6d", B: "#9c7048", w: "#f6efe2", r: "#c4473c" },
      rows: [".BBBBB.", "bbbbbbb", "bbbbbbb", "bwwwwwb", "bwrrrwb", "bwwwwwb", "bbbbbbb", "bbbbbbb", "BBBBBBB"],
    },
    moka: { // マキネッタ
      pal: { s: "#c9ced8", S: "#8a91a0", k: "#2a2a2a" },
      rows: ["..sss...", ".sssss..", ".ssSssk.", ".ssSss.k", ".ssSssk.", "..sSs...", ".sssss..", "sssSsss.", "sssSsss.", "SSSSSSS."],
    },
    mochi: { // 餅
      pal: { m: "#fbf7ee", g: "#c79a5a", w: "#f4f4f4", W: "#c8ccd4" },
      rows: ["..mm...mm..", ".mgmm.mmgm.", ".mmmm.mmmm.", "wwwwwwwwwww", ".WWWWWWWWW."],
    },
    leash: { // 散歩（リード）
      pal: { r: "#d0453c", y: "#d8d0a0" },
      rows: ["..rrrrr....", ".r.....r...", ".r.....rrry", "..rrrrr...y"],
    },
    pic: { // PICマイコン
      pal: { g: "#3f8a4a", G: "#2c6a36", k: "#222222", y: "#e0c060" },
      rows: [".y.y.y.y.", "ggkkkkkgg", "ggkkkkkgg", "gGgggggGg"],
    },
    printer: { // 3Dプリンター（小さなポメを印刷中）
      pal: { k: "#30333a", s: "#8a91a0", n: "#d0453c", o: "#f29a48", b: "#b8bec8" },
      rows: ["kkkkkkkkkkkkkk", "k.ssssnnssss.k", "k......n.....k", "k............k", "k.....oo.....k", "k....oooo....k", "k....oooo....k", "kbbbbbbbbbbbbk", "kkkkkkkkkkkkkk", "kk..........kk"],
    },
    iron: { // はんだ付け（はんだごてとこて台）
      pal: { b: "#3d6fd8", s: "#c9ced8", S: "#8a91a0", k: "#30333a" },
      rows: ["...........bb", ".........bbb.", ".......Sss...", ".....sSs.....", "...ss.S......", "..s..SSS.....", "....kkkkk...."],
    },
    robot: { // ロボコン
      pal: { s: "#b8bec8", S: "#7c8494", e: "#44a8f4", k: "#30333a", r: "#d0453c" },
      rows: ["....r.....", "....S.....", "..ssssss..", "..seesee..", "..ssssss..", "..SSSSSS..", ".ssssssss.", "sSssrrssSs", ".ssssssss.", ".kk....kk.", ".kk....kk."],
    },
    senbei: { // せんべい
      pal: { b: "#c98a4a", B: "#8a5a2a", n: "#2a3a2a" },
      rows: [".bbbbbbb.", "bbbnnnbbb", "BBBBBBBBB", ".bbbbbbb.", "bbbbbbbbb", "BBBBBBBBB"],
    },
    roaster: { // 自家焙煎（手網で豆を煎る）
      pal: { k: "#3a3a3a", b: "#7a4a2a", h: "#a8784a" },
      rows: ["..b.bb.bb.......", ".kbbbbbbbbk.....", ".kkkkkkkkkkhhhhh", "..kkkkkkkk......"],
    },
    highball: { // ハイボール
      pal: { g: "#cfe6f2", a: "#e8b85a", i: "#f6fbff", w: "#fff4d0" },
      rows: ["g...g", "gaiag", "gaaag", "gawag", "giaag", "gaaag", "gawag", "gaaag", "ggggg"],
    },
    boardgame: { // ボドゲ（箱とサイコロ）
      pal: { r: "#d0453c", R: "#9c2f2a", y: "#f2c46d", w: "#f6f6f6", k: "#30333a" },
      rows: ["rrrrrrrrrrr....", "rywywrrrrrr.www", "rrrrrrrrrrr.wkw", "RRRRRRRRRRR.www"],
    },
    books: { // ドストエフスキー（分厚い本）
      pal: { r: "#8a2f3a", n: "#2f3f6a", g: "#2f5a3f", y: "#d8b860" },
      rows: ["rrrr....gggg", "rrrrnnnngggg", "ryyrnnnngyyg", "rrrrnyyngggg", "rrrrnnnngggg", "rrrrnnnngggg", "ryyrnnnngyyg", "rrrrnyyngggg", "rrrrnnnngggg", "rrrrnnnngggg"],
    },
    bottle: { // アードベック（ウイスキーの瓶）
      pal: { G: "#1f3a2a", g: "#3f6a4a", l: "#efe6cf", k: "#6a4a2a" },
      rows: ["..k..", "..G..", "..G..", ".GGG.", "GgGGG", "GgGGG", "lllll", "lkkkl", "lllll", "GgGGG", "GGGGG", "GGGGG"],
    },
    cheese: { // 燻製（スモークチーズ）
      pal: { c: "#e8b04a", C: "#9a5a2a", w: "#f4f4f4" },
      rows: ["..CC..CC..", ".Cccc.Ccc.", ".cccc.ccc.", "wwwwwwwwww"],
    },
    novel: { // 砂の女（本）
      pal: { b: "#e6d6a8", B: "#b89a5a", s: "#c8a860" },
      rows: ["BBBBBBB", "bbsbsbb", "bbbbbbb"],
    },
    calendar: { // カレンダー（夜だけ。押すと日記を開く）
      pal: { k: "#4a4a52", r: "#d0453c", w: "#f6f3ea", g: "#8a8f9c", s: "#c8c0b0" },
      rows: [
        "..k.......k..",
        "rrkrrrrrrrkrr",
        "rrrrrrrrrrrrr",
        "wwwwwwwwwwwww",
        "wgwgwgwgwgwgw",
        "wwwwwwwwwwwww",
        "wgwgwgwgwgwgw",
        "wwwwwwwwwwwww",
        "wgwgwrwgwgwgw",
        "wwwwwwwwwwwww",
        "wgwgwgwgwgwgw",
        "wwwwwwwwwwwww",
        "sssssssssssss",
      ],
    },
    sleeper: { // 寝ているポメラニアン
      pal: { O: "#e8923a", L: "#f8c478", D: "#ba6824", W: "#fceac4", K: "#28201a" },
      rows: ["...LLLL.....", "..LLOOLL.D.D", ".LOOOOOLDOOO", ".OOOOOOOOKKO", ".OOOOOOOWWWO", "..DDDDDDDDD."],
    },
  };

  const DIARY_URL = "https://diary.diary-worker.workers.dev/";   // 自分だけの日記（別のリポジトリ diary-worker）

  // ---- 時間帯ごとの置き物。word は ME100 の言葉、slot は置き場所 ----
  const ITEMS = {
    morning: [
      { word: "エチオピア", art: "bag", x: 14, y: 25 },
      { word: "マキネッタ", art: "moka", x: 106, y: 50 },
      { word: "餅", art: "mochi", x: 118, y: 55 },
      { word: "世界遺産", pic: "fuji" },
      { word: "散歩", art: "leash", x: 66, y: 84 },
    ],
    day: [
      { word: "PICマイコン", art: "pic", x: 16, y: 30 },
      { word: "3Dプリンター", art: "printer", x: 104, y: 50 },
      { word: "はんだ付け", art: "iron", x: 120, y: 53 },
      { word: "数学", pic: "graph" },
      { word: "ロボコン", art: "robot", x: 68, y: 76 },
    ],
    evening: [
      { word: "せんべい", art: "senbei", x: 16, y: 28 },
      { word: "自家焙煎", art: "roaster", x: 103, y: 56 },
      { word: "ハイボール", art: "highball", x: 124, y: 51 },
      { word: "ドット絵", pic: "pom" },
      { word: "ボドゲ", art: "boardgame", x: 66, y: 82 },
    ],
    night: [
      { word: "ドストエフスキー", art: "books", x: 14, y: 24 },
      { word: "アードベック", art: "bottle", x: 108, y: 48 },
      { word: "燻製", art: "cheese", x: 117, y: 56 },
      { word: "スイス", pic: "alps" },
      { word: "砂の女", art: "novel", x: 22, y: 61 },
      { word: "安楽椅子探偵", box: { x: 8, y: 42, w: 36, h: 44 } },
      { word: "ポメラニアン", art: "sleeper", x: 67, y: 80 },
      { word: "日記", art: "calendar", x: 142, y: 14, link: DIARY_URL },
    ],
  };
  const FRAME = { x: 112, y: 12, w: 26, h: 20 };   // 壁の絵の額縁

  // ---- 部屋の色（時間帯ごと） ----
  const LOOK = {
    morning: { sky: "#cfe3f7", wall: "#f3e6cf", tint: [1, 0.98, 0.95], patch: [1.12, 1.1, 1.04], shift: 10 },
    day: { sky: "#7cc0f5", wall: "#f6ecd8", tint: [1, 1, 1], patch: [1.12, 1.12, 1.1], shift: 0 },
    evening: { sky: "#f3a07a", wall: "#f0dcc0", tint: [1, 0.88, 0.78], patch: [1.18, 1.02, 0.86], shift: -14 },
    night: { sky: "#1b2140", wall: "#e8dcc6", tint: [0.5, 0.5, 0.68], patch: null, shift: 0 },
  };

  // ---- 部屋を描く ----
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  canvas.className = "room-canvas";
  const g = canvas.getContext("2d");
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  function sprite(name, x, y) {
    const a = ART[name];
    a.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (a.pal[row[i]]) rect(x + i, y + j, 1, 1, a.pal[row[i]]);
    });
  }
  function size(name) {
    const r = ART[name].rows;
    return { w: Math.max(...r.map((s) => s.length)), h: r.length };
  }

  // 額縁の中の絵
  function picture(kind) {
    const { x, y, w, h } = { x: FRAME.x + 2, y: FRAME.y + 2, w: FRAME.w - 4, h: FRAME.h - 4 };
    if (kind === "fuji" || kind === "alps") {
      const night = kind === "alps";
      rect(x, y, w, h, night ? "#26305a" : "#a8d4f6");
      if (night) [[2, 2], [9, 1], [17, 3], [14, 5]].forEach(([i, j]) => rect(x + i, y + j, 1, 1, "#fff6c8"));
      const peaks = night ? [[6, 6], [14, 4]] : [[11, 5]];
      for (const [px, py] of peaks) for (let j = py; j < h; j++) {
        const half = j - py;
        for (let i = px - half; i <= px + half; i++) if (i >= 0 && i < w) rect(x + i, y + j, 1, 1, j - py < 3 ? "#f6f8fc" : night ? "#56648e" : "#5a7fb8");
      }
      if (!night) rect(x, y + h - 2, w, 2, "#6fae5a");
    } else if (kind === "graph") {
      rect(x, y, w, h, "#2f5a46");
      rect(x + 2, y + h / 2, w - 4, 1, "#cfe0d4");
      rect(x + 3, y + 2, 1, h - 4, "#cfe0d4");
      for (let i = 0; i < w - 6; i++) rect(x + 4 + i, y + Math.round(h / 2 - 4 * Math.sin(i / 2.6)), 1, 1, "#f2d06a");
    } else if (kind === "pom") {
      rect(x, y, w, h, "#eaf5fe");
      const pom = ["......D.D.", ".LLL..OOOO", "LLOLLOOOKO", ".LOOOOOWWK", ".OOOOOOWW.", ".OOOOOOOO.", "..D.D.D.D."];
      const pal = { O: "#e8923a", L: "#f8c478", D: "#ba6824", W: "#fceac4", K: "#28201a" };
      pom.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) rect(x + 6 + i, y + 5 + j, 1, 1, pal[row[i]]); });
    }
  }

  let time = "day", selected = null, blink = true, breath = 0;
  let spark = null;   // 今光っている物と、何コマ目か
  // 星の形（中心からのずれと色）。1コマずつ、ふくらんでしぼむ
  const STAR = [
    [[0, 0, 1]],
    [[0, 0, 0], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1]],
    [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [2, 0, 1], [-2, 0, 1], [0, 2, 1], [0, -2, 1]],
    [[0, 0, 0], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1]],
    [[0, 0, 1]],
  ];
  const STAR_COLORS = ["#ffffff", "#fff3b0"];
  const FRAMES = [0, 1, 2, 2, 3, 1, 4];

  function drawRoom() {
    const L = LOOK[time];
    // 壁と腰板
    rect(0, 0, W, 70, L.wall);
    rect(0, 56, W, 1, "#c9b08c");
    rect(0, 57, W, 13, "#e2cfae");
    // 床（板張り）
    rect(0, 70, W, 26, "#b07a4a");
    for (let j = 70; j < H; j += 6) rect(0, j, W, 1, "#8f5f36");
    for (let j = 70, n = 0; j < H; j += 6, n++) for (let i = (n % 2) * 14; i < W; i += 28) rect(i, j + 1, 1, 5, "#9a6a40");
    // 窓（外の空）とカーテン
    rect(62, 10, 36, 30, "#6a5038");
    rect(64, 12, 32, 26, L.sky);
    if (time === "night") {
      [[68, 15], [74, 28], [88, 17], [91, 31], [70, 33]].forEach(([i, j]) => rect(i, j, 1, 1, "#fff6c8"));
      rect(84, 14, 4, 4, "#f8eab0"); rect(83, 15, 1, 2, "#f8eab0"); rect(86, 14, 2, 2, L.sky);
    } else if (time === "evening") {
      rect(84, 30, 7, 4, "#ff8a4a"); rect(85, 29, 5, 1, "#ff8a4a");
      rect(64, 34, 32, 4, "#f6c08a");
    } else {
      rect(68, 16, 8, 2, "#ffffff"); rect(70, 15, 4, 1, "#ffffff");
      if (time === "day") { rect(86, 26, 6, 2, "#ffffff"); rect(87, 25, 3, 1, "#ffffff"); }
    }
    rect(79, 12, 2, 26, "#6a5038");
    rect(64, 24, 32, 2, "#6a5038");
    rect(60, 40, 40, 2, "#8a6a4a");
    rect(56, 8, 6, 36, "#c8b4dc"); rect(98, 8, 6, 36, "#c8b4dc");
    rect(57, 8, 1, 36, "#b29ccb"); rect(102, 8, 1, 36, "#b29ccb");
    rect(54, 7, 52, 2, "#6a5038");
    // 壁の棚
    rect(6, 34, 42, 2, "#8a5a32");
    rect(10, 36, 2, 3, "#6a4426"); rect(42, 36, 2, 3, "#6a4426");
    // ラグ
    rect(54, 84, 40, 7, "#7a97df"); rect(52, 85, 44, 5, "#7a97df");
    rect(54, 86, 40, 1, "#d0c4e5"); rect(54, 88, 40, 1, "#d0c4e5");
    // 安楽椅子
    rect(14, 42, 24, 22, "#5f7f5a"); rect(15, 43, 22, 1, "#78986f");
    rect(12, 64, 28, 8, "#5f7f5a"); rect(12, 64, 28, 1, "#78986f");
    rect(8, 56, 6, 18, "#4d6a48"); rect(38, 56, 6, 18, "#4d6a48");
    rect(8, 56, 6, 1, "#78986f"); rect(38, 56, 6, 1, "#78986f");
    rect(10, 74, 32, 8, "#4d6a48");
    rect(12, 82, 2, 4, "#5a3a22"); rect(38, 82, 2, 4, "#5a3a22");
    // フロアランプ（夜に灯る）
    rect(48, 30, 1, 56, "#4a4a52"); rect(45, 85, 7, 1, "#4a4a52");
    rect(44, 26, 9, 5, time === "night" ? "#ffe9a8" : "#e6d6b0"); rect(45, 25, 7, 1, time === "night" ? "#ffe9a8" : "#e6d6b0");
    // テーブル
    rect(100, 60, 52, 3, "#8a5a32"); rect(100, 60, 52, 1, "#a8784a");
    rect(104, 63, 3, 21, "#6a4426"); rect(145, 63, 3, 21, "#6a4426");

    // 置き物
    for (const it of ITEMS[time]) {
      if (it.pic) {   // 額縁ごと
        rect(FRAME.x, FRAME.y, FRAME.w, FRAME.h, "#8a5a32");
        rect(FRAME.x + 1, FRAME.y + 1, FRAME.w - 2, FRAME.h - 2, "#c89b6d");
        picture(it.pic);
      } else if (it.art) sprite(it.art, it.x, it.y);
    }
    // 寝ている犬の Zzz（ゆっくり浮かぶ）
    if (time === "night") {
      const zy = 74 - (breath % 3);
      rect(80, zy, 3, 1, "#eaf5fe"); rect(81, zy + 1, 1, 1, "#eaf5fe"); rect(80, zy + 2, 3, 1, "#eaf5fe");
      if (breath % 2) { rect(84, zy - 4, 2, 1, "#eaf5fe"); rect(84, zy - 3, 2, 1, "#eaf5fe"); }
    }

    light(L);

    // 「きらっ」と光る星（物の右上の角）
    if (spark) {
      const b = boxOf(spark.it), cx = Math.min(W - 3, b.x + b.w - 1), cy = Math.max(2, b.y);
      STAR[FRAMES[spark.frame]].forEach(([dx, dy, c]) => rect(cx + dx, cy + dy, 1, 1, STAR_COLORS[c]));
    }

    // 選んだ物の上に矢印
    if (selected && blink) {
      const b = boxOf(selected);
      const cx = Math.round(b.x + b.w / 2), ty = Math.max(1, b.y - 5);
      rect(cx - 2, ty, 5, 1, "#44a8f4"); rect(cx - 1, ty + 1, 3, 1, "#44a8f4"); rect(cx, ty + 2, 1, 1, "#44a8f4");
    }
  }

  // 光の当たり方。全体に時間帯の色を掛け、窓から床に差す日だまりと、夜のランプのまわりを明るくする
  function light(L) {
    const img = g.getImageData(0, 0, W, H), d = img.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (x >= 64 && x < 96 && y >= 12 && y < 38) continue;   // 窓の外は、そのままの空の色
      let f = L.tint;
      if (L.patch && y >= 72 && y < 94) {
        const off = ((y - 72) * L.shift) / 22, edge = (x + y) % 2;   // 日だまりは床で斜めに伸びる。ふちは市松
        const x1 = 62 + off, x2 = 98 + off;
        if ((x >= x1 + 1 && x < x2 - 1) || ((x >= x1 && x < x2) && edge)) f = L.patch.map((p, i) => p * L.tint[i]);
      }
      if (time === "night") {
        if (x >= 44 && x < 53 && y >= 25 && y < 31) continue;   // 灯っているランプのかさは、そのままの明るさ
        // ランプのかさから床へ、下に向かって広がる光。ふちは市松
        const half = 5 + (y - 31) * 0.62, dx = Math.abs(x - 48.5);
        if (y >= 31 && dx < half) f = [0.92, 0.85, 0.72];
        else if (y >= 31 && dx < half + 4 && (x + y) % 2) f = [0.7, 0.66, 0.72];
      }
      const k = (y * W + x) * 4;
      d[k] = Math.min(255, d[k] * f[0]); d[k + 1] = Math.min(255, d[k + 1] * f[1]); d[k + 2] = Math.min(255, d[k + 2] * f[2]);
    }
    g.putImageData(img, 0, 0);
  }

  function boxOf(it) {
    if (it.box) return it.box;
    if (it.pic) return FRAME;
    const s = size(it.art);
    return { x: it.x, y: it.y, w: s.w, h: s.h };
  }
  // ---- のぞき窓（dialog） ----
  const dlg = document.createElement("dialog");
  dlg.className = "room";
  dlg.setAttribute("aria-labelledby", "room-title");
  dlg.innerHTML =
    '<div class="room-head"><p class="room-title" id="room-title"></p>' +
    '<button type="button" class="room-close">とじる</button></div>' +
    '<div class="room-stage"></div>' +
    '<p class="room-caption" aria-live="polite"></p>';
  // 部屋の絵の上に、物ごとに透明なボタンを重ねる。カーソルを乗せると物の名前が出る（style.css の .room-spot）
  const stage = dlg.querySelector(".room-stage");
  stage.appendChild(canvas);
  document.body.appendChild(dlg);
  const title = dlg.querySelector(".room-title");
  const caption = dlg.querySelector(".room-caption");


  function numberOf(word) {
    const i = typeof ME100 !== "undefined" ? ME100.indexOf(word) : -1;
    return i < 0 ? "" : "No." + String(i + 1).padStart(3, "0");
  }
  function select(it) {
    selected = it;
    blink = true;
    if (it) {
      caption.innerHTML = "";
      const strong = document.createElement("strong");
      strong.textContent = it.word;
      const link = document.createElement("a");
      link.href = "100/";
      link.textContent = "わたしを表す100のこと " + numberOf(it.word);
      caption.append(strong, link);
    } else {
      caption.textContent = "";
    }
    stage.querySelectorAll("button.room-spot").forEach((b) => b.setAttribute("aria-pressed", String(!!it && b.dataset.word === it.word)));
    drawRoom();
  }

  function open() {
    time = document.documentElement.getAttribute("data-time") || "day";
    title.textContent = "家の中（" + NAMES[time] + "）";
    stage.querySelectorAll(".room-spot").forEach((b) => b.remove());
    // 大きい物から先に置く。重なっているところは、後から置いた小さい物が押せる
    ITEMS[time].slice().sort((a, b) => boxOf(b).w * boxOf(b).h - boxOf(a).w * boxOf(a).h).forEach((it) => {
      const r = boxOf(it);
      // 日記のカレンダーは、ほかのページへ移るのでリンクにする。ほかの物は、名前を出すボタン
      const b = document.createElement(it.link ? "a" : "button");
      if (it.link) b.href = it.link; else b.type = "button";
      b.className = "room-spot";
      b.dataset.word = it.word;
      b.setAttribute("aria-label", it.word);
      Object.assign(b.style, {
        left: ((r.x - 1) / W) * 100 + "%", top: ((r.y - 1) / H) * 100 + "%",
        width: ((r.w + 2) / W) * 100 + "%", height: ((r.h + 2) / H) * 100 + "%",
      });
      if (!it.link) b.addEventListener("click", () => select(it));
      stage.appendChild(b);
    });
    select(null);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
  peek.addEventListener("click", open);
  dlg.querySelector(".room-close").addEventListener("click", () => dlg.close());
  // 部屋の外（暗いところ）を押しても閉じる
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });


  // 開いている間だけ、数秒に1回、置いてある物のどれか1つを光らせる
  let order = [];
  function twinkle() {
    setTimeout(twinkle, 2000 + Math.random() * 1200);
    if (!dlg.open) return;
    if (!order.length || !order.every((it) => ITEMS[time].includes(it))) order = ITEMS[time].slice().sort(() => Math.random() - 0.5);
    const it = order.pop();
    FRAMES.forEach((_, f) => setTimeout(() => { spark = { it, frame: f }; drawRoom(); }, f * 80));
    setTimeout(() => { spark = null; drawRoom(); }, FRAMES.length * 80);
  }
  if (!still) setTimeout(twinkle, 1000);

  // 開いている間だけ、矢印の点滅と Zzz を動かす
  if (!still) setInterval(() => {
    if (!dlg.open) return;
    blink = !blink || !selected;
    breath++;
    drawRoom();
  }, 600);
})();
