// Kho tệp của bản web: chỉ tải thứ trang này cần, còn lại tải ngầm lúc rảnh.
// Tên tệp có mã nội dung nên trình duyệt giữ mãi; sửa một anh hùng thì người chơi chỉ tải lại đúng tệp đó.
// Bảng tệp do tools/build.mjs ghi vào trang: window.BANG = {data: {tên: [địa chỉ, cỡ]}, hero: {...}}.
// Bản một tệp (game.html) có sẵn mọi dữ liệu trong trang, không có BANG và không dùng tệp này.
const {data, hero} = window.BANG;
const dang = new Map(); // địa chỉ → lời hứa, để một tệp không bao giờ tải hai lần

const nghi = ms => new Promise(r => setTimeout(r, ms));

async function tai([url, co], khi, uuTien) {
  const r = await fetch(url, {priority: uuTien || 'auto'});
  if (!r.ok)
    throw Object.assign(Error(`Không tải được ${url} (${r.status})`), {ma: r.status});
  if (!khi)
    return new Uint8Array(await r.arrayBuffer());
  const ra = new Uint8Array(co), doc = r.body.getReader();
  let n = 0;
  for (;;) {
    const {done, value} = await doc.read();
    if (done)
      break;
    ra.set(value, n);
    n += value.length;
    khi(value.length);
  }
  if (n != co)
    throw Error('Tệp về thiếu: ' + url);
  return ra;
}

// mạng chập chờn thì thử lại; tệp đã bị thay (máy chủ vừa cập nhật game) thì tải lại trang một lần
async function lay(muc, khi, uuTien) {
  const [url] = muc;
  if (!dang.has(url))
    dang.set(url, (async () => {
      for (let lan = 0; ; lan++) {
        try {
          return await tai(muc, lan ? null : khi, uuTien);
        } catch (e) {
          if (e.ma == 404 && sessionStorage.getItem('chaybay.thieu') != url) {
            sessionStorage.setItem('chaybay.thieu', url);
            location.reload();
            await nghi(1e4);
          }
          if (lan >= 3) {
            dang.delete(url);
            throw e;
          }
          await nghi(500 << lan);
        }
      }
    })());
  return dang.get(url);
}

const chu = new TextDecoder();
const DATA = {'stage-1': 'DATA', 'stage-2': 'DATA2', 'stage-3': 'DATA3', village: 'VUNG'};

// Tải và đặt vào window các khối dữ liệu của trang này. `tien(phần đã về)` báo cho thanh tiến độ.
async function mo(ten, tien) {
  const tong = ten.reduce((s, t) => s + data[t][1], 0);
  let ve = 0;
  const khi = n => tien?.((ve += n) / tong);
  window.HEROES ??= {};
  await Promise.all(ten.map(async t => {
    const x = JSON.parse(chu.decode(await lay(data[t], khi, 'high')));
    dang.delete(data[t][0]); // đã đọc xong, không giữ bản thô
    if (t == 'motions')
      window.HEROES.motions = x;
    else
      window[DATA[t]] = x;
  }));
}

// Anh hùng: tệp nhị phân [dài phần đầu][phần đầu JSON][các mảng, ảnh]; build.mjs đóng, ở đây mở
function moHero(b) {
  const n = new DataView(b.buffer).getUint32(0, true), goc = 8 + n;
  return JSON.parse(chu.decode(b.subarray(8, goc)), (_, v) => {
    if (v?.$b)
      return b.slice(goc + v.$b[0], goc + v.$b[0] + v.$b[1]);
    if (v?.$i)
      return URL.createObjectURL(new Blob([b.subarray(goc + v.$i[0], goc + v.$i[0] + v.$i[1])], {type: v.$i[2]}));
    return v;
  });
}
const anhHung = async (id, uuTien) => {
  const b = await lay(hero[id], null, uuTien);
  dang.delete(hero[id][0]);
  return moHero(b);
};

// Chỉ kéo về bộ nhớ đệm của trình duyệt để lát nữa dùng, không giữ trong trang
const truoc = async L => {
  for (const m of L)
    try { await (await fetch(m[0], {priority: 'low'})).arrayBuffer(); } catch { return; }
};

window.KHO = {
  mo, anhHung,
  tep: async (muc, uuTien) => {
    const b = await lay(muc, null, uuTien);
    dang.delete(muc[0]);
    return b;
  },
  dsAnhHung: Object.keys(hero),
  // sắp sang bản đồ khác: lấy sẵn dữ liệu của nó trong lúc còn ở phòng chờ
  truocBanDo: canh => truoc([data['stage-' + canh]])
};
