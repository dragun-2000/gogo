// Chuột trên máy tính, dùng chung cho PickGunny và Ném còn: khoá con trỏ, lấy đúng quãng tay di chuyển, báo khi chưa khoá được.
// xoay(dx, dy, k): xoay nhìn; choi(): đang trong trận; dung(): người chơi bấm Esc thì mở màn dừng; lucBam(e), lucTha(e): nút chuột
const NHAY = .0012; // rađian cho mỗi nấc chuột ở độ nhạy 10: chuột phổ thông quay hết một vòng chừng 15 cm
const MEP = .04, TOC_MEP = 2.2; // chưa khoá được con trỏ: đưa chuột tới mép màn hình thì quay tiếp, rađian mỗi giây

export function chuot({canvas, choi, dung, xoay, lucBam, lucTha}) {
  let coKhoa = false, tho = true, hen = 0, truoc = 0, vet = null, im = 0;
  const dangKhoa = () => document.pointerLockElement == canvas;
  const nhac = document.createElement('div');
  nhac.className = 'bs-khoa';
  nhac.hidden = true;
  nhac.textContent = 'Bấm chuột vào màn hình để ngắm';
  document.getElementById('bs').append(nhac);

  // `unadjustedMovement`: lấy thẳng số đo của chuột, bỏ phần Windows tự tăng tốc, tay đi bao nhiêu thì tâm đi bấy nhiêu.
  // Vừa bấm Esc thì trình duyệt từ chối khoá lại trong hơn một giây, nên phải thử lại vài lần.
  const khoa = (lan = 0) => {
    clearTimeout(hen);
    if (dangKhoa() || !choi())
      return;
    const hong = e => {
      if (tho && e?.name == 'NotSupportedError') {
        tho = false;
        return khoa(lan);
      }
      if (lan < 8)
        hen = setTimeout(khoa, 250, lan + 1);
    };
    try {
      canvas.requestPointerLock(tho ? {unadjustedMovement: true} : undefined)?.catch?.(hong);
    } catch (e) { hong(e); }
  };
  // Điều khiển máy từ xa (Remote Desktop) thì số đo thẳng của chuột luôn bằng 0: bỏ cách đó, lấy số đo thường
  const veThuong = () => {
    tho = false;
    im = 0;
    try { canvas.requestPointerLock()?.catch?.(() => {}); } catch { /* lần bấm sau thử lại */ }
  };
  document.addEventListener('pointerlockchange', () => {
    const k = dangKhoa();
    im = 0;
    vet = null;
    if (coKhoa && !k && choi())
      dung();
    coKhoa = k;
  });
  addEventListener('mousemove', e => {
    const cach = Math.min(100, e.timeStamp - truoc);
    truoc = e.timeStamp;
    if (!choi())
      return;
    if (!dangKhoa())
      vet = [e.clientX / innerWidth, e.clientY / innerHeight];
    // chuột đã qua Windows thì đôi khi nhảy vọt một cái giả. Khung hình càng thưa thì một cú vẩy thật càng dài, nên ngưỡng tính theo thời gian
    else if (!tho && Math.hypot(e.movementX, e.movementY) > 500 * Math.max(1, cach / 16))
      return;
    if (tho && dangKhoa()) {
      im = e.movementX || e.movementY ? -1e9 : im + 1; // đã có lần đo được thì khỏi nghi nữa
      if (im > 7) return veThuong();
    }
    xoay(e.movementX, e.movementY, NHAY);
  });
  document.addEventListener('mouseleave', () => { vet = null; });
  canvas.addEventListener('mousedown', e => {
    if (!choi())
      return;
    khoa();
    lucBam(e);
  });
  addEventListener('mouseup', lucTha);
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  let cu = performance.now();
  return {
    khoa: () => khoa(),
    nhip() { // mỗi khung hình
      const t = performance.now(), dt = Math.min(.1, (t - cu) / 1e3), can = choi() && !dangKhoa();
      cu = t;
      if (nhac.hidden == can)
        nhac.hidden = !can;
      if (!can || !vet)
        return;
      const mep = x => x < MEP ? x / MEP - 1 : x > 1 - MEP ? (x - 1) / MEP + 1 : 0, k = TOC_MEP * dt / NHAY;
      const a = mep(vet[0]), b = mep(vet[1]);
      if (a || b)
        xoay(a * k, b * k * .5, NHAY);
    }
  };
}
