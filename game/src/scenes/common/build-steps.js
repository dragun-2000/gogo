// Chạy lần lượt các phần dựng cảnh, giữa hai phần thì báo tiến độ cho màn tải (ui/loading).
// `viec` là Map: phần → chữ hiện trên màn tải; phần nào không có thì giữ chữ của phần trước.
export async function dungLanLuot(phan, vao, viec, ma) {
  for (let i = 0; i < phan.length; i++) {
    await window.TAI.buoc(ma + i, viec.get(phan[i]));
    await phan[i](vao);
  }
  return vao;
}
