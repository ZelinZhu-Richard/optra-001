/* ---------- paper, light and distance ---------- */
const TOUCHY = matchMedia('(pointer: coarse)').matches; let CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas=document.createElement('canvas');
let renderer=null;
function startPress(){
 if(renderer)return true;
 try{
   renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
   if(!renderer.capabilities.isWebGL2)throw new Error('WebGL 2 unavailable');
 }catch{
   renderer=null;
   dead('Deckle needs WebGL 2. Check that hardware acceleration is on, then reload in a WebGL 2 browser.');
   return false;
 }
 // Three requests three diagnostic logs per linked shader pair. Some
 // graphics processes stop the page for each read. Keep the full reports
 // on the development route, including warnings from successful links.
 renderer.debug.checkShaderErrors=location.hash==='#dev';
 renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping;
 return true;
}
document.getElementById('view').appendChild(canvas);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(58, 1, .15, 1400);
scene.fog = new THREE.Fog(0xffffff, 90, 620);
const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/* one noise texture, four grains: r fibre, g cloud, b speck, a broad cloud */
const noiseTex = (() => {
  const S = 256, d = new Uint8Array(S * S * 4);
  // Sample each wrapped lattice once. Preserve the exact interpolation,
  // double precision and layer order before writing a channel to bytes.
  const mix = new Float64Array(S * S);
  function layer(width, height, period, seed, weight) {
    const stride = width + 1, grid = new Float64Array(stride * (height + 1));
    for (let y = 0; y <= height; y++) for (let x = 0; x <= width; x++)
      grid[y * stride + x] = hash2(x % period + seed, y % period - seed);
    for (let y = 0; y < S; y++) {
      const b = y / S * height, j = Math.floor(b), g = b - j, v = g * g * (3 - 2 * g);
      for (let x = 0; x < S; x++) {
        const a = x / S * width, i = Math.floor(a), f = a - i, u = f * f * (3 - 2 * f);
        const k = j * stride + i, q = k + stride;
        mix[y * S + x] += lerp(lerp(grid[k], grid[k + 1], u), lerp(grid[q], grid[q + 1], u), v) * weight;
      }
    }
  }
  function channel(offset) {
    for (let i = 0; i < mix.length; i++) d[i * 4 + offset] = 255 * mix[i];
    mix.fill(0);
  }
  layer(128, 22, 128, 3, .4); layer(24, 118, 24, 9, .3); layer(90, 90, 90, 5, .3); channel(0);
  layer(8, 8, 8, 21, .55); layer(17, 17, 17, 33, .3); layer(37, 37, 37, 41, .15); channel(1);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) d[(y * S + x) * 4 + 2] = 255 * hash2(x + 1000, y);
  layer(4, 4, 4, 51, .6); layer(9, 9, 9, 57, .4); channel(3);
  const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})();
/* what the simulation knows, as a picture the shaders can read: wet, burnt, hot, growth */
const stateData = new Uint8Array(NC * 4), stateTex = new THREE.DataTexture(stateData, N, N, THREE.RGBAFormat); stateTex.minFilter = stateTex.magFilter = THREE.LinearFilter;
const growth = new Float32Array(NC).fill(1);
function paintState(dt) { for (let i = 0, k = 0; i < NC; i++, k += 4) { const f = MATS[cMat[i]][0], g = f ? (cFire[i] > 0 ? .25 + .75 * cFuel[i] / f : cChar[i] > .5 ? .05 : cFuel[i] / f) : 1; growth[i] += (g - growth[i]) * Math.min(1, dt * 2.5); stateData[k] = cWet[i] * 255; stateData[k + 1] = cChar[i] * 255; stateData[k + 2] = Math.min(1, cHot[i]) * 255; stateData[k + 3] = growth[i] * 255; } stateTex.needsUpdate = true; }
const depthTex = (() => { const d = new Uint16Array(NV * NV); for (let i = 0; i < NV * NV; i++) d[i] = THREE.DataUtils.toHalfFloat(VY[i]); const t = new THREE.DataTexture(d, NV, NV, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();

/* the colour of each kind of ground, one texel a cell; alpha ranks which sheet lies on top */
const tintData = new Uint8Array(NC * 4), tintTex = new THREE.DataTexture(tintData, N, N, THREE.RGBAFormat); tintTex.minFilter = tintTex.magFilter = THREE.NearestFilter;
const U = { uTint: { value: tintTex }, uTime: { value: 0 }, uState: { value: stateTex }, uNoise: { value: noiseTex }, uDepth: { value: depthTex }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color(1, 1, 1) }, uWind: { value: new THREE.Vector3(1, 0, 5) }, uMe: { value: new THREE.Vector3() }, uRain: { value: 0 }, uDusk: { value: 0 }, uSky0: { value: new THREE.Color() }, uSky1: { value: new THREE.Color() }, uSky2: { value: new THREE.Color() }, uLit: { value: 0 } };
const HF = HALF.toFixed(1);
const GLSL = `uniform sampler2D uState,uNoise,uTint;uniform float uTime,uDusk;uniform vec3 uSun,uSunCol;float hs(float n){return fract(sin(n*127.1)*43758.5453);}`;

/* Folds as lines. aDist holds metres to each edge of the triangle; aFold how hard each edge
   is creased: above zero a ridge catching light, below zero a valley holding shade. */
const FOLDS = `vec3 foldLines(vec3 col,vec3 d,vec3 c,float px){vec3 w=max(fwidth(d),vec3(.0004));vec3 ln=1.-smoothstep(vec3(.012),vec3(.03)+w*1.5,d);ln*=clamp(.55/(px*9.+.15),0.,1.);
 float hi=max(max(ln.x*max(c.x,0.),ln.y*max(c.y,0.)),ln.z*max(c.z,0.));vec3 v=max(-c,0.);float lo=max(max(ln.x*v.x,ln.y*v.y),ln.z*v.z);float soft=max(max(exp(-d.x*2.6)*v.x,exp(-d.y*2.6)*v.y),exp(-d.z*2.6)*v.z);
 col=mix(col,min(col*1.35+.16,vec3(1.)),hi*.75);col*=1.-lo*.4;col*=1.-soft*.3;return col;}`;

function inject(mat, vPars, vMain, fPars, fColor, fGlow = '', fOut = '') {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, mat.userData.u || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + vPars).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vMain);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL + fPars).replace('#include <color_fragment>', '#include <color_fragment>\n' + fColor).replace('#include <emissivemap_fragment>', fGlow).replace('#include <opaque_fragment>', fOut + '\n#include <opaque_fragment>');
  };
  /* closures print alike, so without this Three.js would hand one paper's shader to another */
  const id = [vPars, vMain, fPars, fColor, fGlow, fOut].join('|'); mat.customProgramCacheKey = () => id; return mat;
}

/* ---------- the ground ---------- */
const groundTint = (() => {
  const c = Object.fromEntries(Object.entries({ sand: 0xeab974, sand2: 0xc78c56, turf: 0x9cbf48, turf2: 0x2d8b71, mint: 0x367878, straw: 0xe0ad4d, straw2: 0xb7883f, track: 0xe6cb9c, blot: 0x7fa68c, blot2: 0x4f8276, chalk: 0xf7f2e8, top: 0xd6cbc2, top2: 0xc6b4cc, scrap: 0xe8d3a6, deep: 0x7fc1b8, deep2: 0x2f7f96, c1: 0x7b7060, c2: 0x49556a, c3: 0x404d64, c4: 0x698296, c5: 0xfff3df, sp1: 0x3f8c9b, sp2: 0x9ad0c4, rav: 0x96567a }).map(([k, v]) => [k, lin(v)]));
  return (x, y, z, ny, mat, r) => {
    const n = vnoise(x * .06 + 9, z * .06), a = hash2(x * 31, z * 31);
    if (y < -.15 && ny > .5) return mixc(c.deep, c.deep2, sat(-y / 9));
    if (mat === M_CARD && ny < .74 || ny < .66) {
      if (Math.hypot(x - SPINDLE.x, z - SPINDLE.z) < 30) return mixc(c.sp1, c.sp2, sat(y / 70 + (a - .5) * .2)); if (r > 88 && y < 17 && nearest(RAVINE, x, z).d < 14) return mixc(c.rav, c.c2, a * .4);
      const t = y + (n - .5) * 12 + (a - .5) * 6; return t < 40 ? mixc(c.c1, c.c2, sat(t / 40)) : t < 72 ? mixc(c.c2, c.c3, (t - 40) / 32) : t < 96 ? mixc(c.c3, c.c4, (t - 72) / 24) : mixc(c.c4, c.c5, sat((t - 96) / 22));
    }
    if (glyphAt(x, z)) return c.chalk; if (mat === M_CARD) return mixc(c.track, c.chalk, a * .25);
    if (mat === M_SAND || mat === M_NONE) return mixc(c.sand, c.sand2, a * .5 + .3 * n); if (mat === M_STRAW) return mixc(c.straw, c.straw2, a * .5 + n * .4); if (mat === M_BLOT) return mixc(c.blot, c.blot2, a * .6 + n * .3); if (mat === M_CHALK) return mixc(c.top, c.top2, a * .6); if (mat === M_SCRAP) return mixc(c.scrap, c.chalk, a);
    return mixc(mixc(c.turf, c.turf2, a * .45 + n * .5), c.mint, sat((y - 40) / 60));
  };
})();
{ const srgb = v => Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055)), rank = [1, 2, 4, 5, 3, 6, 1, 7]; for (let i = 0; i < NC; i++) { const x = cellX(i), z = cellZ(i), y = cH[i], m = cMat[i], cliff = m === M_CARD && cNY[i] < .74, c = groundTint(x, y, z, 1, cliff ? M_TURF : m, Math.hypot(x - MX, z - MZ)); tintData[i * 4] = srgb(c[0]); tintData[i * 4 + 1] = srgb(c[1]); tintData[i * 4 + 2] = srgb(c[2]); tintData[i * 4 + 3] = (cliff ? 4 : rank[m]) * 30; } tintTex.needsUpdate = true; }
const LAMB = o => new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, o));
(function foldGround() {
  const T = N * N * 2, pos = new Float32Array(T * 9), nor = new Float32Array(T * 9), col = new Float32Array(T * 9), dst = new Float32Array(T * 9), fld = new Float32Array(T * 9), ao = new Float32Array(T * 3);
  /* shade gathers where the ground closes in */
  const occ = new Float32Array(NV * NV);
  const taps = [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 1], [-2, -1], [1, -2], [-1, 2]]
    .map(([a, b]) => ({ a, b, distance: Math.hypot(a, b) * CELL }));
  for (let j = 0; j < NV; j++) for (let i = 0; i < NV; i++) {
    let s = 0;
    for (const tap of taps) {
      const u = clamp(i + tap.a, 0, N), v = clamp(j + tap.b, 0, N);
      s += clamp((VY[v * NV + u] - VY[j * NV + i]) / tap.distance, 0, 1.6);
    }
    occ[j * NV + i] = sat(s / 7.5);
  }
  // The sheet only connects adjacent grid vertices, even where their
  // positions are jittered. Use four slots at the lower vertex index
  // for horizontal, vertical and the two possible diagonal edges.
  const edge = new Int32Array(NV * NV * 4);
  function slot(a, b) {
    const d = Math.abs(b - a);
    return 4 * Math.min(a, b) + (d === 1 ? 0 : d === NV ? 1 : d === NV - 1 ? 2 : 3);
  }
  // Each edge has one or two faces. Sum one-based indices so that
  // subtracting the current face leaves zero along the boundary.
  for (let t = 0; t < T; t++) {
    const a = T_A[t], b = T_B[t], c = T_C[t];
    edge[slot(a, b)] += t + 1;
    edge[slot(b, c)] += t + 1;
    edge[slot(c, a)] += t + 1;
  }
  function fold(t, a, b) {
    const o = edge[slot(a, b)] - (t + 1) - 1;
    if (o < 0) return 0;
    let w = T_A[o];
    if (w === a || w === b) w = T_B[o];
    if (w === a || w === b) w = T_C[o];
    const dot = T_NX[t] * T_NX[o] + T_NY[t] * T_NY[o] + T_NZ[t] * T_NZ[o];
    const side = (VX[w] - VX[a]) * T_NX[t] + (VY[w] - VY[a]) * T_NY[t] + (VZ[w] - VZ[a]) * T_NZ[t];
    const k = sat((1 - dot) * 3.2);
    return side < 0 ? .1 + .9 * k : -(.05 + .95 * k);
  }
  function lengthOf(a, b) {
    return Math.hypot(VX[a] - VX[b], VY[a] - VY[b], VZ[a] - VZ[b]);
  }
  for (let t = 0; t < T; t++) {
    const a = T_A[t], b = T_B[t], c = T_C[t];
    const cx = (VX[a] + VX[b] + VX[c]) / 3, cy = (VY[a] + VY[b] + VY[c]) / 3, cz = (VZ[a] + VZ[b] + VZ[c]) / 3;
    const color = groundTint(cx, cy, cz, T_NY[t], cMat[t >> 1], Math.hypot(cx - MX, cz - MZ));
    const ab = lengthOf(a, b), bc = lengthOf(b, c), ca = lengthOf(c, a);
    const s = (bc + ca + ab) / 2, area = Math.sqrt(Math.max(1e-6, s * (s - bc) * (s - ca) * (s - ab)));
    const fa = fold(t, b, c), fb = fold(t, c, a), fc = fold(t, a, b);
    dst[t * 9] = 2 * area / bc; dst[t * 9 + 4] = 2 * area / ca; dst[t * 9 + 8] = 2 * area / ab;
    for (let q = 0; q < 3; q++) {
      const o = t * 9 + q * 3, v = q === 0 ? a : q === 1 ? b : c;
      pos[o] = VX[v]; pos[o + 1] = VY[v]; pos[o + 2] = VZ[v];
      nor[o] = T_NX[t]; nor[o + 1] = T_NY[t]; nor[o + 2] = T_NZ[t];
      col[o] = color[0]; col[o + 1] = color[1]; col[o + 2] = color[2];
      fld[o] = fa; fld[o + 1] = fb; fld[o + 2] = fc;
      ao[t * 3 + q] = occ[v];
    }
  }
  const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['aDist', dst, 3], ['aFold', fld, 3], ['aOcc', ao, 1]]) g.setAttribute(n, new THREE.BufferAttribute(a, k));
  const mat = inject(LAMB(), 'attribute vec3 aDist,aFold;attribute float aOcc;varying vec3 vW,vD,vF,vNw;varying float vO;', 'vW=position;vD=aDist;vF=aFold;vNw=normal;vO=aOcc;', FOLDS + shoreFront + `varying vec3 vW,vD,vF,vNw;varying float vO;float wetK=0.;vec3 glow=vec3(0.);`, `
  vec2 suv=(vW.xz+${HF})/${(2 * HALF).toFixed(1)};vec4 st=texture2D(uState,suv);float px=length(fwidth(vW));
  float flatK=smoothstep(.55,.75,vNw.y);vec2 gp=mix(vec2(vW.x*.7+vW.z*.7,vW.y),vW.xz,flatK);vec4 nB=texture2D(uNoise,gp*.23);float nA=texture2D(uNoise,vW.xz*.0095).a,nC=texture2D(uNoise,vW.xz*.05).g;
  vec3 c=diffuseColor.rgb;
  /* kinds of ground are sheets laid over one another with torn edges */
  if(flatK>.01&&vW.y>-.3){vec2 wob=(texture2D(uNoise,vW.xz*.021).ga-.5)*7.+(texture2D(uNoise,vW.zx*.075+.3).ga-.5)*2.6,q=(vW.xz+wob+${HF})/${CELL.toFixed(1)};vec4 t0=texture2D(uTint,(floor(q)+.5)/${N.toFixed(1)});
   float e=.2/${CELL.toFixed(1)},r0=t0.a,lo=r0,hi=r0;for(int k=0;k<4;k++){vec2 o=k==0?vec2(e,0.):k==1?vec2(-e,0.):k==2?vec2(0.,e):vec2(0.,-e);lo=min(lo,texture2D(uTint,(floor(q+o*.55)+.5)/${N.toFixed(1)}).a);hi=max(hi,texture2D(uTint,(floor(q+o*2.6)+.5)/${N.toFixed(1)}).a);}
   vec3 tc=pow(t0.rgb,vec3(2.2))*(1.+(hs(floor(vD.x*.0+vNw.x*91.+vNw.z*57.))-.5)*.1);float ek=clamp(.9/(px*14.+.2),0.,1.);tc=mix(tc,min(tc*1.2+.2,vec3(1.)),step(.05,r0-lo)*.75*ek);tc*=1.-step(.05,hi-r0)*.2*ek;c=mix(c,tc,flatK);}
  /* stacked sheets: every 1.6 m a new layer, its cut edge pale, its shadow soft on the sheet below */
  float sn=max(sqrt(max(0.,1.-vNw.y*vNw.y)),.075),L=(vW.y+(nA-.5)*9.+(nC-.5)*2.5)/1.6,id=floor(L),f=L-id,up=(1.-f)*1.6/sn,dn=f*1.6/sn,far=1.-smoothstep(.12,.6,px*sn);
  c*=1.+(hs(id)-.5)*.17*far;c=mix(c,c*vec3(1.05,.98,.93),step(.5,hs(id+7.))*.6*far);float cl=1.-flatK;c=mix(c,mix(c,vec3(.93,.8,.66),.5),step(.89,hs(id+3.))*cl*far*.48);c=mix(c,c*vec3(.72,.6,.78),step(hs(id+3.),.13)*cl*far);
  float sh=(1.-smoothstep(0.,.85,up));c*=1.-sh*sh*.4*far;float cut=1.-smoothstep(.035,.05+px*1.2,dn);c=mix(c,min(c*1.25+.12,vec3(1.)),cut*.7*far);
  c=foldLines(c,vD,vF,px);c*=.84+.32*nB.r;c+=(nB.b-.5)*.03;
  float occ=vO*vO*.68;c*=1.-occ;
  float vein=texture2D(uNoise,vW.xz*.034+vW.y*.00065).a;
  float lichen=cl*smoothstep(.54,.73,nC*.34+nA*.42+vein*.24+vNw.y*.23);
  c=mix(c,mix(vec3(.06,.20,.16),vec3(.34,.44,.14),vein),lichen*.92);
  float snow=smoothstep(97.,113.,vW.y+(nC-.5)*17.+(vein-.5)*22.+(vNw.y-.47)*15.);
  c=mix(c,vec3(.85,.84,.94)*(.63+.4*vein),snow*.91);
  float field=texture2D(uNoise,vW.xz*.0039+vec2(uTime*.0008,0.)).g;
  c*=mix(.61,1.13,smoothstep(.29,.66,field));
  c*=mix(vec3(.58,.69,.76),vec3(1.06,1.02,1.),smoothstep(-.22,.45,dot(vNw,uSun)));
  /* wet: darker, richer */
  wetK=smoothstep(.12,.6,st.r+(nC-.5)*.2);vec3 w=c*c*.72+c*.12;c=mix(c,w,wetK*.85);
  if(vW.y<.75&&vW.y>-.16&&vNw.y>.605&&length(vW.xz)>136.){
     float wash=beachWash(vW.xz);
     float dy=wash-vW.y+(nC-.5)*.068+(nB.g-.5)*.037;
     float runup=smoothstep(-.034,.029,dy);
     float edge=(1.-smoothstep(.018,.029+min(.058,px*.44),abs(dy)))*smoothstep(.01,.06,wash);
     float wet=smoothstep(.0,.39,.46-vW.y+(nA-.5)*.127);
     wetK=max(wetK,wet);
     c=mix(c,c*vec3(.684,.743,.869),wet*.93);
     c=mix(c,vec3(.21,.571,.523),runup*(.36+.41*smoothstep(.025,.36,dy)));
     float foam=edge*(.43+.58*smoothstep(.19,.51,nB.g))+runup*.37*smoothstep(.53,.63,nB.g);
     c=mix(c,vec3(.975,.931,.829),min(1.,foam));
  }
  /* burnt: brown lip, black heart, a live edge while hot */
  float ch=st.g+(nB.g-.5)*.55*smoothstep(0.,.2,st.g)*(1.-st.g*.6)+(nC-.5)*.2*smoothstep(0.,.2,st.g);float lip=smoothstep(.12,.38,ch),core=smoothstep(.4,.62,ch);
  c=mix(c,vec3(.23,.1,.035),lip*.85);c=mix(c,vec3(.022,.018,.017)*(.7+nB.r),core*.94);float live=smoothstep(.14,.36,ch)*(1.-smoothstep(.46,.72,ch));
  float fl=.7+.3*sin(uTime*7.+nB.g*20.);glow=vec3(1.,.3,.04)*live*st.b*3.2*fl+vec3(1.,.22,.03)*st.b*core*.35*step(.62,nB.g)*fl*4.;
  diffuseColor.rgb=max(c,0.);`, 'totalEmissiveRadiance+=glow;', `
  float dust=smoothstep(26.,260.,length(cameraPosition-vW));
  outgoingLight+=dust*(1.-uDusk*.82)*vec3(.065,.096,.154)*(.48+.52*smoothstep(9.,70.,vW.y));
  if(wetK>.01){vec3 V=normalize(cameraPosition-vW);vec3 H=normalize(V+uSun);
   /* wet cliffs run with thin streaks, wet ground shines broadly */
   float run=texture2D(uNoise,vec2(dot(vW.xz,normalize(vec2(vNw.z,-vNw.x)+1e-4))*.8,gp.y*.035+uTime*.05)).g,wave=texture2D(uNoise,gp*.05+uTime*.004).g;vec3 nn=normalize(vNw+vec3(wave-.5,0.,wave-.5)*.35);
   float s=pow(max(dot(nn,H),0.),mix(46.,22.,flatK))*mix(.24,.55,flatK)+pow(1.-max(dot(nn,V),0.),4.)*mix(.1,.22,flatK);s+=(1.-flatK)*smoothstep(.61,.7,run)*.24*(1.-smoothstep(.04,.3,px));outgoingLight+=mix(uSunCol,vec3(.8,.9,1.),.6)*s*wetK*.55*(1.-uDusk*.6);}`);
  const m = new THREE.Mesh(g, mat); m.receiveShadow = m.castShadow = true; m.matrixAutoUpdate = false; scene.add(m); g.computeBoundingSphere();
  sightSheet(m,38.5);
  /* depth first, set back a hair: hills behind hills are then never shaded */
  const pre = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 })); pre.matrixAutoUpdate = false; pre.renderOrder = -2; scene.add(pre);
})();

/* ---------- general paper for everything built or carried ----------
   aFx per instance or uFx per mesh: burnt, wet, glow, seed. Burning eats paper away from a
   noisy front with a bright rim. */
function sheetGeo(S) {
  const n = S.p.length / 3, p = new Float32Array(S.p), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), dst = new Float32Array(n * 3), cache = {};
  // Work from the rounded positions in p. Keeping each triangle in
  // scalars avoids temporary points, mapped vectors and a closure per face.
  for (let t = 0; t < n / 3; t++) {
    const o = t * 9;
    const ax = p[o], ay = p[o + 1], az = p[o + 2];
    const bx = p[o + 3], by = p[o + 4], bz = p[o + 5];
    const cx = p[o + 6], cy = p[o + 7], cz = p[o + 8];
    const ux = bx - ax, uy = by - ay, uz = bz - az;
    const vx = cx - ax, vy = cy - ay, vz = cz - az;
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    const l = Math.hypot(x, y, z) || 1;
    const c = cache[S.c[t]] || (cache[S.c[t]] = lin(S.c[t]));
    const ha = l / (Math.hypot(bx - cx, by - cy, bz - cz) || 1);
    const hb = l / (Math.hypot(cx - ax, cy - ay, cz - az) || 1);
    const hc = l / (Math.hypot(ax - bx, ay - by, az - bz) || 1);
    const hide = S.h ? S.h[t] : 0;
    for (let q = 0; q < 3; q++) {
      const i = o + q * 3;
      nor[i] = x / l; nor[i + 1] = y / l; nor[i + 2] = z / l;
      col[i] = c[0]; col[i + 1] = c[1]; col[i + 2] = c[2];
      dst[i] = hide & 1 ? 9 : q === 0 ? ha : 0;
      dst[i + 1] = hide & 2 ? 9 : q === 1 ? hb : 0;
      dst[i + 2] = hide & 4 ? 9 : q === 2 ? hc : 0;
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aDist', new THREE.BufferAttribute(dst, 3)); return g;
}
const PAPERF = `uniform float uCrease;varying vec3 vD,vL,vLn;varying vec4 vFx;vec3 glow=vec3(0.);`;
function paper({ inst = false, double = true, crease = .5, scale = 1, wave = '', extra = '' } = {}) {
  const m = LAMB({ side: double ? THREE.DoubleSide : THREE.FrontSide, shadowSide: THREE.DoubleSide }); m.userData.u = { uFx: { value: new THREE.Vector4(0, 0, 0, 0) }, uCrease: { value: crease } };
  return inject(m, `attribute vec3 aDist;${inst ? 'attribute vec4 aFx;' : 'uniform vec4 uFx;'}uniform float uTime;uniform vec3 uWind;varying vec3 vD,vL,vLn;varying vec4 vFx;`, `vD=aDist;vL=position*${scale.toFixed(2)};vLn=normal;vFx=${inst ? 'aFx' : 'uFx'};${wave}`, FOLDS + PAPERF, `
  vec3 c=diffuseColor.rgb;vec3 al=abs(vLn);vec2 gp=al.y>.6?vL.xz:al.x>.6?vL.zy:vL.xy;vec4 nB=texture2D(uNoise,gp*.9+vFx.w*.37);vec4 nW=texture2D(uNoise,gp*.17+vFx.w*.61);float px=length(fwidth(vL));
  c=foldLines(c,vD,vec3(uCrease),px);c*=.84+.32*nB.r;c*=.95+.1*nW.g;${extra}
  float wt=smoothstep(.1,.7,vFx.y+(nW.g-.5)*.4);c=mix(c,c*c*.75+c*.1,wt*.85);
  if(vFx.x>.001){float k=nW.g*.7+nB.g*.3,b=vFx.x*1.15;if(k<b-.12)discard;float r=k-(b-.12);c=mix(vec3(.03,.024,.022),mix(vec3(.25,.11,.04),c,smoothstep(.09,.2,r)),smoothstep(.02,.08,r));glow+=vec3(1.,.36,.05)*(1.-smoothstep(0.,.05,r))*2.6;}
  glow+=vFx.z*mix(vec3(1.,.45,.12),c*vec3(1.6,1.15,.7),.65);diffuseColor.rgb=max(c,0.);`, 'totalEmissiveRadiance+=glow;');
}
const fxAttr = (mesh, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); mesh.geometry.setAttribute('aFx', a); mesh.fx = a; return mesh; };
function flock(sheet, n, opt = {}) { const m = fxAttr(new THREE.InstancedMesh(sheetGeo(sheet), paper({ inst: true, ...opt }), n), n); m.castShadow = opt.shadow !== false; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; }
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), V3 = new THREE.Vector3(), S3 = new THREE.Vector3(), E3 = new THREE.Euler(0, 0, 0, 'YXZ'), UPV = new THREE.Vector3(0, 1, 0);
const setInst = (m, i, x, y, z, q, s, sy = s) => { M4.compose(V3.set(x, y, z), q, S3.set(s, sy, s)); m.setMatrixAt(i, M4); };

/* ---------- light and sky ---------- */
const sun = new THREE.DirectionalLight(0xfff0d4, 3.1), hemi = new THREE.HemisphereLight(0xcfe9f4, 0xe6c49a, 1.9); scene.add(sun, sun.target, hemi);
sun.castShadow = true; sun.shadow.mapSize.set(TOUCHY ? 1024 : 2048, TOUCHY ? 1024 : 2048); sun.shadow.radius = 3.4; sun.shadow.bias = -.0006; sun.shadow.normalBias = .09; { const c = sun.shadow.camera; c.left = c.bottom = -62; c.right = c.top = 62; c.near = 20; c.far = 420; }
const lampLights = [0, 1].map(() => { const l = new THREE.PointLight(0xff8a3a, 0, 34, 1.6); scene.add(l); return l; });
const KEYS = [ // time of day: horizon, middle, top, sun, sky light, ground light, sun power, ambient
  { h: 0xffdfae, m: 0x88c5cd, t: 0x216594, s: 0xffe4bd, a: 0xbdddf1, g: 0xd4a38b, p: 3.6, q: 1.48, el: 50, az: 205 },
  { h: 0xffce91, m: 0xef9876, t: 0x376892, s: 0xffd890, a: 0xbadffb, g: 0xddadb0, p: 4.45, q: 1.33, el: 30, az: 236 },
  { h: 0xffb075, m: 0xce7173, t: 0x293f78, s: 0xffac59, a: 0x91afe7, g: 0xa46663, p: 3.9, q: 1.52, el: 14, az: 256 },
  { h: 0x91546a, m: 0x343c77, t: 0x0c1b3c, s: 0xb7d7ff, a: 0x728fc9, g: 0x454479, p: 1.45, q: 1.4, el: 34, az: 150 }].map(k => Object.fromEntries(Object.entries(k).map(([n, v]) => [n, 'hmtsag'.includes(n) && n.length === 1 ? new THREE.Color(v) : v])));
const skyDome = (() => {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 v;void main(){v=normalize(position);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: `varying vec3 v;uniform vec3 uSky0,uSky1,uSky2,uSun,uSunCol;uniform sampler2D uNoise;uniform float uTime,uDusk;
  void main(){vec3 d=normalize(v);float a=atan(d.z,d.x),y=d.y;vec3 c=mix(uSky0,uSky1,smoothstep(-.02,.2,y));c=mix(c,uSky2,smoothstep(.14,.75,y));
  /* the sky is torn sheets too */
  for(int i=0;i<4;i++){float k=float(i),b=.06+k*.095,n=texture2D(uNoise,vec2(a*.159*(1.+k)+k*.31+uTime*.0004*(1.+k),k*.2+.1)).a,e=y-b-(n-.5)*(.09+.03*k);c=mix(c,mix(c,vec3(1.),.05),smoothstep(0.,.003,e));c*=1.-.045*(1.-smoothstep(0.,.03,-e))*step(e,0.);}
  /* a pleated sun */
  vec3 s=normalize(uSun),t=normalize(cross(s,vec3(0.,1.,0.))),q=cross(s,t);float x=dot(d,t),z=dot(d,q),w=dot(d,s),r=length(vec2(x,z)),an=atan(z,x);float R=.062+.004*cos(an*24.);if(w>0.){float disc=1.-smoothstep(R,R+.0016,r);float pl=.93+.07*step(0.,sin(an*24.+3.14*step(.038,r)));c=mix(c,mix(vec3(1.,.96,.84),uSunCol,.35)*pl,disc);c+=uSunCol*exp(-r*9.)*.54*(1.-disc);}
  /* pin-prick stars at dusk */
  if(uDusk>.4){vec2 g=vec2(a*24.,y*60.);vec2 id=floor(g),f=fract(g)-.5;float h=fract(sin(dot(id,vec2(41.3,289.1)))*43758.5);c+=step(.965,h)*(1.-smoothstep(.02,.09,length(f)))*(uDusk-.4)*1.5*smoothstep(.05,.3,y);}
  c+=(texture2D(uNoise,vec2(a*6.,y*9.)).r-.5)*.022;gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 20), m); s.frustumCulled = false; s.renderOrder = 8; scene.add(s); return s; // last of the solid things, so only open sky is painted
})();
const tmpA = new THREE.Color(), tmpB = new THREE.Color();
let dayT = 0;
function setDaylight(f) { // 0 afternoon .. 1 dusk .. held there
  dayT = f; const u = clamp(f, 0, 1) * 3, i = Math.min(2, Math.floor(u)), k = ss(0, 1, u - i), A = KEYS[i], B = KEYS[i + 1], C = (o, n) => o.copy(A[n]).lerp(B[n], k), v = n => lerp(A[n], B[n], k), cl = SKY.cloud;
  C(U.uSky0.value, 'h'); C(U.uSky1.value, 'm'); C(U.uSky2.value, 't'); for (const n of ['uSky0', 'uSky1', 'uSky2']) { const c = U[n].value, g = (c.r + c.g + c.b) / 3; c.lerp(tmpA.setRGB(g * .62, g * .68, g * .76), cl * .62); }
  C(sun.color, 's'); U.uSunCol.value.copy(sun.color); C(hemi.color, 'a'); C(hemi.groundColor, 'g'); hemi.color.lerp(tmpA.setRGB(.5, .56, .66), cl * .5); sun.intensity = v('p') * (1 - cl * .68); hemi.intensity = v('q') * (1 + cl * .12 + ss(.5, .8, f) * .22); U.uDusk.value = ss(.62, 1, f);
  scene.fog.color.copy(U.uSky0.value).lerp(U.uSky1.value, .28); scene.fog.near = lerp(20, 6, SKY.rain); scene.fog.far = lerp(568, 248, SKY.rain); scene.fog.color.lerp(tmpA.setHex(0x6696b2),.5*(1-U.uDusk.value));
  const el = (f > .78 ? lerp(8, 34, ss(.78, 1, f)) : lerp(KEYS[0].el, 8, ss(0, .78, f))) * DEG, az = (f > .78 ? lerp(262, 200, ss(.8, 1, f)) : lerp(205, 262, f / .78)) * DEG; U.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize(); if (f > .74 && f < .84) sun.intensity *= Math.abs(f - .79) / .05;
}
function aimSun(x, y, z) { const s = U.uSun.value, tx = Math.round(x / 2) * 2, tz = Math.round(z / 2) * 2, ty = Math.round(y / 2) * 2; sun.target.position.set(tx, ty, tz); sun.position.set(tx + s.x * 200, ty + s.y * 200, tz + s.z * 200); }

/* Soundings are sampled at the centre of each metre-wide texel. A single
   channel is enough for the colour steps beneath the shallows. */
U.uReef=(()=>{
 const size=1024,d=new Uint8Array(size*size);
 for(const q of ISLES){
   const width=Math.ceil(q.extent)+1;
   const x0=Math.max(-512,q.x-width),x1=Math.min(511,q.x+width);
   const z0=Math.max(-512,q.z-width),z1=Math.min(511,q.z+width);
   // Visit the same texel centres in groups that share a sounding bin.
   for(let j=Math.floor(z0/SEA_CELL);j<=Math.floor(z1/SEA_CELL);j++){
     for(let i=Math.floor(x0/SEA_CELL);i<=Math.floor(x1/SEA_CELL);i++){
       const bin=reefCells.get(reefKey(i,j));
       if(!bin?.floor.length)continue;
       const right=Math.min(x1,(i+1)*SEA_CELL-1),bottom=Math.min(z1,(j+1)*SEA_CELL-1);
       for(let z=Math.max(z0,j*SEA_CELL);z<=bottom;z++)for(let x=Math.max(x0,i*SEA_CELL);x<=right;x++){
         const v=reefBed(x+.5,z+.5,bin);
         if(v> -13.5)d[(z+512)*size+x+512]=Math.round(255*sat((v+13.5)/17));
       }
     }
   }
 }
 const tex=new THREE.DataTexture(d,size,size,THREE.RedFormat);
 tex.minFilter=tex.magFilter=THREE.LinearFilter;
 tex.needsUpdate=true;
 return {value:tex};
})();
/* ---------- water: cut bands following the depth of the sheet beneath ---------- */
U.uProw={value:new THREE.Vector4(0,0,0,0)};
U.uSkim={value:new THREE.Vector4(0,0,0,0)};
U.uTideClock={value:0};U.uTideScale={value:1};
const WATERF = `
 #ifdef SALT_WATER
 varying vec4 vSwell;
 uniform vec4 uProw,uSkim;
 uniform float uPostLight;
 #ifdef NOON_SEA
 uniform vec4 uSunGlass;
 uniform vec3 uHourGold;
 uniform mat4 uReversed;
 uniform sampler2D uMoonSea;
 #endif
 #endif
 varying vec3 vW;uniform vec3 uSky0,uSky1,fogColor;uniform sampler2D uDepth,uReef;uniform float fogNear,fogFar,uRain;uniform vec4 uInk;
 void main(){vec2 uv=(vW.xz+${HF}+${(CELL / 2).toFixed(2)})/${(NV * CELL).toFixed(2)};
// Feather the last few cells of ocean colour into the deep soundings.
// Keep the physical sampling of the shore and wave height unchanged.
 float shelf=texture2D(uDepth,uv).r;
 float seabed=texture2D(uReef,vW.xz/1024.+.5).r*17.-13.5;
 float strand=texture2D(uNoise,vW.xz*.004).a-.5;
 float coastEdge=max(abs(vW.x),abs(vW.z))+strand*12.;
 float blend=smoothstep(${HF}-7.,${HF}+15.,coastEdge)*smoothstep(1.2,3.78,-shelf);
 blend=max(blend,smoothstep(${HF}+.5,${HF}+11.,max(abs(vW.x),abs(vW.z))));
 float bed=mix(shelf,seabed,blend),dep=vW.y-bed;
 float n1=texture2D(uNoise,vW.xz*.013+uTime*vec2(.003,.002)).g,n2=texture2D(uNoise,vW.xz*.035-uTime*vec2(.004,.001)).a,px=length(fwidth(vW.xz));
 float D=dep+(n1-.5)*3.2*smoothstep(0.,3.,dep)+(n2-.5)*1.1+sin(uTime*.5+n2*7.)*.16;float s=clamp(D*uInk.w,0.,6.99),id=floor(s),f=fract(s);
 vec3 c=mix(vec3(.16,.68,.59),vec3(.008,.115,.18),smoothstep(0.,5.6,id));c=mix(c,uInk.rgb*(1.-id*.1),step(.001,uInk.r+uInk.g));
 float g=max(length(vec2(dFdx(s),dFdy(s)))/max(px,.001),.002),dn=f/g,up=(1.-f)/g;c*=1.-.26*(1.-smoothstep(0.,1.5,dn))*step(.5,id);c=mix(c,c*1.3+.08,(1.-smoothstep(.05,.09+px,up))*.65);
 /* scalloped rows of small waves */
 vec2 w=vW.xz*.23;w.y+=uTime*.12;float row=floor(w.y);w.x+=row*.5+sin(uTime*.3+row)*.25;vec2 q=vec2(fract(w.x)-.5,fract(w.y));float arc=q.y-(.32+.42*sqrt(max(0.,.25-q.x*q.x)));float wv=(1.-smoothstep(0.,.02+px*.35,abs(arc)))*step(.5,hs(row*13.+floor(w.x)));c+=wv*.09*(1.-smoothstep(.2,.9,px))*step(1.5,id);
 /* torn white edge at the shore */
 float foam=1.-smoothstep(.16,.2+px*.3,dep+(n2-.5)*.5+sin(uTime*.7+vW.x*.12+vW.z*.1)*.1);c=mix(c,vec3(.98,.97,.93),foam*step(-.6,dep));
 float gr=texture2D(uNoise,vW.xz*.23).r;c*=.94+.12*gr;vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-max(V.y,0.),3.);vec3 lit=c*(.42+.62*clamp(uSun.y*1.6,.25,1.)*mix(vec3(1.),uSunCol,.6));lit*=mix(1.,.52,uDusk);lit=mix(lit,mix(uSky0,uSky1,.5),fr*.22);
 vec3 H=normalize(V+uSun);float rip=texture2D(uNoise,vW.xz*vec2(.014,.11)+vec2(.01,.033)*uTime).g;
 float gl=pow(max(dot(normalize(vec3((n1-.5)*.27,1.,(rip-.5)*.75)),H),0.),90.);
 lit+=uSunCol*(smoothstep(.2,.65,gl)*.97+.15*gl+smoothstep(.73,.81,rip)*.14)*(1.-uDusk*.75);
 #ifdef SALT_WATER
 ${saltLight}
 ${glassOfHours}
 #endif
 if(uRain>.05){vec2 r=vW.xz*1.6;vec2 ri=floor(r);float h=hs(dot(ri,vec2(7.1,3.3))),t=fract(uTime*1.3+h);float d=length(fract(r)-.5);lit+=step(abs(d-t*.45),.03)*(1.-t)*.22*uRain*step(.4,h);}
 float fd=length(cameraPosition-vW);
 float haze=smoothstep(min(400.,fogNear),min(695.,fogFar),fd);
 vec3 colour=mix(lit,fogColor,haze);
 #ifdef SALT_WATER
 ${tideStars}
 #endif
 gl_FragColor=vec4(colour,1.);
 #include <colorspace_fragment>
 }`;
const waterMat = (ink = new THREE.Vector4(0, 0, 0, .62)) => new THREE.ShaderMaterial({ uniforms: { ...U, uInk: { value: ink }, fogColor: { value: scene.fog.color }, fogNear: { get value() { return scene.fog.near; } }, fogFar: { get value() { return scene.fog.far; } } }, vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: GLSL + WATERF, side: THREE.DoubleSide });
let tideSheet;
const seaMat = waterMat(), inkMat = waterMat(new THREE.Vector4(.05, .1, .2, .42)), poolMat = waterMat(new THREE.Vector4(.2, .52, .55, .8));
{
  seaMat.defines={SALT_WATER:1};
  seaMat.uniforms.uPostLight={value:0};
  seaMat.vertexShader=tideShader;
  const sea=tideSheet=new THREE.Mesh(seaGeometry(),seaMat);
  sea.frustumCulled=false;
  sea.onBeforeRender=tideRows;
  scene.add(sea);
  const disc = (x, y, z, r, m) => { const q = new THREE.Mesh(new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2), m); q.position.set(x, y, z); scene.add(q); };
  disc(TARN.x, TARN.y, TARN.z, TARN.r + 1.4, inkMat); disc(POOL.x, POOL.y, POOL.z, POOL.r + 1.2, poolMat); for (const [x, z, r] of FENPOOLS) disc(x, FENY, z, r + 1.4, poolMat);
  const strip = (pts, w, m) => { const p = [], ix = []; pts.forEach((a, i) => { const b = pts[Math.min(i + 1, pts.length - 1)], c = pts[Math.max(0, i - 1)], dx = b[0] - c[0], dz = b[1] - c[1], l = Math.hypot(dx, dz); p.push(a[0] - dz / l * w, a[2], a[1] + dx / l * w, a[0] + dz / l * w, a[2], a[1] - dx / l * w); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k, k + 1, k - 1); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); scene.add(new THREE.Mesh(g, m)); };
  strip(RIVER.map(([x, z, y], i) => [x, z, y + (i === RIVER.length - 1 ? .02 : 0)]), 4.4, poolMat); strip([[85, TARN.z, TARN.y - .02], [91, TARN.z, TARN.y - .03], [97.4, TARN.z, TARN.y - .3]], 2.6, inkMat);
}
/* Vellum Falls: strips of vellum, always arriving */
{
  const g = new THREE.PlaneGeometry(6.4, 1, 16, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = .5 - p.getY(i), u = p.getX(i); p.setXYZ(i, 97.2 + 7.2 * Math.pow(v, .42) + Math.cos(u * 2.4) * .28, 57.7 - 44.6 * v, POOL.z + u * (.82 + .2 * v)); }
  g.computeVertexNormals(); const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...seaMat.uniforms }, vertexShader: 'varying vec2 vU;varying vec3 vW;void main(){vU=uv;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: GLSL + `varying vec2 vU;varying vec3 vW;uniform vec3 fogColor;uniform float fogNear,fogFar;void main(){float x=vU.x+(texture2D(uNoise,vec2(vU.x*.7,vU.y*.8+uTime*.22)).a-.5)*.05,s=x*9.,i=floor(s),f=fract(s),sp=.8+hs(i)*.45,y=vU.y*3.4+uTime*sp*.62+hs(i+3.)*9.;float r=floor(y),g=fract(y),h=hs(i*7.+r);
  if(vU.x<.03+.05*hs(r+i)||vU.x>.97-.05*hs(r+i+4.))discard;vec3 c=mix(vec3(.5,.79,.81),vec3(.95,.98,.95),smoothstep(.15,.95,h));c=mix(c,c*vec3(.8,.93,.97),step(.5,hs(i+1.)));float edge=1.-smoothstep(.0,.05,g);c=mix(c,vec3(1.),edge*.8);c*=1.-.24*smoothstep(.72,1.,g);c*=.82+.18*smoothstep(0.,.1,f)*smoothstep(1.,.9,f);c=mix(c,vec3(1.),smoothstep(.12,0.,vU.y)*.6);c*=(.62+.45*clamp(uSun.y*1.4,.3,1.))*mix(1.,.55,uDusk);float d=length(cameraPosition-vW);gl_FragColor=vec4(mix(c,fogColor,smoothstep(fogNear,fogFar,d)),1.);
  #include <colorspace_fragment>
  }` }); scene.add(new THREE.Mesh(g, m));
}

/* The far meadow is a field of folded blades. Near the eye, two
   more leaves grow at each root. Both layers share the fire texture. */
const grassChunks=[],tufts=[];
function bladeTuft(){
 const g=new THREE.BufferGeometry();
 // Pairs of long, folded leaves. A shorter slanted blade intersects
 // the main crease near its root. These share a vertex wind field.
 g.setAttribute('position',new THREE.Float32BufferAttribute([
  -.31,0,-.1, .08,.14,.15, -1.29,.77,.61,
  .12,0,-.02, .52,.045,-.32, 1.16,.71,-.83,
  -.16,0,-.18, .24,0,.29, .92,.54,1.31
 ],3));
 g.setAttribute('normal',new THREE.Float32BufferAttribute([
  -.6,.13,.79,-.6,.13,.79,-.6,.13,.79,
  .25,.05,.92,.25,.05,.92,.25,.05,.92,
  .95,.15,.22,.95,.15,.22,.95,.15,.22
 ],3));
 return g;
}
(function fillMeadow() {
  const base = new THREE.BufferGeometry(); base.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, 0, 0, .3, 0, 1, 0, 0, 0, .3, .5, 0, 0, 0, 1, 0], 3)); base.setAttribute('normal', new THREE.Float32BufferAttribute([-.5, .1, .86, -.5, .1, .86, -.5, .1, .86, .5, .1, .86, .5, .1, .86, .5, .1, .86], 3));
  const inner=bladeTuft(),tuftSide={value:TOUCHY?19:31};
  const mat = inject(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), `uniform float uTuft,uMeadow;uniform vec4 uSwoop,uPass;attribute vec3 iPos,iCol;attribute vec4 iA;uniform sampler2D uState,uNoise;uniform float uTime;uniform vec3 uWind,uMe;varying vec3 vC;varying float vT,vS;`, '', 'varying vec3 vC;varying float vT,vS;', `vec3 c=vC*mix(.39,1.24,vT);c*=vS>0.?1.13:.89;
    c+=vT*vT*vec3(.066,.047,.017)*(1.-uDusk*.8);
    diffuseColor.rgb=c;`);
  mat.userData.u={uTuft:tuftSide,uMeadow:{value:TOUCHY?66:104},uSwoop:{value:new THREE.Vector4(0,0,0,-1)},uPass:{value:new THREE.Vector4()}};
  const obc = mat.onBeforeCompile; mat.onBeforeCompile = s => {
    obc(s);
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif(!gl_FrontFacing)normal=-normal;');
    s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', `
    vec2 suv=(iPos.xz+${HF})/${(2 * HALF).toFixed(1)};vec4 st=any(greaterThan(abs(suv-.5),vec2(.5)))?vec4(0.,0.,0.,1.):texture2D(uState,suv);float ca=cos(iA.x),sa=sin(iA.x),t=position.y,near=distance(iPos,cameraPosition);
    float hgt=iA.y*mix(.1,1.,st.a)*(1.-smoothstep(uMeadow*.72,uMeadow,near));float gu=texture2D(uNoise,iPos.xz*.012-uWind.xy*uTime*.05).a;
    hgt*=smoothstep(.9,2.4,near);
    float sideLeaf=step(.05,abs(abs(normal.x)-.5));
    float nearBlend=1.-smoothstep(uTuft*.62,uTuft,near);
    hgt*=mix(1.,nearBlend,sideLeaf);
    float sweep=smoothstep(.49,.72,gu);
    hgt*=1.-.093*sweep;
    vec3 objectNormal=normalize(vec3(normal.x*ca+normal.z*sa,3.,-normal.x*sa+normal.z*ca));`).replace('#include <begin_vertex>', `
    vec3 q=vec3(position.x*iA.z,t*hgt,position.z*iA.z);q.xz*=mix(1.,nearBlend,sideLeaf);vec3 transformed=vec3(q.x*ca+q.z*sa,q.y,-q.x*sa+q.z*ca)+iPos;
    vec2 bend=uWind.xy*uWind.z*(.019+.081*gu*gu+.039*sweep)*(1.-st.r*.4)+vec2(sin(uTime*5.+iA.w*40.),cos(uTime*4.3+iA.w*31.))*.02*uWind.z*.25+vec2(cos(iA.w*50.),sin(iA.w*50.))*(.12+st.r*.35);
    vec2 me=iPos.xz-uMe.xz;float md=length(me);if(md<1.15&&abs(uMe.y-iPos.y)<1.3){bend+=me/max(md,.1)*(1.15-md)*1.1;transformed.y-=t*hgt*(1.15-md)*.5;}
    float trace=0.;
    if(uPass.z>0. && md<8. && abs(uMe.y-iPos.y)<6.5){
       float aft=dot(me,-uPass.xy);
       float side=dot(me,vec2(-uPass.y,uPass.x));
       float k=uPass.z*(1.-smoothstep(2.,6.5,abs(uMe.y-iPos.y)))*
         smoothstep(-2.,.2,aft)*(1.-smoothstep(.3,6.5,aft));
       trace=k*(1.-smoothstep(.1,3.1,abs(side)));
       bend+=trace*(.63*uPass.xy+vec2(-uPass.y,uPass.x)*side*.84);
    }
    if(uSwoop.w>=0. && uSwoop.w<1.61 && abs(iPos.y-uSwoop.y)<4.){
       vec2 away=iPos.xz-uSwoop.xz;
       float r=length(away);
       float edge=1.-smoothstep(.11,1.92+.63*uSwoop.w,abs(r-(.92+uSwoop.w*7.54)));
       float gust=edge*(1.-smoothstep(.14,1.61,uSwoop.w))*(1.-smoothstep(1.,4.,abs(iPos.y-uSwoop.y)));
       bend+=away/max(.1,r)*gust*1.31;
       trace+=gust;
    }
    transformed.xz+=bend*t*hgt;transformed.y-=min(2.69,dot(bend,bend))*t*hgt*.35;
    float ch=smoothstep(.2,.6,st.g);
    vec3 c=mix(iCol,iCol*iCol*.8+iCol*.1,smoothstep(.15,.7,st.r)*.8);
    c+=trace*vec3(.41,.27,.055)*t;c*=mix(.81,1.16,smoothstep(.37,.67,gu));c*=1.-.13*sideLeaf;
    c=mix(c,vec3(.03,.025,.022),ch);c+=vec3(1.,.28,.03)*st.b*ch*(1.-t)*1.4;vC=c;vT=t;vS=normal.x;`);
  };
  const R = rng(99), CH = 12, W = 2 * HALF / CH, pal = { [M_TURF]: [0x9fd06a, 0x5fae62, 0xc3dd7a], [M_STRAW]: [0xf6d166, 0xe0a63f, 0xf9e39a], [M_BLOT]: [0x5f9f8a, 0x8cb77e, 0x3f7f78], [M_SCRAP]: [0xf4e6c4, 0xe8c98d, 0xffffff] }; for (const k in pal) pal[k] = pal[k].map(lin); const mint = lin(0x9fdcb4), dens = TOUCHY ? .45 : 1;
  // Keep one stream per GPU attribute. Interleaving per-blade arrays
  // here used to require two slices and three copies per instance.
  function patch(isle, inlay) {
    return { isle, inlay, length: 0, capacity: 0, p: null, a: null, c: null, y0: 1e9, y1: -1e9 };
  }
  function growPatch(b) {
    b.capacity = b.capacity ? b.capacity * 2 : 512;
    const grow = (prior, size) => {
      const stream = new Float32Array(size * b.capacity);
      if (prior) stream.set(prior);
      return stream;
    };
    b.p = grow(b.p, 3); b.a = grow(b.a, 4); b.c = grow(b.c, 3);
  }
  function blade(b, x, y, z, turn, tall, width, wind, color) {
    // Test the original doubles, after consuming every random draw.
    if (b.inlay && y >= 58 && y <= 61 && westernStones.some(a => (a.x - x) ** 2 + (a.z - z) ** 2 < 1.07)) return;
    if (b.length === b.capacity) growPatch(b);
    const i = b.length * 3, j = b.length * 4;
    b.p[i] = x; b.p[i + 1] = y; b.p[i + 2] = z;
    b.a[j] = turn; b.a[j + 1] = tall; b.a[j + 2] = width; b.a[j + 3] = wind;
    b.c[i] = color[0]; b.c[i + 1] = color[1]; b.c[i + 2] = color[2];
    b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y); b.length++;
  }
  const byMail = (x, z, r) => MAIL.some(p => Math.abs(p.x + .7 - x) < r && Math.abs(p.z + .7 - z) < r);
  // The side leaves collapse exactly to iPos at uTuft. If the
  // entire bucket lies outside that distance it contributes no pixels.
  // Use the actual eye for each pass, including the far side of a page.
  function sideLeaves(renderer, scene, lens, geometry, material) {
    const p = lens.matrixWorld.elements, { cx, cz, n } = this.userData;
    const x = Math.max(0, Math.abs(p[12] - cx) - W * .5);
    const z = Math.max(0, Math.abs(p[14] - cz) - W * .5);
    const limit = tuftSide.value + .125; // keep a margin around float32 boundaries
    geometry.instanceCount = material === mat && x * x + z * z > limit * limit ? 0 : n;
  }
  const buckets = Array.from({ length: CH * CH }, (_, i) =>
    patch(null, i % CH >= 3 && i % CH <= 4 && (i / CH | 0) >= 3 && (i / CH | 0) <= 5));
  for (let i = 0; i < NC; i++) {
    const m = cMat[i];
    if (!pal[m] || cNY[i] < .7) continue;
    const n = Math.round({ [M_TURF]: 24, [M_STRAW]: 36, [M_BLOT]: 20, [M_SCRAP]: 26 }[m] * dens);
    const cx = cellX(i), cz = cellZ(i);
    // Keep the exact exclusion tests only for cells they can reach.
    const nearMail = byMail(cx, cz, 3.6 + CELL);
    const nearGlyph = Math.abs(cx - GLYPH.x) < 2 * (GLYPH.w + GLYPH.h) + CELL;
    for (let k = 0; k < n; k++) {
      const x = cx + (R() - .5) * CELL, z = cz + (R() - .5) * CELL, y = groundAt(x, z);
      if (waterAt(x, z) > y || slopeAt(x, z) < .68 || (nearGlyph && glyphAt(x, z)) || (nearMail && byMail(x, z, 3.6))) continue;
      const u = R(), P0 = pal[m], q = R() < .5 ? mixc(P0[0], P0[1], u) : mixc(P0[0], P0[2], u);
      const c = m === M_TURF ? mixc(q, mint, sat((y - 40) / 70)) : q;
      const tall = m === M_BLOT ? .8 + R() * 1.1 : m === M_STRAW ? .38 + R() * .5 : m === M_SCRAP ? .2 + R() * .35 : .2 + R() * .36;
      const b = buckets[clamp(Math.floor((z + HALF) / W), 0, CH - 1) * CH + clamp(Math.floor((x + HALF) / W), 0, CH - 1)];
      blade(b, x, y - .03, z, R() * TAU, tall, .067 + R() * .083, R(), c);
    }
  }
  for(const isle of ISLES){
    const b=patch(isle,false),color=coastPaper[isle.aspect],blades=[lin(color[4]),lin(color[5]),lin(color[1])];
    for(let j=0;j<isle.r*isle.r*dens*(isle.id?3.3:1.88);j++){
      const {x,y,z,u,v,t,ny}=onStrand(isle,R);
      if(y<1.42||ny<.77||t<isle.r*.25&&isle.id)continue;
      if(isle.id&&u>0&&Math.abs(v)<1.53+.75*Math.sin(u*.2))continue;
      const tall=.24+R()*.47;
      const col=mixc(blades[0],blades[R()>.39?1:2],.2+R()*.78);
      blade(b,x,y-.043,z,R()*TAU,tall,.104+R()*.09,R(),col);
    }
    buckets.push(b);
  }
  buckets.forEach((b, i) => {
    if (!b.length) return;
    const g = new THREE.InstancedBufferGeometry(), { y0, y1 } = b;
    g.attributes = { position: base.attributes.position, normal: base.attributes.normal };
    g.instanceCount = b.length;
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(b.p.slice(0, b.length * 3), 3));
    g.setAttribute('iA', new THREE.InstancedBufferAttribute(b.a.slice(0, b.length * 4), 4));
    g.setAttribute('iCol', new THREE.InstancedBufferAttribute(b.c.slice(0, b.length * 3), 3));
    const cx=b.isle?.x??(i%CH+.5)*W-HALF,cz=b.isle?.z??((i/CH|0)+.5)*W-HALF; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, (y0 + y1) / 2, cz), Math.hypot(b.isle?.extent??W*.72, (y1 - y0) / 2) + 2); const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true; mesh.userData = { cx, cz, n: b.length,sea:!!b.isle }; scene.add(mesh);grassChunks.push(mesh);
    const h=new THREE.InstancedBufferGeometry();
    h.attributes={...g.attributes,position:inner.attributes.position,normal:inner.attributes.normal};
    h.instanceCount=g.instanceCount;h.boundingSphere=g.boundingSphere;
    const near=new THREE.Mesh(h,mat);near.receiveShadow=true;near.userData=mesh.userData;
    if (!b.isle) near.onBeforeRender = sideLeaves;
    scene.add(near);tufts.push(near);
  });
})();
function drawMeadow(lens=camera){
 const range=(TOUCHY?66:104)*Q.far,near=(TOUCHY?19:31)*Q.far;
 const pos=lens.position;
 for(let j=0;j<grassChunks.length;j++){
   const far=grassChunks[j],close=tufts[j],s=far.geometry.boundingSphere;
   const d=far.userData.sea&&!distantIsles.visible?Infinity:pos.distanceTo(s.center)-s.radius;
   far.visible=d<range;close.visible=d<near;
 }
 if(tufts.length){
   const u=tufts[0].material.userData.u;u.uTuft.value=near;u.uMeadow.value=range;
   const flight=mode==='play'||mode==='photo',s=trip.brush;
   if(flight&&s&&clock>=s.t&&clock-s.t<=1.61&&!CALM)u.uSwoop.value.set(s.x,s.y,s.z,clock-s.t);
   else u.uSwoop.value.w=-1;
   const speed=Math.hypot(P.vx,P.vz);
   if(flight&&P.state==='glide'&&speed>4.63&&!CALM)u.uPass.value.set(P.vx/speed,P.vz/speed,ss(4.63,13.7,speed),0);
   else u.uPass.value.z=0;
 }
}
