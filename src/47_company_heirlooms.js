/* Ward arms pay off when their owner yields the lead. A launch
   remembers who made it even if two more couriers switch in the air. */
function crewStoreEmber(q,a){
 if(crewRole(a)!==0||a.arm!==3||a!==crewLead(q))return;
 a.crumbs=Math.min(3,(a.crumbs||0)+1);
 crewEvent(q,'ember',a,{slot:a.slot,count:a.crumbs});
}
function crewShareBread(q,tuck,lead){
 const n=tuck.crumbs;
 if(!n)return;
 tuck.crumbs=0;
 crewMend(q,lead,n*67);
 const list=q.foes.filter(o=>o.hp>0&&!o.asleep&&!o.gone&&crewGap(o,lead)<19&&crewSight(q,lead,o));
 list.sort((a,b)=>crewGap(a,lead)-crewGap(b,lead));
 for(let i=0;i<n&&list.length;i++){
    const o=list[i%list.length],span=i-(n-1)*.5;
    const origin=crewPoint(lead,span*.948,2.021-Math.abs(span)*.381,-.367);
    crewShot(q,tuck,o,{key:'tag',kind:'ember',power:77,guard:22,element:1,passive:true},
       {origin,speed:24.91,r:.219,life:143,steer:4.81});
 }
 crewEvent(q,'parcel',lead,{slot:0,count:n});
}
function crewKiteStation(q,a,u){
 if(a.slot!==1||a.arm!==3||u.force<1.09)return;
 q.kite={until:q.t+960,ready:q.t+24,at:q.t,x:a.x,y:a.y+2.47,z:a.z};
 crewEvent(q,'parcel',a,{slot:1});
}
function crewKiteBeat(q){
 const k=q.kite;
 if(!k)return;
 if(q.t>=k.until){q.kite=null;return;}
 const a=crewLead(q);
 const p=crewPoint(a,-1.314,2.64+.212*Math.sin(q.t*.053),-.83);
 k.x=lerp(k.x,p.x,.093);k.y=lerp(k.y,p.y,.081);k.z=lerp(k.z,p.z,.092);
}
function crewKiteAssist(q,a,o,h){
 const k=q.kite;
 if(!k||crewRole(a)===1||a!==crewLead(q)||q.t<k.ready||h.passive||h.reaction||!o.hp)return;
 if(crewGap(k,o)>27||!crewSight(q,{...k,height:.14},o,.073))return;
 k.ready=q.t+55;
 crewShot(q,q.roster[1],o,{key:'tag',kind:'feather',power:61,guard:14,element:1,passive:true},
    {origin:{x:k.x,y:k.y,z:k.z},speed:36.21,life:108,steer:3.36,r:.194,pierce:2});
}
function crewMarginStep(q,miri,a){
 const e=q.effects.find(v=>v.kind==='copy'&&!v.twin&&v.age<v.life&&!v.crossed);
 if(!e||a.swim||a.glide||a.climb||!a.ground||Math.abs(a.y-e.y)>4||crewGap(e,a)>18)return;
 // Never exchange the active body for a reflection inside a wall.
 const focus=crewFind(q,e.link),ang=focus?crewYaw(focus,a):e.yaw;
 const far=(focus?.r||.43)+a.r+.574;
 let pos;
 for(const r of [ang+Math.PI,ang-Math.PI*.68,ang+Math.PI*.68,ang]){
    const x=e.x-Math.sin(r)*far,z=e.z-Math.cos(r)*far;
    const y=crewFloor(q,x,z,e.y+.44),p={x,y,z,height:a.height};
    if(Math.abs(y-e.y)>.963||y<crewWaterline(q,p.x,p.z)-.12||!crewSight(q,a,p,a.r*.574))continue;
    if(q.field.clip&&q.field.clip({...p,y:y+.412},{...p,y:y+a.height-.14},a.r*.821)<1)continue;
    pos=p;break;
 }
 e.crossed=true;
 const start={x:a.x,y:a.y,z:a.z,yaw:a.yaw};
 crewField(q,miri,'copy',start,3.813,196,43,{...e.hit,power:74},{delay:15,twin:true,arm:3});
 if(pos){
    a.x=a.ox=pos.x;a.y=a.oy=pos.y;a.z=a.oz=pos.z;a.deck=-1;
    a.yaw=crewYaw(pos,e);a.vx=a.vz=a.vy=0;
    crewGround(q,a);
 }
 crewEvent(q,'parcel',start,{slot:2,to:pos});
}
function crewSwitchGift(q,from,to){
 if(from.arm!==3)return;
 if(crewPartner(from))return crewOtherGift(q,from,to);
 if(from.slot===0)crewShareBread(q,from,to);
 if(from.slot===2)crewMarginStep(q,from,to);
}
function crewCoinIn(q,blocked){
 const a=q.roster[3];
 if(a.arm!==3||blocked<=0)return;
 a.coins=Math.min(3,(a.coins||0)+Math.ceil(blocked/185));
 crewEvent(q,'coin',crewLead(q),{slot:3,count:a.coins});
}
function crewCoinWave(q,a,x){
 if(crewRole(a)!==3||a.arm!==3||!a.coins)return;
 const coins=a.coins;a.coins=0;
 const radius=4.916+coins*1.136;
 crewBlast(q,a,x,radius,{kind:'coin',key:'heavy',power:123*coins,guard:68*coins,element:1,
    lift:7.621,push:4.491,bypass:true,strong:true,crack:78});
 crewEvent(q,'ring',x,{slot:3,kind:'impact',r:radius});
 crewEvent(q,'parcel',x,{slot:3,count:coins});
}
