// Ánh sáng từng cảnh phim. nang: hướng mặt trời [đông, bắc, cao]; troi: ba màu trời (thân, đỉnh, chân trời)
export const SANG = {
  binhminh: {nang: [.82, .28, .2], mau: '#ffb06e', manh: 4.2, suong: '#e9b98f', gan: 60, xa: 3800, sangToi: .98, nen: .72, troi: ['vec3(.92,.62,.44)', 'vec3(.22,.30,.55)', 'vec3(1.25,.72,.40)']},
  sang: {nang: [.62, -.42, .5], mau: '#ffe2b8', manh: 4.1, suong: '#cfd9da', gan: 110, xa: 4800, sangToi: .92, nen: .9, troi: ['vec3(.50,.70,.90)', 'vec3(.09,.29,.66)', 'vec3(.98,.88,.74)']},
  trua: {nang: [-.35, -.5, .68], mau: '#fff0d4', manh: 3.9, suong: '#c4d6de', gan: 140, xa: 5600, sangToi: .9, nen: .98},
  chieu: {nang: [-.72, -.36, .3], mau: '#ffc07c', manh: 4.4, suong: '#e2c6a4', gan: 90, xa: 4600, sangToi: .95, nen: .78, troi: ['vec3(.74,.70,.70)', 'vec3(.16,.32,.62)', 'vec3(1.2,.84,.54)']},
  chieuPho: {nang: [-.5, -.68, .5], mau: '#ffd09a', manh: 5, suong: '#dcd6c6', gan: 110, xa: 4800, sangToi: 1.16, nen: 1.12, troi: ['vec3(.42,.66,.95)', 'vec3(.07,.27,.68)', 'vec3(1.05,.90,.72)']}, // phố: nắng rọi từ tây nam, mặt đường không bị nhà che tối
  hoanghon: {nang: [-.86, -.2, .13], mau: '#ff9450', manh: 4.4, suong: '#dd9a70', gan: 50, xa: 3600, sangToi: 1, nen: .62, troi: ['vec3(.86,.52,.42)', 'vec3(.20,.22,.46)', 'vec3(1.35,.62,.30)']},
  dem: {nang: [.3, -.55, .6], mau: '#a9c4ff', manh: 2.3, suong: '#1b2b4d', gan: 26, xa: 800, sangToi: .95, nen: .2, troi: ['vec3(.035,.065,.15)', 'vec3(.008,.016,.055)', 'vec3(.075,.13,.25)'], may: .16}
};
