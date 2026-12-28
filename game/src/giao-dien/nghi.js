// Rời cửa sổ thì tạm dừng và gần như ngừng vẽ
export const NGHI = {
  xa: false,
  n: 0,
  gan(dungLai) {
    addEventListener('blur', () => {
      NGHI.xa = true;
      dungLai();
    });
    for (const k of['focus', 'pointerdown', 'keydown'])
      addEventListener(k, () => NGHI.xa = false, true);
  },
  bo() { return document.hidden || NGHI.xa && ++NGHI.n % 30; }
};
