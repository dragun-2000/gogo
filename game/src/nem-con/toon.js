// Tô bóng kiểu hoạt hình cho người chơi ném còn: mảng sáng tối chuyển mềm, vệt bóng trên tóc, ánh kim cho đồ vàng, viền màu đội; nét viền ngoài vẽ bằng lớp vỏ thứ hai.
// Màu ra màn hình đúng như màu đã vẽ: vật liệu đứng ngoài khâu chỉnh màu của cảnh (toneMapped = false).
import * as T from 'three';

// loai ở mỗi đỉnh: 0 vải, 1 da, 2 tóc, 3 kim loại
// chibi: ảnh ghi hướng bề mặt lúc đứng yên (đỏ x, lục y, lam z), nhờ vậy lưới thưa mà nhìn vẫn tròn mịn
export function sonHoatHinh(map, mauVien, chibi, vienDoi) { // vienDoi: áo không mang màu đội, viền sáng phải mang thay (đổi màu qua userData.vien)
  const m = new T.MeshStandardMaterial({map, roughness: .8, side: T.DoubleSide, toneMapped: false}), vien = {value: new T.Color(mauVien)};
  m.userData.vien = vien;
  m.onBeforeCompile = s => {
    s.uniforms.uVien = vien;
    if (chibi) {
      s.uniforms.uHuong = {value: chibi};
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying mat3 vXoay;')
        .replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>\n#ifdef USE_SKINNING\nvXoay = normalMatrix * mat3(skinMatrix);\n#else\nvXoay = normalMatrix;\n#endif');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying mat3 vXoay;\nuniform sampler2D uHuong;')
        .replace('#include <normal_fragment_maps>', 'normal = normalize(vXoay * (texture2D(uHuong, vMapUv).xyz * 2. - 1.));');
    }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 loai;\nvarying float vLoai;\nvarying float vCao;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoai = loai.x * 4.25;\nvCao = position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLoai;\nvarying float vCao;\nuniform vec3 uVien;')
      .replace('#include <opaque_fragment>', `
        vec3 hv = normalize(vViewPosition), hn = normalize(normal), hc = diffuseColor.rgb;
        #if NUM_DIR_LIGHTS > 0
          vec3 hl = directionalLights[0].direction;
        #else
          vec3 hl = normalize(vec3(.3, .8, .5));
        #endif
        vec3 hu = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
        // đèn phụ đi theo máy quay: người quay lưng với mặt trời vẫn có mảng sáng tối đẹp
        vec3 ha = normalize(hl * .55 + hu * .35 + vec3(-.30, .10, .55));
        float hd = dot(hn, ha), da = step(.5, vLoai) * step(vLoai, 1.5), toc = step(1.5, vLoai) * step(vLoai, 2.5), kim = step(2.5, vLoai) * step(vLoai, 3.5);
        float hs = smoothstep(-.12, .48, hd);
        vec3 toi = mix(vec3(.63, .62, .80), vec3(.90, .72, .72), da);
        vec3 ra = hc * mix(toi, vec3(1.06), hs) * (.94 + .10 * dot(hn, hu));
        #ifdef CHIBI
          // như đồ chơi đất nặn dưới đèn phòng chụp: đèn chính mềm, đèn trời, da hồng lên ở chỗ giáp bóng, đốm bóng theo chất liệu
          float bong = step(3.5, vLoai), chinh = clamp((hd + .28) / 1.28, 0., 1.);
          chinh = chinh * chinh * (3. - 2. * chinh);
          vec3 troi = mix(mix(vec3(.42, .39, .40), vec3(.58, .50, .47), da), vec3(.60, .60, .63), .5 + .5 * dot(hn, hu));
          vec3 sang = troi + vec3(.60, .56, .52) * chinh;
          sang += da * vec3(.13, .02, 0.) * smoothstep(.0, .35, chinh) * smoothstep(.95, .35, chinh);
          ra = hc * sang;
          vec3 hb = normalize(ha + hv);
          float nb = max(dot(hn, hb), 0.);
          ra += vec3(1., .95, .90) * (pow(nb, 14.) * mix(mix(.022, .040, da), .055, toc) + bong * (pow(nb, 60.) * .30 + pow(nb, 9.) * .05));
        #endif
        // tóc: vệt sáng chạy ngang quanh đầu
        vec3 hh = normalize(ha + hv);
        float vet = pow(max(dot(hn, normalize(hh + hu * .45)), 0.), 14.);
        #ifdef CHIBI
          vet *= .5;
        #endif
        ra += toc * vet * (hc * 1.6 + vec3(.035, .032, .045));
        // đồ vàng, bạc
        float anh = smoothstep(.74, .92, dot(hn, hh)), nen = smoothstep(-.1, .5, dot(reflect(-hv, hn), hu));
        ra = mix(ra, hc * (.42 + .66 * nen) + anh * vec3(.62, .60, .54), kim);
        // vải bóng nhẹ và viền sáng màu đội
        float rim = 1. - max(dot(hn, hv), 0.);
        #ifdef CHIBI
          vec3 mv = mix(vec3(.20), hc, .5) * (1. - .6 * toc); // viền sáng theo màu vải, không nhuộm xanh
          #ifdef VIEN_DOI
            mv = mix(mv, uVien, .75);
          #endif
        #else
          vec3 mv = mix(vec3(.20), uVien * .55, .6);
        #endif
        ra += (1. - kim) * (.25 + min(1., dot(hc, vec3(1.)))) * smoothstep(.55, .90, rim) * (.35 + .65 * max(dot(hn, hu), 0.)) * mv * (1. - .5 * da);
        // chỗ râm, trong nhà: tối bớt theo cảnh nhưng không bao giờ đen
        float hL = dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3(.2126, .7152, .0722)) / max(dot(hc, vec3(.2126, .7152, .0722)), .004);
        ra *= mix(.86, 1., smoothstep(.10, .60, hL));
        if (!gl_FrontFacing) ra = hc * .10; // mặt trong váy
        outgoingLight = ra;
        #include <opaque_fragment>`);
  };
  if (chibi) m.defines = {...m.defines, CHIBI: 1};
  if (vienDoi) m.defines = {...m.defines, VIEN_DOI: 1};
  m.customProgramCacheKey = () => 'hoathinh' + (chibi ? 1 : 0) + (vienDoi ? 1 : 0);
  return m;
}
