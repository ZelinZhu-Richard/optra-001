/* Three skills and a heavy strike bring back the envelope that
   delivered the patterns. The second strike is a choice. Its contact
   commits the attack, so a miss can still bring someone home. */
const CREW_NINTH_WINDOW=3*CREW_HZ;
function crewNinthGold(book){
 return book?.folds===255&&CREW_BENCHES.every((_,i)=>crewFoldGold(book,i));
}
function crewNinthOpen(n){
 return !!n&&n.age>=n.ready&&!n.path;
}
function crewNinthCall(q,a,o,count,yaw){
 if(q.ninth||q.foldTrial||q.book?.folds!==255||count<3||q.plane)return;
 const call=27+(count-1)*17+4;
 const x=o.x,y=o.y+Math.min(3.34,o.height*.64),z=o.z;
 q.ninth={start:{x,y,z},x,y,z,yaw,slot:a.slot,age:0,call,ready:call+75,
    height:0,gold:crewNinthGold(q.book),pitch:0,path:null,open:0,light:0,
    ribbon:[],cursor:0};
}
function crewNinthSend(q,a,o,h){
 const n=q.ninth;
 if(!crewNinthOpen(n)||h.cast||h.passive||h.reaction||h.key!=='heavy')return;
 n.slot=a.slot;
 const range=crewGap(n,o);
 n.path={age:0,span:clamp(Math.round(range*3.24),34,71),id:o.id,
    attack:true,role:crewRole(a),start:{x:n.x,y:n.y,z:n.z},
    x:o.x,y:o.y,z:o.z,height:o.height,yaw:h.yaw??crewYaw(a,o)};
 crewEvent(q,'ninthDive',n,{slot:a.slot,tx:o.x,ty:o.y,tz:o.z});
}
function crewNinthStrike(q,n,p){
 const a=q.roster[p.role],r=4.11;
 const hits=crewBlast(q,a,p,r,crewBeastHit(297,114,{kind:'letterwing',strong:true,
    stagger:66,lift:7.76,bypass:true,push:4.8,crack:235}));
 crewEvent(q,'ninthSeal',p,{role:p.role,slot:a.slot,r,hits});
 if(hits){
    if(!q.thread)crewFreeze(q,5,35,.562);
    q.jolt=Math.max(q.jolt,.63);
 }
}
function crewNinthPath(q,n,a){
 const p=n.path,k=++p.age,attack=p.attack,tail=k-p.span;
 const u=ss(0,p.span,k);
 if(attack){
    const o=crewFind(q,p.id);
    // A blink to another platform must not drag the impact across it.
    if(o&&tail<=0&&crewGap(o,p)<2.38&&Math.abs(o.y-p.y)<3){
       p.x=o.x;p.y=o.y;p.z=o.z;p.height=o.height;
    }
 }else{p.x=a.x;p.y=a.y;p.z=a.z;}
 const b=crewPoint(p,Math.sin(u*Math.PI)*(attack?.62:.27),
    (attack?clamp(p.height*.47,.73,2.35):1.17)+Math.max(0,tail)*.072,Math.max(0,tail)*.095);
 const arch=Math.sin(Math.PI*u)*(attack?1.53:.37);
 crewBeastMove(n,{x:lerp(p.start.x,b.x,u),y:lerp(p.start.y,b.y,u)+arch,z:lerp(p.start.z,b.z,u)},p.yaw);
 n.open=ss(45,0,tail);
 n.light=ss(6,-12,Math.abs(tail)*.49)*.34+ss(34,1,Math.abs(tail));
 if(tail===0){
    if(attack){
       if(q.thread)crewThreadSide(q,crewThreadSeat(q,n.slot),crewNinthStrike,n,p);
       else crewNinthStrike(q,n,p);
    }else{
       const saves=q.stats.rescues;
       // A downed human always takes precedence over a reserve.
       const lost=q.thread?.down.findIndex(t=>t>0);
       const first=lost>=0?crewThreadPlayer(q,lost):null;
       crewHealParty(q,157,true,first);
       crewEvent(q,'ninthMend',a,{slot:a.slot,rescue:saves<q.stats.rescues});
    }
 }
 if(tail>=45)q.ninth=null;
}
function crewNinthTick(q){
 const n=q.ninth;
 if(++n.age<n.call)return;
 let a=crewBeastAnchor(q,n);
 if(q.thread&&!a.hp)a=crewThreadPlayer(q,1-crewThreadSeat(q,n.slot));
 if(!a.hp||q.plane){q.ninth=null;return;}
 if(n.age%3===0){
    const back=n.ribbon[n.cursor]??={};
    back.x=n.x;back.y=n.y;back.z=n.z;
    n.cursor=(n.cursor+1)%16;
 }
 if(n.path){crewNinthPath(q,n,a);return;}
 const t=n.age-n.ready;
 if(!t)crewEvent(q,'ninthOpen',a,{slot:a.slot});
 if(t>=CREW_NINTH_WINDOW){
    n.path={age:0,span:36,start:{x:n.x,y:n.y,z:n.z},yaw:a.yaw,attack:false};
    return;
 }
 const yaw=(n.age-n.call)*.01739,theta=n.age*.022;
 const to=crewPoint(a,Math.cos(yaw)*1.879,2.992+.352*Math.sin(theta),Math.sin(yaw)*1.493+.418);
 const u=ss(n.call,n.ready,n.age),lift=1.496*Math.sin(u*Math.PI);
 const x=lerp(n.start.x,to.x,u),y=lerp(n.start.y,to.y,u)+lift,z=lerp(n.start.z,to.z,u);
 const f=t<0||crewGap(n,to)>8?1:.123;
 crewBeastMove(n,{x:lerp(n.x,x,f),y:lerp(n.y,y,f),z:lerp(n.z,z,f)},a.yaw);
 n.open=ss(n.call,n.call+56,n.age);
 n.light=ss(-47,0,t)*(.56+.265*Math.cos(t*.116));
}
