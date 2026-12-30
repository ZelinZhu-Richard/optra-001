/* Sable's clock is inlaid into the existing grass. The three ropes
   reach the same baskets that Blackfin lit in the previous crossing. */
let sableArt=null;
const sableTone=[0xff7657,0x57ffe8,0xffba46];
function sableBronze(i){
 const a=new Sheet(false).at(0,0,0);
 const brass=0xffb337,light=0xffefaa,dark=0x361936,ink=[0xb92032,0x08657b,0xd0430b][i];
 const r=[[.093,.037],[.289,-.124],[.319,-.377],[.583,-.539],[.709,-1.11],
    [.963,-1.442],[.992,-1.566],[.839,-1.624],[.794,-1.539],[.481,-.877]];
 for(let j=1;j<r.length;j++){
    const [x,y]=r[j-1],[u,v]=r[j];
    const [c,d]=j===4?[ink,sableTone[i]]:j>7?[dark,ink]:j===6?[light,brass]:[brass,0xdb7119];
    a.ring(12,x,y,u,v,c,d,.077);
 }
 a.disc(12,.49,-.876,dark);
 a.ring(8,.201,-1.603,.116,-1.892,ink,brass);
 a.ring(8,.101,-1.917,.24,-1.856,ink,sableTone[i]);
 a.ring(8,.24,-1.856,.177,-1.627,sableTone[i],light);
 for(let j=0;j<8;j++){
    const u=TAU*j/8;
    a.at(.692*Math.sin(u),-.894,.692*Math.cos(u),u,.218);
    a.quad([0,.213,.022],[.117,0,.022],[0,-.178,.022],[-.117,0,.022],brass);
 }
 a.at(0,0,0);
 for(const d of [-1,1]){
    const p=(x,y,z=0)=>[d*x,y,z];
    a.tri(p(.133,-.224),p(1.365,.192,-.149),p(.847,-.364,.181),ink);
    a.tri(p(.133,-.224),p(.847,-.364,.181),p(.213,-.51),sableTone[i]);
    a.tri(p(1.365,.192,-.149),p(.847,-.364,.181),p(1.163,-.212),brass);
    a.tri(p(.847,-.364,.181),p(1.163,-.212),p(1.04,-1.141,-.128),ink);
 }
 return a;
}
function sableDial(){
 const a=new Sheet(false).at(0,0,0);
 const blue=0x122d47,brass=0xfdb64a,lime=0xfff1b5,teal=0x128984;
 a.disc(48,1.738,.038,blue);
 a.ring(48,1.738,.042,1.691,.042,brass);
 a.ring(48,1.574,.044,1.558,.044,teal);
 a.ring(48,1.106,.046,1.068,.046,brass);
 a.ring(24,.714,.047,.635,.047,teal);
 for(let j=0;j<48;j++){
    a.at(0,0,0,j*TAU/48);
    const hour=j%4===0;
    a.box(0,.056,hour?1.394:1.446,hour?.074:.026,.019,hour?.352:.107,hour?lime:brass);
    if(hour)a.tri([-.079,.056,1.06],[.079,.056,1.06],[0,.056,.74],brass);
 }
 for(let i=0;i<3;i++){
    const b=sableBells[i],rad=Math.atan2(b.u,b.v);
    a.at(0,0,0,rad);
    for(let j=0;j<6;j++){
       const d=2.067+j*.374;
       a.tri([-.121,.053,d],[.121,.053,d],[0,.056,d+.169],i===1?teal:0xdd6810);
    }
 }
 return a;
}
function sableBuild(){
 const root=branch(scene),lines=chaseInk(root,33,2398),shine=chaseGlows(root,34,176);
 const dial=flatModel(sableDial(),root);
 dial.position.set(-112,groundAt(-112,324),324);
 const units=sableBells.map((b,i)=>{
    const bronze=flatModel(sableBronze(i),root);
    bronze.position.set(b.x+b.u*1.729,b.y+4.319,b.z+b.v*1.728-.71);
    const ring=[];
    for(let j=0;j<=56;j++){
       const a=j*TAU/56;
       ring.push(sableHere(b.x+1.742*Math.sin(a),b.z+1.742*Math.cos(a)));
    }
    const seal=flatModel(sablePlate(b,i),root);
    return {bronze,ring,seal};
 });
 // The two skeletons share the hero's garment geometry. Only their
 // own joints and ghost uniforms move, never the live courier's pose.
 const doubles=[0x65ffe5,0xff9e6b].map(tone=>{
    const r=crewHillRig(true,tone),j={},actor=branch(root);
    actor.add(r.mesh);r.mesh.renderOrder=28;
    for(const key of ['torso','bag','head','aL','aR','lL','lR','eL','eR','kL','kR']){
       j[key]=new THREE.Object3D();j[key].position.copy(TK.j[key].position);
    }
    return {r,j,actor,tone};
 });
 const hem=Array.from({length:49},(_,i)=>{
    const x=-122.624+21.248*i/48;
    return sableHere(x,sableHem(x));
 });
 return {root,lines,shine,dial,units,doubles,hem,hands:[null,null,null]};
}
function sableDouble(v,s,a,index,t,calm){
 const {r,j,actor,tone}=v.doubles[index];
 const n=s.reel&&!s.misstep&&a===s.track?a.frames.length-1:s.take;
 const p=sableAt(a,n),held=n>=a.frames.length-1;
 const fade=ss(1.171,.017,s.sail*STEP);
 const apart=ss(.18,1.438,Math.hypot(p.x-P.x,p.y-P.y,p.z-P.z));
 actor.visible=apart*fade>.009;
 if(!actor.visible)return;
 actor.position.set(p.x,p.y,p.z);actor.rotation.y=p.yaw;
 const pace=held?0:sat(p.speed/6),air=p.state!=='ground';
 const stride=Math.sin(p.stride)*pace,down=Math.cos(p.stride)*pace;
 const tug=held?(calm?.75:ss(-1,.35,Math.sin(4.317*t+index))):0;
 const reach=held?.35+tug*.65:0;
 r.mesh.position.set(0,.764+.051*Math.abs(down)-.159*tug,0);
 r.mesh.rotation.set(air?-.218:-.146*pace+.09*reach,0,.057*stride);
 r.show.set(.784*apart*fade,0,.37,1);
 j.torso.rotation.set(-.034*pace,-.186*stride,.067*tug);
 j.head.rotation.set(held?.637:air?.228:.13,.127*stride,.079*reach);
 for(const d of [-1,1]){
    const k=d===-1?'L':'R',front=stride*d;
    j['l'+k].rotation.set(air?(d<0?.942:.186):-.854*front+.188*tug,0,d*(.051+tug*.114));
    j['k'+k].rotation.x=air?(d<0?-1.654:-.73):-.831*Math.max(0,down*d)-.421*tug;
    j['a'+k].rotation.set(held?1.128+.516*reach:.711*front,0,d*(air?1.32:.156+.25*reach));
    j['e'+k].rotation.x=held?.42+.797*tug:.32+.463*pace;
 }
 crewHillPose(r,j,t,pace,.42*pace);
 if(held){
    const age=s.reel&&s.track===a?s.time-a.stamp:s.take-a.frames.length+1;
    sableGrip(v,s,a.i,r,age,1,calm);
 }
 const c=v.lines,w=v.shine;
 w.dot(p.x,p.y+1.147,p.z,3.186,tone,.467*fade*apart);
 const u=Math.min(n,a.frames.length-1);
 let old=p;
 for(let i=0;i<28;i++){
    const before=sableAt(a,u-2*(i+1));
    c.line(old.x,old.y+.426,old.z,before.x,before.y+.431,before.z,
       .083,.024,tone,ss(28,0,i)*.852*fade);
    old=before;
 }
 if(held)c.star(p.x,p.y+2.312,p.z,.094,.341,tone,.943*fade,t*.72);
}
function sableChimes(v,s,t,calm){
 const c=v.lines,w=v.shine,fade=ss(1.321,.076,s.sail*STEP);
 v.dial.visible=fade>.01;
 if(v.dial.visible)for(let j=1;j<v.hem.length;j++){
    const p=v.hem[j-1],b=v.hem[j],a=fade*(.35+.58*ss(325.178,328,P.z));
    c.line(p.x,p.y+.39,p.z,b.x,b.y+.39,b.z,.032,.038,0xff5723,a);
    if(j%3===0)c.star(b.x,b.y+.394,b.z,.067,.213,0xffffc3,a,0);
 }
 if(v.dial.visible&&!calm){
    const a=s.take*STEP*TAU/10;
    c.line(-112,12.09,324,-112+1.34*Math.sin(a),12.09,324-1.34*Math.cos(a),.07,.018,0xff5025,1);
 }
 for(let i=0;i<3;i++){
    const b=sableBells[i],u=v.units[i],home=sableBasket(ferryPorts[i],i,s,calm);
    const lit=s.lit&b.bit,near=s.near===i,high=!!(s.sparks&b.bit);
    const rung=s.echo&b.bit||s.finish||s.reel&&!s.misstep&&s.last===i;
    const tone=high?0xffcd42:lit?0x5dfbff:sableTone[i],hot=lit||near;
    const swing=calm?0:rung?.253*Math.sin(t*9.012+i):.083*Math.sin(t*1.76+i);
    const h=u.bronze.position;
    u.bronze.rotation.set(-.09+swing*.581,swing*.37,swing);
    w.dot(h.x,h.y-1.38,h.z,hot?5.42:3.52,tone,hot?.72:.41);
    const tie=calm?+!s.finish:ss(.967,.226,s.finish*STEP);
    if(tie)c.line(h.x,h.y-.21,h.z,home.x,home.y-2,home.z,.031,.069,0xf7c56a,.978*tie);
    const grip=v.hands[i],x=grip?.x??b.x,height=grip?.y??b.y+1.49,z=grip?.z??b.z;
    c.line(x,height,z,h.x+1.736*swing,h.y-1.738,h.z,.033,.059,0x5a1d31,.992);
    c.line(x,height+.046,z+.047,h.x+1.736*swing,h.y-1.714,h.z+.049,.016,.033,0xffdb67,.993);
    if(grip){
       c.line(x,height,z,x,height-.355,z,.045,.078,0xd63920,.98);
       w.dot(x,height,z,1.256,0xffbd38,.613);
    }else c.circle(x,height,z,.176,.04,0xffcb4b,.91,0,TAU,14);
    if(!fade)continue;
    const col=near?0xe1ffff:tone;
    for(let k=1;k<u.ring.length;k++){
       const a=u.ring[k-1],p=u.ring[k],l=.106;
       c.line(a.x,a.y+l,a.z,p.x,p.y+l,p.z,.123,.123,0x132d47,.86*fade);
       c.line(a.x,a.y+l+.024,a.z,p.x,p.y+l+.024,p.z,.072,.072,col,fade);
       if(k%4===0){
          const dy=(near?.753:rung?1.587:.262)*(.85+.221*Math.sin(t*4.66+k*.32));
          c.line(p.x,p.y+l,p.z,p.x,p.y+l+dy,p.z,.074,.023,col,fade,0);
          w.dot(p.x,p.y+.18,p.z,.983,col,.46*fade);
       }
    }
    if(!lit&&!high){
       const {x,y,z}=b.spark,dy=y+2.04+.134*Math.sin(t*2.671+i);
       c.line(x,y+.068,z,x,dy-.114,z,.076,.026,0xffad32,.113,.84);
       c.star(x,dy,z,.297,.796,0x76342c,fade,.32*Math.sin(t*1.862));
       c.star(x,dy,z+.023,.218,.687,0xffda47,fade,.32*Math.sin(t*1.862));
       c.star(x,dy,z+.043,.092,.38,0xffffde,fade,.32*Math.sin(t*1.862));
       w.dot(x,dy,z,2.692,0xff9623,.653*fade);
    }else if(high){
       const x=lit?h.x:P.x,y=lit?h.y+.31:P.y+2.417,z=lit?h.z:P.z;
       c.star(x,y,z,.142,.561,0xffe564,fade,t*1.713);
       w.dot(x,y,z,2.42,0xff9723,.623*fade);
    }
 }
}
function sableDraw(){
 if(sableArt)sableArt.root.visible=false;
 const q=unsent.crossing,s=q?.isle;
 if(!s||wingGlass.active||!['play','pause','photo'].includes(mode))return;
 const v=sableArt??=sableBuild(),t=q.calm?0:s.time*STEP;
 v.root.visible=true;v.lines.clear();v.shine.clear();v.hands.fill(null);
 for(let i=0;i<2;i++){
    const a=s.traces[i];
    if(a)sableDouble(v,s,a,i,t,q.calm);
    else v.doubles[i].actor.visible=false;
 }
 const held=s.near>=0?s.near:s.lit===7||s.reel&&!s.misstep?s.last:-1;
 if(held>=0&&P.state==='ground'&&!s.sail){
    const age=s.near>=0?-1:s.time-s.pull;
    const reach=q.calm?1:Math.max(ss(0,26,s.time-s.reach),ss(0,13,age));
    if(hillRig?.mesh.visible)sableGrip(v,s,held,hillRig,age,reach,q.calm);
    else if(hillClassic)sablePaperGrip(v,held,age,reach);
 }
 sableChimes(v,s,t,q.calm);
 sableSkyBirds(v,s,t,q.calm);
 v.lines.finish();v.shine.finish();
}

function sablePlate(b,i){
 const sh=new Sheet(false),h=0x182f46,rim=sableTone[i];
 const point=(j,r,dy=.041)=>{
    const a=j*TAU/48;
    const x=b.x+r*Math.sin(a),z=b.z+r*Math.cos(a);
    return [x,groundAt(x,z)+dy,z];
 };
 // Sample outwards as well as around the edge. One lip lies on
 // a rise and another follows the dip on the way down to the sea.
 const radii=[.331,.564,.778,.901,1.16,1.288,1.54,1.678,1.773];
 for(let j=0;j<48;j++){
    const face=j%2?0x173044:0x132942;
    const cols=[rim,face,h,0xffba47,h,h,rim,face,0x361734];
    for(let k=0;k<radii.length;k++){
       const r=radii[k],u=radii[k-1]||0;
       if(!u)sh.tri(point(j,0),point(j,r),point(j+1,r),cols[k]);
       else sh.quad(point(j,u),point(j,r),point(j+1,r),point(j+1,u),cols[k]);
    }
    if(j%4===0)sh.tri(point(j-1,1.572,.087),point(j+1,1.572,.087),point(j,1.069,.111),0xffedac);
 }
 for(let j=0;j<9;j++){
    const spot=(d,v)=>{
       const x=b.x-b.u*d-b.v*v,z=b.z-b.v*d+b.u*v;
       return [x,groundAt(x,z)+.069,z];
    };
    const d=2.16+j*.411;
    for(const k of [-1,1]){
       sh.quad(spot(d,.048*k),spot(d+.264,.516*k),spot(d+.361,.507*k),spot(d+.123,0),h);
       sh.tri(spot(d,.018*k),spot(d+.263,.51*k),spot(d+.187,0),j%2?0xffc346:rim);
    }
 }
 return sh;
}

function sableGrip(v,s,i,r,age,reach,calm){
 // One hand over the other. Draw the free end of the rope *from*
 // the palm, including the breathing and crouch of each skeleton.
 const pull=calm?+(age>=0):Math.max(ss(0,18,age)*ss(101,19,age),ss(0,23,s.finish)*ss(117,33,s.finish));
 r.j.neck.rotation.x+=reach*(.493-.57*pull);
 for(const d of [-1,1]){
    const hand=crewV(.096+d*.026,.675+d*.078-.46*pull,-.379+.127*pull);
    const pole=crewV(.363*d,-.14,.08);
    crewHillReach(r,d,hand,reach,pole,d*.42);
 }
 if(reach>.064)v.hands[i]=r.j.hand1.getWorldPosition(crewV());
}
function sablePaperGrip(v,i,age,reach){
 const pull=ss(0,17,age)*ss(114,29,age);
 for(const k of ['L','R']){
    const j=TK.j,u=j['a'+k],elbow=j['e'+k];
    u.rotation.x=lerp(u.rotation.x,1.832-.993*pull,reach);
    elbow.rotation.x=lerp(elbow.rotation.x,.493,reach);
 }
 if(reach>.064)v.hands[i]=TK.j.eR.localToWorld(crewV(0,-.255,0));
}
