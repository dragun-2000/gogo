// Vườn Hoa Doanh Thu, thôn Nội Thành: chỗ tắm suối mùa hè nổi tiếng của vùng Thạch Lâm cũ.
// Toạ độ mét như data/village.json. Vị trí theo Google Maps và ảnh vệ tinh, đồ vật theo ảnh khách chụp (2022-2023).
// Dùng chung cho nơi dựng cảnh (scenes/stage-1/doanh-thu-garden.js), mặt đất (village/region/data.js) và chỗ đi được (village/walkable.js).

// đất của vườn, từ đường làng xuống tới mép suối: cây, cỏ, bụi mọc tự động tránh ra
export const DAT_VUON = [[-3198, 5145], [-3197, 5169], [-3181, 5177.5], [-3168, 5181.5], [-3129, 5184.5], [-3104, 5178.5], [-3084, 5168.5], [-3084, 5143]];
// khúc suối trước vườn rộng gấp đôi chỗ khác (đo trên ảnh vệ tinh: chừng 21 m)
const SUOI = {x: -3165, y: 5145, them: 5, gan: 62, het: 130};
export const noRong = (x, y) => {
  const t = Math.max(0, Math.min(1, (SUOI.het - Math.hypot(x - SUOI.x, y - SUOI.y)) / (SUOI.het - SUOI.gan)));
  return t * t * (3 - 2 * t);
};
export const THEM_RONG = SUOI.them;

// cầu đỏ: từ bờ ra đảo nhỏ có cây hoa; cong lên ở giữa
export const CAU_DO = {a: [-3187, 5156.6], b: [-3172, 5148.4], w: 1.5, cong: .7};
// bè tre: x, y, hướng, dài, rộng
export const BE_TRE = [[-3155.5, 5146.6, .25, 7, 3], [-3146.8, 5143.6, -.1, 6, 2.6], [-3161, 5139.6, .5, 6, 2.4]];
// sàn chòi lá dọc bờ: hai đầu, bề sâu, cao hơn đất
export const SAN_CHOI = {x0: -3122, x1: -3093, y: 5150.2, d: 4.6, cao: .5};
export const DAO = [[-3170.4, 5147.4, 2], [-3178.6, 5145.4, 1.5]];

// những chỗ người chơi đi qua, để quanh đó giữ đủ chi tiết
export const LOI_VUON = [];
for (let x = -3192; x <= -3088; x += 13)
  LOI_VUON.push([x, 5154], [x, 5168], [x, 5181]);

// Độ cao sàn đi được cao hơn đất hay nước (cầu, bè, đảo); không có thì -1e9
// V: data.js của vùng xã, để hỏi mặt nước
export function sanVuon(V, x, y) {
  if (x < -3192 || x > -3090 || y < 5136 || y > 5160)
    return -1e9;
  const nuoc = () => V.ganSong(x, y, 30)?.z ?? -1e9;
  const {a, b, w, cong} = CAU_DO, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), s = ((x - a[0]) * dx + (y - a[1]) * dy) / l, t = ((x - a[0]) * dy - (y - a[1]) * dx) / l;
  if (s > -.3 && s < l + .3 && Math.abs(t) < w / 2 + .1) {
    const k = Math.max(0, Math.min(1, s / l)), z0 = V.tam(...a) + .1, z1 = V.ganSong(...b, 30).z + .75;
    return z0 + (z1 - z0) * k + Math.sin(k * Math.PI) * cong;
  }
  for (const [X, Y, g, dai, rong] of BE_TRE) {
    const p = x - X, q = y - Y;
    if (Math.abs(p * Math.cos(g) + q * Math.sin(g)) < dai / 2 && Math.abs(q * Math.cos(g) - p * Math.sin(g)) < rong / 2)
      return nuoc() + .22;
  }
  for (const [X, Y, r] of DAO)
    if (Math.hypot(x - X, y - Y) < r)
      return nuoc() + .5;
  const S = SAN_CHOI;
  if (x > S.x0 && x < S.x1 && Math.abs(y - S.y) < S.d / 2)
    return V.tam(x, S.y + S.d / 2) + S.cao;
  return -1e9;
}
