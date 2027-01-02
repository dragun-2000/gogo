// Công tắc mở, tắt trò chơi của người quản trị (trang /quan-tri). Nằm trong kho tài khoản nên khởi động lại hay đưa bản mới lên vẫn giữ.
//   tq   chỉ tham quan: cả trang web thành bản công khai (docs/PUBLIC-TOUR.md), không đăng kí, chat hay trò nào
//   tat  những trò đang tắt riêng. Chưa ai chỉnh bao giờ thì mọi trò đều mở
import {LoiTk} from './account/account.mjs';

export const TRO = {con: 'Loạn 12 Linh Thú', ban: 'Shoot', dua: 'Chạy đua', xo: 'Cờ X O', hoc: 'Bài học tiếng Anh'};
const GOI = {'nem-con': 'con', shooter: 'ban', race: 'dua', 'tic-tac-toe': 'xo', learn: 'hoc'}; // tên gói mã: GOI_MA trong tools/build.mjs
export const LA_GOI = new RegExp(`^/t/(${Object.keys(GOI).join('|')})-[\\w-]{8,12}\\.js$`);

export class CongTac {
  constructor(kho) { Object.assign(this, {kho, tq: false, tat: [], hang: Promise.resolve(), khiDoi: () => {}}); }
  async mo() {
    const x = await this.kho.docCai();
    this.tq = !!x?.tq;
    this.tat = Object.keys(TRO).filter(k => x?.tat?.includes?.(k));
    return this;
  }
  dangMo(k) { return !this.tq && !this.tat.includes(k); }
  // mã của trò đang tắt thì không phát
  chanTep(duong) { const g = LA_GOI.exec(duong)?.[1]; return !!g && !this.dangMo(GOI[g]); }
  xem() { return {tq: this.tq, d: Object.entries(TRO).map(([k, ten]) => ({k, ten, mo: !this.tat.includes(k)}))}; }
  // Ghi kho xong mới đổi, lần lượt từng lệnh: báo "đã tắt" là chắc chắn đã tắt và đã lưu
  dat(k, mo) {
    if (k !== 'tq' && !Object.hasOwn(TRO, k) || typeof mo != 'boolean') throw new LoiTk('Không có công tắc này.');
    const p = this.hang.then(async () => {
      const moi = k === 'tq' ? {tq: mo, tat: this.tat} : {tq: this.tq, tat: Object.keys(TRO).filter(q => q === k ? !mo : this.tat.includes(q))};
      await this.kho.luuCai(moi);
      Object.assign(this, moi);
      this.khiDoi();
    });
    this.hang = p.catch(() => {});
    return p;
  }
}
