// Phát trang và tệp đã dựng (tools/build.mjs), dùng chung cho máy chủ chơi online và máy chủ bản tham quan.
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {promisify} from 'node:util';
import {Readable, pipeline} from 'node:stream';
import zlib from 'node:zlib';

const LOAI = {html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', hero: 'application/octet-stream', model: 'application/octet-stream', webp: 'image/webp', png: 'image/png', webmanifest: 'application/manifest+json', chunk: 'application/octet-stream', mp3: 'audio/mpeg', ogg: 'audio/ogg', m4a: 'audio/mp4'};
const goi = (than, duoi) => ({than, loai: LOAI[duoi], etag: '"' + createHash('sha1').update(than).digest('base64url') + '"', nen: duoi != 'webp' && duoi != 'png', br: /^(chunk|js|json|hero|model)$/.test(duoi) ? than : null}); // nén sẵn lúc dựng: tools/build.mjs
const doc = tep => goi(fs.readFileSync(tep), path.extname(tep).slice(1));
const nenBr = promisify(zlib.brotliCompress);

// Trang vỏ luôn hỏi lại máy chủ. Tệp trong t/ có mã nội dung trong tên nên trình duyệt giữ mãi, khỏi hỏi.
// Đọc hết vào bộ nhớ lúc mở: dựng lại game giữa chừng thì người đang chơi vẫn lấy được tệp của bản họ đang chạy.
//   chi     danh sách tên tệp trong t/ được phát; bỏ trống là phát hết
//   trang   trang viết sẵn khác: {'/địa-chỉ': 'nội dung html'}
//   dauThem phần đầu thêm vào mọi câu trả lời
//   san     kho khác đã mở: tệp nào có sẵn thì dùng chung, khỏi giữ hai bản trong bộ nhớ
//   rieng   tệp khớp mẫu này thì chỉ trình duyệt được giữ, máy trung gian (Cloudflare) không được: tắt trò là không lấy được nữa
export function khoTep(TRANG, {chi, trang = {}, dauThem = {}, san, rieng} = {}) {
  const VO = fs.readFileSync(TRANG, 'utf8'), TEP = new Map([['/', goi(Buffer.from(VO), 'html')]]), KHO = path.join(path.dirname(TRANG), 't');
  for (const [d, html] of Object.entries(trang))
    TEP.set(d, goi(Buffer.from(html), 'html'));
  for (const f of chi || (fs.existsSync(KHO) ? fs.readdirSync(KHO) : []))
    if (LOAI[path.extname(f).slice(1)])
      TEP.set('/t/' + f, san?.tep('/t/' + f) || doc(path.join(KHO, f)));

  const nen = async tep => { tep.br = await nenBr(tep.than, {params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_LGWIN]: 22}}); };
  return {
    tep: d => TEP.get(d),
    // đổi trang vỏ lúc đang chạy; doi nhận bản gốc trên đĩa, trả bản mới
    thayVo(doi) {
      const t = goi(Buffer.from(doi(VO)), 'html');
      TEP.set('/', t);
      nen(t).catch(e => console.error('Nén trang:', e.message));
    },
    // Nén chặt từng tệp ở luồng phụ sau khi đã mở cổng. Tệp nào chưa xong mà có người hỏi thì tạm phát bản gzip.
    async nenDan() {
      for (const tep of TEP.values())
        if (tep.nen && !tep.br)
          await nen(tep);
    },
    tra(req, res, duong) {
      const tep = TEP.get(duong);
      if (!tep) { res.writeHead(404, {...dauThem, 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store'}).end('Không có trang này'); return; }
      const dau = {
        ...dauThem, 'content-type': tep.loai, etag: tep.etag, vary: 'accept-encoding', 'x-content-type-options': 'nosniff',
        'cache-control': duong.startsWith('/t/') ? `${rieng?.test(duong) ? 'private' : 'public'}, max-age=31536000, immutable` : 'no-cache'
      };
      if (req.headers['if-none-match'] === tep.etag) { res.writeHead(304, dau).end(); return; }
      const nhan = String(req.headers['accept-encoding'] || ''), k = !tep.nen ? '' : tep.br && /\bbr\b/.test(nhan) ? 'br' : /\bgzip\b/.test(nhan) ? 'gzip' : '';
      if (tep.br === tep.than && k !== 'br') { // tệp nằm sẵn dạng brotli; máy hiếm hoi không mở được thì đổi dần dần, không giữ lại
        res.writeHead(200, {...dau, ...(k && {'content-encoding': k})});
        if (req.method === 'HEAD') { res.end(); return; }
        pipeline(k ? [Readable.from([tep.than]), zlib.createBrotliDecompress(), zlib.createGzip({level: 6}), res] : [Readable.from([tep.than]), zlib.createBrotliDecompress(), res], () => {});
        return;
      }
      if (k === 'gzip')
        tep.gzip ??= zlib.gzipSync(tep.than, {level: 6});
      const than = k ? tep[k] : tep.than;
      res.writeHead(200, {...dau, ...(k && {'content-encoding': k}), 'content-length': than.length});
      res.end(req.method === 'HEAD' ? undefined : than);
    }
  };
}
