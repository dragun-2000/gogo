// Quay phim: node tools/film/shoot.mjs THƯ_MỤC_RA [--canh=nui,song] [--xem] [--doc]
//   --doc: khung dọc 1080x1920 cho điện thoại.
//   --xem: mỗi cảnh chỉ chụp ba ảnh nhỏ (đầu, giữa, cuối) để duyệt góc máy.
//   không --xem: ghi từng cảnh thành THƯ_MỤC_RA/<cảnh>.mp4, 1920x804, 24 hình một giây. Cần ffmpeg (biến FFMPEG).
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {moMay} from './camera.mjs';
import {SANG} from './light.mjs';

const FPS = 24, ra = path.resolve(process.argv[2]), xem = process.argv.includes('--xem'), doc = process.argv.includes('--doc'), chon = process.argv.find(a => a.startsWith('--canh='))?.slice(7).split(',');
fs.mkdirSync(ra, {recursive: true});
const m = await moMay(...(doc ? (xem ? [540, 960] : [1080, 1920]) : xem ? [960, 402] : [1920, 804])), {p} = m;
const ngu = ms => new Promise(r => setTimeout(r, ms));
if (doc) await p.chay('QUAY.doc = 1');
try {
  for (const ten of chon || await p.chay('QUAY.tenCanh')) {
    const dai = await p.chay(`QUAY.mo('${ten}', ${JSON.stringify(SANG)})`), t0 = Date.now();
    const nap = async t => { let im = 0; for (let i = 0; i < 600 && im < 4; i++) { im = await p.chay(`QUAY.ve(${t})`) ? 0 : im + 1; await ngu(30); } };
    const chup = async () => Buffer.from((await p.goi('Page.captureScreenshot', {format: 'jpeg', quality: 97})).data, 'base64');
    if (xem) {
      for (const k of [0, .5, 1]) {
        await nap(dai * k);
        if (k) await p.chay(`QUAY.mo('${ten}', ${JSON.stringify(SANG)}); for (let t = 0; t <= ${dai * k}; t += .05) PHIM.them(t); 0`);
        await p.chay(`QUAY.ve(${dai * k}); 0`);
        fs.writeFileSync(path.join(ra, `${ten}_${k * 10}.jpg`), await chup());
      }
    } else {
      for (const k of [1, .75, .5, .25, 0]) await nap(dai * k); // nạp sẵn dọc đường máy đi
      await p.chay(`QUAY.mo('${ten}', ${JSON.stringify(SANG)})`);
      const f = spawn(process.env.FFMPEG, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '11', '-pix_fmt', 'yuv444p', path.join(ra, ten + '.mp4')], {stdio: ['pipe', 'inherit', 'inherit']});
      const n = Math.round(dai * FPS);
      for (let i = 0; i < n; i++) {
        let con = await p.chay(`QUAY.ve(${i / FPS})`);
        for (let k = 0; con && k < 60; k++) { await ngu(20); con = await p.chay(`QUAY.ve(${i / FPS})`); }
        if (!f.stdin.write(await chup())) await new Promise(r => f.stdin.once('drain', r));
      }
      f.stdin.end();
      await new Promise(r => f.once('exit', r));
    }
    console.log(ten, dai + ' giây phim', Math.round((Date.now() - t0) / 1000) + ' giây quay');
  }
  const l = await p.chay('LOI');
  if (l.length) console.log(l.join('\n'));
} finally {
  await m.dong();
}
