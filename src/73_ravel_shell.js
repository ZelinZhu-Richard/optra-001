/* Cut two wings from the same chart. Gold paths and star-shaped
   windows use barycentric coordinates on the folds under the ink. */
const rayPalette={
 dark:0x10203f,navy:0x1c3157,night:0x152747,deep:0x253564,iris:0x45408b,
 blue:0x126889,aqua:0x21adb6,mint:0x54efd2,cream:0xffecb0,
 sun:0xf6b947,foil:0xffd276,rust:0xb45e32,rose:0xe04536,
 dusk:0x302750,pale:0xfff8d9,ink:0x091332
};
function gossamer(){
 return paper({crease:.319,extra:`
  float heal=clamp(-vFx.y,0.,1.);
  float ribbon=smoothstep(.37,.55,c.r)*(1.-smoothstep(.063,.24,c.g));
  float mint=smoothstep(.34,.73,c.g)*smoothstep(.27,.46,c.b)*(1.-smoothstep(.38,.68,c.r));
  float gold=smoothstep(.49,.86,c.r)*smoothstep(.29,.51,c.g);
  float seams=max(gold,max(mint,ribbon));
  vec3 pearl=mix(vec3(.012,.072,.161),vec3(1.,.91,.657),smoothstep(.054,.138,c.g+c.b*.24));
  c=mix(c,pearl,heal*(1.-seams)*.94);
  glow+=mint*vec3(.11,.82,.738)*(.58+.22*sin(vL.z+vL.x*.21+uTime*2.12));
  glow+=gold*vec3(.38,.19,.039);
  glow+=ribbon*vec3(.46,.043,.017);
  glow+=c*(.149+.245*uDusk)+.014*vec3(.4,.68,1.);
 `});
}
const mantleStrip=[0,.039,.096,.173,.267,.365,.483,.607,.716,.798,.871,.928,.969,1];
function raySurface(i,j,d,below=false){
 const [x,z0,z1,y,h]=mantaRibs[i],f=mantleStrip[j];
 const ridge=Math.sin(f*Math.PI),bend=1-ss(2,9,x);
 const k=j%2===0?1:-.3;
 const roll=(.19*ridge+.32*ss(.44,.88,f))*(i%2===0?.247:-.692);
 const height=h*(Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(f,.74))),.841)*.943+
    .053*ridge*k)+(i>mantaRoot?roll:0);
 const upper=below?-.16-h*(.29+.52*bend)*ridge:height+.135;
 const barb=(i%2?-.53:.181)*ss(.812,1,f)*(1-ss(25,31,x));
 return [x*d,y+upper,lerp(z0,z1,f)+barb];
}
function rayChart(s,d){
 const {dark,navy,night,deep,iris,blue,aqua,mint,cream,sun,foil,rust,rose,dusk,pale,ink}=rayPalette;
 const stops=mantaRibs.map(q=>q[0]);
 const atlas=[false,true].map(b=>mantaRibs.map((_,i)=>mantleStrip.map((_,j)=>raySurface(i,j,d,b))));
 const edge=(xs,x)=>{
    let i=1;while(i<xs.length-1&&x>xs[i])i++;
    return [i-1,sat((x-xs[i-1])/(xs[i]-xs[i-1]))];
 };
 function plate(x,f,above=.051){
    const [i,p]=edge(stops,x),[j,q]=edge(mantleStrip,f);
    const a=atlas[0],A=a[i][j],B=a[i+1][j],C=a[i+1][j+1],D=a[i][j+1];
    const v=A.map((y,k)=>p>=q?(1-p)*y+(p-q)*B[k]+q*C[k]:(1-q)*y+(q-p)*D[k]+p*C[k]);
    v[1]+=above;return v;
 }
 // Every section shares a seam. A warm paper lining shows through
 // when the wing turns upwards and the leading edge catches the sun.
 for(let i=0;i<mantaRibs.length-1;i++){
    const tone=[ink,night,navy,deep,iris,blue,deep,night,navy,deep,dusk];
    for(let j=0;j<mantleStrip.length-1;j++){
       const k=i%3,v=hash2(i,j);
       const ch=[foil,k?mint:aqua,blue,i<6?navy:night,tone[4+(i%3)],navy,dark,night,deep,
          i%3===0?iris:blue,navy,k===1?sun:foil,k===0?rose:rust][j];
       const trim=j===1||j===0||j>10;
       const alternate=trim?ch:v>.6?tone[(i+j+4)%tone.length]:ch;
       for(let e=0;e<2;e++){
          const m=atlas[e],a=m[i][j],b=m[i+1][j],c=m[i+1][j+1],n=m[i][j+1];
          s.tri(a,b,c,e?(trim?ch:j<5?cream:0x8ebccb):ch);
          s.tri(a,c,n,e?(trim?ch:j<5?pale:0x74a6c1):alternate);
       }
    }
    for(const j of [0,mantleStrip.length-1]){
       s.quad(atlas[0][i][j],atlas[0][i+1][j],atlas[1][i+1][j],atlas[1][i][j],j?rust:cream);
    }
 }
 const line=(a,b,w,c,cap=.048)=>{
    const dx=b[0]-a[0],dy=(b[1]-a[1])*12,m=Math.hypot(dx,dy);
    if(m<.00001)return;
    const nx=dy*w/m,nv=-dx*w/(12*m);
    const n=Math.ceil(m/.377);
    const v=(i,h)=>plate(a[0]+dx*i/n+h*nx,a[1]+dy/12*i/n+h*nv,cap);
    for(let i=0;i<n;i++)s.quad(v(i,-1),v(i,1),v(i+1,1),v(i+1,-1),c);
 };
 const star=(x,f,r,c,col=cream,count=4,ang=0)=>{
    const center=plate(x,f,.13),dep=lerp(20,9,sat(x/23));
    for(let i=0;i<count;i++){
       const pt=(j,k)=>plate(x+Math.sin(ang+j*TAU/count)*r*k,
            f+Math.cos(ang+j*TAU/count)*r*k/dep,.084);
       s.tri(center,pt(i-.5,.322),pt(i,1),c);
       s.tri(center,pt(i,1),pt(i+.5,.322),col);
    }
 };
 // The seasons form a silver thread from the spine to the tip. Smaller
 // sparks mark the invisible parts of the chart between constellations.
 const stars=[[.55,.832],[3.81,.73],[6.68,.78],[8.3,.625],[11.31,.71],[13.22,.59],[15.41,.741],
   [17.42,.634],[19.98,.708],[22.72,.544],[25.52,.691],[27.54,.486],[28.92,.614]];
 for(let i=0;i<stars.length;i++){
    const a=stars[i];if(i)line(stars[i-1],a,.037,i<8?foil:mint);
    star(...a,i%3===0?.68:.337,i%3===0?cream:mint,i%2?foil:mint,i%3?4:6);
 }
 for(let i=0;i<87;i++){
    const x=1.3+hash2(i,1781+d)*26.4,v=.176+hash2(i,839)*.692;
    if(Math.hypot(x-13.24,(v-.408)*11)<3.1||i%7===0)continue;
    const r=.072+hash2(i,761)**4*.151;
    star(x,v,r,i%4===0?mint:cream,cream,4,.12);
 }
 // Split sun dial bound into the two wings.
 const arc=(i,r)=>[13.24+Math.sin(TAU*i/56)*r,.403+Math.cos(TAU*i/56)*r/13.18];
 for(let i=0;i<56;i++){
    const mark=(k,r)=>plate(...arc(k,r),.103);
    for(const [r,a,c] of [[2.685,2.567,foil],[2.27,2.229,sun],[1.44,1.36,mint]]){
       s.quad(mark(i,r),mark(i,a),mark(i+1,a),mark(i+1,r),c);
    }
    s.tri(mark(i-.32,2.51),mark(i+.32,2.51),mark(i,i%4?2.36:1.68),i%4?sun:pale);
    if(i%7===0)s.tri(mark(i-1,2.72),mark(i+1,2.72),mark(i,3.04),mint);
 }
 star(13.24,.403,1.681,sun,pale,8,.223*d);
 star(13.24,.403,.996,mint,cream,4);
 for(let i=1;i<mantaRibs.length-2;i++){
    const x=stops[i],next=stops[i+1];
    line([x,.822],[next,.776],.035,i%2?foil:blue,.099);
    line([x,.151],[next,.126],.035,cream,.092);
    const a=plate(x,.935),b=plate(next,.968),k=plate(x,.752);
    s.tri(a,b,k,i%3?blue:aqua);
    if(i<4){
       for(let j=0;j<4;j++){
          const f=.201+j*.066;
          line([x-.48,f-.041],[next+.37,f+.059],.074,foil,.126);
       }
    }
 }
}
function starChart(parent,material){
 const sheet=new Sheet(false);
 rayChart(sheet,-1);rayChart(sheet,1);
 const geo=sheetGeo(sheet),pos=geo.attributes.position;
 const joints=[],inverse=[];
 const add=(x)=>{
    const joint=new THREE.Bone();
    joint.position.x=x;joints.push(joint);
    inverse.push(new THREE.Matrix4().makeTranslation(-x,0,0));
    return joint;
 };
 add(0);
 const wings=[-1,1].map(side=>({side,nodes:[],links:mantaRibs.slice(mantaRoot+1).map(a=>add(side*a[0]))}));
 const ids=new Uint16Array(pos.count*4),weights=new Float32Array(pos.count*4);
 for(let n=0;n<pos.count;n++){
    const x=pos.getX(n),u=Math.abs(x),base=n*4;
    weights[base]=1;
    if(u<=mantaRibs[mantaRoot][0])continue;
    let b=mantaRoot+1;while(b<mantaRibs.length-1&&u>mantaRibs[b][0])b++;
    const d=sat((u-mantaRibs[b-1][0])/(mantaRibs[b][0]-mantaRibs[b-1][0]));
    const index=b-mantaRoot+(x<0?0:wings[0].links.length);
    ids[base]=b===mantaRoot+1?0:index-1;ids[base+1]=index;
    weights[base]=1-d;weights[base+1]=d;
 }
 geo.setAttribute('skinIndex',new THREE.BufferAttribute(ids,4));
 geo.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4));
 const mesh=new THREE.SkinnedMesh(geo,material);
 mesh.add(...joints);
 mesh.bind(new THREE.Skeleton(joints,inverse),new THREE.Matrix4());
 mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;
 parent.add(mesh);
 return {mesh,wings,pose(r,heal){
    for(const {side,nodes,links} of wings){
       rayHinges(r.beat,side,heal,nodes);
       for(let j=0;j<links.length;j++){
          const a=nodes[j];
          links[j].position.set(a.x,a.y,0);links[j].rotation.z=a.roll;
       }
    }
 }};
}
