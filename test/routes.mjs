import {Bot,light} from './bot.mjs';
const hyp=Math.hypot;const ang=P=>(Math.atan2(P.z+45,P.x)*57.2958+360)%360;
export const R={};
// wait until surfaces near (x,z) are dry enough
export const dry=(b,x,z,lim=.3)=>{const t0=b.W.clock;while((b.W.wetAt(x,z)>lim||b.W.SKY.rain>.02||b.W.SKY.cloud>.15||b.P.wet>.3)&&b.W.clock-t0<220)b.idle(.5);if(b.W.clock-t0>1)b.say('waited '+(b.W.clock-t0).toFixed(0)+'s for dry');};
const climbDry=(b,y,o)=>{dry(b,b.P.x+(( (o?.x??0)-b.P.x)/hyp((o?.x??0)-b.P.x,(o?.z??-45)-b.P.z))*4,b.P.z+(((o?.z??-45)-b.P.z)/hyp((o?.x??0)-b.P.x,(o?.z??-45)-b.P.z))*4);b.rest(1);return b.climb(y,o);};
// go round on the terrace: helper to follow the ring at radius r from angle a to b (deg)
const ring=(b,r,a0,a1,o)=>{const n=Math.ceil(Math.abs(a1-a0)/9);for(let i=1;i<=n;i++){const q=b.W.pol(a0+(a1-a0)*i/n,typeof r==='function'?r(a0+(a1-a0)*i/n):r);if(!b.go(q[0],q[1],o))return false;}return true;};
// three letters first, for a longer strip, then straight up the south face
R.climb=day=>{const b=new Bot(day),{W,P}=b;b.name='climb';const has=id=>b.S.found.includes(id);b.go(7,172);
  b.path([[-20,150],[-34,110],[-44,92]]);b.go(-46.4,81,{tol:.7});dry(b,-52,79,.35);b.face(-58,79);b.IN.pitch=0;b.use();b.tick(20);b.face(-58,79);b.use();const ringP=W.PLANTS.filter(p=>p.kind==='thicket').slice(0,14);for(let i=0;i<50;i++){b.idle(.5);const near=ringP.filter(p=>p.x>-54);if(near.some(p=>p.gone)&&!ringP.some(p=>p.burning)&&!W.active().some(i=>W.cFire[i]>0&&hyp(((i%W.N)+.5)*W.CELL-W.HALF+58,((i/W.N|0)+.5)*W.CELL-W.HALF-79)<16))break;if(P.burning>0||W.cHot[W.cellOf(P.x,P.z)]>.1){b.go(-36,86,{time:3});}}
  b.go(-47,81);b.go(-58,79,{time:25,until:()=>has('thicket')});b.say('letter 1 '+has('thicket'));
  b.path([[-20,96],[20,120],[56,116]]);b.path(W.LOWPATH.slice(3));gutter(b);b.path([[105,71],[116,82]]);b.say('dog-ear, matches '+P.matches);const D=W.DOGEAR;b.go(D.x-4.5,D.z-4,{tol:1});
  for(let k=0;k<7&&!W.ROPES[0].cut;k++){dry(b,P.x,P.z,1);b.face(D.x,D.z);b.use();b.tick(16);const p=W.THINGS.find(t=>t.letter),d=b.dist(D.x,D.z),h=(p?p.y:24)-P.y;b.face(D.x,D.z);b.IN.pitch=Math.atan2(h,d)+.12+(k%5)*.06;b.use();b.idle(2.5);if(P.matches<1)b.go(116,82),b.go(D.x-4.5,D.z-4,{tol:1});}
  b.idle(2);const L=W.LETTERS.find(l=>l.id==='parcel');b.go(L.x,L.z,{time:14,until:()=>has('parcel')});b.say('letter 2 '+has('parcel'));
  b.path([...W.MIDPATH.slice(2,6),[136,-52],[124,-58]]);b.go(116,-50);b.go(107,-45);b.go(97.5,-45,{tol:.4,time:16,until:()=>has('falls')});b.say('letter 3 '+has('falls')+' strip '+P.max);b.go(110,-45);b.go(122,-56);
  b.path([[136,-52],[150,-20],[151,4],[142,34],[124,58],[105,71],[93.5,78.4]]);gutter(b,true);b.path([[60,106],[30,72],[-3,36]]);b.say('foot of the Spine');
  if(!climbDry(b,32.5,{x:-3,z:-45}))return b;b.say('ledge 1');b.go(-3,24);if(!climbDry(b,58.5,{x:-3,z:-45}))return b;b.say('ledge 2');b.go(-3,9);if(!climbDry(b,83,{x:-3,z:-45}))return b;b.say('margin');
  b.go(4,-4.5);b.go(-1,-7);const T=W.TABS.find(t=>t[1]===95);b.go(T[0],T[2]+7,{tol:.8});if(!climbDry(b,94.6,{x:T[0],z:-45}))return b;b.say('tab');b.rest(1);if(!climbDry(b,103,{x:T[0]-3,z:-45}))return b;b.say('ledge 4');b.rest(1);if(!climbDry(b,117,{x:0,z:-45}))return b;b.say('summit');b.ok=light(b);b.say('LAMP '+b.ok);return b;};
export const gutter=(b,back)=>{const {W,P}=b;let A=W.LOWPATH.at(-1),B=W.MIDPATH[0];if(back)[A,B]=[B,A];const L=hyp(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L;b.rest();b.go(A[0]+ux*.6,A[1]+uz*.6,{tol:.6});b.face(B[0]+ux*8,B[1]+uz*8);b.IN.y=1;b.IN.sprint=true;let j=false;for(let i=0;i<700;i++){b.tick(1);const s=(P.x-A[0])*ux+(P.z-A[1])*uz;if(!j&&s>(back?4.7:6)){b.jump();j=true;}if(j&&P.state==='ground')break;}b.IN.sprint=false;b.IN.y=0;b.say('over the Gutter');};
// steer the open letter: stay in rising air until high enough, then make for the target
const ride=(b,{tx,tz,up,time=60,useWind=false})=>{const {W,P}=b,o={};let t0=b.S.t,peak=P.y,go=false;b.IN.pitch=0;
  while(b.S.t-t0<time){ if((P.state==='ground'||P.state==='climb'||P.state==='swim')&&b.S.t-t0>1)break; if(P.state==='air'&&P.vy<1.5&&P.airT>.12)b.IN.jump=1; peak=Math.max(peak,P.y);
    if(P.y>up)go=true; W.airAt(P.x,P.y+1.4,P.z,o); const lift=o.hot+(useWind?o.lift:0);
    if(!go){ let best=-1e9,bk=-1; const T=1.3; for(let k=-1;k<16;k++){const a=k/16*6.2832,ax=k<0?0:Math.cos(a)*8.6,az=k<0?0:Math.sin(a)*8.6,vx=P.vx+(ax+o.x-P.vx)*.75,vz=P.vz+(az+o.z-P.vz)*.75,q={};let v=0;for(const f of [.5,1]){const x=P.x+vx*T*f,z=P.z+vz*T*f,y=P.y+Math.max(0,P.vy)*T*f+1.4;if(W.groundAt(x,z)>y-1)v-=6;W.airAt(x,y,z,q);v+=q.hot+(useWind?q.lift:q.lift*.3);}if(k<0)v+=.4;if(v>best){best=v;bk=k;}}
      if(best<2.4&&P.y>b._base+14)go=true; if(bk<0)b.IN.y=0;else{const a=bk/16*6.2832;b.IN.cam=Math.atan2(-Math.cos(a),-Math.sin(a));b.IN.y=1;} }
    else{
      b.face(tx,tz);b.IN.y=1;
      // On the high flue, point the charged letter through the headwind.
      // Stop accelerating early enough to slow at the lip.
      b.IN.sprint=up>85&&b.dist(tx,tz)>12&&P.bank>.045;
      // In a steady tailwind hovering over the safe terrace, fold to land.
      if(up>85&&P.state==='glide'&&b.dist(tx,tz)<3.41&&W.groundAt(P.x,P.z)>82.5&&Math.hypot(P.vx,P.vz)<5.4){
         b.IN.y=0;b.IN.drop=1;b.tick(2);
         for(let q=0;q<120&&P.state==='air';q++){
            if(P.vy<-14.5&&P.y-W.groundAt(P.x,P.z)>1.06)b.IN.jump=1;
            b.tick(4);
         }
         if(P.state!=='glide')break;
      }
    }
    b.tick(6);} b.IN.y=0;b.IN.sprint=false;return peak;};
R._ride=ride;
const burnAndRide=(b,{fire,stand,target,up})=>{const {W,P}=b,o={};dry(b,fire[0],fire[1],.25);{const sx=fire[0]+W.SKY.dx*10,sz=fire[1]+W.SKY.dz*10,g=W.groundAt(sx,sz);if(Math.abs(g-W.groundAt(fire[0],fire[1]))<3.5&&W.slopeAt(sx,sz)>.8)stand=[sx,sz];}b.go(stand[0],stand[1],{tol:1});b.rest(1);b._base=P.y;
  const lit=()=>W.active().some(i=>W.cFire[i]>.3&&hyp(((i%W.N)+.5)*W.CELL-W.HALF-fire[0],((i/W.N|0)+.5)*W.CELL-W.HALF-fire[1])<14);
  for(let k=0;k<4&&!lit();k++){ if(P.matches<=0&&P.match<=0){b.say('no matches');return false;} b.face(fire[0],fire[1]);b.IN.pitch=.05;if(P.match<=0)b.use();b.tick(16);b.face(fire[0],fire[1]);b.use();const t=b.S.t;while(b.S.t-t<5&&!lit())b.tick(12); }
  if(!lit()){b.say('did not catch');return false;} const t0=b.S.t;b.say('fire going');
  while(b.S.t-t0<45){ let best=6.5,bx=0,bz=0;const cells=(x,z)=>W.cFire[W.cellOf(x,z)];
    for(let k=0;k<20;k++)for(const d of [0,2,4,6,8,11,14]){const a=k/20*6.2832,x=P.x+Math.cos(a)*d,z=P.z+Math.sin(a)*d,g=W.groundAt(x,z);if(Math.abs(g-P.y)>3||W.slopeAt(x,z)<.7||cells(x,z)>.25)continue;let ok=true;for(let f=.2;f<1;f+=.2)if(cells(P.x+(x-P.x)*f,P.z+(z-P.z)*f)>.35)ok=false;if(!ok)continue;W.airAt(x,g+3,z,o);const v=Math.min(o.hot,12)-d*.13;if(v>best){best=v;bx=x;bz=z;}}
    if(best>6.5){ b.go(bx,bz,{tol:.8,sprint:true,time:4}); W.airAt(P.x,P.y+2.6,P.z,o); if(o.hot>6){ b.IN.y=0;b.jump();b.tick(24);b.IN.jump=1;b.tick(2);const pk=ride(b,{tx:target[0],tz:target[1],up});b.say('rode to '+pk.toFixed(0)+(P.burning>0?' ON FIRE':''));if(P.state==='climb'){const y=P.y;b.climb(b._base+12,{time:16});b.say('scrambled '+(P.y-y).toFixed(1)+'m');}if(pk>b._base+8)return true; } }
    let nd=9,nx=0,nz=0;const ci=W.cellOf(P.x,P.z);for(let q=-2;q<=2;q++)for(let p=-2;p<=2;p++){const i=ci+q*W.N+p;if(W.cFire[i]>.05){const x=((i%W.N)+.5)*W.CELL-W.HALF,z=((i/W.N|0)+.5)*W.CELL-W.HALF,d=hyp(x-P.x,z-P.z);if(d<nd){nd=d;nx=x;nz=z;}}}
    if(nd<4.2){b.face(P.x*2-nx,P.z*2-nz);b.IN.y=1;b.tick(12);b.IN.y=0;}else b.tick(12); }
  b.say('no ride');return false;};
R.spills=day=>{const b=new Bot(day),{W,P}=b;b.name='spills';b.go(7,172);b.path([[-30,150],[-64,140],[-128,70],[-130,20],[-126,-10],[-124,-34]]);b.say('west matchbook '+P.matches);
  for(let k=0;k<9&&b.S.t<900;k++){ // whichever terrace I am on, burn it and ride up; if I fall, wait for grass and dry walls and go again
    if(P.y>78)break; const y0=P.y; if(P.matches<1||(P.y<24&&P.matches<3)){ if(P.y<24)b.go(-124,-34);else if(P.y>56){b.path([W.pol(196,76)]);}else {b.go(-79,-80);} b.say('matches '+P.matches); }
    if(P.y<24){b.go(-124,-34);burnAndRide(b,{fire:[-123,-46],stand:[-124,-34],target:W.pol(180,97),up:41});}
    else if(P.y<56){const q=W.pol(k%2?172:184,100);b.go(q[0],q[1]);if(P.y<30)continue;burnAndRide(b,{fire:W.pol(k%2?182:174,97),stand:q,target:W.pol(180,74),up:67});}
    else break;
    if(P.y<y0+6){b.say('try again');b.idle(4);if(k>1)b.idle(60);} }
  if(P.y>56){b.say('second terrace');return finish(b);}return b;};
// from wherever the ride ended, walk on up the ledges
export const gate=b=>{const {W,P}=b,T=()=>W.PLANTS.filter(p=>p.kind==='thicket'&&hyp(p.x-W.GATE.x,p.z-W.GATE.z)<4);const q=W.pol(332,92.6);b.go(q[0],q[1],{tol:.8});for(let k=0;k<5&&!T().every(p=>p.gone);k++){dry(b,P.x,P.z,2);b.face(W.GATE.x,W.GATE.z);b.use();b.tick(14);b.face(W.GATE.x,W.GATE.z);b.IN.pitch=-.05;b.use();for(let i=0;i<26&&!T().every(p=>p.gone);i++)b.idle(.5);}b.idle(3);b.say('gate '+T().map(p=>p.gone).join());};
export const flueJump=b=>{const {W,P}=b;b.go(W.HIGHPATH[17][0]-1,W.HIGHPATH[17][1]);b.rest();b.face(-30,-94.7);b.IN.y=1;b.IN.sprint=true;let j=false;for(let i=0;i<900;i++){b.tick(1);if(!j&&P.x<-1&&P.state==='ground'){b.jump();j=true;}if(j&&P.state==='ground')break;}b.IN.sprint=false;b.IN.y=0;b.say('over the Flue');};
const finish=b=>{const {W,P}=b;b.IN.x=b.IN.y=0;for(let i=0;i<20&&P.state!=='ground';i++){if(P.state==='climb')b.IN.drop=1;b.tick(60);}b.rest(1);b.say('walking on from');
  if(P.y<=56&&P.y>28){ // terrace at 34 m: round to the north-east ramp
    let a0=ang(P); if(a0<200)a0+=360; const tgt=a0>560?651:a0>288?a0-360>290?291:291:291; const rr=a=>{const q=((a%360)+360)%360;return (W.ringAt(W.TIERS[0].r,q/57.2958)+W.ringAt(W.TIERS[1].r,q/57.2958))/2;}; const from=ang(P); let to=291; if(from<60)to=-69; if(!ring(b,rr,from,to))return b; if(P.matches<1)b.say('no matches for the gate'); if(!b.path(W.HIGHPATH.slice(6,10)))return b; gate(b); if(!b.path(W.HIGHPATH.slice(11,17)))return b; flueJump(b); if(P.y<58)return b; if(!b.path(W.HIGHPATH.slice(18,27)))return b; }
  if(P.y<80&&P.y>56){ // terrace at 60 m: round by the west to where the ramp starts
    const a0=ang(P); if(a0>205&&a0<262){} else if(a0>262&&a0<=360||a0<40){ /* tarn side: north ledge and over the Flue */ if(!b.path(W.HIGHPATH.slice(14,17)))return b; flueJump(b); if(P.y<58)return b; } else { // Pass the cottages on the outside if the updraft set us down
    // right at the lip. Otherwise take the inside lane by the rock.
    let a=a0;
    if(hyp(P.x,P.z+45)>79&&a>175&&a<188){
      if(!b.path([W.pol(183,82.9),W.pol(188.7,82.1),W.pol(189.5,74)],{tol:.56}))return b;
      a=189.5;
    }
    const rr=q=>q<147?57:q<156?59:q<161?61.7:q<165?64.7:q<170?67.7:q<173?69.91:q<175?70.74+(q-173)*1.03:q<184?72.88:q<193?73.2:71;
    const n=Math.ceil(Math.abs(209-a)/3.6);
    for(let i=1;i<=n;i++){
      const q=a+(209-a)*i/n;
      if(!b.go(...W.pol(q,rr(q)),{tol:.75}))return b;
    } } b.go(...W.pol(210,70.5));if(!climbDry(b,67,{x:0,z:-45,time:25}))return b;b.say('on the ramp');if(!b.path(W.HIGHPATH.slice(22,27)))return b;b.say('margin'); }
  if(P.y>80&&P.y<100){const a0=ang(P); if(a0>118){if(!ring(b,40.5,a0,112))return b;} }
  // An offshore gust can deposit the courier on the west lip of the
  // fourth terrace. The nearest hairpin is across open air. Climb the
  // short radial face instead of walking off this narrow ledge.
  if(P.y>101&&P.y<107&&P.x<-19&&P.z<-46&&hyp(P.x,P.z+45)<31){
    if(climbDry(b,117,{x:0,z:-45,time:21}))b.say('from west lip');
  }
  let best=0,bd=1e9;W.HIGHPATH.forEach((p,i)=>{if(i>=27){const d=hyp(p[0]-P.x,p[1]-P.z)+Math.abs(p[2]-P.y)*2;if(d<bd){bd=d;best=i;}}});b.path(W.HIGHPATH.slice(best));b.say('summit');if(P.matches<1){b.go(21,-61.5);}b.ok=light(b);b.say('LAMP '+b.ok);return b;};
R.flue=day=>{const b=new Bot(day),{W,P}=b;b.name='flue';b.go(7,172);b.path([[-30,150],[-64,140],[-128,70],[-140,10],[-138,-60],[-112,-116],[-60,-122],[-12,-138],[-8,-128]]);b.say('flue matchbook '+P.matches);
  if(!burnAndRide(b,{fire:[-4,-104],stand:[-4,-115],target:[-4,-82],up:95}))return b;b.say('after flue');if(P.y<80)return b;return finish(b);};
// 5. wind: get onto the first ledge on the windward side, step off, and let the slope lift the letter
R.kite=day=>{const b=new Bot(day),{W,P}=b;b.name='kite';b.go(7,172);const o={};b.path([[2,140],[2,100],[0,60],[-3,36]]);b.say('foot, wind heading '+(W.SKY.a*57.3|0)+' u '+W.SKY.u.toFixed(1));
  if(!climbDry(b,32.5,{x:-3,z:-45}))return b;b.say('ledge 1');b.rest(1);b._base=P.y;
  b.go(-3,29.5,{tol:.5});b.face(-3,60);b.IN.y=1;b.tick(30);b.jump();b.tick(30);b.IN.jump=1;b.tick(2);b.IN.y=0;
  const pk=ride(b,{tx:0,tz:-45,up:122,useWind:true,time:120});b.say('soared to '+pk.toFixed(0));if(P.state==='climb'){b.climb(P.y+2,{time:30});b.say('scrambled');}
  if(P.y>112){b.say('summit by wind');b.ok=light(b);b.say('LAMP '+b.ok);return b;} if(P.y>56)return finish(b);return b;};
// 6. lantern: take the one on the upwind side
R.lantern=day=>{const b=new Bot(day),{W,P}=b;b.name='lantern';b.go(7,172);
  let best=null,bv=-9;W.RACKS.forEach((r,i)=>{const dx=0-r[0],dz=-45-r[1],l=hyp(dx,dz),v=(dx*W.SKY.dx+dz*W.SKY.dz)/l;if(v>bv){bv=v;best=i;}});const r=W.RACKS[best];b.say('rack '+best+' downwind-ness '+bv.toFixed(2));
  const west=[[-30,150],[-64,140],[-128,70],[-134,0]],way={0:[[2,140],[14,100],[16,70]],1:west,2:[...west,[-138,-60],[-112,-116],[-60,-122],[-14,-140],[14,-146]]}[best];
  if(best>=3){b.path(W.LOWPATH.slice(1));gutter(b);b.path([...W.MIDPATH.slice(1,9),[136,-72]]);if(best===4)return b;}else b.path(way);b.go(r[0],r[1],{tol:1.6});dry(b,r[0],r[1],.4);
  b.face(r[0],r[1]);b.IN.y=1;b.tick(20);b.IN.y=0;b.grab();b.say('carry '+(P.carry&&P.carry.kind));b.face(0,-45);b.use();b.tick(60);let pk=0;const t0=b.S.t;while(P.carry&&b.S.t-t0<60){{const side=Math.abs(P.z+45)<11&&P.x>80?1:0;b.face(side?P.x:0,side?-90:-45);const d=b.dist(0,-45);b.IN.y=side?1:P.y>W.groundAt(P.x+(0-P.x)/d*9,P.z+(-45-P.z)/d*9)+3?1:-.2;}b.tick(6);pk=Math.max(pk,P.y);}
  b.say('lantern spent, peak '+pk.toFixed(0));const t1=b.S.t;while(b.S.t-t1<40&&!(P.state==='ground'&&b.S.t-t1>1)&&P.state!=='climb'){if(P.state==='air'&&P.airT>.12)b.IN.jump=1;b.face(0,-45);b.IN.y=1;b.tick(6);}b.say('landed');if(P.state==='climb'){b.climb(P.y+3,{time:20});b.say('up');}
  if(P.y>112){b.ok=light(b);b.say('LAMP '+b.ok);}else if(P.y>30)return finish(b);return b;};
if(process.argv[1]?.endsWith('routes.mjs')){for(const n of (process.argv[2]||'climb,spills,flue').split(',')){const b=R[n](process.argv[3]||'2026-12-25');console.log('== '+n);console.log(b.log.join('\n'));console.log(b.W.LOG.join(','),JSON.stringify(b.S.up),b.S.regions.join(' > '));}}
