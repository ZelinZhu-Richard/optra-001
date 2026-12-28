/* ---------- flame, smoke, scraps, rain and visible wind ---------- */
/* Cut each flame from folded strips. A hot crease joins the darker
   folds, and two scraps of gold rise with the same wind. The shape is
   driven by the instance seed and clock to survive a rewind. */
const flames=(()=>{
 const g=new THREE.InstancedBufferGeometry(),vertices=[],tints=[];
 function fold(rows,z,palette){
    const l=[],m=[],r=[];
    const [left,hot,right,top]=palette.map(lin);
    const tri=(a,b,c,x,y,w)=>{
       vertices.push(...a,...b,...c);tints.push(...x,...y,...w);
    };
    for(const [y,centre,w,rise] of rows){
       l.push([centre-w,y+rise,z]);r.push([centre+w,y-rise,z+.006]);m.push([centre+w*.1,y,z+.24*w]);
    }
    for(let i=1;i<rows.length;i++){
       const cap=i===rows.length-1,h=cap?top:hot;
       tri(l[i-1],m[i-1],l[i],left,hot,cap?top:left);
       tri(m[i-1],r[i-1],r[i],hot,right,cap?top:right);
       if(!cap){
          tri(l[i],m[i-1],m[i],left,hot,h);
          tri(m[i],m[i-1],r[i],h,hot,right);
       }
    }
 }
 fold([[-.18,0,.17,0],[.23,0,.376,.01],[.58,-.03,.245,-.108],[.84,.03,.146,.061],[1.37,-.087,0,0]],
    0,[0xd82f21,0xff862b,0xf24920,0xff6224]);
 fold([[-.08,-.066,.122,.02],[.247,-.19,.194,-.03],[.86,-.424,0,0]],
    .069,[0xe54f22,0xffaf32,0xff7020,0xff6e23]);
 fold([[-.105,.04,.126,0],[.312,.185,.172,.084],[.714,.451,0,0]],
    .088,[0xff8521,0xffbb3a,0xff511e,0xff8b24]);
 fold([[-.12,.005,.127,0],[.197,-.013,.23,-.018],[.36,-.04,.127,.075],[.924,.12,0,0]],
    .154,[0xff9728,0xffec72,0xffbd33,0xffad23]);
 fold([[-.136,0,.069,0],[.168,.026,.116,.03],[.52,-.034,0,0]],
    .225,[0xffdb5c,0xfff5ae,0xffed87,0xffd652]);
 const ink=lin(0xffe779);
 for(const j of [1,2]){
    vertices.push(-.016,0,j,0,-.048,j,.016,0,j,.016,0,j,0,.06,j,-.016,0,j);
    for(let i=0;i<6;i++)tints.push(...ink);
 }
 g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
 const n=1500;
 g.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage));
 g.setAttribute('iS',new THREE.InstancedBufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
 g.instanceCount=0;
 const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexColors:true,
   uniforms:{...U,fogColor:{value:scene.fog.color},fogNear:{get value(){return scene.fog.near;}},fogFar:{get value(){return scene.fog.far;}}},
   vertexShader:`
    attribute vec4 iP;
    attribute float iS;
    uniform float uTime;
    uniform vec3 uWind;
    varying vec3 vC;
    varying float vF;
    void main(){
       vec3 p=iP.xyz;
       vec3 d=cameraPosition-p;
       d.y=0.;
       d/=max(.0001,length(d));
       vec3 r=vec3(d.z,0.,-d.x);
       float s=iP.w;
       float a=sin(iS*71.13+uTime*7.8),b=sin(iS*39.76-uTime*12.34);
       float phase=sin(2.91*iS-uTime*4.29);
       float h=position.y;
       vec3 local;
       if(position.z>.9){
          float t=fract(iS*19.41+position.z*.527+uTime*(.51+.034*sin(iS)));
          float scale=(1.-smoothstep(.6,1.,t))*(1.+.28*b);
          float drift=sin(t*4.+iS*2.1)*.23+.42*sin(iS+position.z*3.);
          local=r*(drift+position.x*scale)+vec3(0.,.5+t*(1.7+.66*sin(iS*4.3))+h*scale,0.);
          local.xz+=uWind.xy*uWind.z*(.035+.21*t*t);
          vC=color;
       }else{
          float height=.93+.12*a+.09*b+.085*phase;
          float sway=.081*phase+.068*sin(5.*h-uTime*9.+iS*4.7);
          local=r*(position.x*(.89-.085*b)+h*h*sway)+vec3(0.,h*height,0.)+d*position.z;
          local.xz+=uWind.xy*uWind.z*.045*max(0.,h)*(.7+.3*h);
          vC=color*(1.04+.086*b);
       }
       vec4 v=viewMatrix*vec4(p+local*s,1.);
       vF=-v.z;gl_Position=projectionMatrix*v;
    }`,
   fragmentShader:`
    varying vec3 vC;
    varying float vF;
    uniform vec3 fogColor;
    uniform float fogNear,fogFar;
    void main(){
       gl_FragColor=vec4(mix(vC,fogColor,smoothstep(fogNear,fogFar,vF)*.65),1.);
       #include <colorspace_fragment>
    }`
 });
 const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;scene.add(mesh);
 return mesh;
})();
function layFlames() {
  const P0 = flames.geometry.attributes.iP, S0 = flames.geometry.attributes.iS; let n = 0; const put = (x, y, z, s, k) => { if (n >= 1500 || s < .05) return; P0.setXYZW(n, x, y, z, s); S0.setX(n++, k); }, cx = camera.position.x, cz = camera.position.z;
  for (const i of active) { const f = cFire[i]; if (f < .04) continue; const x = cellX(i), z = cellZ(i), far = Math.hypot(x - cx, z - cz), m = far > 130 ? 2 : cMat[i] === M_TURF ? 3 : 5; for (let k = 0; k < m; k++) { const a = hash2(i, k * 7 + 1), b = hash2(i, k * 11 + 3), u = x + (a - .5) * 3, v = z + (b - .5) * 3; put(u, groundAt(u, v) - .08, v, f * (.75 + a * .85) * (m === 2 ? 1.7 : 1), i * .37 + k * 1.7); } }
  for (const t of PLANTS) if (t.burning > .05) { const m = t.kind === 'tree' ? 9 : 6; for (let k = 0; k < m; k++) { const a = k * 2.4 + t.i, r = Math.sqrt((k + .5) / m) * t.r * .85; put(t.x + Math.cos(a) * r, t.base + (t.kind === 'tree' ? t.h + .3 - r * .24 : .3 + hash2(t.i, k) * 1.1), t.z + Math.sin(a) * r, t.burning * (1.1 + hash2(k, t.i) * .9), t.i + k * 1.3); } }
  for (const t of THINGS) if (t.burning > .05 && !t.gone) { const m = t.kind === 'match' ? 1 : t.b ? 6 : 3; for (let k = 0; k < m; k++) { const u = t.b ? k / (m - 1) : 0, a = k * 2.1 + t.id; if (t.kind === 'lantern') { put(t.x, t.y - .75, t.z, .5, t.id); break; } put(t.x + (t.b ? (t.b.x - t.x) * u : Math.cos(a) * t.r * .4), t.y + (t.b ? (t.b.y - t.y) * u : 0) + (t.kind === 'match' ? 0 : t.r * .2), t.z + (t.b ? (t.b.z - t.z) * u : Math.sin(a) * t.r * .4), t.burning * (t.kind === 'match' ? .38 : .55 + t.r * .9), t.id + k * 1.9); } }
  if (P.burning > 0) for (let k = 0; k < 4; k++) put(P.x + Math.cos(k * 1.6) * .2, P.y + .35 + k * .28, P.z + Math.sin(k * 1.6) * .2, .75, k * 2.2); for (const r of ROPES) if (r.lit > 0 && !r.cut) for (let k = 0; k < 3; k++) put(r.x, lerp(r.t.y + .6, r.y, .1 + k * .25), r.z, .5, k * 3.1);
  if (LAMPWICK.burning > .03) for (let k = 0; k < 9; k++) { const a = k * 2.4, r = Math.sqrt(k / 9) * .85; put(LAMP.x + Math.cos(a) * r, LAMP.y - .35, LAMP.z + Math.sin(a) * r, LAMPWICK.burning * (2.7 - r * 1.3), k * 1.7); }
  flames.geometry.instanceCount = n; P0.needsUpdate = S0.needsUpdate = true;
}

/* scraps: anything small and airborne */
const BITS = [], bitMesh = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, -.5, .5, .12, -.5, -.5, .12, .5, .5, .12, -.5, .5, 0, .5, -.5, .12, .5], 3)); g.computeVertexNormals(); const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 460); m.frustumCulled = false; for (let i = 0; i < 460; i++) m.setColorAt(i, tmpA.set(0xffffff)); scene.add(m); return m; })();
/* smoke is cut paper too: three scalloped rounds, the palest in front, always turned to the eye */
const smokes = [], smokeMesh = (() => {
  const p = [], c = []; [[1, 0, 0, 0, .7], [.76, -.1, .13, .1, .87], [.48, -.19, .25, .2, 1]].forEach(([r, x, y, z, k], q) => { const R = a => r * (.83 + .17 * Math.abs(Math.cos(a * (4.5 - q * .5) + q))); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, b = (i + 1) / 48 * TAU; p.push(x, y, z, x + Math.cos(a) * R(a), y + Math.sin(a) * R(a), z, x + Math.cos(b) * R(b), y + Math.sin(b) * R(b), z); for (let v = 0; v < 9; v++) c.push(k); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 150); m.frustumCulled = false; for (let i = 0; i < 150; i++) m.setColorAt(i, tmpA.set(0xffffff)); scene.add(m); return m;
})(), ROLL = new THREE.Quaternion(), ZV = new THREE.Vector3(0, 0, 1);
const BITK = { ash: { c: [0x2d2624, 0x4a3f3a, 0x15100f], s: .13, l: 3.2, g: 1.2, d: 1.6, v: 1.6 }, scrap: { c: [INK.paper, INK.cream, 0xe9d3a4], s: .16, l: 2, g: 5, d: 2.2, v: 3.4 }, drop: { c: [0xe9fbfa, 0x9adfe0, 0x67bfc9], s: .12, l: .9, g: 15, d: .4, v: 4.6 }, spout: { c: [0xffffff, 0xd9f1f2, 0x9adfe0], s: .42, l: 1.9, g: 9, d: .5, v: 8.5 }, ember: { c: [0xff8a2a, 0xffd25a, 0xff5a26], s: .1, l: 2.4, g: -1, d: 1.2, v: .8 }, dust: { c: [0xe8d2a6, 0xd9b98a], s: .1, l: .6, g: 4, d: 2, v: 1.4 }, star: { c: [0xfff3c4, 0xffd25a, INK.rose], s: .2, l: 1.8, g: -.6, d: 1.6, v: 3 } };
function puff(x, y, z, n, type) { if(hourDetached)return;if(mode==='postcard'&&cardDesk.seeking)return;const K = BITK[type]; if (type === 'spout') { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = .6 + Math.random() * 1.6; BITS.push({ x, y, z, vx: Math.cos(a) * v, vy: K.v * (.7 + Math.random() * .5), vz: Math.sin(a) * v, K, t: 0, l: K.l, s: K.s * (.5 + Math.random()), c: K.c[i % 3], r: Math.random() * 6, w: 4, type: 'drop' }); } return; } for (let i = 0; i < n && BITS.length < 455; i++) { const a = Math.random() * TAU, u = Math.random(), v = K.v * (.4 + u); BITS.push({ x, y, z, vx: Math.cos(a) * v * .7, vy: v * (.3 + Math.random() * .8), vz: Math.sin(a) * v * .7, K, t: 0, l: K.l * (.6 + Math.random() * .7), s: K.s * (.6 + Math.random() * .8), c: K.c[Math.floor(Math.random() * K.c.length)], r: Math.random() * 6, w: (Math.random() - .5) * 9, type }); } }
const BA = {};
function drawBits(dt) {
  let n = 0; for (let i = BITS.length - 1; i >= 0; i--) { const b = BITS[i]; b.t += dt; if (b.t > b.l) { BITS.splice(i, 1); continue; } const K = b.K, k = Math.exp(-K.d * dt); let wx = SKY.dx * SKY.u * .5, wz = SKY.dz * SKY.u * .5, wy = 0; if (b.type === 'ember' && (i & 3) === (frameNo & 3)) { airAt(b.x, b.y, b.z, BA); b.ax = BA.x; b.ay = BA.y; b.az = BA.z; } if (b.ax !== undefined) { wx = b.ax; wy = b.ay * .8; wz = b.az; } if (b.type === 'drop') wx = wz = 0; b.vx = wx + (b.vx - wx) * k; b.vz = wz + (b.vz - wz) * k; b.vy = wy + (b.vy - wy) * k - K.g * dt; b.x += (b.vx + (b.type === 'drop' ? 0 : Math.sin(b.t * 6 + b.r) * .5)) * dt; b.y += b.vy * dt; b.z += b.vz * dt; E3.set(b.r + b.t * b.w, b.r * 2, b.t * b.w * .7); Q4.setFromEuler(E3); const s = b.s * Math.min(1, (b.l - b.t) * 3); M4.compose(V3.set(b.x, b.y, b.z), Q4, S3.setScalar(s)); bitMesh.setMatrixAt(n, M4); bitMesh.setColorAt(n++, tmpA.set(b.c)); if (n >= 460) break; }
  bitMesh.count = n; bitMesh.instanceMatrix.needsUpdate = true; bitMesh.instanceColor.needsUpdate = true;
  n = 0; for (let i = smokes.length - 1; i >= 0; i--) { const s = smokes[i]; s.t += dt; if (s.t > s.l) { smokes.splice(i, 1); continue; } const k = s.t / s.l; s.vy = damp(s.vy, 2.2, .5, dt); s.x += (SKY.dx * SKY.u * .8 * sat(k * 3)) * dt; s.z += (SKY.dz * SKY.u * .8 * sat(k * 3)) * dt; s.y += s.vy * dt; Q4.copy(camera.quaternion).multiply(ROLL.setFromAxisAngle(ZV, s.a * .9 - .45 + s.t * (s.w - .7) * .35)); const near = sat((Math.hypot(s.x - camera.position.x, s.y - camera.position.y, s.z - camera.position.z) - 1.5) / 5); setInst(smokeMesh, n, s.x, s.y, s.z, Q4, s.s * Math.sin(Math.pow(k, .55) * Math.PI) * 1.1 * near); smokeMesh.setColorAt(n++, tmpA.setHex(s.dark ? 0x8d8480 : 0xcdc4be).lerp(tmpB.setHex(0xf4eee6), Math.sqrt(k)).multiplyScalar(1 - .55 * U.uDusk.value)); if (n >= 150) break; } smokeMesh.count = n; smokeMesh.instanceMatrix.needsUpdate = true; if (smokeMesh.instanceColor) smokeMesh.instanceColor.needsUpdate = true;
}
let smokeT = 0;
function fireDebris(dt) {
  smokeT -= dt; if (smokeT > 0) return; smokeT = .07; const L = active.length; if (L) for (let k = 0; k < 3; k++) { const i = active[Math.floor(Math.random() * L)]; if (cHot[i] < .2) continue; const x = cellX(i) + (Math.random() - .5) * 3, z = cellZ(i) + (Math.random() - .5) * 3, d = Math.hypot(x - P.x, z - P.z); if (smokes.length < 145 && Math.random() < .55) smokes.push({ x, y: cH[i] + 1.2, z, vy: 5 + cHot[i] * 6, t: 0, l: 3 + Math.random() * 2.5, s: .5 + Math.random() * 1.05, a: Math.random(), b: Math.random(), w: Math.random() * 1.4, dark: cFire[i] > .3 && Math.random() < .4 }); if (d < 70) puff(x, cH[i] + .7, z, 1, Math.random() < .75 ? 'ember' : 'ash'); }
  for (const f of FIRES) if (!f.hand && Math.random() < .3 && Math.hypot(f.x - P.x, f.z - P.z) < 80) puff(f.x + (Math.random() - .5) * f.r, f.y + .4, f.z + (Math.random() - .5) * f.r, 1, 'ember');
  if (LAMPWICK.burning > .5) { puff(LAMP.x + (Math.random() - .5) * 2, LAMP.y + 1.6, LAMP.z + (Math.random() - .5) * 2, 2, 'ember'); }
  if (Math.random() < .5) puff(104.5 + Math.random() * 3, 13.6, POOL.z + (Math.random() - .5) * 6, 2, 'drop');
}

/* ribbons drawn along the same air that lifts the letter */
const RIBN = TOUCHY ? 26 : 46, RIBP = 12, ribs = Array.from({ length: RIBN }, () => ({ t: 9, l: 1, p: [] })), ribMesh = (() => { const g = new THREE.BufferGeometry(), ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RIBN * RIBP * 6), 3).setUsage(THREE.DynamicDrawUsage)); for (let r = 0; r < RIBN; r++) for (let i = 1; i < RIBP; i++) { const q = (r * RIBP + i) * 2; ix.push(q - 2, q, q - 1, q, q + 1, q - 1); } g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .42, side: THREE.DoubleSide, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 5; scene.add(m); return m; })();
function drawRibbons(dt) {
  const A = ribMesh.geometry.attributes.position, a = A.array; let o = 0; const near = PL.length ? 0.5 : 0;
  for (let r = 0; r < RIBN; r++) {
    const R = ribs[r]; R.t += dt;
    if (R.t > R.l) { R.t = 0; R.l = 1.3 + Math.random() * 1.5; let x, y, z; const q = Math.random() < near ? PL[Math.floor(Math.random() * PL.length)] : null; if (q && Math.hypot(q[0] - P.x, q[2] - P.z) < 90) { x = q[0] + (Math.random() - .5) * 4; z = q[2] + (Math.random() - .5) * 4; y = q[1] + Math.random() * q[4] * .5; } else { const b = Math.random() * TAU, d = 5 + Math.random() * 38; x = P.x + Math.cos(b) * d; z = P.z + Math.sin(b) * d; y = Math.max(0, groundAt(x, z)) + 1 + Math.random() * Math.random() * 16; if (P.state === 'glide' || P.state === 'hang') y = Math.max(y, P.y - 6 + Math.random() * 14); } R.x = x; R.y = y; R.z = z; R.s = Math.random() * 9; R.p.length = 0; }
    airAt(R.x, R.y, R.z, BA); const sw = Math.sin(R.t * 7 + R.s) * .9; R.x += (BA.x * 1.5 - SKY.dz * sw) * dt; R.y += (BA.y * 1.1 + Math.sin(R.t * 4 + R.s) * .5) * dt; R.z += (BA.z * 1.5 + SKY.dx * sw) * dt; const g = Math.max(0, groundAt(R.x, R.z)) + .35; if (R.y < g) R.y = g; R.d = (R.d || 0) + dt; if (R.d > .026 || !R.p.length) { R.d = 0; R.p.unshift([R.x, R.y, R.z]); if (R.p.length > RIBP) R.p.pop(); }
    const cd = Math.hypot(camera.position.x - R.x, camera.position.y - R.y, camera.position.z - R.z), w0 = .03 * Math.sin(Math.PI * sat(R.t / R.l)) * (1 + SKY.u * .04) * ss(4, 13, cd) * (1 + cd * .012); for (let i = 0; i < RIBP; i++) { const c = R.p[Math.min(i, R.p.length - 1)], b = R.p[Math.min(i + 1, R.p.length - 1)], dx = c[0] - b[0], dy = c[1] - b[1], dz = c[2] - b[2], vx = camera.position.x - c[0], vy = camera.position.y - c[1], vz = camera.position.z - c[2]; let nx = dy * vz - dz * vy, ny = dz * vx - dx * vz, nz = dx * vy - dy * vx; const l = Math.hypot(nx, ny, nz) || 1, w = w0 * Math.sin(Math.PI * (i + .3) / RIBP) / l; a[o++] = c[0] + nx * w; a[o++] = c[1] + ny * w; a[o++] = c[2] + nz * w; a[o++] = c[0] - nx * w; a[o++] = c[1] - ny * w; a[o++] = c[2] - nz * w; }
  } A.needsUpdate = true;
}

/* rain: thin cut strips in a box that travels with the camera */
const rainMesh = (() => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); const n = TOUCHY ? 900 : 2200, a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = Math.random(); g.setAttribute('iR', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: U, vertexShader: `attribute vec4 iR;uniform float uTime,uRain;uniform vec3 uWind;varying float vA;void main(){vec3 v=vec3(uWind.x*uWind.z*.75,-21.,uWind.y*uWind.z*.75);vec3 B=vec3(46.,30.,46.);vec3 p=mod(iR.xyz*B+v*uTime*(.85+.3*iR.w)-cameraPosition,B)-B*.5+cameraPosition;vec3 d=normalize(v),c=normalize(cameraPosition-p),r=normalize(cross(d,c));p+=r*position.x*.0095-d*position.y*(.5+.4*iR.w);vA=step(iR.w,uRain*1.1)*step(2.6,distance(p,cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: 'varying float vA;uniform float uDusk;void main(){if(vA<.5)discard;gl_FragColor=vec4(mix(vec3(.93,.98,1.),vec3(.6,.66,.85),uDusk),.55);}' }); const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 6; scene.add(q); return q; })();

/* clouds on strings, as in a toy theatre */
const CLOUDS = [], cloudMesh = (() => {
  const R = rng(31), S = new Sheet(false), layer = (w, h, z, col, seed) => { const p = [[-w, 0]]; const n = 7; for (let i = 0; i <= n; i++) { const u = i / n, x0 = lerp(-w, w, u), top = h * (Math.sin(u * Math.PI) * .75 + .25) * (.75 + hash2(seed, i) * .5); if (i < n) for (let k = 0; k < 5; k++) { const a = Math.PI - k / 4 * Math.PI, cx = lerp(-w, w, (i + .5) / n), r = w / n * 1.08; p.push([cx + Math.cos(a) * r, top + Math.sin(a) * r * .95]); } } p.push([w, 0]); S.at(0, 0, z).slab(p, .35, col, 0xd9e6ea); };
  layer(10, 4.4, 0, 0xffffff, 1); layer(7.4, 3, 1.3, 0xf3f7f6, 2); layer(6, 2.2, -1.2, 0xe6f0f2, 3); S.at(0, 0, 0).box(-3, 64, 0, .09, 120, .09, 0xf4ead2).box(4, 64, 0, .09, 120, .09, 0xf4ead2);
  const n = 17; for (let i = 0; i < n; i++) CLOUDS.push({ x: (R() - .5) * 620, z: (R() - .5) * 620, y: 104 + R() * 60, s: .8 + R() * 1.5, a: (R() - .5) * .7, b: R() * 6 }); const m = new THREE.InstancedMesh(sheetGeo(S), paper({ crease: .15 }), n); m.frustumCulled = false; scene.add(m); return m;
})();
function drawClouds(dt, t) { CLOUDS.forEach((c, i) => { c.x += SKY.dx * SKY.u * .5 * dt; c.z += SKY.dz * SKY.u * .5 * dt; if (c.x > 320) c.x -= 640; if (c.x < -320) c.x += 640; if (c.z > 320) c.z -= 640; if (c.z < -320) c.z += 640; const near = Math.hypot(c.x, c.z + 45) < 46 ? 34 : 0; c.h = damp(c.h || 0, near, .4, dt); Q4.setFromAxisAngle(UPV, Math.atan2(camera.position.x - c.x, camera.position.z - c.z) + c.a); M4.compose(V3.set(c.x, c.y + c.h - SKY.cloud * 14 + Math.sin(t * .4 + c.b) * 1.2, c.z), Q4, S3.setScalar(c.s * (1 + SKY.cloud * .5))); cloudMesh.setMatrixAt(i, M4); }); cloudMesh.instanceMatrix.needsUpdate = true; const k = 1 - SKY.cloud * .62; cloudMesh.material.color.setRGB(k * lerp(1, .5, U.uDusk.value), k * lerp(1, .5, U.uDusk.value), (k * .97 + SKY.cloud * .1) * lerp(1, .72, U.uDusk.value)); }

/* two lights follow the biggest nearby fires; the lamp keeps one */
const LT = [{ x: 0, y: -50, z: 0, k: 0 }, { x: 0, y: -50, z: 0, k: 0 }];
function pickLights() { let a = null, b = null, av = .0006, bv = .0006; const see = (x, y, z, k) => { const v = k / ((x - P.x) ** 2 + (z - P.z) ** 2 + (y - P.y) ** 2 + 30); if (v > av) { if (a && Math.hypot(a[0] - x, a[2] - z) > 7) { b = a; bv = av; } a = [x, y, z, k]; av = v; } else if (v > bv && a && Math.hypot(a[0] - x, a[2] - z) > 7) { b = [x, y, z, k]; bv = v; } }; for (const i of active) if (cFire[i] > .15) see(cellX(i), cH[i] + 1.6, cellZ(i), cFire[i] * 1.3); for (const f of FIRES) see(f.x, f.y + .7, f.z, f.hand ? .5 : f.k * 1.2); if (LAMPWICK.burning > .2) see(LAMP.x, LAMP.y + 1.5, LAMP.z, 9); LT[0].to = a; LT[1].to = b; }
function drawLights(dt, t) { lampLights.forEach((l, i) => { const q = LT[i], to = q.to; q.k = damp(q.k, to ? Math.min(to[3], 2.3) : 0, 5, dt); if (to) { if (Math.hypot(q.x - to[0], q.y - to[1], q.z - to[2]) > 25) { q.x = to[0]; q.y = to[1]; q.z = to[2]; q.k = 0; } q.x = damp(q.x, to[0], 5, dt); q.y = damp(q.y, to[1], 5, dt); q.z = damp(q.z, to[2], 5, dt); } l.position.set(q.x, q.y, q.z); l.intensity = q.k * (62 + 90 * U.uDusk.value) * (.85 + .15 * Math.sin(t * 13 + i * 4) * Math.sin(t * 7.3)); l.distance = q.k > 2 ? 60 : 32; }); }

/* the lit lamp: a rosette of paper rays */
const halo = (() => { const g = new THREE.BufferGeometry(), p = [], c = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, w = .055 + (i % 2) * .02, r = i % 2 ? 26 : 40, k = i % 2 ? [1, .86, .5] : [1, .95, .72]; p.push(Math.cos(a) * 3, Math.sin(a) * 3, 0, Math.cos(a - w) * r, Math.sin(a - w) * r, 0, Math.cos(a + w) * r, Math.sin(a + w) * r, 0); c.push(...k, .5, ...k, 0, ...k, 0); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); m.position.set(LAMP.x, LAMP.y + 1, LAMP.z); m.visible = false; m.frustumCulled = false; scene.add(m); return m; })();
function drawHalo(t) { const k = LAMPWICK.burning; halo.visible = k > .05; if (!halo.visible) return; halo.material.opacity=mode==='festival'||mode==='lastNote'?.21:.39;halo.quaternion.copy(camera.quaternion); Q4.setFromAxisAngle(V3.set(0, 0, 1), t * .06); halo.quaternion.multiply(Q4); halo.scale.setScalar(k * (1 + Math.sin(t * 1.3) * .04)); }
