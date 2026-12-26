/* A bookmark behind the page. Records contain only numbers, switches,
   the active stroke of the autopilot and the source and age of a pulse.
   Recreate the pressure history from the source on return. Refuse a
   malformed optional bookmark without endangering the surface story. */
const lowNumber=(v,l,h)=>Number.isFinite(v)&&v>=l&&v<=h;
const lowWhole=(v,l=0,h=1e12)=>Number.isSafeInteger(v)&&v>=l&&v<=h;
const lowBag=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
function lowFields(a,shape){
 if(!lowBag(a))return null;
 const out={};
 for(const key in shape){
    const k=shape[key],v=a[key];
    if(k==='b'?typeof v!=='boolean':k.length===3?!lowWhole(v,k[0],k[1]):!lowNumber(v,k[0],k[1]))return null;
    out[key]=v;
 }
 return out;
}
const shallowPoint={x:[-221,221],y:[-156,0],z:[-221,221]};
const shallowRate={...shallowPoint,vx:[-36.1,36.1],vy:[-36.1,36.1],vz:[-36.1,36.1]};
const shallowBody={...shallowRate,yaw:[-3.15,3.15],pitch:[-1,1],bank:[-1,1],turn:[-3,3],jets:[0,2.14],
 prop:[0,TAU],dash:[0,63,1],rest:[0,395,1],shake:[0,1],depth:[-158,1],glide:[0,39],brake:[0,300,1]};
const lowCount=[0,1e12,1];
function inWaterBook(p,r=.3){
 if(!p||Math.hypot(p.x,p.z)>DIVE_EDGE+.002)return false;
 const map=pressTown();
 return p.y>=basinFloor(map,p.x,p.z)-.01&&nearestStone(map,p,r).d>=r-.04;
}
function safePress(a){
 const b=lowFields(a,{t:lowCount,phase:[0,5],pin:[0,5,1],face:[-3.15,3.15],spin:[-TAU,TAU],angle:[-3.15,3.15],
    r:[14.35,25.88],h:[-10,11.29],dr:[-40,40],dy:[-30,30],da:[-3,3],
    lives:[1,SETTER_LIVES,1],hurt:lowCount,parries:lowCount,dodges:lowCount,next:lowCount,attacks:lowCount,
    bump:lowCount,shine:lowCount,freeze:lowCount,held:lowCount,edge:lowCount,damage:lowCount,assist:'b',throttle:[-1,1]});
 if(!b||b.freeze>b.t+318||b.next>b.t+611||b.next<b.t-310||b.shine>b.t+418||b.held>b.t+92||b.hurt>b.t+103||b.bump>b.t)return null;
 b.stamp=null;b.rope=null;
 if(a.stamp!=null){
    const v=lowFields(a.stamp,{kind:[0,3,1],arm:[0,7,1],at:lowCount,hit:lowCount,a:[-3.15,3.15],y:[-10,11.29],r:[14.35,25.88],checked:'b',deflected:'b'});
    if(!v||v.at>b.t||v.hit<=v.at||v.hit>v.at+242||b.t>v.hit+108||v.checked!==(b.t>=v.hit))return null;
    b.stamp=v;
 }
 if(a.rope!=null){
    b.rope=lowFields(a.rope,{at:lowCount,length:[6,19],strain:[0,1],load:[0,1]});
    if(!b.rope||b.rope.at>b.t||!b.shine)return null;
 }
 return b;
}
function readCable(a,q){
 if(!lowBag(a)||!Array.isArray(a.line)||a.line.length!==LINK_COUNT-1||!lowNumber(a.rest,5.09,HOOK_SPAN+.69)||!lowNumber(a.load,0,1))return null;
 const line=a.line.map(v=>lowFields(v,shallowRate));
 let p=q.p;
 for(const v of [...line,q.cargo]){
    if(!v||distanceTo(p,v)>a.rest/LINK_COUNT+2)return null;
    p=v;
 }
 return {line,rest:a.rest,load:a.load};
}
function readLowRoute(b,tick){
 if(!b||!Array.isArray(b.path)||b.path.length>128||!lowWhole(b.at,0,tick)||!lowWhole(b.idx,0,Math.max(0,b.path.length-1))||!lowWhole(b.cells,0,1e6))return null;
 const goal=lowFields(b.goal,shallowPoint),path=b.path.map(a=>lowFields(a,shallowPoint));
 if(!goal||path.some(a=>!a))return null;
 return {goal,path,at:b.at,idx:b.idx,cells:b.cells};
}
function readReef(src,elapsed,count){
 if(!src||typeof src.ink!=='string'||!Array.isArray(src.splits)||src.splits.length!==count)return null;
 const {ink,splits}=src;
 const size=elapsed<0?0:12*(1+Math.floor(Math.min(elapsed,REEF_MAX)/6));
 if(ink.length!==size||/[^A-Za-z0-9+/]/.test(ink))return null;
 for(let i=0;i<count;i++)if(!lowWhole(splits[i],(splits[i-1]||0)+1,elapsed))return null;
 for(let i=0;i<ink.length/12;i++){
    const p=reelPoint(ink,i);
    if(!lowNumber(p.y,-157,0)||Math.hypot(p.x,p.z)>DIVE_EDGE+.03)return null;
 }
 return {ink,splits:splits.slice()};
}
function readBelow(book){
 if(!lowBag(book)||book.v!==1||!lowBag(book.q))return null;
 const a=book.q;
 const q=lowFields(a,{
    seed:[0,65535,1],tick:lowCount,metres:[0,1e12],depth:[0,174],awake:'b',flags:[0,7,1],
    houses:[0,63,1],guided:'b',pings:lowCount,last:[-520,1e12,1],tries:lowCount,
    carried:'b',races:lowCount,best:lowCount,perfect:'b',clear:'b',lantern:'b',
    visits:[1,1e12,1],wins:lowCount,record:lowCount,unmarked:'b'
 });
 if(!q||q.last>q.tick||!UNDER_KEYS.includes(a.focus))return null;
 if(!q.awake&&(q.flags||q.houses||q.carried)||q.clear&&q.flags!==7||q.lantern&&(!q.clear||q.houses!==63))return null;
 if(!!q.record!==q.clear||!!q.wins!==q.clear||q.unmarked&&!q.clear||q.perfect&&!q.best)return null;
 if(!!(q.flags&2)!==!!q.best||!!q.best!==!!q.races)return null;
 q.perfect=!!q.best&&q.best<=REEF_GOLD;
 q.ribbon=q.best?readReef(a.ribbon,q.best,RACE_MARKS.length-1):null;
 if(q.ribbon&&q.ribbon.splits.at(-1)!==q.best)q.ribbon=null;
 q.phase=q.seed*TAU/65536;
 q.focus=a.focus;
 q.p=lowFields(a.p,shallowBody);
 q.cargo=lowFields(a.cargo,shallowRate);
 if(!inWaterBook(q.p,1.36)||!inWaterBook(q.cargo,1))return null;
 if(!Array.isArray(a.heard)||a.heard.length!==3||a.heard.some(t=>!lowWhole(t,-1,ECHO_FRAMES)))return null;
 q.heard=a.heard.slice();q.pulse=null;
 if(a.pulse!=null){
    const v=lowFields(a.pulse,{...shallowPoint,frame:[0,ECHO_FRAMES,1]});
    if(!v||!inWaterBook(v,.66)||Math.floor((q.tick-q.last)/5)!==v.frame)return null;
    q.pulse=v;
 }
 q.run=null;q.tow=null;q.shell=null;
 if(a.run!=null){
    q.run=lowFields(a.run,{index:[1,RACE_MARKS.length-1,1],start:[0,q.tick+REEF_LEAD,1],jet:[0,1,1]});
    if(!q.awake||!q.run)return null;
    const carbon=readReef(a.run,reefClock(q),q.run.index-1);
    if(!carbon||q.run.start>q.tick&&distanceTo(q.p,pressTown().course[0])>12.1)return null;
    Object.assign(q.run,carbon);
 }
 if(a.tow!=null){
    if(q.run||!q.carried||q.flags&4)return null;
    q.tow=readCable(a.tow,q);
    if(!q.tow)return null;
 }
 if(a.shell!=null){
    if(q.run||q.tow||q.flags!==7)return null;
    q.shell=safePress(a.shell);
    if(!q.shell||q.shell.t>q.tick)return null;
    const b=q.shell;
    const expected={x:NAUTILUS_HOME.x+Math.sin(b.angle)*b.r,y:pressUp+b.h,z:NAUTILUS_HOME.z+Math.cos(b.angle)*b.r};
    if(distanceTo(q.p,expected)>.011)return null;
 }
 return {v:1,active:book.active===true,q,route:readLowRoute(book.route,q.tick)};
}
function bookmarkDeep(d,active=true){
 return {v:1,active,q:d.q,route:d.route};
}
function openBookBelow(book,seed=0){
 const copy=readBelow(book);
 const d=beginSoundings(copy?copy.q.seed:seed);
 if(copy){
    d.q=copy.q;d.route=copy.route;
    if(d.q.pulse){
       const a=d.q.pulse;
       if(strikeEcho(d.sound,a)){
          for(let j=0;j<a.frame;j++)stepEcho(d.sound);
       }else d.q.pulse=null;
    }
 }
 return d;
}
