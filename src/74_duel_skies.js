/* The three courts hang over real points on the island. Keep their
   horizons in that same space. Every prop is parented to the arena, so
   the instant a duel ends, even a letter in flight leaves with it. */
const skyCourts=[];
function courtCopies(root,s,n,shine=0){
 const m=flock(s,n,{shadow:false,crease:.116});
 root.add(m);m.material.emissive.setHex(shine);
 m.receiveShadow=false;
 return m;
}
function courtBank(root,index){
 const [x,y,z]=GUARDIANS[index].sky,banks=[];
 for(let j=0;j<59;j++){
    const a=TAU*j*.381966+index;
    const k=hash2(j,998),g=hash2(j,158+index),r=99+164*g;
    const w=(.081+.182*k)*r;
    banks.push({x:x+Math.sin(a)*r,y:y-r*(.028+.118*hash2(index+373,j)),
       z:z+Math.cos(a)*r,w,h:w*(.212+.131*g),weight:.63+.337*g,g,eye:0});
 }
 return sparkCloudSheet(root,banks,index===2);
}
function courtDistance(index){
 const root=branch(court.root);
 const cloud=courtBank(root,index);
 const home=index===0?courtFleet(root):index===1?courtRoofs(root):courtMoonRig(root);
 return {root,cloud,home};
}
function courtWash(d,phase,clear,t){
 const i=d.index;
 const palette=[
   [0xffd99d,0xee896c,0x2959a4,0xffb383,0xf9f2ff,0x98708b],
   [0xffac87,0xb34976,0x392561,0x8f5791,0xffdaa3,0x90536d],
   [0x7767be,0x253f91,0x091343,0x434683,0x9ceaff,0x6864a1]
 ][i];
 const light=[U.uSky0.value,U.uSky1.value,U.uSky2.value,scene.fog.color,hemi.color,hemi.groundColor];
 const dusk=[0xeba491,0x9d5075,0x1d225b,0xb17694,0xe2dbff,0x935578];
 for(let j=0;j<6;j++){
    const ink=tmpA.setHex(palette[j]);
    if(i<2)ink.lerp(tmpB.setHex(dusk[j]),phase*(i?.58:.34));
    else ink.lerp(tmpB.setHex(0x164b70),.216*phase);
    ink.lerp(tmpB.setHex([0xffebb2,0xffba7b,0x5279b8,0xf3b297,0xffffee,0xb093aa][j]),clear*.86);
    light[j].lerp(ink,j<4?.86:.49);
 }
 polarInk.value=i===2?(.713+.239*phase)*(1-clear):0;
 polarClock.value=CALM?0:t;
 if(i===1){
    hemi.color.lerp(tmpA.setHex(0xbccaff),.39);
    sun.color.lerp(tmpA.setHex(0xffd696),.36);
 }
 if(i===2){
    U.uSunCol.value.lerp(tmpA.setHex(0x89cbff),.714*(1-clear));
    sun.color.lerp(tmpA.setHex(0xaee9ff),.61*(1-clear));
 }
}
function courtSky(d,t,freed,front){
 const i=d.index;
 const v=skyCourts[i]??=courtDistance(i);
 for(const a of skyCourts)if(a)a.root.visible=a===v;
 const q=CALM?0:t;
 const phase=d.b.phase?(d.b.state==='change'?ss(.081,1.87,d.b.age):1):0;
 const clear=front&&duel.d.outcome==='won'?1:ss(.21,.98,freed);
 courtWash(d,phase,clear,q);
 courtStrike(court.inlay,d,q,phase,clear,front);
 const n=11.3*Math.sin(q*.052)+3.63*Math.sin(q*.14);
 v.cloud({t:n,side:i===2?-1:1,overCourt:true},camera);
 // In Calm the light can change, but the horizon must stay still.
 const turn=CALM?0:phase,lift=CALM?0:clear;
 if(i===0)courtFleetStep(v.home,q,turn,lift);
 if(i===1)courtRoofStep(v.home,q,turn,lift);
 if(i===2)courtMoonStep(v.home,q,turn,journal.wick?.north);
}
