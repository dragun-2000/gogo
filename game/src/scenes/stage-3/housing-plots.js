// Khu phân lô
export function khuPhanLo(canh) {
  const {duong, aM, XY, con, Nr, SR, bui} = canh;

  // khu phân lô: đường nhựa có bó vỉa, đọc trên ảnh từ trên cao
  const PQ = (px, py) => [-225.5 + (px - 900) * .3696, 190.4 - (py - 750) * .3696];
  const PLO = [
    [[1140, 1140], [1070, 1165], [620, 1330], [420, 1395]], [[1075, 1165], [1180, 1305], [660, 1490]],
    [[935, 1200], [875, 1065], [650, 1135], [605, 1330], [640, 1490]], [[1050, 1150], [985, 1040]]
  ];
  for (const q of PLO)
    duong(q.map(p => PQ(...p)), 6, aM, .12);
  const muong = [XY(-10.5, -4.5), XY(-3 - 10, -26), XY(-19, -70), XY(-30, -150)];
  duong(muong, 2.7, con, .35);
  const SN = new Nr(SR);
  const tuyPho = {duongNhanh: false, matSan: bui, sauNha: 6, caoMai: 1.3};
  Object.assign(canh, {PQ, SN, tuyPho});
}
