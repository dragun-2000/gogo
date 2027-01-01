// Thời gian từng phần dựng cảnh, mili giây, đo trên một máy bình thường. Dùng cho thanh tiến độ ở lần mở đầu tiên;
// từ lần sau máy nào dùng số đo của máy đó. Khóa: m<bản đồ> bản web, c<cảnh> bản một người.
export const MAC_DINH = {
  xo: {san: 500, nguoi: 1200, ve: 900}, // Cờ X O, cả hai bản
  m1: {canh0: 1860, canh6: 140, canh7: 100, canh8: 180, canh9: 210, canh10: 3780, canh11: 1310, canh12: 30, canh14: 110, canh15: 40, canh16: 880, canh17: 30, tran8: 180, tran16: 3440, tran19: 6570},
  m0: {canh0: 1670, canh5: 50, canh6: 80, canh8: 210, canh9: 410, canh10: 620, canh11: 120, tran8: 60, tran19: 1070},
  m2: {canh0: 1770, canh6: 150, canh8: 200, canh9: 220, canh10: 3880, canh11: 1370, canh12: 30, canh14: 130, canh15: 40, tran8: 50, tran19: 960},
  m3: {canh0: 1910, canh5: 120, canh6: 280, canh7: 1070, canh8: 380, canh9: 1460, canh11: 80, canh12: 30, tran8: 40, tran19: 1670},
  m4: {canh0: 1740, canh5: 120, canh6: 280, canh7: 1020, canh8: 380, canh9: 1490, canh11: 80, canh12: 30, tran8: 60, tran19: 1100},
  c1: {canh0: 1700, canh6: 140, canh8: 220, canh9: 240, canh10: 4250, canh11: 1350, canh12: 30, canh14: 130, canh15: 40, tran8: 200, tran18: 2720},
  c2: {canh0: 1800, canh5: 120, canh6: 290, canh7: 1030, canh8: 380, canh9: 1510, canh11: 80, canh12: 40, tran3: 30, tran8: 110, tran18: 1400},
  c3: {canh0: 1690, canh5: 60, canh6: 80, canh8: 230, canh9: 470, canh10: 720, canh11: 130, tran8: 70, tran18: 1350}
};
