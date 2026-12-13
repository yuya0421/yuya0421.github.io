import { geoEqualEarth, geoPath, geoCentroid, geoArea } from 'd3-geo';
import { feature } from 'topojson-client';
import fs from 'fs';
import { R } from './regions.mjs';

const w110 = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-110m.json'));
const w50 = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const f110 = feature(w110, w110.objects.countries).features;
const f50 = feature(w50, w50.objects.countries).features;

// coffee country iso numeric ids (as strings, 3-digit)
const coffee = ['076','170','320','188','591','340','222','558','484','604','068','218','388','214','192','332','630','862',
  '231','404','834','646','108','800','180','454','894','716','120','887',
  '360','626','598','704','418','764','104','156','356','608','158','840','524'];
// manual points for coffee areas where the country centroid is misleading
const manual = { '840': [-155.6, 19.6], '360': [104, -3.5], '156': [101, 24.5], '076': [-46, -16], '484': [-97.5, 18.5], '356': [76.2, 12.5], '180': [28.8, -1.8] };

const W = 1000;
const proj = geoEqualEarth().fitWidth(W, { type: 'Sphere' });
const path = geoPath(proj);
const r = (n) => Math.round(n * 10) / 10;
const shorten = (d) => d.replace(/-?\d+\.\d+/g, (m) => String(r(+m)));

const yTop = proj([0, 46])[1], yBot = proj([0, -42])[1];
const paths = {}, pts = {}, small = [];
for (const f of f110) {
  if (!f.id) continue;
  paths[f.id] = shorten(path(f));
}
for (const id of coffee) {
  let f = f110.find((x) => x.id === id);
  if (!f) {
    f = f50.find((x) => x.id === id);
    if (f) { paths[id] = shorten(path(f)); console.log('from 50m', id, f.properties.name); }
    else console.log('MISSING', id);
  }
  let ll = manual[id];
  if (!ll && f) {
    // centroid of largest polygon
    let g = f.geometry;
    if (g.type === 'MultiPolygon') {
      let best = null, ba = -1;
      for (const c of g.coordinates) { const a = geoArea({ type: 'Polygon', coordinates: c }); if (a > ba) { ba = a; best = c; } }
      g = { type: 'Polygon', coordinates: best };
    }
    ll = geoCentroid({ type: 'Feature', geometry: g });
  }
  const p = proj(ll);
  pts[id] = [r(p[0]), r(p[1] - yTop)];
  if (f) { const b = path.bounds(f); if ((b[1][0] - b[0][0]) * (b[1][1] - b[0][1]) < 40) small.push(id); }
}
// translate paths so y starts at 0 via viewBox instead (keep raw coords, give viewBox offset)
const box = (lon0, lon1, lat0, lat1) => {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let lo = lon0; lo <= lon1; lo += 1) for (let la = lat0; la <= lat1; la += 1) {
    const [x, y] = proj([lo, la]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return [r(x0), r(y0), r(x1 - x0), r(y1 - y0)];
};
const views = {
  world: [0, r(yTop), W, r(yBot - yTop)],
  americas: box(-118, -32, -28, 28),
  africa: box(-5, 58, -22, 22),
  asia: box(68, 158, -14, 32),
};
// pts are stored in raw coords
for (const id in pts) pts[id][1] = r(pts[id][1] + yTop);
const rpts = {};
for (const c in R) for (const n in R[c]) { const p = proj(R[c][n]); rpts[c + '|' + n] = [r(p[0]), r(p[1])]; }
fs.writeFileSync('world.json', JSON.stringify({ views, paths, pts, small, rpts }));
console.log('views', views, 'small', small, 'size', fs.statSync('world.json').size);
