/* A flight of black shears carries the light you flew past.
   The cage swings from the outer wing. Its gold seam opens on
   the real wingbeat, even if the courier is upside down. */
function magpieMake(parent,lens){
 const root=branch(parent),coins=[],rim=new Sheet(false);
 for(let i=0;i<32;i++){
    const point=(j,r)=>[Math.cos(j*TAU/32)*r,Math.sin(j*TAU/32)*r,0];
    rim.quad(point(i,1.131),point(i,1.326),point(i+1,1.326),point(i+1,1.131),i%4?0x912233:0xffb928);
    rim.quad(point(i,1.326),point(i,1.431),point(i+1,1.431),point(i+1,1.326),i%4?0x191832:0xffe986);
    if(i%4===0)rim.tri(point(i-.521,1.32),point(i,1.738),point(i+.521,1.32),0xff641b);
 }
 for(let i=0;i<2;i++){
    const coin=branch(root);
    coins.push({coin,gold:flatModel(sparkDie(false),coin),ice:flatModel(sparkDie(true),coin),
       lock:flatModel(rim,root),wheel:flatModel(rim,root)});
 }
 return {root,coins,foe:redShears(root),turn:new THREE.Quaternion(),angles:new THREE.Euler(),
    lines:chaseInk(root,16,513,false,lens),shine:chaseGlows(root,17,48)};
}
function magpieDive(v,h,q,lens){
 const {root:b,wings}=v.foe,{slot,age,win,a}=h;
 const d=slot?1:q.side,t=q.t,thin=ss(1.364,.508,lens.aspect);
 // Keep clear of the companion on the other side of Tuck.
 const enter=ss(h.first-.062,h.first+.661,t),leave=win?ss(.214,1.099,age):ss(a.close,a.close+.742,t);
 const dive=ss(a.open+.61,a.ask,t),shake=ss(.17,.489,age);
 const roll=ss(.256,1.052,age),wave=5.15*t;
 const x=.562+.053*Math.cos(3.19*t)+.658*(1-enter)+.38*leave-.096*thin-.204*slot*(1-thin);
 const y=.388+.276*slot+.154*thin-.153*thin*slot+(.216-.177*slot)*(1-dive)+.045*Math.cos(wave)+.618*leave;
 const depth=8.371-2.714*dive+4.318*leave;
 const span=Math.tan(lens.fov*DEG*.5)*Math.min(1.625,lens.aspect)*depth;
 const scale=span*(.061+.035*dive+.017*thin-.014*slot*(1-thin))*(.66+.34*enter);
 b.visible=leave<.999;
 b.position.copy(firstFallSpot(lens,d*x,y,depth));
 b.scale.setScalar(scale*(1-.47*leave));
 firstFallFace(v,lens,b,d*(2.152+.703*dive-.911*leave),
    -.447+.114*dive+.961*leave,d*(.139+.261*Math.sin(wave*.618)+roll*TAU));
 for(const {d:s,arm,hinge} of wings){
    arm.rotation.z=s*(.409+.378*Math.cos(wave)+.392*shake);
    hinge.rotation.y=-s*(.297+.272*Math.cos(wave-.419)-.223*shake);
    hinge.rotation.z=s*(-.43+.353*Math.sin(wave+.174)+.836*shake);
 }
 const jaw=b.localToWorld(crewV(0,-.104,-1.459));
 v.shine.dot(jaw.x,jaw.y,jaw.z,2.393*scale,0xff3512,.822*(1-leave));
 // On the hit, the lash shears off. The bird spirals upwards,
 // leaving a free point for the light to fly home from.
 const hilt=firstFallSpot(lens,d*(.572-.204*slot),.399+.117*thin+.196*slot,depth);
 redBurst(v,hilt,(age-.201)/.473,0xff8f25,.217*span);
 return (i,free)=>{
    const {hinge,d:s}=wings[i],pin=hinge.localToWorld(crewV(0,.119,0));
    const swing=crewV(s*.191+.364*Math.sin(t*4.458+s*.826),-1.717+.233*Math.cos(wave+s),-.633);
    const end=pin.clone().add(swing.multiplyScalar(scale).applyQuaternion(lens.quaternion));
    const loose=free?ss(.168,.385,age):0;
    const at=end.clone().lerp(hilt.clone().add(crewV(-s*1.123,-.931,.281).multiplyScalar(scale).applyQuaternion(lens.quaternion)),loose);
    const alpha=ss(.953,.448,leave)*(1-loose);
    if(alpha>.002){
       wickStitch(v,pin,at,.051*scale,.057*scale,0x2d162b,alpha);
       wickStitch(v,pin,at,.016*scale,.027*scale,0xffc735,alpha);
       v.shine.dot(pin.x,pin.y,pin.z,1.58*scale,0xff5811,alpha*.682);
    }
    return {at,scale:scale*.602,life:free?1:ss(.961,.361,leave)};
 };
}
// On Blackfin's pass, mount the dials on the two actual ink lashes.
function magpieSnare(stage,h,q,lens){
 const {age}=h,t=q.t;
 const tip=roundFilm.bird.position;
 return i=>{
    const d=i?1:-1;
    const path=finCurl(q,finBarb(stage,d),tip,d,lens);
    const cast=ss(24.183,25.872,t-d*.118);
    const at=path(cast*(.741+.069*Math.cos(t*3.081+d)));
    const z=-at.clone().applyMatrix4(lens.matrixWorldInverse).z;
    const scale=z*Math.tan(lens.fov*DEG*.5)*Math.min(1.393,lens.aspect)*.058;
    const life=ss(.415,.971,cast)*ss(.312,.064,age);
    return {at,scale,life};
 };
}
function magpieAnchor(i){
 const v=sparkTrim;
 if(v&&letter.grp.visible){
    const p=letter.mesh.geometry.attributes.position;
    sparkFacet(v,i,p);
    return letter.grp.localToWorld(v.a.clone());
 }
 return TK.j.eR.localToWorld(crewV(0,-.242,0));
}
function magpieArc(v,lens,from,to,k,span,d,alpha,ink){
 const sample=crewV();
 const path=(s,p)=>{
    const x=Math.max(0,k-s*.522),y=Math.sin(x*Math.PI);
    sample.set(d*.634*y,y*(.69+d*.221),y*.673).multiplyScalar(span).applyQuaternion(lens.quaternion);
    const t=sparkPass(from,to,x,lens);
    p.x=lerp(from.x,to.x,t)+sample.x;
    p.y=lerp(from.y,to.y,t)+sample.y;
    p.z=lerp(from.z,to.z,t)+sample.z;
    return p;
 };
 v.lines.trail(path,20,.071*span,ink,.846*alpha);
 v.lines.trail(path,20,.026*span,0xfffff2,alpha);
 const tip=path(0,crewV());
 v.shine.dot(tip.x,tip.y,tip.z,span*1.481,ink,.717*alpha);
 v.lines.star(tip.x,tip.y,tip.z,span*.069,span*.433,0xfffee3,alpha,k*3.216);
 return tip;
}
function magpieOpen(v,h,q,lens,m,g,i,free){
 const {slot,age,win}=h,{coin,lock,wheel,gold,ice}=m;
 const final=slot===2,release=final?.049:.219;
 const hit=free?ss(0,release,age):0;
 const due=magpieArrival(slot,i);
 const roll=free?ss(release,due,age):0;
 const f=free?ss(due+.113,due-.087,age):g.life;
 const color=win?.power===2?0x77ffff:0xffbd16;
 const light=slot===0?replyWindow(q.t)===2:final?sparkWindow(q)===2:
    q.t>=sparkLiftStart&&q.t<sparkLiftEnd;
 const turn=q.t*2.006,ring=g.scale*g.life*(1-hit**3);
 if(ring>.0001){
    for(const [j,axis] of [lock,wheel].entries()){
       axis.visible=true;axis.scale.setScalar(ring);
       axis.position.copy(g.at);
       firstFallFace(v,lens,axis,j?1.23*Math.sin(turn):0,j?.698:0,(j?turn:-turn)+hit);
    }
 }
 if(free){
    const home=magpieAnchor(win.socket+i);
    if(hit<1&&!final)magpieArc(v,lens,home,g.at,hit,g.scale*3.392,i?-1:1,hit,color);
    redBurst(v,g.at,(age-release)/.294,color,2.42*g.scale);
    if(hit===1){
       const tail=ss(due+(final?.013:.207),due,age);
       if(tail)g.at=magpieArc(v,lens,g.at,home,roll,g.scale*2.476,i?1:-1,tail,color);
       redBurst(v,home,(age-due)/(final?.079:.331),color,1.746*g.scale);
    }
 }
 if(f>.002){
    gold.visible=!(ice.visible=hit>.611);
    coin.visible=true;coin.position.copy(g.at);
    coin.scale.setScalar(g.scale*f*(1+.26*hit-.394*roll));
    firstFallFace(v,lens,coin,.474*Math.sin(1.819*turn)+roll*TAU,.116,turn*.29+2.184*roll);
    const k=g.scale*f;
    v.shine.dot(g.at.x,g.at.y,g.at.z,k*(light?5.11:3.93),light?0x52eaff:0xffad16,light?.901:.531);
 }
}
function magpieDraw(stage,f,lens){
 if(stage.thief)stage.thief.root.visible=false;
 const q=f.q,h=magpieFrame(q,f.thief);
 if(!h||CALM||h.slot===2&&h.age>.318)return;
 const v=stage.thief??=magpieMake(stage.root,lens);
 v.root.visible=true;v.foe.root.visible=false;v.lines.clear();v.shine.clear();
 const source=h.slot===2?magpieSnare(stage,h,q,lens):magpieDive(v,h,q,lens);
 for(const [i,m] of v.coins.entries()){
    m.coin.visible=m.lock.visible=m.wheel.visible=false;
    if(i<h.stars.length){
       const free=i<(h.win?.stars.length||0),g=source(i,free);
       const appear=ss(-.057,.234,q.t-sparkMarks[h.stars[i]][0]);
       g.scale*=free?Math.max(appear,ss(0,.152,h.age)):appear;
       magpieOpen(v,h,q,lens,m,g,i,free);
    }
 }
 v.lines.finish();v.shine.finish();
}
