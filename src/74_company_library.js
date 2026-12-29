/* Share Edda's original cut sheets with Hushlight. Her independent
   escort has its own tide, animation clock and lamps. This version
   keeps the lantern glows in the same batch as the contrails. */
function crewBindLibrary(v){
 const root=new THREE.Group(),lights=[],clock={value:0},veil={value:1};
 root.name='Edda · Night Mail';v.sc.add(root);
 const draw=(sheet,opt,parent)=>{
    const m=LAMB({side:THREE.DoubleSide,shadowSide:THREE.DoubleSide});
    m.userData.u={uTime:clock,uVeil:veil,uCrease:{value:opt.crease||0},...v.lofts?.uniforms};
    inject(m,'attribute vec3 aDist;uniform float uTime;varying vec3 vD,vL;',
       'vD=aDist;vL=position;'+(opt.wave||''),
       'varying vec3 vD,vL;uniform float uCrease,uVeil;vec3 glow=vec3(0.);'+(v.lofts?.fragment||''),
       `float clear=smoothstep(.711,4.061,length(vViewPosition))*uVeil;
        if(clear<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>clear)discard;
        vec3 c=diffuseColor.rgb;
        vec3 W=max(fwidth(vD),vec3(.0004));
        vec3 fine=1.-smoothstep(vec3(.006),W*.92+vec3(.011),vD);
        float ink=max(max(fine.x,fine.y),fine.z);
        c*=.941+.134*texture2D(uNoise,vL.xy*.181+vL.z*.121).r-uCrease*ink;
        ${opt.extra||''}${v.lofts?.cut||''}
        diffuseColor.rgb=max(c,0.);`,
       'totalEmissiveRadiance+=glow*.869;');
    const mesh=new THREE.Mesh(sheetGeo(sheet),m);
    v.lofts?.bind(sheet,mesh);
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);return mesh;
 };
 const glint=(color,size,opacity,parent)=>{
    const position=crewV(),material={opacity};
    const ember={color,size,position,material,parent,visible:true};
    lights.push(ember);return ember;
 };
 const flap=bindEdda(root,draw),illuminate=bindLibrary(root,draw,glint,v.lofts);
 return v.library={root,flap,illuminate,lights,clock,veil};
}
function crewRaiseLibrary(v,q){
 const d=q.plane?.sky.mission,s=d?.ship;
 if(!s){if(v.library)v.library.root.visible=false;return;}
 const rig=v.library||crewBindLibrary(v);
 const {root,flap,illuminate,clock,veil}=rig,o=s.body;
 root.visible=true;
 root.position.set(o.x,o.y,o.z);
 root.rotation.set(-o.pitch,o.yaw,o.roll,'YXZ');
 root.scale.setScalar(o.scale);
 clock.value=s.age*CREW_DT;
 veil.value=ss(0,107,s.age)*(d.finish?ss(972,586,q.t-d.finish):1);
 flap(clock.value);
 illuminate(clock.value,(1<<s.lamps)-1,!!s.song,s.song/134);
 root.updateMatrixWorld(true);
}
function crewShipRigging(fx,q,o){
 const {add,paint}=fx,n=o.spool;
 if(!n?.end||o.down)return;
 const p=crewVec(o),b=crewVec(n.end);
 p.y-=2.19;
 const hot=ss(.431,.998,n.pulled/n.delay),k=ss(0,73,o.age);
 const c=n.hot?0xfff7a7:0xff6e21;
 const tick=fx.time;
 const at=t=>{
    const u=crewVec(p).lerp(b,t),swing=Math.sin(Math.PI*t);
    u.y-=swing*(6.737-4.82*hot);
    u.x+=swing*(1-hot)*2.15*Math.sin(2.679*tick+t*4.47);
    return u;
 };
 let prev=p;
 for(let i=1;i<=17;i++){
    const edge=at(i/17);
    paint.dash(prev,edge,.294,0x481329,.982*k,.978*k,0);
    add.dash(prev,edge,.213,i%3?c:crewGold,k*(.613+hot*.344));
    if(!(i%3))paint.card(edge,.461,.681,0xffc34f,k,1,i*.66);
    prev=edge;
 }
 for(let j=0;j<3;j++){
    const t=1-(j/3+tick*.48+hot*.31)%1;
    const dot=at(t);
    add.card(dot,1.868,1.868,c,k*.837);
    paint.card(dot,.451,.747,crewShine,k,1,tick*2.376);
 }
 add.card(b,4.593,4.293,c,k*(.687+.313*hot));
}
function crewLeafSeat(v,a){
 const cam=v.cam;
 // Catch the page in the air over the pilot's shoulder, even if
 // the wake has turned the plane broadside to the camera.
 const distance=clamp(crewAirDistance(a,cam.position)*.841,4.881,18.172);
 const rise=distance*Math.tan(cam.fov*Math.PI/360)*.236;
 return crewV(0,rise,-distance).applyMatrix4(cam.matrixWorld);
}
function crewLeafPoint(q,f,s,n,v){
 const a=crewLead(q);
 const point=crewLeafSeat(v,a);
 const end=crewVec(crewLibraryPosition(s.body,0,16.21,32.7));
 const origin=crewVec(crewLibraryPosition(s.body,6.31,23.74,-5));
 if(n.at){
    const t=sat((q.t-n.at)/139);
    const to=n.miss?crewVec(n.hit).add(crewV(-17,21,28)):end;
    const p=point.clone().lerp(n.hit,ss(0,.226,t)).lerp(to,t*(2-t));
    p.y+=Math.sin(t*Math.PI)*17.613;
    return {p,k:1-ss(.746,1,t),spin:t*4,c:n.miss?0x88ccfe:crewGold};
 }
 const t=ss(191,46,n.beat-q.t);
 origin.lerp(point,t);
 const sweep=Math.sin(t*Math.PI);
 origin.y+=sweep*14.624;origin.x+=sweep*(n.index%2?1:-1)*9.125;
 return {p:origin,k:ss(190,137,n.beat-q.t),spin:(1-t)*7.64,c:crewFoil};
}
function crewStarEnvelope(fx,q,f,s,n,v){
 const {p,k,spin,c}=crewLeafPoint(q,f,s,n,v);
 if(!k)return;
 const {paint,add}=fx,t=fx.time;
 const scale=clamp(crewAirDistance(p,v.cam.position)*.0813,.524,1.912);
 const u=paint.across.clone().multiplyScalar(scale*Math.cos(spin)).addScaledVector(paint.up,scale*Math.sin(spin));
 const vertical=paint.across.clone().multiplyScalar(-scale*Math.sin(spin)).addScaledVector(paint.up,scale*Math.cos(spin));
 const point=(x,y)=>p.clone().addScaledVector(u,x).addScaledVector(vertical,y);
 const flap=Math.sin(t*11.7+n.index)*.233;
 for(const d of [-1,1]){
    const a=point(0,.437),b=point(d*1.372,.881+flap),h=point(d*.552,-.162),g=point(0,-.413);
    paint.face(a,b,h,d===1?0xffdda2:0xfff6d3,k);
    paint.face(g,a,h,d===1?0xf4692b:0xac3820,k);
    paint.face(g,point(d*.817,-.283),h,c,k);
    add.dash(a,b,.043,crewShine,k);
 }
 paint.card(p,.189*scale,.242*scale,0xab3018,k,1,spin);
 add.card(p,2.698,2.37,c,.429*k);
 if(n.at)return;
 const cue=crewLeafCue(q,f);
 if(cue?.page!==n)return;
 const active=cue.ready,h=active?0xffbc2e:0x61ffff;
 const r=1.558*scale+.051*Math.max(0,cue.dt-41);
 for(let i=0;i<3;i++)crewCloudCircle(fx,p,r,h,k*.947,.083,t+i*TAU/3,1.886);
}
function crewCloudLibrary(fx,v,q,f){
 const d=f.sky.mission,s=d?.ship,r=v.library;
 if(!s||!r?.root.visible)return;
 const {paint,add}=fx,b=s.body,k=r.veil.value,t=r.clock.value;
 for(const light of r.lights){
    if(!light.visible)continue;
    const p=light.position.clone().applyMatrix4(light.parent.matrixWorld);
    const w=light.size*.589;
    add.card(p,w,w,light.color,light.material.opacity*.981*k);
 }
 for(const o of f.sky.foes)if(o.spool)crewShipRigging(fx,q,o);
 for(const note of d.reading?.notes||[])crewStarEnvelope(fx,q,f,s,note,v);
 const h=s.flash?0xff5238:s.song?crewGold:0x68f4ff;
 const tip=crewVec(crewLibraryPosition(b,0,16.21,32.7));
 add.card(tip,8.282,8.282,h,k*.622);
 if(s.song||s.flash)crewCloudCircle(fx,tip,5.123+Math.sin(4.362*t),h,k*.862,.119,-t,4.339);
 // The library's tail spills a spiral of bookmarks. Wind and time
 // advance after each slip has left the whale's frame.
 const count=CALM?11:46;
 for(let i=0;i<count;i++){
    const u=(hash2(i,916)+t*.186)%1,turn=u*4.11+i*2.397;
    const scale=ss(1,.411,u)*ss(0,.093,u)*k;
    const side=i%2?1:-1;
    const p=crewVec(crewLibraryPosition(b,side*(11+5.871*u)+Math.sin(turn)*7.742,-1+Math.cos(turn)*3.848+u*8.117,-21.4-u*82.33));
    p.x+=q.climate.windX*u;p.z+=q.climate.windZ*u;
    const hue=i%5===0?0xffb244:i%6===2?0xfe603c:i%2?0x84edff:crewShine;
    paint.card(p,.33,.813,hue,scale*.951,1,turn);
    add.card(p,1.71,1.537,hue,scale*.539);
 }
}
