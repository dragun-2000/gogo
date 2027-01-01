// Kho tài khoản trên Firebase (Firestore), gọi thẳng giao diện REST nên không cần cài thêm thư viện.
// Tài khoản chia vào 64 tài liệu theo mã số (số ngẫu nhiên, account.mjs), mỗi tài khoản là một dòng chữ trong đó:
//   <bộ>/k00 … k63  {q: {"<id>": "<tài khoản>"}, p: {"<mã phiên đã băm>": "<id>,<hết hạn>"}}
// Firebase tính tiền theo số tài liệu đọc, nên mỗi lần máy chủ mở chỉ tốn 64 lượt đọc dù có bao nhiêu người.
// Mỗi lần ghi chỉ đụng đúng dòng thay đổi, hai máy chủ chạy chồng nhau lúc lên bản mới cũng không xóa mất của nhau.
import {createSign} from 'node:crypto';

const KHUC = 64, GOM = 400, LAU = 12000, CHO_LAI = [2000, 5000, 15000, 30000]; // mili giây
const cho = ms => new Promise(r => setTimeout(r, ms));
const b64 = x => Buffer.from(JSON.stringify(x)).toString('base64url');
const khucCua = id => 'k' + String(id % KHUC).padStart(2, '0');

// khoa: nội dung tệp khóa tài khoản dịch vụ tải ở Firebase. goc: bài thử trỏ sang máy giả
export async function khoFirestore(khoa, {bo = 'lac_hong_tai_khoan', goc = 'https://firestore.googleapis.com', gom = GOM, lai = CHO_LAI} = {}) {
  for (const k of ['project_id', 'client_email', 'private_key'])
    if (!khoa?.[k]) throw Error(`khóa Firebase thiếu ${k}`);
  const CSDL = `projects/${khoa.project_id}/databases/(default)/documents`;
  let ve = null, veHet = 0;

  const layVe = async () => {
    if (ve && Date.now() < veHet) return ve;
    const nay = Math.floor(Date.now() / 1000), aud = khoa.token_uri || 'https://oauth2.googleapis.com/token';
    const than = `${b64({alg: 'RS256', typ: 'JWT'})}.${b64({iss: khoa.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud, iat: nay, exp: nay + 3600})}`;
    const r = await fetch(aud, {method: 'POST', signal: AbortSignal.timeout(LAU), body: new URLSearchParams({grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${than}.${createSign('RSA-SHA256').update(than).sign(khoa.private_key, 'base64url')}`})});
    const x = await r.json().catch(() => ({}));
    if (!x.access_token) throw Error(`Firebase không nhận khóa (${r.status} ${x.error || ''})`);
    veHet = Date.now() + (x.expires_in - 300) * 1000;
    return ve = x.access_token;
  };
  const goi = async (viec, than, lan = 0) => {
    const r = await fetch(`${goc}/v1/${CSDL}${viec}`, {method: 'POST', signal: AbortSignal.timeout(LAU), headers: {authorization: 'Bearer ' + await layVe(), 'content-type': 'application/json'}, body: JSON.stringify(than)});
    if (r.status === 401 && !lan) { ve = null; return goi(viec, than, 1); }
    const x = await r.json().catch(() => null);
    if (!r.ok) throw Error(`Firestore ${r.status}: ${(x?.error || x?.[0]?.error)?.message || 'không rõ'}`);
    return x;
  };

  // ---- ghi: gom các thay đổi sát nhau thành một lần gửi
  let hang = new Map(), xong = null, chay = Promise.resolve(), hong = 0, hen = 0; // hang: 'khúc|nhóm|khóa' → chữ, hoặc null là xóa
  const phienCua = new Map(); // mã phiên → số tài khoản, để biết nằm ở khúc nào
  const gui = async L => {
    const theo = new Map();
    for (const [k, v] of L) {
      const [khuc, nhom, o] = k.split('|');
      if (!theo.has(khuc)) theo.set(khuc, {mat: [], fields: {}});
      const t = theo.get(khuc);
      t.mat.push(`${nhom}.\`${o}\``);
      if (v !== null) ((t.fields[nhom] ??= {mapValue: {fields: {}}}).mapValue.fields)[o] = {stringValue: v};
    }
    await goi(':commit', {writes: [...theo].map(([khuc, {mat, fields}]) => ({update: {name: `${CSDL}/${bo}/${khuc}`, fields}, updateMask: {fieldPaths: mat}}))});
  };
  const xa = () => {
    clearTimeout(hen);
    hen = 0;
    const L = hang, x = xong;
    hang = new Map();
    xong = null;
    if (!L.size) return chay;
    return chay = chay.then(() => gui(L)).then(() => { hong = 0; x.ok(); }, e => {
      for (const [k, v] of L) if (!hang.has(k)) hang.set(k, v); // giữ lại để gửi sau, trừ khi đã có bản mới hơn
      henXa(lai[Math.min(hong++, lai.length - 1)]);
      x.hong(e);
    });
  };
  const henXa = ms => {
    if (!xong) {
      xong = {};
      xong.promise = new Promise((a, b) => { xong.ok = a; xong.hong = b; });
      xong.promise.catch(() => {}); // lần ghi bù không ai chờ
    }
    hen ||= setTimeout(xa, ms);
    return xong.promise;
  };
  const dat = (khuc, nhom, o, v, ms = gom) => { hang.set(`${khuc}|${nhom}|${o}`, v); return henXa(hong ? Math.max(ms, lai[0]) : ms); };

  return {
    ten: `Firebase ${khoa.project_id}`,
    async taiHet() {
      const names = Array.from({length: KHUC}, (_, i) => `${CSDL}/${bo}/${khucCua(i)}`);
      let L;
      for (let i = 0; ; i++)
        try { L = await goi(':batchGet', {documents: names}); break; } catch (e) { if (i >= 2) throw e; await cho(lai[0]); }
      const tk = [], phien = [];
      for (const {found} of L) {
        const f = found?.fields || {};
        for (const v of Object.values(f.q?.mapValue.fields || {})) tk.push(JSON.parse(v.stringValue));
        for (const [ma, v] of Object.entries(f.p?.mapValue.fields || {})) {
          const [id, het] = v.stringValue.split(',').map(Number);
          phienCua.set(ma, id);
          phien.push({ma, tk: id, het});
        }
      }
      return {tk, phien};
    },
    // moi: tài khoản vừa đăng kí, phải ghi xong mới báo cho người chơi; hỏng thì bỏ hẳn, kẻo lát sau tự hiện ra
    async luuTk(q, moi) {
      const k = khucCua(q.id), p = dat(k, 'q', q.id, JSON.stringify(q), moi ? 0 : gom);
      if (!moi) return p;
      if (hen) xa();
      try { await p; } catch (e) { hang.set(`${k}|q|${q.id}`, null); throw e; }
    },
    // kho đang hỏng thì lệnh xóa vẫn nằm trong hàng và sẽ gửi lại, nên với người chơi coi như đã xóa
    xoaTk: id => dat(khucCua(id), 'q', id, null).catch(e => console.error('Kho tài khoản, sẽ xóa lại:', e.message)),
    luuPhien: (ma, id, het) => { phienCua.set(ma, id); return dat(khucCua(id), 'p', ma, `${id},${het}`); },
    xoaPhien: ma => {
      const id = phienCua.get(ma);
      phienCua.delete(ma);
      return id === undefined ? Promise.resolve() : dat(khucCua(id), 'p', ma, null);
    },
    async dong() { await xa(); clearTimeout(hen); }
  };
}
