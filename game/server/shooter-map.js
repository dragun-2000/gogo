// Khu đấu súng trên máy chủ: đúng bản đồ nền, đường, vật chắn mà trang chơi dùng, không dựng hình. Dựng một lần, các phòng dùng chung.
import fs from 'node:fs';
import zlib from 'node:zlib';
import {moDat} from '../src/village/baked/ground-data.js';
import {tra} from '../src/village/ground-map.js';
import {mangDuong} from '../src/shooter/roads.js';
import {diemDuong} from '../src/shooter/road-point.js';
import {datCho} from '../src/shooter/cover-spots.js';
import {khuDau} from '../src/shooter/arena.js';

const CONG_KHAI = new URL('./public/', import.meta.url), DUONG = new URL('../src/data/stage-1.json', import.meta.url);

// Trang không có xã dựng sẵn thì trả về null: máy chủ không đoán được cảnh nên không mở phòng bắn súng
export function dungKhu() {
  // lấy đúng những tệp mà trang đang phát ra trỏ tới
  const trang = fs.readFileSync(new URL('index.html', CONG_KHAI), 'utf8');
  const tep = ten => {
    const f = new RegExp(`"${ten}":\\["/(t/${ten}-\\w+\\.chunk)"`).exec(trang)?.[1];
    return f && zlib.brotliDecompressSync(fs.readFileSync(new URL(f, CONG_KHAI)));
  };
  const dau = tep('dau'), khudau = tep('khudau');
  if (!dau || !khudau) return null;
  const D = JSON.parse(dau.toString()), [, o, n] = D.phan[D.ban.p];
  const nen = tra(moDat(D.ban, khudau.subarray(o, o + n))), {L, h, S} = JSON.parse(fs.readFileSync(DUONG, 'utf8'));
  const P = diemDuong({L, h, S}), duong = mangDuong(P), chan = datCho({P, duong, nen});
  return {P, chan, khu: khuDau({nen, duong})};
}
