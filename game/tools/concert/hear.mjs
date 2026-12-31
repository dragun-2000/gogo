// Nghe thử và đo nhạc đêm hội mà không cần mở game.
//   node tools/concert/hear.mjs [THƯ_MỤC] [mã bài]     ghi từng bài ra tệp wav (bỏ THƯ_MỤC thì chỉ đo)
import {execFile} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {BAI} from '../../src/concert/songs.js';
import {mayNhac} from '../../src/concert/synth.js';

const [ra, chi] = process.argv.slice(2), render = mayNhac(), SR = 32000;
if (!chi) { // mỗi bài một tiến trình cho nhanh
  const kq = await Promise.all(BAI.map(b => new Promise(r => execFile(process.execPath, [process.argv[1], ra || '', b.id], (e, o, l) => r(o + (e ? l : ''))))));
  console.log(kq.join('').trim());
  process.exit();
}
for (const b of BAI.filter(b => !chi || b.id == chi)) {
  const t = performance.now(), {L, R, nen, nhom} = render({...b, do: 1}, SR), n = L.length;
  let dinh = 0, hong = 0;
  for (let i = 0; i < n; i++) { dinh = Math.max(dinh, Math.abs(L[i]), Math.abs(R[i])); if (!Number.isFinite(L[i] + R[i])) hong++; }
  const doan = b.doan.map(d => { let s = 0; const a = (b.dem + d.p0 * b.phach) * SR | 0, e = (b.dem + d.p1 * b.phach) * SR | 0; for (let i = a; i < e; i++) s += L[i] * L[i]; const db = (A, k) => { let s = 0; for (let i = a; i < e; i++) s += A[i] * A[i]; return s ? Math.round(10 * Math.log10(s * k * k / (e - a))) : '-'; }; return `${d.k} ${(10 * Math.log10(s / (e - a))).toFixed(1)}dB [${nhom.map(q => db(...q)).join(' ')}]`; });
  console.log(`${b.n}: ${(n / SR).toFixed(1)} giây, tính ${Math.round(performance.now() - t)} ms, đỉnh ${dinh.toFixed(2)}, hỏng ${hong} | ${doan.join(', ')}`);
  if (!ra) continue;
  fs.mkdirSync(ra, {recursive: true});
  const w = Buffer.alloc(44 + n * 4);
  w.write('RIFF', 0); w.writeUInt32LE(36 + n * 4, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(2, 22); w.writeUInt32LE(SR, 24); w.writeUInt32LE(SR * 4, 28); w.writeUInt16LE(4, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { w.writeInt16LE(L[i] * 32767 | 0, 44 + i * 4); w.writeInt16LE(R[i] * 32767 | 0, 46 + i * 4); }
  fs.writeFileSync(path.join(ra, b.id + '.wav'), w);
}
