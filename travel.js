// travel.js : 世界地図 ⇔ 国別ページの切り替えロジック
// 地図データ(#world-map)の中身は assets/world-map.svg と同じもの。
// 国ごとの要素は、単独の国なら <path id="xx">、複数パーツがある国なら
// <g id="xx"> になっている（どちらも1枚のグループ<g>の直下）ため、
// "#world-map > g > [id]" でその両方を拾う。

const worldMap = document.getElementById("world-map");
const mapView = document.getElementById("map-view");
const countryView = document.getElementById("country-view");
const countryNameEl = document.getElementById("country-name");
const countryPhotosEl = document.getElementById("country-photos");
const backToMapButton = document.getElementById("back-to-map");

// 訪問済みの国に、クリック・キーボード操作用の属性とイベントを付ける
function setupVisitedCountries() {
  if (!worldMap) return;

  const countryElements = worldMap.querySelectorAll(":scope > g > [id]");
  const foundCodes = new Set();

  countryElements.forEach((el) => {
    const code = el.id.toLowerCase();
    const data = travelData[code];
    if (!data) return;

    foundCodes.add(code);
    el.classList.add("visited");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", data.name);

    const openCountry = () => {
      location.hash = "country=" + code;
    };
    el.addEventListener("click", openCountry);
    el.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openCountry();
      }
    });
  });

  // travelDataにあるのに地図上で見つからない国コード＝タイプミスの可能性
  Object.keys(travelData).forEach((code) => {
    if (!foundCodes.has(code)) {
      console.warn(`travel-data.js の "${code}" に対応する国が地図内に見つかりません`);
    }
  });
}

// 写真一覧を描画する（写真がまだ無ければ準備中プレースホルダーを表示）
function renderPhotos(photos) {
  countryPhotosEl.innerHTML = "";

  if (!photos || photos.length === 0) {
    const placeholder = document.createElement("div");
    placeholder.className = "photo-placeholder";
    placeholder.textContent = "写真は準備中です";
    countryPhotosEl.appendChild(placeholder);
    return;
  }

  photos.forEach((photo) => {
    const figure = document.createElement("figure");
    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.caption || "";
    figure.appendChild(img);
    if (photo.caption) {
      const caption = document.createElement("figcaption");
      caption.textContent = photo.caption;
      figure.appendChild(caption);
    }
    countryPhotosEl.appendChild(figure);
  });
}

// location.hash を見て、地図ビューと国別ビューを切り替える
function render() {
  const match = location.hash.match(/^#country=([a-z_]+)$/i);
  const code = match ? match[1].toLowerCase() : null;
  const data = code ? travelData[code] : null;

  if (data) {
    mapView.hidden = true;
    countryView.hidden = false;
    countryNameEl.textContent = data.name;
    renderPhotos(data.photos);
  } else {
    mapView.hidden = false;
    countryView.hidden = true;
  }
}

if (backToMapButton) {
  backToMapButton.addEventListener("click", () => {
    location.hash = "";
  });
}

window.addEventListener("hashchange", render);
setupVisitedCountries();
render();
