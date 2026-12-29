/* Leave One Light. The carrier goes from the maker’s lanterns around
   the north cape to the dragon. The courier has the whole cross section
   to fly in. Incoming ink is fixed in that moving plane, in metres. */
const northRoad=[
 [161,111,32.1,84,2,20,-10],
 [382,125,51,56,7,2,-20],
 [694,135,39,1,-3,-7,-20],
 [962,119.4,25,-44,-6,0,-19],
 [1219,105,39,-82,-8,13,-17],
 [1452,86,69,-113,-12,9,-14],
 [1746,43,69,-138,-18,-6,-6],
 [1996,5,50,-145,-17,-8,-3],
 [2263,-26,35,-146,-13,-3,-1],
 [2484,-51,31,-145,-12,-2,4],
 [2632,-60,26,-138,-0.1,-5,7],
 [2764,-56,22,-132,8,-6,4],
 [2895,-45,14,-128,10,-11,2],
 [2978,-38.5,7.064,-127.68,4,-4,.6]
];
const northEnd=northRoad.at(-1)[0],northEarly=79,northSilver=29,northLate=13,northRest=83;
const northWords=['Leave','one','light','on','for','me.'];
// Each new stroke teaches one direction before the closing pairs.
const northInk=[
 {at:661,x:0,y:0,r:3.43},
 {at:1009,x:4.822,y:0,r:3.13},
 {at:1375,x:1.297,y:3.861,r:2.94},
 {at:1719,x:-4.418,y:1.584,r:2.84},
 {at:2028,x:-1.112,y:-3.534,r:2.75},
 {at:2354,x:4.16,y:1.937,r:2.66}
];
function northNew(p,side){
 return {launch:[0,p.x,p.y,p.z,0,5.88,0],side,tick:0,x:0,y:0,dx:0,dy:0,
    cut:-northRest,follow:-northRest,next:0,marks:[],lit:0,gold:0,echo:0,tape:''};
}
function northRoute(q,tick=q.tick){
 return starRoute(q,tick,northRoad);
}
function northRoom(n){
 return ss(213,427,n)*ss(2658,2397,n);
}
function northSpot(q,tick=q.tick,x=q.x,y=q.y){
 const p=northRoute(q,tick),fade=northRoom(tick);
 p.x+=fade*x*Math.cos(p.yaw);p.z-=fade*x*Math.sin(p.yaw);
 p.y+=fade*y;
 return p;
}
function northGate(q,i=q.next){
 const v=northInk[i];
 if(!v)return null;
 const x=q.side*v.x,y=v.y,dx=x-q.x,dy=y-q.y;
 return {x,y,dx,dy,gap:Math.hypot(dx,dy),r:v.r,at:v.at,left:v.at-q.tick};
}
function northWindow(g){
 return !g||g.left>northEarly||g.left< -northLate?0:g.left>northSilver?1:2;
}
const northAim=q=>q.tick-q.cut>=northRest;
// The first swing catches ink. One short return stroke at the other end
// of its arc rings the dragon's bell. It never eats the next parry.
function northEcho(q){
 const m=q.marks.at(-1);
 if(!m?.grade||m.echo)return 0;
 const ago=q.tick-m.at;
 return ago<76||ago>144?0:ago>=99&&ago<=129?2:1;
}
function northMove(q,steer,rise,press){
 const n=++q.tick;
 const speed=1/Math.max(1,Math.hypot(steer,rise));
 const aim=(a,b)=>damp(a,b*speed,Math.abs(b)>.01?8.127:13.017,STEP);
 const k=ss(302,409,n)*ss(2422,2372,n);
 q.dx=aim(q.dx,steer*10.313*k);q.dy=aim(q.dy,rise*9.482*k);
 q.x=clamp(q.x+q.dx*STEP,-6.23,6.23);
 q.y=clamp(q.y+q.dy*STEP,-4.842,4.842);
 if(press&&n>=346&&n<=northInk.at(-1).at+northLate+144){
    const m=q.marks.at(-1),echo=northEcho(q);
    if(echo){
       m.echo=echo;m.ring=q.follow=n;q.echo|=1<<(q.next-1);
    }else if(northAim(q)&&(!m?.grade||n-m.at>144)&&q.next<northInk.length)q.cut=n;
 }
 const g=northGate(q);
 if(!g||g.left>0)return;
 const inReach=g.gap<=g.r,hit=q.cut>=g.at-northEarly&&inReach;
 if(!hit&&g.left> -northLate)return;
 const grade=hit?(g.gap<=1.372&&q.cut>=g.at-northSilver?2:1):0;
 q.marks.push({at:n,x:q.x,y:q.y,grade,wide:!inReach,echo:0,ring:-1});
 if(grade)q.lit|=1<<q.next;
 if(grade===2)q.gold|=1<<q.next;
 q.next++;
 return grade;
}
const northCount=m=>starCount(m)+(m>>4&1)+(m>>5&1);
function northStick(q,x,y,press){
 const trim=a=>15+Math.round(15*clamp(a,-1,1));
 const u=trim(x),v=trim(y);
 q.tape+=starAlphabet[u+(press?31:0)]+starAlphabet[v];
 return northMove(q,(u-15)/15,(v-15)/15,press);
}

/* Only the point under the departing boots and the two stick bytes per
   tick are authoritative. The partner comes from the crossing at dawn. */
function northSide(book=journal){
 return book.wick?.fall?.side===-1?-1:1;
}
function northLeaf(q){
 return {from:q.launch.slice(1,4),tape:q.tape};
}
function northPad(p){
 return horiz(p,lanternLaunch)<=3.636&&Math.abs(p.y-groundAt(p.x,p.z))<.376;
}
function northRead(v,book,before){
 if(!Array.isArray(v?.from)||v.from.length!==3||!v.from.every(Number.isFinite)||
    typeof v.tape!=='string'||!v.tape.length||v.tape.length%2||v.tape.length>=northEnd*2)return null;
 const [x,y,z]=v.from,p={x,y,z};
 if(!northPad(p))return null;
 const q=northNew(p,northSide(book));
 q.tape=v.tape;
 for(let j=0;j<q.tape.length;j+=2){
    const u=starAlphabet.indexOf(q.tape[j]),r=starAlphabet.indexOf(q.tape[j+1]);
    if(u<0||r<0||r>30)return null;
    if(before&&j+2===q.tape.length)Object.assign(before,northSpot(q));
    northMove(q,(u%31-15)/15,(r-15)/15,u>=31);
 }
 return q;
}
function northKnown(book,s){
 return !!(s.delivered.includes('parcel')&&book.duels.kite?.wins&&book.duels.seal?.wins);
}
function northCopy(v,p,book,s){
 if(!p.free||p.state!=='air'||p.stam<=0||!northKnown(book,s))return {};
 const q=northRead(v,book);
 return q&&distanceTo(p,northSpot(q))<1e-6?{north:northLeaf(q)}:{};
}
function northRestore(s){
 const v=s.flight;
 if(!v?.north||v.star||v.sling||v.silk||!canUseGifts()||!northKnown(journal,STAT)||
    !s.P.free||s.P.state!=='air'||s.P.stam<=0||P.on||P.carry||!northFree())return;
 const before={},q=northRead(v.north,journal,before);
 if(!q)return;
 const p=northSpot(q);
 if(distanceTo(s.P,p)>=1e-6||p.y<groundAt(p.x,p.z)-.02||nearSurface(p.x,p.y+1.1,p.z,.339))return;
 clearSilk();trip.north=q;
 starBody(q,before,p);
 airAt(P.x,P.y+1.4,P.z,P.air);
 STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT||0;
}
function northRecord(raw){
 const fits=(v,top)=>Number.isInteger(v)&&v>=0&&v<=top;
 if(!raw||!fits(raw.rides,999999)||!raw.rides||!fits(raw.lit,63)||
    !fits(raw.gold,63)||(raw.gold&~raw.lit)||!fits(raw.echo,63)||(raw.echo&~raw.lit)||
    !fits(raw.best,northCount(raw.lit))||(!raw.best&&raw.lit))return;
 return {rides:raw.rides,lit:raw.lit,gold:raw.gold,echo:raw.echo,best:raw.best};
}
function northWrite(q){
 const w=journal.wick??={};
 const a=w.north??={rides:0,lit:0,gold:0,echo:0,best:0};
 a.rides=Math.min(a.rides+1,999999);
 a.best=Math.max(a.best,northCount(q.lit));
 a.lit|=q.lit;a.gold|=q.gold;a.echo|=q.echo;
}
let onNorth=()=>{};
function northFree(){
 return !trip.stair&&!trip.north&&!trip.star&&!trip.sling&&!trip.cut&&!trip.noon&&!trip.firefly&&
    !trip.chord&&!trip.high?.game&&!trip.road?.held&&!trip.road?.queued&&!moraMounted()&&
    !onSilkLine()&&!airborneShoal&&!passage&&!caravan.call&&!caravan.rider&&!caravan.duty&&
    !islandCompany&&!wildEngaged()&&!thought.active;
}
function northReady(){
 return canUseGifts()&&northKnown(journal,STAT)&&mailFor('parcel').openness>=1&&
    P.state==='ground'&&!P.carry&&!P.on&&!P.tired&&P.stam>0&&!P.burning&&!P.match&&
    !P.fade&&P.stun<=0&&P.tumble<=0&&northPad(P)&&northFree()&&
    !activeDelivery()&&!pickupTarget()&&!streetTalker()&&!nearWild();
}
function northBoard(){
 if(IN.jump||IN.drop||IN.cast||IN.use||!northReady())return false;
 const q=northNew(P,northSide());
 lineHands();clearSilk();trip.thermal=trip.tailwind=0;
 trip.swoop=trip.barrel=null;
 trip.north=q;onNorth('rise',q);
 return true;
}
function northStep(){
 const q=trip.north,leave=IN.jump||IN.drop,press=IN.grab||IN.slash;
 lineHands();IN.mora=0;
 if(leave){
    trip.north=null;
    setState('glide');P.vy=Math.max(-9,P.vy);P.cool=.12;
    onNorth('glide',q);return;
 }
 const grade=northStick(q,IN.x,IN.y,!!press);
 starBody(q,P,northSpot(q));
 if(q.tick===q.cut)onNorth('cut',q);
 if(q.tick===q.follow)onNorth('echo',q);
 if(grade!=null)onNorth(grade?'ink':'miss',q);
 if(q.tick===northEnd){
    northWrite(q);trip.north=null;
    if(trip.focus==='parcel'||trip.focus==='court1')trip.focus='court2';
    onNorth('land',q);
 }
}
