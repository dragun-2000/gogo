// Đọc các nguồn bản đồ mở, chỉ lấy đúng phần quanh xã (không tải cả tệp lớn):
//   OpenStreetMap (đường, sông, địa danh)      © OpenStreetMap contributors, ODbL
//   Overture Maps (hình nhà)                    ODbL
//   ESA WorldCover 2021 (loại đất, ô 10 m)      CC BY 4.0
//   Terrain Tiles / SRTM (độ cao)               phạm vi công cộng
import {gunzipSync, inflateSync} from 'node:zlib';

const lay = async (u, o = {}, lan = 3) => {
  for (let i = 1; ; i++)
    try {
      const r = await fetch(u, {...o, headers: {'User-Agent': 'map-data-script/1.0', ...o.headers}, signal: AbortSignal.timeout(90000)});
      if (!r.ok) throw Error(`${r.status} ${u}`);
      return r;
    } catch (e) {
      if (i >= lan) throw e;
      await new Promise(k => setTimeout(k, 1500 * i));
    }
};
const khuc = async (u, dau, dai) => Buffer.from(await (await lay(u, {headers: {Range: `bytes=${dau}-${dau + dai - 1}`}})).arrayBuffer());
// làm việc song song nhưng có mức
export const songSong = async (L, n, f) => {
  const ra = [];
  let k = 0;
  await Promise.all(Array.from({length: n}, async () => { while (k < L.length) { const i = k++; ra[i] = await f(L[i], i); } }));
  return ra;
};
export const oTile = (lon, lat, z) => {
  const n = 2 ** z, s = Math.sin(lat * Math.PI / 180);
  return [(lon + 180) / 360 * n, (.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n];
};
export const oNguoc = (x, y, z) => {
  const n = 2 ** z;
  return [x / n * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n))) * 180 / Math.PI];
};
const cacTile = ([x0, y0, x1, y1], z) => {
  const [a, b] = oTile(x0, y1, z), [c, d] = oTile(x1, y0, z), L = [];
  for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) L.push([x, y]);
  return L;
};

const OV = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
const hoi = async q => {
  let loi;
  for (const u of OV)
    try { return (await (await lay(u, {method: 'POST', body: 'data=' + encodeURIComponent(q), headers: {'Content-Type': 'application/x-www-form-urlencoded'}}, 1)).json()).elements; } catch (e) { loi = e; }
  throw loi;
};

// Ranh giới hành chính: một vòng kín [[kinh độ, vĩ độ], ...]
export async function diaGioi(id) {
  const [r] = await hoi(`[out:json][timeout:60];rel(${id});out geom;`);
  const W = r.members.filter(m => m.type === 'way' && m.role !== 'inner').map(m => m.geometry.map(p => [p.lon, p.lat])), V = W.shift(), bang = (a, b) => a[0] === b[0] && a[1] === b[1];
  while (W.length) {
    const c = V.at(-1), i = W.findIndex(w => bang(w[0], c) || bang(w.at(-1), c));
    if (i < 0) throw Error('Ranh giới không khép kín');
    const [w] = W.splice(i, 1);
    if (!bang(w[0], c)) w.reverse();
    V.push(...w.slice(1));
  }
  return V;
}

export async function duong(lat, lon, r) {
  const q = `[out:json][timeout:60];(way(around:${r},${lat},${lon});relation(around:${r},${lat},${lon})["type"="multipolygon"];node(around:${r},${lat},${lon})[~"^(name|amenity|shop|tourism|historic|power|place)$"~"."];);out body geom;`;
  return hoi(q);
}

// ---- PMTiles + MVT
const so = (b, o) => { let r = 0, k = 1, c; do { c = b[o.p++]; r += (c & 127) * k; k *= 128; } while (c & 128); return r; };
function thuMuc(b) {
  const o = {p: 0}, n = so(b, o), L = Array.from({length: n}, () => ({}));
  let id = 0;
  for (const e of L) e.id = id += so(b, o);
  for (const e of L) e.chay = so(b, o);
  for (const e of L) e.dai = so(b, o);
  L.forEach((e, i) => { const v = so(b, o); e.dau = v ? v - 1 : L[i - 1].dau + L[i - 1].dai; });
  return L;
}
const maTile = (z, x, y) => {
  let r = (4 ** z - 1) / 3;
  for (let s = 2 ** (z - 1); s >= 1; s /= 2) {
    const rx = x & s ? 1 : 0, ry = y & s ? 1 : 0;
    r += s * s * ((3 * rx) ^ ry);
    if (!ry) {
      if (rx) { x = s - 1 - (x & (s - 1)); y = s - 1 - (y & (s - 1)); } else { x &= s - 1; y &= s - 1; }
      [x, y] = [y, x];
    }
  }
  return r;
};
export async function tileVector(url, khung, z) {
  const h = await khuc(url, 0, 16384), u = p => Number(h.readBigUInt64LE(p));
  const [gocD, gocL, , , laD, , tile] = [u(8), u(16), u(24), u(32), u(40), u(48), u(56)], nen = h[97], nenT = h[98], zmax = h[101];
  if (z > zmax) z = zmax;
  const mo = (b, k) => k === 2 ? gunzipSync(b) : b;
  const goc = thuMuc(mo(await khuc(url, gocD, gocL), nen)), nho = new Map();
  const tim = async id => {
    let L = goc;
    for (let sau = 0; sau < 4; sau++) {
      let e = null;
      for (const q of L) { if (q.id > id) break; e = q; }
      if (!e) return null;
      if (e.chay) return id < e.id + e.chay ? e : null;
      if (!nho.has(e.dau)) nho.set(e.dau, khuc(url, laD + e.dau, e.dai).then(b => thuMuc(mo(b, nen))));
      L = await nho.get(e.dau);
    }
    return null;
  };
  return (await songSong(cacTile(khung, z), 4, async ([x, y]) => {
    const e = await tim(maTile(z, x, y));
    return e ? moMvt(mo(await khuc(url, tile + e.dau, e.dai), nenT), x, y, z) : [];
  })).flat();
}
function moMvt(b, tx, ty, z) {
  const ra = [];
  const truong = (b, f) => { const o = {p: 0}; while (o.p < b.length) { const t = so(b, o), k = t & 7, n = t >> 3; if (k === 0) f(n, so(b, o)); else if (k === 2) { const l = so(b, o); f(n, b.subarray(o.p, o.p += l)); } else { const l = k === 1 ? 8 : 4; f(n, b.subarray(o.p, o.p += l), k); } } };
  truong(b, (n, lop) => {
    if (n !== 3) return;
    let ten = '', rong = 4096;
    const F = [], K = [], V = [];
    truong(lop, (n, v) => {
      if (n === 1) ten = v.toString();
      else if (n === 2) F.push(v);
      else if (n === 3) K.push(v.toString());
      else if (n === 5) rong = v;
      else if (n === 4) truong(v, (n, q, k) => V.push(n === 1 ? q.toString() : n === 2 ? q.readFloatLE(0) : n === 3 ? q.readDoubleLE(0) : n === 6 ? (q % 2 ? -(q + 1) / 2 : q / 2) : n === 7 ? !!q : q));
    });
    for (const f of F) {
      const tag = {}, V2 = [];
      let loai = 0;
      truong(f, (n, v) => {
        if (n === 3) loai = v;
        else if (n === 2) { const o = {p: 0}; while (o.p < v.length) { const k = K[so(v, o)]; tag[k] = V[so(v, o)]; } }
        else if (n === 4) {
          const o = {p: 0}, zz = v => v % 2 ? -(v + 1) / 2 : v / 2;
          let x = 0, y = 0;
          while (o.p < v.length) {
            const c = so(v, o), lenh = c & 7;
            for (let i = c >> 3; i-- && lenh !== 7;) { x += zz(so(v, o)); y += zz(so(v, o)); if (lenh === 1) V2.push([]); V2.at(-1).push(oNguoc(tx + x / rong, ty + y / rong, z)); }
          }
        }
      });
      ra.push({lop: ten, loai, tag, vong: V2, tile: [tx, ty]});
    }
  });
  return ra;
}

// ---- độ cao: ảnh PNG Terrarium
function moPng(b) {
  let p = 8, w, h, kenh;
  const D = [];
  while (p < b.length) {
    const l = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + l);
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); kenh = d[9] === 6 ? 4 : 3; }
    if (t === 'IDAT') D.push(d);
    p += 12 + l;
  }
  const r = inflateSync(Buffer.concat(D)), n = w * kenh, o = Buffer.alloc(n * h);
  for (let y = 0; y < h; y++)
    for (let i = 0; i < n; i++) {
      const a = i >= kenh ? o[y * n + i - kenh] : 0, u = y ? o[(y - 1) * n + i] : 0, c = y && i >= kenh ? o[(y - 1) * n + i - kenh] : 0, k = r[y * (n + 1)];
      const q = a + u - c, pa = Math.abs(q - a), pb = Math.abs(q - u), pc = Math.abs(q - c);
      o[y * n + i] = r[y * (n + 1) + 1 + i] + [0, a, u, (a + u) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? u : c][k];
    }
  return {w, h, kenh, o};
}
export async function doCao(khung, z = 13) {
  const M = new Map();
  await songSong(cacTile(khung, z), 6, async ([x, y]) => M.set(x + ',' + y, moPng(Buffer.from(await (await lay(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`)).arrayBuffer()))));
  const diem = (X, Y) => { const t = M.get((X >> 8) + ',' + (Y >> 8)), i = ((Y & 255) * 256 + (X & 255)) * t.kenh; return t.o[i] * 256 + t.o[i + 1] + t.o[i + 2] / 256 - 32768; };
  return (lon, lat) => {
    const [a, b] = oTile(lon, lat, z).map(v => v * 256 - .5), x = Math.floor(a), y = Math.floor(b), u = a - x, v = b - y;
    return (diem(x, y) * (1 - u) + diem(x + 1, y) * u) * (1 - v) + (diem(x, y + 1) * (1 - u) + diem(x + 1, y + 1) * u) * v;
  };
}

// ---- loại đất: GeoTIFF chia ô, nén deflate
export async function loaiDat([x0, y0, x1, y1]) {
  const la = Math.floor(y0 / 3) * 3, lo = Math.floor(x0 / 3) * 3;
  const url = `https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N${String(la).padStart(2, 0)}E${String(lo).padStart(3, 0)}_Map.tif`;
  const h = await khuc(url, 0, 65536), ifd = h.readUInt32LE(4), T = {};
  for (let i = 0; i < h.readUInt16LE(ifd); i++) {
    const p = ifd + 2 + i * 12, t = h.readUInt16LE(p), k = h.readUInt16LE(p + 2), n = h.readUInt32LE(p + 4), c = {3: 2, 4: 4, 12: 8}[k];
    if (!c) continue;
    const o = n * c > 4 ? h.readUInt32LE(p + 8) : p + 8;
    T[t] = {n, o, k, c};
  }
  const doc = async (t, i) => { const {o, c, k} = T[t], q = o + i * c, b = q + c <= h.length ? h.subarray(q) : await khuc(url, q, c); return k === 3 ? b.readUInt16LE(0) : k === 4 ? b.readUInt32LE(0) : b.readDoubleLE(0); };
  const W = await doc(256, 0), H = await doc(257, 0), tw = await doc(322, 0), th = await doc(323, 0), nen = await doc(259, 0), pre = T[317] ? await doc(317, 0) : 1, dx = await doc(33550, 0), gx = await doc(33922, 3), gy = await doc(33922, 4);
  if (![8, 32946].includes(nen) || pre !== 1) throw Error(`kiểu nén lạ ${nen}/${pre}`);
  const cot = Math.ceil(W / tw), [a, b, c, d] = [(x0 - gx) / dx, (gy - y1) / dx, (x1 - gx) / dx, (gy - y0) / dx].map(Math.floor), M = new Map(), L = [];
  for (let j = Math.floor(b / th); j <= Math.floor(d / th); j++) for (let i = Math.floor(a / tw); i <= Math.floor(c / tw); i++) L.push([i, j]);
  await songSong(L, 4, async ([i, j]) => { const k = j * cot + i; M.set(k, inflateSync(await khuc(url, await doc(324, k), await doc(325, k)))); });
  return (lon, lat) => { const x = Math.floor((lon - gx) / dx), y = Math.floor((gy - lat) / dx), m = M.get(Math.floor(y / th) * cot + Math.floor(x / tw)); return m?.[(y % th) * tw + x % tw] ?? 0; };
}
