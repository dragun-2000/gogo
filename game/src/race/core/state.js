// Trạng thái của trận và những người chạy. Chơi một mình có 6 người; chơi chung thì dựng sẵn `game.soNguoi` người, vào trận chỉ giữ lại người có mặt.
import {KHO, MAN} from '../../data/tracks.js';


export function trangThai(game) {
  const {nguoiChay, nho} = game;


  // ---- trạng thái
  const DOI = [
    {ten: 'Bạn', mau: '#ffd23e', ao: '#d8342b', quan: '#1d2733', da: '#c98f68', toc: '#17120f', giay: '#f2f2ee'},
    {
      ten: 'An', mau: '#5cc4ff', ao: '#1f74b8', quan: '#20262b', da: '#d3a079', toc: '#1b1512', giay: '#e0572e',
      mu: '#17466f'
    },
    {
      ten: 'Bình', mau: '#7be07f', ao: '#2f8f4e', quan: '#3a3f35', da: '#b67c55', toc: '#15110e',
      giay: '#2c3135', non: 1
    },
    {
      ten: 'Chi', mau: '#ff9bd0', ao: '#d0568f', quan: '#2a2433', da: '#dcae8a', toc: '#1a1210',
      giay: '#f2f2ee', duoi: 1
    },
    {ten: 'Dũng', mau: '#ffa94d', ao: '#e98a1c', quan: '#24324a', da: '#ad744d', toc: '#0f0c0a', giay: '#3d7dc0'},
    {
      ten: 'Hà', mau: '#c9a2ff', ao: '#7a52b8', quan: '#2b2b2f', da: '#d6a57f', toc: '#241a15', giay: '#efc53a',
      duoi: 1
    }
  ];

  const RC = Array.from({length: game.soNguoi ?? DOI.length}, (_, i) => {
    const q = DOI[i % DOI.length];
    return {...q, i, o: nguoiChay(q)};
  });
  game.man = 0;
  game.kho = nho.get('kho') || 'vua';
  game.K = KHO[game.kho] || KHO.vua;
  game.M = MAN[0];
  game.BAY = [];
  game.GOI = [];
  game.pha = 'menu';
  game.tg = 0;
  game.dem = 0;
  game.tDua = 0;
  game.hang = [];
  game.dung = false;
  game.tn = 0;
  // Máy chủ không có "người chơi ở máy này", nên đưa vào một cái bóng để luật bám theo (game.bong)
  const me = game.bong ?? RC[0];
  const phim = {};
  me.phim = phim;
  me.nguoi = true; // người thật cầm lái; máy lái thì không có
  // Chơi một mình không ai có `doi` (đội), nên mọi người đều là đối thủ.
  // Chỉ để máy biết nên nhắm ai; chiêu đã ra thì trúng cả đồng đội (skill-rules.js)
  const doiThu = (r, q) => q != r && (!r.doi || r.doi != q.doi);
  // Thông báo và âm thanh chỉ dành cho người `r`. Máy chủ thay hàm này để gửi qua mạng.
  const rieng = game.rieng ?? ((r, f) => { if (r == me) f(); });
  const V0 = 8.3;
  const VJ = 5.1;
  const GG = 14;
  Object.assign(game, {RC, me, phim, V0, VJ, GG, doiThu, rieng});
}
