// Kịch bản "Đêm hội Tết 2027": năm tiết mục, nhạc và lời do dự án tự soạn, phối kiểu remix sàn nhảy pha trống hội, nên không vướng bản quyền.
// Nốt viết theo thang năm cung: 0..4 là một quãng tám, 5..9 quãng trên, số âm quãng dưới, '-' là nghỉ. "3:1.5" là nốt 3 dài một phách rưỡi.
// Mỗi đoạn: k là kiểu (đèn, vũ đạo, máy quay đều theo kiểu này), o là số ô bốn phách, luc 0..1 là độ sung,
//   hat: các câu [lời, nốt]; mỗi câu hai ô, mỗi tiếng một nốt. dan: [nhạc cụ, nốt]. hop: hợp âm từng ô. trong: kiểu trống. nang: lên giọng mấy nửa cung.
export const NGHI = 9; // giây giữa hai tiết mục: vỗ tay, màn LED giới thiệu bài sau

const PHO_CHORUS = 'I V vi IV';
const TET_ON = '4 4:.5 5:.5 7 5 | 4:.5 3:.5 2 4:2 | 2 2:.5 3:.5 4 5 | 4:.5 3:.5 1 2:2 | 5 5:.5 7:.5 8 7 | 5:.5 4:.5 5 7:2 | 8 7 5 4 | 2:.5 3:.5 1 0:2';

const VE_1 = [
  ['Ngõ nhỏ hôm nay rực rỡ hoa đào', '2 3 4 3 2:.5 1:.5 2 0:2'],
  ['Nắng ghé bên thềm gọi én bay cao', '0 1 2 3 4:.5 3:.5 2 1:2'],
  ['Mẹ gói bánh chưng bếp hồng tí tách', '2 3 4 3 5:.5 4:.5 3 4:2'],
  ['Cả nhà sum vầy tiếng cười lao xao', '4 3 2 1 2:.5 1:.5 -1 0:2']
];
const VE_K = [
  ['Tết về Tết về khắp ngõ quê mình', '4 5 4 5 7:.5 5:.5 4 5:2'],
  ['Trao nhau nụ cười trao nhau câu ca', '5 4 3 4 3:.5 2:.5 1 2:2'],
  ['Người gần người xa về chung mâm cỗ', '4 5 4 5 7:.5 8:.5 7 5:2'],
  ['Thạch Quảng mình ơi xuân đã sang rồi', '5 4 3 2 3:.5 2:.5 1 0:2']
];
const DAO_1 = [
  ['Cánh hoa rơi nhẹ trên vai áo mới', '2:1.5 3:.5 4 3 2:.5 3:.5 1 2:2'],
  ['Gió đưa hương về lối cũ năm xưa', '4:1.5 3:.5 2 1 0:.5 1:.5 2 1:2'],
  ['Bà ngồi têm trầu kể chuyện ngày bé', '2:1.5 3:.5 4 5 4:.5 3:.5 4 3:2'],
  ['Cháu nghe trong lòng nắng ấm đong đưa', '3:1.5 2:.5 1 2 1:.5 -1:.5 1 0:2']
];
const DAO_K = [
  ['Hoa đào ơi gửi giùm ta chút nắng', '5:1.5 7:.5 5 4 3:.5 4:.5 5 4:2'],
  ['Tới những người còn mải nơi phương xa', '5:1.5 4:.5 3 4 3:.5 2:.5 1 2:2'],
  ['Đèn trời bay lên mang theo lời chúc', '5:1.5 7:.5 8 7 5:.5 4:.5 5 4:2'],
  ['Bình an ghé đến từng mái hiên nhà', '4:1.5 3:.5 2 1 2:.5 1:.5 -1 0:2']
];
const BANH = [
  ['Lá dong xanh nếp dẻo thơm', '2 2 2:2 3 2 1:2'],
  ['Đậu vàng ươm thịt ba chỉ', '2 1 2:2 3 4 3:2'],
  ['Gói cho vuông buộc cho chặt', '4 4 4:2 5 4 3:2'],
  ['Nồi sôi ùng ục cả đêm', '4 3 2:2 1 -1 0:2']
];
// câu móc của các đoạn bùng: ngắn, nảy, lặp cho dễ thuộc
const NGO_MOC = '4:.5 4:.5 5:.5 7:.5 -:.5 7:.5 5 | 4:.5 4:.5 5:.5 4:.5 -:.5 2:.5 4 | 5:.5 5:.5 7:.5 8:.5 -:.5 8:.5 7 | 5:.5 4:.5 5:.5 7:.5 5:2';
const DAO_MOC = '5:.75 7:.75 5:.5 4:.75 5:.75 7:.5 | 8:.75 7:.75 5:.5 7:2 | 5:.75 4:.75 3:.5 4:.75 5:.75 4:.5 | 2:.75 3:.75 4:.5 5:2';
const HOI_MOC = '5:.5 5:.5 7:.5 5:.5 4:.5 5:.5 7 | 8:.5 8:.5 7:.5 5:.5 7:2 | 5:.5 5:.5 7:.5 5:.5 4:.5 2:.5 4 | 5:.5 4:.5 2:.5 1:.5 0:2';
const BANH_NHAY = '4:.5 4:.5 5:.5 4:.5 2 4 | 5:.5 5:.5 7:.5 5:.5 4:2 | 4:.5 4:.5 5:.5 7:.5 8 7 | 5:.5 4:.5 2:.5 1:.5 2:2';
const MOI_1 = [
  ['Mười hai giờ điểm pháo sáng trời quê', '0 1 2 3 4:.5 3:.5 2 4:2'],
  ['Tay nắm bàn tay ta đếm cùng nhau', '4 3 2 3 2:.5 1:.5 0 1:2'],
  ['Năm cũ qua rồi buồn gửi theo gió', '2 3 4 5 4:.5 5:.5 7 5:2'],
  ['Điều hay phía trước đang vẫy tay chào', '5 4 3 4 3:.5 2:.5 1 2:2']
];
const MOI_K = [
  ['Chúc mừng năm mới hai không hai bảy', '5 7 8 7 5:.5 7:.5 8 7:2'],
  ['Đinh Mùi đến tài lộc ghé thăm nhà', '7 5 4 5 4:.5 3:.5 4 5:2'],
  ['Sức khỏe an vui bạn bè sum họp', '5 7 8 7 8:.5 9:.5 8 7:2'],
  ['Thạch Quảng mình ơi cùng hát vang lên', '7 5 4 3 2:.5 3:.5 1 0:2']
];

export const BAI = [
  {id: 'trong', n: 'Trống Hội Khai Xuân', ai: 'Đội trống và đôi lân Ngã Ba', nhip: 128, goc: 62, mau: ['#ff3b1f', '#ffc53a', '#ff7a1a'], doan: [
    {k: 'mo', o: 4, luc: .35, trong: 'hoi1'},
    {k: 'mo', o: 4, luc: .6, trong: 'hoi2'},
    {k: 'dien', o: 8, luc: .8, trong: 'hoi4', hop: 'I I IV V vi IV V I', dan: [['tranh', TET_ON], ['ken', TET_ON]]},
    {k: 'lang', o: 4, luc: .5, trong: 'hoi1', dan: [['bau', '4:4 | 5:4 | 7:4 | 5:4']], hop: 'vi vi IV V'},
    {k: 'dan', o: 4, luc: .8, trong: 'bung', hop: 'vi IV V V', dan: [['sao', '4 5 4 5 | 5 7 5 7 | 7:.5 7:.5 7:.5 7:.5 8:.5 8:.5 8:.5 8:.5 | 9:3.5 -:.5']]},
    {k: 'cao', o: 8, luc: 1, trong: 'hoi4', hop: 'I I IV V vi IV V I', nang: 2, dan: [['nhay', HOI_MOC], ['tranh', HOI_MOC], ['ken', HOI_MOC]]}
  ]},
  {id: 'ngo', n: 'Tết Về Ngõ Nhỏ', ai: 'Cô Xuân và nhóm Hoa Đào', nhip: 128, goc: 62, mau: ['#ff4f93', '#ffd34d', '#ff8a5c'], doan: [
    {k: 'dao', o: 4, luc: .6, trong: 'nhe', hop: PHO_CHORUS, dan: [['tranh', '7:.5 5:.5 4 5:2 | 4:.5 3:.5 2 4:2 | 2:.5 3:.5 4 5 7 | 5:4']]},
    {k: 'loi', o: 8, luc: .55, trong: 'pop', hop: 'I vi IV V I vi IV V', hat: VE_1},
    {k: 'diep', o: 8, luc: .9, trong: 'vina', hop: PHO_CHORUS + ' I V IV I', hat: VE_K},
    {k: 'cao', o: 8, luc: 1, trong: 'vina', hop: PHO_CHORUS + ' vi IV I V', dan: [['nhay', NGO_MOC], ['tranh', NGO_MOC], ['cat', NGO_MOC]]},
    {k: 'dan', o: 4, luc: .75, trong: 'bung', hop: 'vi IV I V', dan: [['sao', '5:.5 7:.5 8 7 5 | 4:.5 5:.5 7 5:2 | 4 5:.5 4:.5 2 4 | 3:.5 4:.5 5 7:2'], ['tranh', '5:.5 7:.5 8 7 5 | 4:.5 5:.5 7 5:2 | 4 5:.5 4:.5 2 4 | 3:.5 4:.5 5 7:2']]},
    {k: 'cao', o: 8, luc: 1, trong: 'vina', hop: PHO_CHORUS + ' I V IV I', nang: 2, hat: VE_K},
    {k: 'ket', o: 4, luc: .8, trong: 'pop', hop: 'IV V I I', nang: 2, dan: [['tranh', '5 4 3 4 | 3:.5 2:.5 1 2:2 | 0:4 | -:4'], ['sao', '-:8 | 5:4 | -:4']]}
  ]},
  {id: 'dao', n: 'Hoa Đào Gửi Nắng', ai: 'Cô Xuân và đội múa nón lá', nhip: 104, goc: 65, mau: ['#ff9ec7', '#7fc4ff', '#ffe3b0'], doan: [
    {k: 'mo', o: 4, luc: .2, trong: '', hop: 'I vi IV V', dan: [['bau', '4:2 5:2 | 7:3 5 | 4:2 3 4 | 2:4']]},
    {k: 'loi', o: 8, luc: .35, trong: 'nhe', hop: 'I vi IV V I vi IV I', hat: DAO_1},
    {k: 'diep', o: 8, luc: .7, trong: 'lac', hop: 'IV V vi I IV V vi I', hat: DAO_K},
    {k: 'cao', o: 8, luc: .85, trong: 'lac', hop: 'IV V vi I IV V vi I', nang: 2, dan: [['nhay', DAO_MOC], ['tranh', DAO_MOC], ['cat', DAO_MOC]]},
    {k: 'ket', o: 4, luc: .4, trong: 'cham', hop: 'IV V I I', dan: [['sao', '5:1.5 7:.5 8 7 | 5:.5 4:.5 5 4:2 | 2:.5 3:.5 1 0:2 | -:4'], ['bau', '-:12 | 0:4']]}
  ]},
  {id: 'banh', n: 'Bánh Chưng Quẩy', ai: 'Dê Mùi và cả nhà', nhip: 136, goc: 64, mau: ['#48e06a', '#ffe14d', '#ff5a3c'], doan: [
    {k: 'dao', o: 4, luc: .6, trong: 'pop', hop: 'I I IV V', dan: [['nhay', BANH_NHAY]]},
    {k: 'loi', o: 8, luc: .6, trong: 'pop', hop: 'I I IV V I I IV V', hat: BANH},
    {k: 'dan', o: 4, luc: .75, trong: 'bung', hop: 'vi IV V V', dan: [['sao', '4 5 4 5 | 5 7 5 7 | 7:.5 7:.5 7:.5 7:.5 7:.5 7:.5 7:.5 7:.5 | 8:4']]},
    {k: 'cao', o: 8, luc: 1, trong: 'vina', hop: 'I I IV V I I IV V', dan: [['nhay', BANH_NHAY], ['tranh', BANH_NHAY], ['cat', BANH_NHAY]]},
    {k: 'lang', o: 4, luc: .45, trong: 'nhe', hop: 'vi IV I V', dan: [['bau', '4:2 5:2 | 7:2 5:2 | 4:2 2:2 | 3:4']]},
    {k: 'dan', o: 4, luc: .8, trong: 'bung', hop: 'vi IV V V', dan: [['sao', '5 7 5 7 | 7 8 7 8 | 8:.5 8:.5 8:.5 8:.5 8:.5 8:.5 8:.5 8:.5 | 9:4']]},
    {k: 'cao', o: 8, luc: 1, trong: 'vina', hop: 'I I IV V I I IV V', nang: 2, dan: [['nhay', BANH_NHAY], ['tranh', BANH_NHAY], ['ken', BANH_NHAY]]}
  ]},
  // dem: đếm ngược 10 giây trước khi vào nhạc
  {id: 'giaothua', n: 'Giao Thừa 2027', ai: 'Tất cả nghệ sĩ', dem: 12, nhip: 132, goc: 62, mau: ['#ffd24a', '#ff3d3d', '#ff8fd0'], doan: [
    {k: 'no', o: 4, luc: 1, trong: 'vina', hop: PHO_CHORUS, dan: [['ken', '5 7 8 7 | 5:.5 7:.5 8 7:2 | 7 5 4 5 | 4:.5 3:.5 4 5:2'], ['tranh', '5 7 8 7 | 5:.5 7:.5 8 7:2 | 7 5 4 5 | 4:.5 3:.5 4 5:2']]},
    {k: 'loi', o: 8, luc: .65, trong: 'pop', hop: 'I vi IV V I vi IV V', hat: MOI_1},
    {k: 'diep', o: 8, luc: .95, trong: 'vina', hop: PHO_CHORUS + ' I V IV I', hat: MOI_K},
    {k: 'dan', o: 4, luc: .8, trong: 'bung', hop: 'vi IV I V', dan: [['sao', '8 7 5 7 | 5:.5 4:.5 5 4:2 | 5 7 8 9 | 8:.5 7:.5 8 7:2'], ['tranh', '8 7 5 7 | 5:.5 4:.5 5 4:2 | 5 7 8 9 | 8:.5 7:.5 8 7:2']]},
    {k: 'cao', o: 8, luc: 1, trong: 'vina', hop: PHO_CHORUS + ' I V IV I', nang: 2, hat: MOI_K, dan: [['ken', MOI_K.map(c => c[1]).join(' ')]]},
    {k: 'ket', o: 8, luc: 1, trong: 'vina', hop: PHO_CHORUS + ' IV V I I', nang: 2, dan: [['ken', '5 7 8 7 | 5:.5 7:.5 8 7:2 | 7 5 4 5 | 4:.5 3:.5 4 5:2 | 5 7 8 7 | 8:.5 9:.5 8 7:2 | 5:4 | -:4'], ['tranh', '5 7 8 7 | 5:.5 7:.5 8 7:2 | 7 5 4 5 | 4:.5 3:.5 4 5:2 | 5 7 8 7 | 8:.5 9:.5 8 7:2 | 5:4 | -:4']]}
  ]}
];

export const doc = s => s.replace(/\|/g, ' ').trim().split(/\s+/).map(q => { const [k, d = 1] = q.split(':'); return [k == '-' ? null : +k, +d]; });

// Tính sẵn mốc giờ: bài bắt đầu ở giây nào của chương trình, đoạn nào từ phách mấy
let t = 0;
for (const b of BAI) {
  let p = 0;
  b.phach = 60 / b.nhip;
  b.dem ??= 0;
  for (const d of b.doan) {
    d.p0 = p;
    p += d.o * 4;
    d.p1 = p;
  }
  b.soPhach = p;
  b.dai = b.dem + p * b.phach; // cả đếm ngược
  t += NGHI;
  b.t0 = t;
  t += b.dai;
  b.t1 = t;
  // lời hát: từng câu với giờ bắt đầu, giờ kết thúc và từng tiếng
  b.loi = [];
  for (const d of b.doan) {
    let u = d.p0;
    for (const [chu, not] of d.hat || []) {
      const tieng = chu.split(' '), L = doc(not), c = {chu, p0: u, tieng: []};
      if (L.length != tieng.length)
        throw Error(`Câu "${chu}" có ${tieng.length} tiếng nhưng ${L.length} nốt`);
      L.forEach(([k, dai], i) => { c.tieng.push({t: tieng[i], p: u, dai, k, nang: d.nang || 0}); u += dai; });
      c.p1 = u;
      b.loi.push(c);
    }
    if (d.hat && Math.abs(u - d.p1) > .01)
      throw Error(`${b.n}: đoạn hát dài ${u - d.p0} phách, khai ${d.p1 - d.p0}`);
  }
}
export const DAI = t; // một vòng chương trình, giây

// Đang ở đâu trong chương trình. s: giây tính từ đầu vòng
export function dangO(s) {
  s = (s % DAI + DAI) % DAI;
  const i = BAI.findIndex(b => s < b.t1), b = BAI[i];
  if (s < b.t0)
    return {s, i, bai: b, truoc: BAI[(i + BAI.length - 1) % BAI.length], nghi: s - (b.t0 - NGHI), t: s - b.t0, dem: 0, p: 0, o: 0, doan: null, luc: .3, k: 'nghi'};
  const u = s - b.t0;
  if (u < b.dem)
    return {s, i, bai: b, nghi: -1, t: u, dem: b.dem - u, p: 0, o: 0, doan: null, luc: .3 + .6 * u / b.dem, k: 'dem'};
  const p = (u - b.dem) / b.phach, d = b.doan.find(d => p < d.p1) || b.doan[b.doan.length - 1];
  return {s, i, bai: b, nghi: -1, t: u, dem: 0, p, o: Math.floor(p / 4), doan: d, luc: d.luc, k: d.k, tr: (p - d.p0) / (d.p1 - d.p0)};
}
