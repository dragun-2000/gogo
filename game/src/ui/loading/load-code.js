// Tải mã ngay, nhưng đợi trang đọc xong mới chạy vì game tìm các khung trong trang
export function taiMa(src) {
  document.head.append(Object.assign(document.createElement('link'), {rel: 'preload', as: 'script', href: src}));
  const chay = () => document.body.append(Object.assign(document.createElement('script'), {src, onerror: () => window.TAI.hong(Error('Không tải được mã game'))}));
  document.readyState == 'loading' ? addEventListener('DOMContentLoaded', chay, {once: true}) : chay();
}
