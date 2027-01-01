// Chụp ảnh lớp học cho thẻ bài và màn tải: node tools/learn-cover.mjs ra.png (sau npm run build). Rồi thu về 960x540, lưu src/ui/maps/classroom.webp
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {mo} from './tests/browser.mjs';
import {BAI} from '../src/learn/lessons/index.js';

const mc = spawn(process.execPath, [fileURLToPath(new URL('../server/index.mjs', import.meta.url))], {env: {...process.env, PORT: 25117}, stdio: ['ignore', 'pipe', 'inherit']});
await new Promise(r => mc.stdout.once('data', r));
const b = await mo(1920, 1080);
try {
  const p = await b.tab(), cho = ms => new Promise(r => setTimeout(r, ms));
  await p.goi('Page.navigate', {url: `http://localhost:25117/#bai=${BAI[0].ma}`});
  for (let i = 0; i < 200 && !await p.chay('!!window.HOC').catch(() => false); i++) await cho(100);
  await p.chay(`document.getElementById('hb').style.visibility = 'hidden'; HOC.C.lan.g.visible = true; HOC.C.lan.g.position.set(.45, 0, -.8); HOC.C.mai.gio = [0, .8]; chayKhung(40); 0`);
  await cho(900);
  await p.anh(process.argv[2]);
} finally { await b.dong(); mc.kill(); }
