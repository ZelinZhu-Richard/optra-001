/* A paper boomerang. The outbound curve is planned once, with control
   points fixed in world space. The return seeks the *moving* hand. A
   timed recall can bank through the moving wax seal on the way back. */
const waxHeld=()=>wildEngaged()||wildAvailable()&&wildFreed()>0;
const waxHand=()=>wildPoint(P.x+.31*Math.cos(P.yaw)-.24*Math.sin(P.yaw),P.y+1.18,P.z-.31*Math.sin(P.yaw)-.24*Math.cos(P.yaw));
const waxReady=()=>waxHeld()&&P.stun<=0&&P.fade<=0&&!P.carry&&P.match<=0&&P.state!=='swim'&&P.state!=='climb'&&!trip.cut;
const waxDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const waxCanRecall=b=>b&&!b.back&&b.age>=b.span*.836;
const waxCanCatch=b=>b&&b.back&&!b.via.length&&!b.bank&&!b.caught&&waxDistance(b,waxHand())<5.3;
function waxSeek(a){
 const s=Math.sin(IN.cam),c=Math.cos(IN.cam),k=Math.sin(IN.pitch),v=Math.cos(IN.pitch);
 let target=null,best=-1;
 const seek=(p,priority)=>{
    const d=waxDistance(a,p);
    if(d<.81||d>29)return;
    const dot=((a.x-p.x)*s*v+(a.z-p.z)*c*v+(p.y-a.y)*k)/d;
    if(dot<.804||!clearLine(a.x,a.y,a.z,p.x,p.y,p.z))return;
    const score=dot-.006*d+priority;
    if(score>best){best=score;target=p;}
 };
 for(const p of LETTERS)if(!p.held&&!STAT.found.includes(p.id))seek(p,.26);
 if(P.matches<5)for(const [x,z] of MATCHBOOKS)seek(atLand(x,z,.69),0);
 return target;
}
function waxCurve(b,t){
 const a=1-t,h=a*a*a,i=3*a*a*t,j=3*a*t*t,k=t*t*t;
 const at=d=>b.path[0][d]*h+b.path[1][d]*i+b.path[2][d]*j+b.path[3][d]*k;
 return wildPoint(at('x'),at('y'),at('z'));
}
function waxCast(){
 if(!waxReady()||trip.waxTime>0)return false;
 const w=wildEngaged()?trip.wild:null,hand=waxHand();
 const target=w?waxKnot(w):waxSeek(hand);
 const aim=target?wildAim(hand,target):IN.cam+Math.PI,s=Math.sin(aim),c=Math.cos(aim);
 const side=IN.x>.1?-1:1;
 const d=target?wildNear(hand,target):23.6*Math.cos(IN.pitch);
 const rise=target?target.y-hand.y:23.6*Math.sin(IN.pitch);
 const around=w?clamp(3.4+d*.113,3.6,6.75):target?.97:.55;
 const width=around*side;
 const end=d+(w?4.61:target?.27:0);
 const arc=(x,y,z)=>wildPoint(hand.x+s*z+c*x,hand.y+y,hand.z+c*z-s*x);
 const path=[hand,arc(.89*width,1.07+.49*rise,.295*end),
   arc(1.44*width,1.27+rise,.972*end),arc(w?width*.594:0,rise+(w?.694:.17),end)];
 const span=clamp(.38+end*.027,.57,1.34);
 trip.wing={...hand,path,span,side,age:0,t:0,via:[],trail:[],bank:false,back:false,scored:false,
   charged:!!trip.waxCharge,caught:false,hot:false,glow:false,pick:'',combat:!!w,ink:0,route:0};
 trip.waxCharge=0;trip.waxFlash=0;
 onWild('cast',w,trip.wing);return true;
}
function waxRecall(b,auto=false){
 const w=b.combat&&wildEngaged()?trip.wild:null;
 b.hot=waxCanRecall(b)&&(!auto||!!w?.help);
 b.bank=!!w&&b.hot&&!b.via.length&&waxDistance(b,waxKnot(w))<12.65;
 b.back=true;b.ret=0;b.auto=auto;b.gentle=!!w?.help;
 b.cut=b.hot||!auto&&b.age>=b.span*.48;
 trip.waxGuard=b.hot?.258:.077;
 onWild(b.hot?'snap':'return',w,b);
}
function waxPerfect(){
 const w=wildEngaged()?trip.wild:null;
 trip.waxGuard=.363;trip.waxCharge=1;trip.waxFlash=0;trip.waxPulse=.48;
 if(w){
    w.perfect++;w.streak++;
    const mend=w.streak%3===0&&w.coat<(w.help?7:4);
    if(mend)w.coat++;
    wildCue(w,mend?'Mended a fold':'Perfect catch',.83);
 }else if(wildFreed()>=2&&trip.waxVault<=0&&(P.state==='glide'||P.state==='air')){
    // A caught blade is a foothold once per flight. No free ladder.
    P.vy=Math.max(P.vy,8.84);P.stam=Math.min(P.max,P.stam+PLEAT*.5);
    trip.waxVault=1;onWild('vault',null,waxHand());
 }
 onWild('catch',w,waxHand());
}
function waxInput(){
 const w=trip.wild;
 if(w?.phase==='meet'){w.age=w.span;return;}
 const b=trip.wing;
 if(!b){
    if(trip.waxFlash>0){waxPerfect();return;}
    waxCast();return;
 }
 if(b.back){
    if(waxCanCatch(b))b.caught=true;
 }else if(b.age>.123)waxRecall(b);
}
function waxTouch(b,a,c){
 const w=wildEngaged()?trip.wild:null;
 const dx=c.x-a.x,dy=c.y-a.y,dz=c.z-a.z,dd=dx*dx+dy*dy+dz*dz;
 const dist=q=>{
    const t=dd>0?sat(((q.x-a.x)*dx+(q.y-a.y)*dy+(q.z-a.z)*dz)/dd):0;
    return Math.hypot(a.x+dx*t-q.x,a.y+dy*t-q.y,a.z+dz*t-q.z);
 };
 if(w){
    for(const ray of w.rays)if(!ray.spent&&dist(ray)<(b.charged?2.11:1.24)){
       ray.spent=true;b.ink++;trip.waxGuard=.22;onWild('slice',w,ray);
    }
    if(b.combat&&b.back&&b.cut&&!b.scored&&dist(waxKnot(w))<(b.hot?1.24:.87)*w.den.size)wildCut(w,b,b.hot);
    return;
 }
 if(b.pick||b.combat||!waxHeld())return;
 const reach=(p,r)=>dist(p)<r&&clearLine(c.x,c.y,c.z,p.x,p.y,p.z);
 const letter=LETTERS.find(l=>!l.held&&!STAT.found.includes(l.id)&&reach(l,1.36));
 if(letter)b.pick=letter.id;
 else if(P.matches<5&&MATCHBOOKS.some(([x,z])=>reach(atLand(x,z,.72),1.37)))b.pick='+';
 if(b.pick)onWild('take',null,b);
}
function waxLand(b){
 const w=wildEngaged()?trip.wild:null;
 trip.wing=null;trip.waxFlash=.126;trip.waxTime=.253;
 if(b.caught)waxPerfect();
 else if(w&&b.combat&&!b.scored){
    w.miss++;
    wildCue(w,b.auto?'Recall on gold':b.hot?'Get closer':'Wait for gold',1.06);
 }
 if(!b.pick||!wildAvailable())return;
 if(b.pick==='+'){
    if(P.matches>=5)return;
    P.matches=5;hint('matches');sfx('pick');
 }else{
    const L=LETTERS.find(l=>l.id===b.pick);
    if(!L||L.held||STAT.found.includes(L.id))return;
    collectLetter(L);
 }
 journal.wild.fetched=wildCount(journal.wild.fetched+1);
 onWild('fetched',null,b);
}

// Splitting the segment at both paper faces prevents a swept blade from
// cutting anything on the line connecting two distant parts of the map.
// Keep the two entry coordinates, so even a moving hand can call it back.
function waxPage(b,a,c){
 const book=facingBook();
 if(!book?.far||b.route>=6)return false;
 for(let i=0;i<2;i++){
    const from=i?book.far:book.home,to=i?book.home:book.far;
    const hit=facingSweep(from,a.x,a.y,a.z,c.x,c.y,c.z,.15,.11);
    if(!hit)continue;
    const before=facingWorld(from,hit.u,hit.h,.004*hit.side);
    const after=facingWorld(to,-hit.u,hit.h,.004*hit.side);
    const out=facingArrival(hit,from,to,c);
    if(nearSurface(out.x,out.y,out.z,.105)||out.y<=groundAt(out.x,out.z))return false;
    waxTouch(b,a,before);waxTouch(b,after,out);
    b.path=b.path.map(p=>throughPage(from,to,p));
    b.via.push({before,after});b.route++;b.trail.length=0;
    Object.assign(b,out);onWild('page',null,b);return true;
 }
 return false;
}
function waxOut(b,dt){
 const t=sat(b.age/b.span),c=waxCurve(b,t);
 const floor=groundAt(c.x,c.z);
 c.y=Math.max(floor+.21,c.y);
 if(waxPage(b,b,c))return;
 const d=waxDistance(b,c);
 if(d>1e-5&&rayHit(b.x,b.y,b.z,(c.x-b.x)/d,(c.y-b.y)/d,(c.z-b.z)/d,d+.08)<d-.002){
    waxRecall(b,true);return;
 }
 waxTouch(b,b,c);
 Object.assign(b,c);
 if(!b.glow&&waxCanRecall(b)){b.glow=true;onWild('gold',trip.wild,b);}
 if(b.age>b.span+(b.combat?.5:.193))waxRecall(b,true);
}
function waxBack(b,dt){
 b.ret+=dt;
 const w=b.combat&&wildEngaged()?trip.wild:null;
 if(!w||b.ret>.62||b.scored)b.bank=false;
 const transit=b.via.at(-1);
 const target=transit?transit.after:b.bank?waxKnot(w):waxHand();
 const d=waxDistance(b,target),length=dt*(b.bank?33:b.hot?28:23);
 const k=d>length?length/d:1;
 const c=wildPoint(lerp(b.x,target.x,k),lerp(b.y,target.y,k),lerp(b.z,target.z,k));
 waxTouch(b,b,c);
 Object.assign(b,c);
 if(k===1){
    if(transit){
       Object.assign(b,transit.before);b.via.pop();b.trail.length=0;
    }else if(b.bank)b.bank=false;
    else{waxLand(b);return;}
 }
 if(b.ret>3.75||!transit&&d>78){
    // If the courier took another page or flew beyond range the ink
    // dries up. Never credit an undelivered letter on a broken path.
    trip.wing=null;trip.waxTime=.15;onWild('lost',w,b);
 }
}
function waxStep(dt){
 trip.waxTime=Math.max(0,trip.waxTime-dt);trip.waxGuard=Math.max(0,trip.waxGuard-dt);
 // An input on the last catch frame still belongs to this throw.
 // End the streak only once the late-catch window is really gone.
 if(trip.waxFlash>0&&trip.waxFlash<=dt&&wildEngaged())trip.wild.streak=0;
 trip.waxFlash=Math.max(0,trip.waxFlash-dt);trip.waxPulse=Math.max(0,trip.waxPulse-dt);
 if(P.state==='ground')trip.waxVault=0;
 if(IN.wing){IN.wing=0;waxInput();}
 const b=trip.wing;
 if(!b)return;
 if(P.fade>0){trip.wing=null;return;}
 b.age+=dt;
 if(b.back)waxBack(b,dt);else waxOut(b,dt);
 if((++b.t&1)===0){
    b.trail.push(wildPoint(b.x,b.y,b.z));
    if(b.trail.length>18)b.trail.shift();
 }
}
