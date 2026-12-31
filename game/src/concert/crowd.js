// Biển khán giả: bốn chibi nhân lên hàng trăm người bằng một lượt vẽ mỗi loại. Dáng nhún đã ghi sẵn thành ảnh số nên bộ xử lý không phải tính.
// Mỗi người khác màu áo, màu tóc, cỡ, lệch nhịp; tay cầm que sáng, đèn hoa sen hay điện thoại; đầu đội nón lá, băng đô sừng dê.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {exposure, PARS} from '../race/hero/hero-shading.js';
import {ghiDang, KHUNG} from './dancer.js';
import tep from '../models/concert/crowd.model';

const {sin, cos, PI, abs, max} = Math;
let hat = 4321;
const rn = (a = 0, b = 1) => a + (hat = hat * 16807 % 2147483647) / 2147483647 * (b - a);
const KEO = 1.17; // cùng tỉ lệ với nem-con/fighter.js

const DOC = `attribute vec4 cho,rieng,sac;uniform sampler2D dang;uniform vec2 toi;uniform float p,xuong;uniform float luc;
mat4 kh(float j,float f){vec4 a=texelFetch(dang,ivec2(int(j*3.),int(f)),0),b=texelFetch(dang,ivec2(int(j*3.)+1,int(f)),0),c=texelFetch(dang,ivec2(int(j*3.)+2,int(f)),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
float kieu(){float k=rieng.x;return luc>.8?(k<.45?2.:k<.8?3.:4.):luc>.45?(k<.5?1.:k<.8?3.:4.):(k<.75?1.:k<.88?0.:4.);}
vec2 khung(){float f=fract((p+rieng.y)/4.)*${KHUNG}.;return vec2(kieu()*${KHUNG}.+floor(f),kieu()*${KHUNG}.+mod(floor(f)+1.,${KHUNG}.));}
mat4 dat(){float a=rieng.z,c=cos(a),s=sin(a),k=cho.w;vec2 d=cho.xz-toi;float l=length(d);d*=max(0.,1.3-l)/max(l,.05);return mat4(c*k,0.,-s*k,0.,0.,k,0.,0.,s*k,0.,c*k,0.,cho.x+d.x,cho.y,cho.z+d.y,1.);}
`;
const RA = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export async function dungKhanGia(cha, kho, cho, {gan = true, tham = {}} = {}) {
  const b = await (await fetch(tep)).arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), goc = 4 + n;
  const U = {p: {value: 0}, luc: {value: 0}, a: {value: new T.Color()}, b: {value: new T.Color()}, c: {value: new T.Color()}, anh: {value: 1}, toi: {value: new T.Vector2(0, -999)}, heroExposure: exposure, ...tham};
  const ten = Object.keys(h.nguoi), L = ten.map(() => []);
  cho.forEach(q => L[rn(0, ten.length) | 0].push(q));
  let so = 0;
  ten.forEach((t, k) => {
    const o = h.nguoi[t], d = kho[t], N = L[k].length, lay = (C, x) => new C(b.slice(goc + o[x][0], goc + o[x][0] + o[x][1])), dang = ghiDang(d), UU = {...U, dang: {value: dang}, xuong: {value: d.heads.length}, map: {value: d.m.map}};
    const A = new Float32Array(N * 4), B = new Float32Array(N * 4), C = new Float32Array(N * 4);
    L[k].forEach(([x, y, z, huong], i) => { A.set([x, y, z, rn(.86, 1.06)], i * 4); B.set([rn(), rn(-.25, .25), (huong ?? PI + Math.atan2(x, z + 9) * .9) + rn(-.18, .18), rn()], i * 4); C.set([rn(0, 6.28), rn(), rn(.75, 1.15), rn()], i * 4); });
    const rieng = {cho: new T.InstancedBufferAttribute(A, 4), rieng: new T.InstancedBufferAttribute(B, 4), sac: new T.InstancedBufferAttribute(C, 4)};
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(Float32Array.from(lay(Int16Array, 'p'), x => x / 16000 * KEO), 3));
    g.setAttribute('huongn', new T.BufferAttribute(lay(Int8Array, 'n'), 4, false));
    g.setAttribute('uv', new T.BufferAttribute(lay(Uint16Array, 'u'), 2, true));
    g.setAttribute('ji', new T.BufferAttribute(Float32Array.from(lay(Uint8Array, 'j')), 4));
    g.setAttribute('jw', new T.BufferAttribute(lay(Uint8Array, 'w'), 4, true));
    g.setIndex(new T.BufferAttribute(lay(Uint16Array, gan ? 'i' : 'i2'), 1));
    for (const q in rieng) g.setAttribute(q, rieng[q]);
    g.instanceCount = N;
    const m = new T.ShaderMaterial({uniforms: UU, vertexShader: `${DOC}attribute vec4 huongn,ji,jw;varying vec3 n,V,W;varying vec2 u;varying float l;varying vec4 s;
void main(){vec2 f=khung();mat4 M=mat4(0.);for(int i=0;i<4;i++){float w=jw[i];if(w>.01)M+=kh(ji[i],f.x)*w;}mat4 D=dat();vec4 q=D*(M*vec4(position,1.));n=normalize(mat3(D)*(mat3(M)*huongn.xyz));W=q.xyz;V=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz-W;u=uv;l=huongn.w;s=sac;gl_Position=projectionMatrix*modelViewMatrix*q;}`,
      fragmentShader: `uniform sampler2D map;uniform vec3 a,b,c;uniform float p,anh,luc;varying vec3 n,V,W;varying vec2 u;varying float l;varying vec4 s;${PARS}
vec3 xoay(vec3 q,float g){vec3 x=vec3(.57735);return max(vec3(0.),q*cos(g)+cross(x,q)*sin(g)+x*dot(x,q)*(1.-cos(g)));}
void main(){vec3 k=texture2D(map,u).rgb;if(l<.5)k=xoay(k,s.x)*s.z;else if(l>1.5&&l<2.5)k*=mix(vec3(.22,.18,.2),vec3(1.05,.85,.7),step(.55,s.y));
vec3 N=normalize(n),v=normalize(V),S=normalize(vec3(-W.x*.6,5.2-W.y,-9.-W.z)*vec3(1.,.55,1.));float xa=length(vec2(W.x,W.z+9.)),g=1.-smoothstep(8.,46.,xa)*.72;
float mat=max(0.,dot(N,S)*.6+.4),vien=pow(1.-max(0.,dot(N,v)),2.2)*max(0.,dot(N,S)*.5+.62),tr=max(0.,N.y);
vec3 sk=mix(mix(b,c,.5+.5*sin(p*.8+W.x*.3)),vec3(1.,.78,.5),.5);
vec3 r=k*(vec3(.12,.12,.20)+sk*mat*g*.95+vec3(1.,.55,.22)*tr*.16*anh)+k*mix(a,mix(b,c,step(.5,fract(s.y*7.))),smoothstep(.35,.65,.5+.5*sin(W.x*.35+W.z*.28-p*1.5708)))*(.10+.35*smoothstep(.9,1.9,W.y))*(.4+.6*tr)*.8+sk*vien*g*(.35+.4*k)*(.8+.4*luc);
gl_FragColor=vec4(r,1.);${RA}}`});
    const e = new T.Mesh(g, m); e.frustumCulled = false; cha.add(e);
    // đồ cầm tay và đồ đội đầu, cùng đọc bảng dáng
    const mon = (geo, xuong, loc, fs, them = '') => { const ai = L[k].map((_, i) => i).filter(i => loc(B[i * 4 + 3], C[i * 4 + 3])), q = new T.InstancedBufferGeometry(); q.setAttribute('position', geo.attributes.position); q.setAttribute('normal', geo.attributes.normal); if (geo.attributes.color) q.setAttribute('color', geo.attributes.color); if (geo.index) q.setIndex(geo.index); for (const z in rieng) q.setAttribute(z, new T.InstancedBufferAttribute(Float32Array.from({length: ai.length * 4}, (_, i) => rieng[z].array[ai[i >> 2] * 4 + i % 4]), 4)); q.instanceCount = ai.length;
      const w = new T.Mesh(q, new T.ShaderMaterial({uniforms: UU, side: T.DoubleSide, defines: geo.attributes.color ? {MAU: 1} : {}, vertexShader: `${DOC}varying vec3 n,W,o,cc;varying vec4 s;varying float r;
#ifdef MAU
attribute vec3 color;
#endif
void main(){s=sac;r=rieng.w;o=position;cc=vec3(1.);
#ifdef MAU
cc=color;
#endif
mat4 D=dat()*kh(${xuong}.,khung().x);vec4 q=D*vec4(position,1.);W=q.xyz;n=mat3(D)*normal;gl_Position=projectionMatrix*modelViewMatrix*q;}`, fragmentShader: `uniform vec3 a,b,c;uniform float p,luc;varying vec3 n,W,o,cc;varying vec4 s;varying float r;void main(){${fs}${RA}}`})); w.frustumCulled = false; cha.add(w); return w; };
    const tay = d.heads[11], vao = (g_, x = 0, y = 0, z = 0, rx = 1.25) => g_.rotateX(rx).translate(tay.x + x, tay.y + y, tay.z + z);
    const SONG = 'float so=.5+.5*sin(W.x*.35+W.z*.28-p*1.5708);vec3 m=mix(a,mix(b,c,step(.5,fract(s.y*7.))),smoothstep(.35,.65,so));';
    // que sáng: gốc theo bàn tay, thân luôn chĩa lên trời và nghiêng theo nhịp nên nhìn từ sau vẫn thấy cả rừng que
    const QUE = `float h_=1.5708*(p+rieng.y),x_=.42*sin(h_);vec3 T_=(D*vec4(${tay.x.toFixed(3)}*1.35,${tay.y.toFixed(3)},${tay.z.toFixed(3)}+.05,1.)).xyz,D_=normalize(vec3(x_,1.,-.18));T_.y+=.34*(.75+.25*luc);`;
    const que = (geo, vi, loc, fs, o = {}) => { const w = mon(geo, 11, loc, fs), v = w.material; v.vertexShader = v.vertexShader.replace('vec4 q=D*vec4(position,1.);', `vec4 q;{${QUE}${vi}}`); Object.assign(v, o); return w; };
    que(new T.CapsuleGeometry(.036, .46, 3, 8), 'vec3 R_=normalize(cross(D_,vec3(0.,0.,1.))),S_=cross(R_,D_);q=vec4(T_+R_*position.x+S_*position.z+D_*(position.y+.36),1.);', r => r < .7, `${SONG}m=pow(m,vec3(1.5));gl_FragColor=vec4(mix(m,vec3(1.),.06)*(1.7+1.2*luc),1.);`);
    que(new T.PlaneGeometry(2, 2), 'vec4 E_=viewMatrix*modelMatrix*vec4(T_+D_*.36,1.);E_.xy+=position.xy*vec2(.44,.62);E_.z+=.25;q=inverse(viewMatrix*modelMatrix)*E_;', r => r < .7, `${SONG}float d=length(o.xy);if(d>1.)discard;gl_FragColor=vec4(m*pow(1.-d,2.4)*(.42+.3*luc),1.);`, {transparent: true, depthWrite: false, blending: T.AdditiveBlending}).renderOrder = 4;
    const sen = mergeGeometries(Array.from({length: 7}, (_, i) => new T.SphereGeometry(.07, 7, 5).scale(.7, 1.5, .4).translate(0, .03, .07).rotateX(.35).rotateY(i / 7 * PI * 2)));
    mon(vao(sen, 0, .02, .24, .9), 11, r => r >= .7 && r < .8, 'gl_FragColor=vec4(mix(vec3(1.,.28,.5),vec3(1.,.85,.6),clamp(o.y*3.-1.5,0.,1.))*1.7,1.);');
    mon(vao(new T.BoxGeometry(.16, .02, .29), 0, .02, .1, .25), 11, r => r >= .8 && r < .9, 'gl_FragColor=vec4(n.y<0.||n.z<0.?vec3(.9,1.,1.3)*.9:vec3(.03),1.);');
    // nón lá, băng đô sừng dê phát sáng
    const non = new T.ConeGeometry(.52, .33, 28, 1, true).translate(0, 1.80, -.02);
    mon(non, 3, (r, s) => s < .16, 'float g=.5+.5*sin(atan(o.z,o.x)*28.);gl_FragColor=vec4(vec3(.95,.80,.52)*(.10+.42*max(0.,normalize(n).y)*(1.-.0*g)+.16*g)*vec3(1.,.82,.66),1.);');
    const sung = mergeGeometries([-1, 1].map(q => new T.TubeGeometry(new T.CatmullRomCurve3([[.14, 1.68, 0], [.25, 1.86, -.03], [.38, 1.86, -.08], [.42, 1.74, -.03], [.36, 1.68, .03]].map(([x, y, z]) => new T.Vector3(q * x, y, z))), 14, .042, 7)));
    mon(sung, 3, (r, s) => s >= .16 && s < .24, 'gl_FragColor=vec4(mix(vec3(1.,.42,.08),vec3(1.,.62,.2),step(.5,fract(s.y*3.)))*.75,1.);');
    so += N;
  });
  return {so, U, ve(o) { U.p.value = o.doan ? o.p : o.s * 1.6; U.luc.value = o.luc; ['a', 'b', 'c'].forEach((k, i) => U[k].value.set(o.bai.mau[i])); }};
}

// Chỗ đứng: kín mặt đường, chừa sân khấu, đường băng, bàn âm thanh. trong(x, z) trả về false thì bỏ
export function choDung({x0 = -7, x1 = 6.6, z0 = 3.9, z1 = 36, buoc = .98, trong = () => true, cao = () => 0} = {}) {
  const L = [];
  for (let z = z0, i = 0; z < z1; z += buoc * .92, i++) for (let x = x0 + (i % 2) * buoc / 2; x < x1; x += buoc) {
    const a = x + rn(-.16, .16), b = z + rn(-.16, .16);
    if (Math.hypot(a, b) < 4.1 || abs(a) < 2.9 && b > 22.8 && b < 27.4 || !trong(a, b)) continue;
    L.push([a, cao(a, b), b]);
  }
  for (const s of [-1, 1]) for (let z = -5.6; z < z0; z += buoc) for (let x = 2.9; x < 7; x += buoc) { const a = s * x + rn(-.14, .14), b = z + rn(-.14, .14); if (Math.hypot(a, b) > 4.1 && trong(a, b)) L.push([a, cao(a, b), b]); }
  return L;
}
