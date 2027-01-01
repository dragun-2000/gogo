// Điểm bắt đầu của một bài học (#bai=<mã>). Lớp học là một căn phòng riêng: không tải bản đồ xã, không nối máy chủ.
// Một bài có sáu bước: mở, khám phá, nhặt theo lời, sai khiến Bi, nói chuyện với bạn, đóng dấu. Nội dung ở learn/lessons/.
import {napXong} from './graphics/device.js';
import {lopHoc} from './learn/classroom.js';
import {baiTrongDiaChi} from './learn/lessons/index.js';
import {canOn, dongDau} from './learn/notebook.js';
import {capGoiY, cauCua, chu, docCau, goiTen, khoi, mot, xepLuot} from './learn/rules.js';
import {ghepKhoi, khungHoc, svg} from './learn/view.js';
import {coGiong, moTieng, noi, phat, thu, thuDuoc, TIENG} from './learn/voice.js';

const bai = baiTrongDiaChi(), TEN = {mai: 'Cô Mai', lan: 'Bạn Lan'};
const tron = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };

(async () => {
  if (!bai)
    return window.CHE_DO.ve();
  await window.TAI.buoc('lop', 'Mở cửa lớp');
  let cuoi = null, giong = false;
  const noiLai = async cham => { if (cuoi) await doc(cuoi.t, cuoi.ai, cham); };
  const K = khungHoc({thoat: () => window.CHE_DO.ve(), ngheLai: noiLai});
  const C = lopHoc(bai, {cho: K.cho}), {vat, bi, mai, lan, di, chay, v3} = C;
  const doc = async (t, ai, cham) => {
    const a = {mai, lan}[ai];
    a.noi = 1;
    const nghe = await noi(t, ai, cham);
    a.noi = 0;
    return nghe;
  };
  // một nhân vật nói. an: giấu chữ để em tập nghe (máy không có giọng đọc thì luôn hiện chữ)
  const thoai = async (t, {ai = 'mai', vi, an, cham} = {}) => {
    cuoi = {t, ai};
    K.loi(t, {ten: TEN[ai], vi, an: an && giong});
    if (!await doc(t, ai, cham) && cuoi.t == t)
      K.hienChu(true);
  };
  const giua = id => v3(0, vat[id].userData.co[1], 0).add(vat[id].position);
  const nghi = ms => chay(ms, () => {});
  // chờ chạm một món trong danh sách
  let doiCham = null;
  addEventListener('pointerdown', e => {
    if (!doiCham || e.target.closest?.('#hb button, #hb-loi, #hb-to'))
      return;
    const id = C.tim(e.clientX, e.clientY, doiCham.L);
    if (id) { const {r} = doiCham; doiCham = null; r(id); }
  });
  const chamMon = L => new Promise(r => { doiCham = {L, r}; });
  const sai = {}; // từ → số lần sai, để đóng sổ
  const nhoSai = (id, n) => { const t = bai.do[id].k; if (bai.tu[t]) sai[t] = Math.max(sai[t] || 0, n); };

  // ---- 1. gió lùa, đồ bay tứ tung
  const mo = async () => {
    K.buoc(0);
    C.gio(1);
    const L = Object.keys(vat).filter(id => !bai.do[id].to), roi = [[-.75, .9], [.1, 1.05], [-.35, .75], [.75, .95], [-1.0, .2], [1.05, .3], [.4, .8], [.95, .75]];
    await nghi(500);
    const bay = Promise.all(L.map((id, i) => nghi(i * 90).then(() => di(vat[id], {p: v3(roi[i][0], .01, roi[i][1]), r: [0, i * 2 + 6, 0]}, 1100, .9))));
    await thoai('Oh no! Look at our classroom!', {vi: 'Ôi không! Nhìn lớp mình kìa!'});
    await bay;
    C.gio(0);
    await thoai('Bi! Help us, please!', {vi: 'Bi ơi, giúp cô với!'});
    await C.biToi(.1, -.6);
    TIENG.nghe();
    bi.nghieng = .35;
    K.viec('Bi chỉ hiểu tiếng Anh. Học vài từ rồi em bảo Bi làm nhé!');
    await K.chon(['Bắt đầu học'], 'chinh');
    bi.nghieng = 0;
    K.donLam();
    await Promise.all([C.veHet(), C.biVe()]);
  };

  // ---- 2. chạm để nghe tên
  const kham = async () => {
    const con = new Set(bai.kham);
    K.viec('Chạm vào đồ vật phát sáng để nghe tên');
    await thoai('Touch and listen.', {vi: 'Chạm và lắng nghe.'});
    while (con.size) {
      C.chi([...con]);
      const id = await chamMon(bai.kham), t = bai.do[id].k;
      con.delete(id);
      C.chi([...con]);
      TIENG.cham();
      K.nhan(C.manHinh(vat[id], .3), mot(t), bai.tu[t]);
      K.buoc(1, 1 - con.size / bai.kham.length);
      const q = di(vat[id], {p: v3(...C.NHA[id].slice(0, 3)).add(v3(0, .28, .1)), s: 1.5}, 350);
      await thoai(mot(t), {vi: bai.tu[t]});
      await q;
      await di(vat[id], {p: v3(...C.NHA[id].slice(0, 3)), s: 1}, 250);
    }
    K.nhan();
    C.chi([]);
  };

  // ---- 3. nghe rồi nhặt
  const nhat = async () => {
    const L = xepLuot(bai, canOn()), MON = bai.nhat.concat(Object.keys(bai.do).filter(i => !bai.do[i].to && !bai.nhat.includes(i)));
    K.viec('Nghe cô nói rồi chạm đúng món đồ');
    for (const [i, id] of L.entries()) {
      const t = `Pick up the ${goiTen(bai, id)}, please.`;
      let n = 0;
      K.buoc(2, i / L.length);
      for (;;) {
        const g = capGoiY(n), nghe = thoai(t, {an: !g, cham: g > 0});
        if (g > 1)
          C.chi([id], MON.filter(x => x != id && bai.do[x].k != bai.do[id].k));
        const x = await chamMon(MON); // chạm được ngay, không phải đợi cô nói hết
        C.chi([]);
        if (x == id) break;
        nhoSai(id, ++n);
        TIENG.sai();
        di(vat[x], {r: [0, C.NHA[x][3] + .5, 0]}, 150).then(() => di(vat[x], {r: [0, C.NHA[x][3], 0]}, 150));
        await thoai(`That's ${mot(goiTen(bai, x))}. The ${goiTen(bai, id)}, please.`);
        await nghe;
      }
      nhoSai(id, n);
      TIENG.dung();
      C.tung(giua(id));
      const p = v3(...C.NHA[id].slice(0, 3));
      const bay = di(vat[id], {p: v3(0, 1.25, 1.1), r: [0, 6.28, 0], s: 1.9}, 650, .2);
      await thoai(`Yes! ${mot(goiTen(bai, id)).replace(/^a/, 'A')}!`);
      await bay;
      await di(vat[id], {p, r: [0, C.NHA[id][3], 0], s: 1}, 400);
      C.ve0(id);
    }
  };

  // ---- 4. ghép câu, Bi làm đúng từng chữ
  const ke = ([v, c, n], kq) => kq == 'nang' ? `Ha ha! Poor Bi! The ${goiTen(bai, v)} is too big.`
    : kq == 'kin' ? `Oops! You can't put it in the ${goiTen(bai, n)}.` : `Look! The ${goiTen(bai, v)} is ${c} the ${goiTen(bai, n)}.`;
  const baoBi = async cau => {
    K.viec('');
    K.loi('');
    await doc(chu(khoiCau(cau)), 'mai');
    const kq = await C.lam(...cau, TIENG);
    return kq;
  };
  const khoiCau = cau => cauCua(cau, bai);
  const KHUON = ['dong', 'vat', 'cho', 'vat'];
  const dichXong = async () => { bi.buon = 0; await Promise.all([C.veHet(), C.biVe()]); };
  const ghep = async () => {
    for (const [i, m] of bai.ghep.entries()) {
      const can = khoiCau(m.can), G = ghepKhoi(K, tron([...can, ...m.them.map(x => khoi(bai, x))]), KHUON, 'Bảo Bi!');
      let n = 0, quen = 0; // quen: lấy nhầm đồ vật. Sai trật tự hay giới từ thì không phải quên từ
      K.buoc(3, i / (bai.ghep.length + 1));
      C.hinhMo(m.can);
      K.viec('Ghép câu để Bi đặt đồ vào đúng chỗ hình màu xanh');
      thoai(i ? 'Look at the blue picture. Tell Bi!' : 'Bi can help. Tell Bi what to do!', {vi: i ? 'Nhìn hình màu xanh rồi bảo Bi nhé!' : 'Bi giúp được đấy. Em bảo Bi làm đi!'});
      for (;;) {
        K.viec('Ghép câu để Bi đặt đồ vào đúng chỗ hình màu xanh');
        const L = await G.cho(), q = docCau(L);
        if (q.loi != null) { // sai trật tự: Bi nghiêng đầu không hiểu
          n++;
          bi.nghieng = .4;
          TIENG.nghe();
          G.sai(q.loi);
          await thoai(q.loi == 0 ? 'Hmm? Start with "Put".' : q.loi == 2 ? 'Put it where? In, on or under?' : 'Put what? Bi is listening.', {vi: q.loi == 0 ? 'Bắt đầu bằng "Put" nhé.' : q.loi == 2 ? 'Đặt ở đâu? In, on hay under?' : 'Đặt cái gì? Bi đang nghe đây.'});
          bi.nghieng = 0;
          if (n > 1) G.nhac(can);
          continue;
        }
        G.khoa(true);
        C.hinhMo();
        const cau = [q.vat, q.cho, q.noi], trung = cau.join() == m.can.join(), kq = await baoBi(cau);
        if (trung) {
          TIENG.dung();
          C.tung(giua(m.can[0]), 20);
          await thoai(`Great! ${ke(cau, kq).slice(6)}`);
          nhoSai(m.can[0], quen);
          await nghi(350);
          G.khoa(false);
          K.donLam();
          await dichXong();
          break;
        }
        n++;
        quen += cau[0] != m.can[0];
        await thoai(ke(cau, kq));
        await nghi(450);
        await dichXong();
        C.hinhMo(m.can);
        G.khoa(false);
        G.xoa();
        if (n > 1) G.nhac(can);
      }
    }
    // thử thoải mái: muốn bảo gì cũng được, càng lạ càng vui
    K.buoc(3, bai.ghep.length / (bai.ghep.length + 1));
    const xong = document.createElement('button'), G = ghepKhoi(K, ['Put', ...bai.tuDo].map(x => khoi(bai, x)), KHUON, 'Bảo Bi!', [xong]);
    xong.textContent = 'Học tiếp';
    let thoi;
    const het = new Promise(r => { thoi = () => r(null); });
    xong.onclick = thoi;
    K.viec('Thử câu nào cũng được, càng ngộ càng vui!');
    thoai('Now you are the boss! Try funny sentences.', {vi: 'Giờ em làm chủ! Thử những câu thật ngộ nghĩnh đi.'});
    for (;;) {
      K.viec('Thử câu nào cũng được, càng ngộ càng vui!');
      const L = await Promise.race([G.cho(), het]);
      if (!L) break;
      const q = docCau(L);
      if (q.loi != null) {
        bi.nghieng = .4;
        TIENG.nghe();
        G.sai(q.loi);
        await nghi(700);
        bi.nghieng = 0;
        continue;
      }
      G.khoa(true);
      const cau = [q.vat, q.cho, q.noi];
      await thoai(ke(cau, await baoBi(cau)));
      await nghi(600);
      await dichXong();
      G.khoa(false);
      G.xoa();
    }
    K.donLam();
  };

  // ---- 5. nói chuyện với bạn Lan
  const nutThu = t => { // nói thử: thu rồi nghe lại ngay trên máy
    if (!thuDuoc()) return [];
    const b = document.createElement('button'), ghi = (h, x) => { b.innerHTML = `<span style="display:flex;gap:8px;align-items:center">${svg(h)}${x}</span>`; };
    let m = null;
    ghi('mic', 'Nói thử');
    b.onclick = async () => {
      if (m) return m.dung();
      try {
        m = await thu();
        ghi('mic', 'Đang thu, bấm để dừng');
        const f = await m.xong;
        m = null;
        ghi('loa', 'Nghe giọng em...');
        await phat(f).catch(() => {});
        ghi('mic', 'Nói lại');
      } catch {
        m = null;
        ghi('mic', 'Chưa dùng được micro');
        b.disabled = true;
      }
    };
    b.title = t;
    return [b];
  };
  const traLoi = async (L, hong) => {
    for (;;) {
      const thuTu = tron(L), p = K.chon(thuTu.map(q => q.t)), i = await p;
      if (thuTu[i].dung) { K.donLam(); return; }
      TIENG.sai();
      lan.dau.rotation.z = .2;
      thoai(hong, {ai: 'lan'}); // không đợi nói xong: bấm lại lúc nào cũng nhận
    }
  };
  const ban = async () => {
    const q = bai.lan;
    K.buoc(4);
    K.viec('');
    K.loi('');
    lan.g.visible = true;
    await Promise.all([C.buoc(bi, [[bi.g.position.x, -.6], [-.25, -.75]], .1), C.buoc(lan, [[.85, -.62]], -.15)]);
    await thoai(q.hoi, {ai: 'lan', vi: q.hoiVi});
    K.viec('Chọn câu trả lời cho bạn Lan');
    await traLoi(q.dap, q.sai);
    TIENG.dung();
    await doc(q.dap.find(x => x.dung).t, 'mai');
    lan.gio = [0, .75];
    await di(vat[q.dua], {p: v3(.72, .8, -.3), r: [0, .3, .15]}, 650, .3);
    C.tung(v3(.7, 1, -.2));
    await thoai(q.camOn, {ai: 'lan'});
    K.buoc(4, .5);
    lan.gio = [0, 0];
    // tới lượt em hỏi mượn
    vat[q.muon].position.set(1.02, .8, -.25);
    vat[q.muon].scale.setScalar(1.3);
    K.loi('');
    const G = ghepKhoi(K, tron([...q.cau, ...q.them].map(t => ({t, k: 'tu'}))), q.cau.map(() => 'tu'), 'Hỏi bạn', nutThu(q.cau.join(' '))), can = q.cau.map(t => ({t}));
    for (let n = 0; ;) {
      K.viec(q.nhac);
      const L = await G.cho(), i = q.cau.findIndex((t, j) => L[j].t != t);
      if (i < 0) break;
      TIENG.sai();
      G.sai(i);
      await thoai(i == 4 ? 'My pencil? Or my eraser?' : 'Sorry? Say it again, please.', {ai: 'lan', vi: i == 4 ? 'Bút chì hay cục tẩy của tớ?' : 'Gì cơ? Cậu nói lại nhé.'});
      if (++n > 1) G.nhac(can);
      if (i == 4) nhoSai(q.muon, n);
    }
    K.donLam();
    K.viec('');
    await doc(q.cau.join(' '), 'mai');
    lan.gio = [0, .7];
    const dua = di(vat[q.muon], {p: v3(0, 1.1, 1.3), r: [0, 6.5, 0], s: 2}, 800, .25);
    await thoai(q.cho, {ai: 'lan', vi: q.choVi});
    await dua;
    TIENG.dung();
    lan.gio = [0, 0];
    K.viec('Bạn cho mượn rồi. Em nói gì nào?');
    await traLoi(q.cam, 'Hmm?');
    await doc(q.cam.find(x => x.dung).t, 'mai');
    await thoai(q.ket, {ai: 'lan', vi: 'Không có gì!'});
    await di(vat[q.muon], {p: v3(...C.NHA[q.muon].slice(0, 3)), r: [0, 0, 0], s: 1}, 400);
  };

  // ---- 6. đóng dấu
  const dau = async () => {
    K.buoc(6);
    K.viec('');
    const so = dongDau(bai.ma, Object.fromEntries(Object.keys(bai.tu).map(t => [t, sai[t] || 0])));
    mai.gio = [1, 1];
    lan.gio = [1, 1];
    TIENG.dau();
    C.tung(v3(0, 1.2, .6), 40);
    doc('Well done!', 'mai').then(() => { mai.gio = lan.gio = [0, 0]; });
    const ngay = t => Math.round((so.tu[t].hen - new Date().setHours(0, 0, 0, 0)) / 864e5), e = K.to(`<h1>Giỏi lắm!</h1><div id="hb-dau">ĐÃ<br>LÀM<br>ĐƯỢC</div>
<p><b lang="en" style="font-size:22px">${bai.lamDuoc}</b><br>${bai.lamDuocVi}</p>
<ul id="hb-tu">${Object.keys(bai.tu).map(t => `<li class="${sai[t] ? 'on' : ''}"><span lang="en">${t}</span><small>${sai[t] ? 'cần ôn, ' : ''}gặp lại ${ngay(t) == 1 ? 'ngày mai' : `sau ${ngay(t)} ngày`}</small></li>`).join('')}</ul>
<div id="hb-nut"><button class="chinh" data-v="ra">Xong</button><button data-v="lai">Học lại</button><button data-v="truong">Ra sân trường</button></div>`);
    e.onclick = ev => {
      const v = ev.target.closest('button')?.dataset.v;
      if (v == 'ra') window.CHE_DO.ve();
      if (v == 'lai') { window.ROI = 1; location.reload(); }
      if (v == 'truong') { window.ROI = 1; location.hash = 'xa=1&noi=' + bai.truong; location.reload(); }
    };
    e.querySelector('.chinh').focus();
  };

  K.buoc(0);
  // ---- bìa: trình duyệt chỉ cho phát tiếng sau một cú chạm
  window.HOC = {C, K, bai, sai, get cham() { return doiCham?.L || null; }}; // cho công cụ kiểm tra
  window.G = {hoc: bai.ma};
  window.TAI.xong();
  setTimeout(napXong, 5000);
  const on = canOn().filter(t => bai.tu[t]), e = K.to(`<h1 lang="en">${bai.ten}</h1><p>${bai.taVi}. ${bai.lop}, khoảng ${bai.phut} phút.${on.length ? `<br>Hôm nay ôn lại: <b lang="en">${on.join(', ')}</b>` : ''}</p><p class="nho" id="hb-giong" hidden>Máy này chưa có giọng đọc tiếng Anh nên bài sẽ hiện chữ. Mở bằng Chrome, Edge hoặc Safari thường sẽ có tiếng.</p><div id="hb-nut"><button class="chinh">Vào lớp</button></div><p class="nho" style="margin-bottom:0">Bật loa để nghe cô Mai nói nhé.</p>`);
  coGiong().then(k => { giong = k; const g = document.getElementById('hb-giong'); if (g) g.hidden = k; });
  await new Promise(r => { const b = e.querySelector('button'); b.onclick = r; b.focus(); });
  moTieng();
  K.to('');
  for (const f of [mo, kham, nhat, ghep, ban, dau])
    await f();
})().catch(e => { window.TAI.hong(e); throw e; });
