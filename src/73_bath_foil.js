/* A contour of gold on the back of the page follows the real journey.
   Stamp each stroke separately so a recall doesn't draw a shortcut. */
function stitchTrail(s,travel){
 if(s.trace){
    s.live.remove(s.trace);
    s.trace.geometry.dispose();s.trace=null;
 }
 const sheet=new Sheet(false),distance=[];
 for(const line of pressureTrace(s.map,travel)){
    let x0,x1,along=0;
    for(let j=0;j<line.length;j++){
       const a=line[Math.max(0,j-1)],b=line[j],c=line[Math.min(line.length-1,j+1)];
       const length=Math.max(.001,Math.hypot(c.x-a.x,c.z-a.z));
       const w=.247;
       const l=(c.z-a.z)/length*w,r=(c.x-a.x)/length*w;
       const u=[b.x-l,b.y,b.z+r],v=[b.x+l,b.y,b.z-r];
       if(j){
          const t=along+distanceTo(a,b);
          const gold=b.style==='h'||b.style==='g'?0xffe28c:b.style==='s'?0x75ffd7:0xff9941;
          sheet.quad(x0,x1,v,u,pearlPaint(gold,.973));
          distance.push(along,along,t,along,t,t);
          along=t;
       }
       x0=u;x1=v;
    }
 }
 if(!distance.length)return;
 const foil=s.goldLeaf||(s.goldLeaf=saltPaint(s,{
   setup:'attribute float aMetres;',
   color:`
      float hi=pow(.5+.5*sin(.648*aMetres-3.988*uTime),8.);
      vPoint.y+=.144*sin(uTime*2.123+aMetres*.544);
      vTint.rgb+=hi*vec3(.104,.354,.256);
   `
 }));
 s.trace=bathMesh(s,sheet,s.live,foil);
 s.trace.geometry.setAttribute('aMetres',new THREE.Float32BufferAttribute(distance,1));
}
function letterStand(s,address){
 const root=branch(s.live,address.x,address.y,address.z);
 const m=MAIL[address.i],plate=new Sheet(false);
 plate.ring(8,2.14,-5.1,2.43,-4.56,m.color,mOil);
 plate.ring(8,2.43,-4.56,1.674,-4.43,seaGlint,seaGilt);
 plate.ring(8,1.674,-4.43,1.167,-2.86,mRed,mRust);
 plate.ring(8,1.167,-2.86,2.39,-2.562,m.color,mGold);
 plate.ring(8,2.39,-2.562,2.42,-2.334,seaGlint);
 plate.disc(16,2.42,-2.334,mOil);
 const stand=bathMesh(s,plate,root),letter=new Sheet(false);
 letter.box(0,0,0,5.273,3.74,.53,0xf7db91,mIvory);
 for(const side of [-1,1]){
    letter.at(0,0,0,side<0?Math.PI:0);
    letter.tri([-2.64,1.87,.29],[2.64,1.87,.29],[0,-.59,.36],mIvory);
    letter.tri([-2.64,-1.87,.29],[2.64,-1.87,.29],[0,.34,.284],0xd78646);
    for(let k=0;k<9;k++)letter.box(-2.35+k*.588,-1.674,.294,.321,.226,.022,k%2?mRed:mGlass);
    letter.at(0,-.132,side*.389,side<0?Math.PI:0,Math.PI/2);
    letter.ring(12,1.032,0,1.065,.153,mOil,m.color,.087).disc(24,1.064,.153,m.color);
    formHoop(letter,12,1.036,.153,.084,.059,seaCandle);
    stampWax(letter,m.seal,.92,.172,seaGlint);
 }
 const seal=bathMesh(s,letter,root);
 const window=new Sheet(false);
 for(let i=0;i<5;i++){
    const foil=i%2?seaLagoon:seaGlint;
    window.at(0,0,0,TAU*i/5);
    window.tri([-1,0,.98],[1,0,.98],[0,2.55,.31],foil);
    window.tri([-1,0,.98],[1,0,.98],[0,-2.18,.41],m.color);
 }
 const wick=bathMesh(s,window,root);
 const frame=new Sheet(false);
 etchedWheel(frame,24,3.91,seaGlint,m.color);
 const ring=bathMesh(s,frame,root);
 ring.rotation.x=Math.PI/2;
 const wing=new Sheet(false);
 for(const sign of [-1,1]){
    wing.at(0,0,0,0,0,sign*.427);
    for(let j=0;j<4;j++){
       const a=[sign*(2.4+j*.117),-.62+j*.46,0];
       wing.tri(a,[sign*(4.26+j*.72),-.16+j*.73,0],[sign*2.76,a[1]+.34,0],j%2?m.color:seaGlint);
    }
 }
 const wings=bathMesh(s,wing,root);
 return {root,stand,seal,wick,ring,wings};
}
function floatLetters(s,q,t,delivered){
 const eye=s.lens.position;
 for(const [i,mail] of s.impressions.entries()){
    const {root,seal,ring,wick,wings}=mail;
    root.visible=eye.distanceToSquared(root.position)<17500;
    if(!root.visible)continue;
    const read=!!(q.houses&1<<i),home=delivered.includes(MAIL[i].id);
    const a=root.position;
    root.rotation.y=Math.atan2(eye.x-a.x,eye.z-a.z);
    const y=Math.sin(i*1.52+t*1.769)*.274;
    seal.visible=!read;wick.visible=read;
    wings.visible=home;
    ring.visible=!read||home;
    wick.rotation.y=t*.641;
    seal.rotation.z=.089*Math.sin(i+t);
    wings.rotation.z=seal.rotation.z;
    seal.position.y=wick.position.y=wings.position.y=y;
    ring.position.z=-.817;
    ring.rotation.y=t*.25;
 }
}

/* The lantern at the bottom of Quire is a shadow. Its tower hangs
   from six lengths of light. You can sail through the reflection. */
function reverseTower(s){
 const root=branch(s.live,overQuire.x,overQuire.y,overQuire.z);
 const beacon=new Sheet(false),wings=[];
 const thread=pearlPaint(0x4ccbc8,.535),ghost=pearlPaint(0x386699,.37);
 const gilt=pearlPaint(0xffab42,.93),pearl=pearlPaint(0xa6deec,.46);
 const real=branch(root);
 // The reflection can pass straight through the hull. Cut a soft cone
 // only where the ghost lies between the pupil and the ship, including
 // its luminous core. Geometry behind Minnow and film shots stay intact.
 const passageway=`
    if(uWakeGlass>.5){
       vec3 axis=uHull-uEye;
       float span=max(.001,length(axis));
       vec3 dir=axis/span;
       vec3 offset=p-uEye;
       float ahead=dot(dir,offset);
       float depth=clamp(ahead/span,0.,1.);
       float edge=length(offset-dir*ahead);
       float block=1.-smoothstep(span-.27,span+1.74,ahead);
       float reach=.565+2.02*depth;
       float fade=block*(1.-smoothstep(reach,reach+.928,edge));
       if(fade>0.&&fade>fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;
    }`;
 const opened=()=>{
    const mat=saltPaint(s);
    mat.fragmentShader=mat.fragmentShader.replace('vec3 p=vPoint;','vec3 p=vPoint;'+passageway);
    return mat;
 };
 const glass=opened();
 glass.fragmentShader=glass.fragmentShader.replace('vec3 p=vPoint;',`
    vec3 p=vPoint;
    float restore=smoothstep(2.,11.,distance(p,uEye))*smoothstep(1.2,6.,distance(p,uHull));
    if(restore<.002)discard;`).replace('*.70,vTint.a','*.70,vTint.a*(.425+.413*restore)');
 glass.transparent=true;glass.depthWrite=true;
 // Taper and curve the walls. Pierced upper galleries reopen to the sea.
 for(let k=0;k<9;k++){
    const h=6.12+k*3.66;
    const r=3.23+Math.pow(k/9,2.3)*6.73;
    const top=3.23+Math.pow((k+1)/9,2.3)*6.73;
    beacon.ring(9,r,h,top,h+3.69,k%2===0?ghost:0x9e4964,k%2?0x872c4f:pearl,.06);
    if(k%3===2){
       beacon.ring(9,top+.11,h+3.09,top+.149,h+3.62,thread,seaCandle);
       formHoop(beacon,9,top+2.04,h+3.54,2.24,.44,0x27366d,gilt);
       for(let j=0;j<9;j++){
          beacon.at(0,h+3.59,0,TAU*j/9);
          beacon.box(top+1.67,1.04,0,.163,2.1,.16,seaGlint);
          beacon.box(top+1.67,1.964,0,.481,.712,.476,gilt);
       }
       beacon.at(0,0,0);
       formHoop(beacon,9,top+1.83,h+5.31,.27,.242,gilt,thread);
    }
 }
 beacon.ring(9,5.984,4.9,3.14,6.12,seaWine,seaGilt);
 beacon.ring(9,5.984,4.9,5.984,4.26,seaCandle);
 beacon.ring(9,5.279,-4.53,5.977,-4.86,thread);
 beacon.ring(9,5.977,-4.86,.56,-9.63,mRed,seaWine,.23);
 beacon.ring(9,.56,-9.63,.094,-12.56,seaGlint);
 for(let j=0;j<9;j++){
    beacon.at(0,0,0,TAU*j/9);
    spar(beacon,[0,4.56,5.33],[0,-4.61,5.33],.146,mOchre,gilt);
    for(let i=0;i<3;i++){
       const y=i*10.94+7.45;
       const r=3.59+Math.pow((i*3+1)/9,2.3)*6.73;
       crownWindow(beacon,0,y,r,1.546,3.71,mOil,j%2?gilt:thread);
    }
    const v=[0,38.07,9.81],a=[0,46.55,20],b=[0,52.84,23.7],c=[0,59.81,17.39];
    for(const [p,q] of [[v,a],[a,b],[b,c]])spar(beacon,p,q,.217,thread,gilt);
    beacon.tri(v,a,b,pearl);
    beacon.tri(v,c,b,ghost);
 }
 bathMesh(s,beacon,real,glass);
 for(let k=0;k<3;k++){
    const g=branch(real,0,10+10.54*k,0);
    const ring=new Sheet(false);
    etchedWheel(ring,48,10.53+2.872*k,k%2?seaLagoon:gilt,mGold);
    bathMesh(s,ring,g,glass);
    wings.push(g);
 }
 const flare=new Sheet(false);
 for(let k=0;k<6;k++){
    flare.at(0,0,0,TAU*k/6);
    flare.tri([-1.183,0,1.896],[1.183,0,1.896],[0,4,0],seaGlint);
    flare.tri([-1.183,0,1.896],[1.183,0,1.896],[0,-3.45,0],seaCandle);
 }
 const wick=bathMesh(s,flare,root,opened());
 const loom=new Sheet(false);
 for(let i=0;i<6;i++){
    const angle=TAU*i/6;
    loom.at(0,0,0,angle);
    const h=-16.27,r=16.75;
    loom.box(r,h,0,1.64,8.36,1.64,0x233553,seaGilt);
    loom.box(r,h+4.21,0,1.446,1.721,1.446,seaLagoon);
    loom.tri([r-1,h,1.45],[r-1,h,-1.45],[r+1,-5.236,0],ghost);
 }
 loom.at(0,-13.827,0);
 etchedWheel(loom,48,16.71,thread,ghost);
 bathMesh(s,loom,root,opened());
 return {root,real,wick,wings};
}
function shineUnder(s,q,t){
 const {root,real,wick,wings}=s.upsidedown;
 root.visible=s.lens.position.distanceToSquared(root.position)<27400;
 real.visible=!!q.clear;
 wick.visible=!!(q.clear||q.flags===7&&!q.shell);
 wick.rotation.y=t*1.169;
 wick.position.y=.22*Math.sin(t*3);
 wick.scale.setScalar(q.lantern?1:.415);
 for(let k=0;k<3;k++){
    const v=wings[k];
    v.rotation.set(.179*Math.cos(t*.69+k),t*(k%2?.416:-.24),.354*Math.sin(t*.537+k),'ZXY');
 }
}
function drawReverse(s,track){
 s.impressions=s.map.addresses.map(a=>letterStand(s,a));
 s.upsidedown=reverseTower(s);
 stampsHome(s);
 stitchTrail(s,track);
}
