// Vùng ngã ba Trường Tiểu học, dựng tay trong primary-school.js. Toạ độ cảnh 3 (x đông, y bắc, mét).
// Nhà theo dữ liệu mặt bằng, cây mọc tự nhiên đều phải tránh vùng này.

// điểm trên ảnh vệ tinh 6/2026 (tâm 20.2790, 105.5228; 0,188 m mỗi điểm ảnh) đổi ra toạ độ cảnh
export const VT = (px, py) => [-330.6 + (px - 433.5) * .188, 283.8 - (py - 478.5) * .188];

// mặt trước dãy cửa hàng phía bắc ngã ba: gốc, hướng dọc dãy, hướng vào trong
export const DAY = {x: -325.7, y: 330.5, ex: .9785, ey: -.206, nx: .206, ny: .9785, a: -.208};
export const NGO = [[-303, 311], [-297.5, 313], [-290.6, 315.9], [-281.1, 320.8], [-270.5, 326], [-259.6, 331], [-246, 338.2], [-235, 343.8]]; // tim ngõ rẽ

const TRUONG = [
  [165, 385], [300, 365], [395, 345], [466, 307], [512, 339], [548, 376], [570, 425], [636, 482], [612, 590], [614, 650],
  [550, 770], [500, 835], [330, 825], [240, 795], [70, 695], [20, 640]
].map(p => VT(...p));
const DUNG_GIANG = [[612, 345], [690, 300], [780, 258], [838, 330], [872, 400], [800, 440], [735, 505], [705, 480], [668, 425], [622, 370]].map(p => VT(...p));
// khoảng đất trống giữa ngã ba
export const SAN = [
  [-327, 329.6], [-288.5, 321.6], [-283, 324], [-279.5, 318.4], [-284.6, 315.4], [-293.4, 310.6], [-281, 305], [-272, 290.6], [-279.5, 284.5],
  [-288, 284.6], [-292.6, 281.8], [-302.4, 286.8], [-308.3, 294], [-309.2, 302.4], [-312.6, 304.6], [-316, 309.3], [-324.2, 315.4], [-331, 321.4]
];

export const trongDa = (Q, x, y) => {
  let k = false;
  for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) {
    const [a, b] = Q[i], [c, d] = Q[j];
    if ((b > y) != (d > y) && x < (c - a) * (y - b) / (d - b) + a)
      k = !k;
  }
  return k;
};

export const trongKhuTieuHoc = (x, y) => {
  if (x < -415 || x > -240 || y < 212 || y > 362)
    return false;
  const dx = x - DAY.x, dy = y - DAY.y, s = dx * DAY.ex + dy * DAY.ey, v = dx * DAY.nx + dy * DAY.ny;
  return s > -1 && s < 39 && v > -3 && v < 27 || Math.hypot(x + 270, y - 339) < 12
    || trongDa(TRUONG, x, y) || trongDa(DUNG_GIANG, x, y) || trongDa(SAN, x, y);
};

// sát ngõ rẽ: đoạn này cảnh 3 tự rải mặt đường
export const ganNgo = (x, y, r = 8) => NGO.slice(1).some(([c, d], i) => {
  const [a, b] = NGO[i], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
  return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)) < r;
});
