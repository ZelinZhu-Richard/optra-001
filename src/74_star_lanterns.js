/* The maker's letter mentions the storm carrying off his lights.
   Cut the red silk under a lamp to take it home. Its die is the one
   pressed into the letter, the post at the arch and Carmine's quill. */
function starLamp(base){
 const root=branch(base);
 const shade=new Sheet(false);
 const hot=0xff6822,red=0xcc2616;
 shade.ring(12,.487,-1.207,.964,-.59,0xd94416,0xa91b16,.046)
      .ring(12,.964,-.59,1.017,.434,hot,0xf94d18,.058)
      .ring(12,1.017,.434,.622,1.16,red,0xf4471a,.04);
 const frame=new Sheet(false);
 for(const d of [-1,1]){
    const r=d<0?.525:.657;
    frame.ring(12,r,1.169*d,r+.018,1.304*d,0x852224,0x4d1d2e)
         .ring(12,r+.034,1.154*d,r+.054,1.217*d,0xffe97c,0xe59421,.042)
         .disc(12,r+.005,1.307*d,0xffbc3e,d);
 }
 for(let j=0;j<12;j++){
    const a=j*TAU/12;
    frame.at(0,0,0,a);
    for(const d of [-1,1]){
       const v=d<0?-.59:.434,r=d<0?.972:1.024;
       frame.plate([0,d*1.197,d<0?.486:.602],[-.11,v,r],[.11,v,r],.014,0xffb22e);
       frame.tri([0,d*1.193,d<0?.521:.621],[-.029,v*.783,r],[.029,v*.783,r],0xffeb96);
    }
 }
 for(const a of [0,Math.PI]){
    frame.at(Math.sin(a)*1.028,-.029,Math.cos(a)*1.028,a,Math.PI*.5);
    frame.disc(16,.592,0,0x7f2231).disc(16,.549,.016,0xffc439).disc(16,.506,.029,0xce2817);
    stampWax(frame,'Star',.492,.055,0xfff5af);
 }
 const lantern=flatModel(shade,root),gold=flatModel(frame,root);
 return {root,lantern,gold};
}
function starCharm(base){
 const lamp=starLamp(base),knot=branch(base);
 const seal=new Sheet(false).at(0,0,0,0,Math.PI/2);
 seal.ring(12,.416,-.127,.462,.028,0x7e1732,0xba271c)
     .disc(12,.462,.026,0xfebb28).disc(12,.427,.037,0xf6381c);
 stampWax(seal,'Star',.372,.061,0xfff5ab);
 for(const d of [-1,1]){
    seal.at(0,0,0);
    seal.plate([d*.21,.05,0],[d*.644,.24,0],[d*.683,-.133,0],.042,0xed4a21,0x9a1324);
    seal.plate([d*.31,-.088,0],[d*.602,-.637,.156],[d*.129,-.233,.042],.04,0xcf2817,0xff9732);
 }
 flatModel(seal,knot);
 return {lamp,knot};
}
function starFold(q,i){
 const g=starLights[i],p=starPlace(q,g.at,g.lane),ca=Math.cos(p.yaw),sa=Math.sin(p.yaw);
 const cut=crewV(p.x+ca*2.184-sa*.73,p.y+1.633,p.z-sa*2.184-ca*.73);
 const cap=cut.clone().add(crewV(-.369*ca,3.284,.369*sa));
 return {p,cap,cut};
}
function starCord(v,a,b,t,r,shine){
 let p=a;
 for(let j=1;j<=9;j++){
    const u=j/9,c=a.clone().lerp(b,u),pull=Math.sin(Math.PI*u);
    c.x+=Math.cos(1.944*t+u*4.04)*pull*.131;c.z+=Math.sin(1.724*t+u*3.16)*pull*.13;
    wickStitch(v,p,c,r,r,0x6d122b);
    wickStitch(v,p,c,.57*r,.55*r,shine?0xffc84e:0xff4811);
    p=c;
 }
}
function starFan(v,mark,cut,time,glow){
 const gold=mark.grade===2,accent=gold?0xffc52a:0x4ae8fa;
 const grey=!mark.grade;
 const t=(time-mark.at)/120;
 if(t<0||t>.943||CALM)return;
 const f=ss(.936,.126,t);
 v.shine.dot(cut.x,cut.y,cut.z,6.181,accent,f*glow*.594);
 const n=grey?6:gold?37:22;
 for(let i=0;i<n;i++){
    const u=hash2(i,426),w=hash2(i,332),a=i*2.399916;
    const d=t*(1.76+u*8.772),x=cut.x+Math.cos(a)*d,y=cut.y+t*(w*11.411-1-6.216*t),z=cut.z+Math.sin(a)*d;
    const r=.192*(.448+u)*f,ink=grey?0x422039:i%3?accent:0xfff5ad;
    v.lines.star(x,y,z,r*.236,r,ink,f,6.712*t+u*2);
    v.shine.dot(x,y,z,r*6,ink,f*.341);
 }
}
function starLightsDraw(v,q,h){
 const {lines,shine}=v;
 if(v.gates?.q!==q){
    if(!v.gates)v.gates=starLights.map(()=>starCharm(v.root));
    for(const [i,g] of v.gates.entries())g.fold=starFold(q,i);
    v.gates.q=q;
 }
 const t=CALM?0:q.tick*STEP;
 const tip=featherGear.blade.root.localToWorld(crewV(.16,.013,-1.91));
 for(const [i,g] of v.gates.entries()){
    const {lamp,knot,fold}=g,{p,cap,cut}=fold,mark=q.marks[i],win=!!mark?.grade;
    const a=q.tick-starLights[i].at,age=mark?q.tick-mark.at:0;
    const free=ss(0,45,age),w=ss(-437,-276,a);
    const visible=w*(win?1:ss(108,42,age));
    lamp.root.visible=knot.visible=visible>.001;
    if(!lamp.root.visible)continue;
    const cocked=q.beat>=starLights[i].at-starEarly&&q.beat<=starLights[i].at+starLate;
    const wind=ss(-56,-2,a)*ss(39,11,a);
    const reach=ss(3.382,2.71,Math.abs(q.lane-starLights[i].lane));
    const tug=cocked?wind*(win?1:reach):0;
    const near=ss(-232,-51,a),heat=win?1:near*.34;
    const gold=mark?.grade===2||!mark;
    const f=win?ss(0,112,age):0,end=ss(1850+i*33,2068+i*19,q.tick);
    const z=1.525+(i>>1)*.922,side=(i%2?-1:1);
    const rock=.264*Math.cos(t*3.145+i*1.442);
    const loc=lamp.root.position.copy(cap);
    loc.y+=rock;
    if(win){
       // The lamp follows alongside once its cord is gone, then races
       // ahead to the old arch as Vesper peels away from the shore.
       const wing=crewV(side*(3.031+(i>>1)*1.472),2.217+rock+.414*Math.sin(i*4.156),z);
       wing.applyQuaternion(v.mount.quaternion).add(v.mount.position);
       wing.lerp(starLampHome(i),end);
       loc.lerp(wing,f);loc.y+=Math.sin(Math.PI*f)*1.818+7.81*Math.sin(end*Math.PI);
    }
    const size=visible*lerp(1.018,.316+end*.152,f);
    lamp.root.scale.setScalar(size);
    lamp.root.rotation.set(.068*Math.sin(i+t*2.644),p.yaw+angDiff(h.yaw,p.yaw)*f,.46*rock,'YXZ');
    lamp.lantern.material.color.setRGB(1,1+heat*1.334,1+heat*1.33);
    const tint=gold?0xffb232:0x57edee;
    shine.dot(loc.x,loc.y,loc.z,10.233*size,win?tint:0xff7b1c,.525+.411*heat);
    const at=lamp.root.localToWorld(crewV(0,-1.277,0));
    const where=knot.position.copy(cut).lerp(tip,tug);
    if(mark&&win){
       where.lerp(at,free);
       starFan(v,mark,cut,q.tick,gold?.857:.61);
    }
    const tail=where.clone();
    if(mark&&win)tail.lerp(at.clone().add(crewV(.182*rock,-1.38*size,.19*size)),free);
    starCord(v,at,tail,t,.069*size,near>.471);
    knot.rotation.set(0,p.yaw,-rock,'YXZ');
    knot.scale.setScalar(visible*(1-free));
    if(free<1)shine.dot(where.x,where.y,where.z,3.831*visible,tint,(.32+near*.38)*(1-free));
    if(!mark&&a>=-153&&Math.abs(q.lane-starLights[i].lane)<=2.71){
       const ready=a>=-starEarly,charge=ss(-153,-17,a);
       const r=CALM?.786:1.669-.991*charge;
       const ink=ready?(a>=-23?0xffc731:0xfff2a8):0xffdbab;
       const right=crewV(Math.cos(p.yaw),0,-Math.sin(p.yaw));
       for(const d of [-1,1]){
          let prev;
          for(let j=0;j<=15;j++){
             const angle=(d<0?Math.PI:0)+(j/15-.5)*2.38;
             const pin=where.clone().addScaledVector(right,r*Math.cos(angle));
             pin.y+=r*Math.sin(angle);
             if(prev){
                const u=(.391+.609*charge);
                wickStitch(v,prev,pin,.058,.058,0x561d33,u);
                wickStitch(v,prev,pin,.033,.033,ink,u);
             }
             prev=pin;
          }
       }
       if(ready)shine.dot(where.x,where.y,where.z,4.127,ink,.551);
    }
    if(f>0&&end<1){
       const {x,y,z}=tail;
       const yaw=starAngle(q,Math.max(q.tick-18,0)).yaw;
       for(let j=0;j<3;j++){
          const length=(1.313+hash2(i,j)*1.437)*f;
          lines.line(x,y,z,x+Math.sin(yaw)*length,y+.204*Math.sin(t*3.644+j),z+Math.cos(yaw)*length,
             .027,.005,j?0xffde7b:tint,.805*(1-end),0);
       }
    }
 }
}
function starLampHome(i){
 const post=guardiansHome[1];
 return crewV(post.x+(i%2?1:-1)*(1.775+(i>>1)*.942),post.y+4.13+(i>>1)*1.895,post.z+2.163*!!(i>>1));
}
