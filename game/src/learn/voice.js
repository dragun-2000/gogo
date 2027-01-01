// Tiếng nói và âm thanh của lớp học. Đang dùng giọng đọc có sẵn trên máy người học; khi có tệp thu sẵn thì thay trong `noi`.
// Thu giọng người học: chỉ nghe lại ngay trong trang, không gửi đi, không lưu, không chấm.
const S = window.speechSynthesis;
let giong = null, chuaTim = true, hong = 0; // hong: số lần giọng trên mạng đọc hỏng
const tim = () => {
  let L = S?.getVoices().filter(v => /^en/i.test(v.lang)) || [];
  if (hong > 1 && L.some(v => v.localService)) // mạng yếu: chuyển sang giọng nằm sẵn trong máy
    L = L.filter(v => v.localService);
  if (!L.length)
    return;
  const diem = v => (/^en[-_](US|GB)/i.test(v.lang) ? 4 : 0) + (/natural|neural|samantha|aria|jenny|google/i.test(v.name) ? 2 : 0) + (/female|zira|hazel|susan|jenny|aria|ava|emma|sonia|libby|samantha|karen/i.test(v.name) ? 1 : 0);
  giong = L.sort((a, b) => diem(b) - diem(a))[0];
  chuaTim = false;
};
tim();
S?.addEventListener?.('voiceschanged', tim);
export const coGiong = async () => {
  for (let i = 0; i < 15 && chuaTim; i++) {
    tim();
    await new Promise(r => setTimeout(r, 100));
  }
  return !!giong;
};

const AI = {mai: {pitch: 1.1, rate: .88}, lan: {pitch: 1.45, rate: .9}};
let luot = 0;
// Nói xong thì trả về; trả về false nếu máy không đọc được (không có giọng, mất mạng, bị chặn) để nơi gọi hiện chữ.
// Có máy không báo khi nói xong nên luôn có giờ chót tính theo độ dài câu
export function noi(t, ai = 'mai', cham) {
  const l = ++luot, dai = (700 + t.length * (cham ? 120 : 75)) * (window.HOC_NHANH ?? 1);
  S?.cancel();
  return new Promise(xong => {
    if (!giong)
      return setTimeout(xong, dai, false);
    const u = new SpeechSynthesisUtterance(t), {pitch, rate} = AI[ai];
    Object.assign(u, {voice: giong, lang: giong.lang, pitch, rate: cham ? .6 : rate});
    noi.giu = u; // Chrome dọn mất câu đang nói nếu không ai giữ, rồi không báo nói xong
    u.onend = () => xong(true);
    u.onerror = e => {
      if (/interrupted|canceled/.test(e.error))
        return xong(true);
      hong++;
      tim();
      setTimeout(xong, dai, false);
    };
    setTimeout(xong, dai * 2.2 + 1500, true);
    if (l == luot)
      S.speak(u);
  });
}

// ---- tiếng động, tính ra tại chỗ
let A = null;
export const moTieng = () => { A ??= new (window.AudioContext || window.webkitAudioContext)(); A.resume?.(); };
const not = (f, luc, dai, to = .12, kieu = 'sine', f2 = f) => {
  if (!A)
    return;
  const t = A.currentTime + luc, o = A.createOscillator(), g = A.createGain();
  o.type = kieu;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + dai);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(to, t + .015);
  g.gain.exponentialRampToValueAtTime(.0005, t + dai);
  o.connect(g).connect(A.destination);
  o.start(t);
  o.stop(t + dai);
};
export const TIENG = {
  dung: () => [523, 659, 784].forEach((f, i) => not(f, i * .08, .35)),
  sai: () => not(300, 0, .22, .08, 'sine', 230),
  cham: () => not(620, 0, .08, .06),
  dat: () => not(170, 0, .12, .16, 'sine', 90),
  nga: () => { not(420, 0, .45, .1, 'triangle', 90); not(80, .42, .2, .22); },
  nghe: () => { not(150, 0, .5, .09, 'sawtooth', 210); not(208, .1, .45, .05, 'triangle', 170); }, // Bi kêu "ọ"
  dau: () => { not(110, 0, .2, .25, 'sine', 60); [523, 659, 784, 1046].forEach((f, i) => not(f, .25 + i * .1, .5)); }
};

// ---- thu giọng
export const thuDuoc = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
export async function thu() {
  const s = await navigator.mediaDevices.getUserMedia({audio: true}), m = new MediaRecorder(s), L = [];
  m.ondataavailable = e => L.push(e.data);
  const xong = new Promise(r => { m.onstop = () => { s.getTracks().forEach(t => t.stop()); r(new Blob(L, {type: m.mimeType})); }; });
  m.start();
  const hen = setTimeout(() => m.state != 'inactive' && m.stop(), 6000);
  return {xong, dung: () => { clearTimeout(hen); m.state != 'inactive' && m.stop(); }};
}
export const phat = b => {
  const u = URL.createObjectURL(b), a = new Audio(u);
  a.onended = () => URL.revokeObjectURL(u);
  return a.play();
};
