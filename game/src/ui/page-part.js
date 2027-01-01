// Gắn phần khung trang và kiểu dáng riêng của một chế độ. Mỗi gói mã mang theo khung của mình, trang vỏ chỉ giữ phần chung.
import chung from './screens.css' with {type: 'text'};

export function ganKhung(html, kieu) {
  const s = document.createElement('style');
  s.textContent = chung + kieu;
  document.head.append(s);
  document.body.classList.add('mang');
  document.body.insertAdjacentHTML('beforeend', html);
}
