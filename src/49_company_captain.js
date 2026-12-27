/* Captain Rusk keeps a copy of every order she has ever received.
   The captain locks the deck into lanes, then brings the ship's guns
   to bear on the last impression. The player owns the same ink. */
Object.assign(CREW_PLANS,{
 scull:{name:'Cutwater',form:'fan',wind:91,late:38,hit:14,rest:86,reach:6.77,half:1.746,power:194,push:12},
 sound:{name:'All hands',form:'wave',wind:142,late:87,hit:178,rest:128,reach:18.41,width:.86,power:221,low:true,inward:true},
 scroll:{name:'Black pennant',form:'line',wind:114,late:47,hit:47,rest:79,reach:16.71,width:1.553,power:207,dash:12.37},
 volley:{name:'Signal flares',form:'arrows',wind:102,late:43,hit:1,rest:92,reach:27,width:.277,power:119,shots:7,angle:.212,speed:16.43,steer:.224},
 bind:{name:'Sailmaker',form:'spokes',wind:148,late:67,hit:167,rest:134,reach:18.78,width:.721,power:198,rays:3,turn:3.322,low:true},
 wake:{name:'White wake',form:'shell',wind:113,late:69,hit:35,rest:153,reach:13.39,safe:3.66,power:243,lift:8.36},
 skewer:{name:'Gunwale',form:'rake',wind:137,late:71,hit:49,rest:125,reach:21.31,width:.871,gap:3.83,low:true,power:226,lift:7.33,push:8.3}
});
CREW_FOES.rusk={
 name:'Captain Rusk',title:'The Second Morning',hp:12260,r:1.03,h:3.931,mass:6.91,pace:4.281,poise:467,boss:7,range:10.28,
 pattern:['scroll','scull','volley','sound','skewer','scull','wake'],
 second:['bind','scroll','scull','skewer','sound','volley','wake','scroll','bind']
};

/* One orbit supplies both the hull transform and the muzzle positions.
   Fire is independent of the captain's animation. A turned impression
   recalls any shells still in flight. */
function crewMorningAt(q,time=q.clock*CREW_DT){
 const g=q.field.nests[CREW_LEADER],a=.146*time;
 return {x:g.x+Math.sin(a)*27.52,y:g.y+34.112+Math.sin(.59*time)*1.593,
    z:g.z-5.68+Math.cos(a)*18.345,yaw:Math.atan2(-27.52*Math.cos(a),18.345*Math.sin(a)),
    roll:Math.sin(a*3.751)*.051-.115,pitch:Math.cos(a*4.041)*.037};
}
function crewCannonPoint(b,t,out={}){
 const u=sat((t-b.start)/(b.end-b.start));
 out.x=lerp(b.from.x,b.x,u);out.z=lerp(b.from.z,b.z,u);
 out.y=lerp(b.from.y,b.y,u)+u*(1-u)*b.arc;
 return out;
}
function crewMuzzle(p,side,j){
 const x=4.98*side,y=-1.64,z=-5.16*j;
 const a=x*Math.cos(p.roll)-y*Math.sin(p.roll),b=x*Math.sin(p.roll)+y*Math.cos(p.roll);
 return crewPoint(p,a,b*Math.cos(p.pitch)-z*Math.sin(p.pitch),-b*Math.sin(p.pitch)-z*Math.cos(p.pitch));
}
function crewCannonRound(q,o,j){
 const c=q.carbon,h=crewLead(q),p=crewMorningAt(q);
 const side=Math.cos(p.yaw)*(h.x-p.x)-Math.sin(p.yaw)*(h.z-p.z)>0?1:-1;
 const muzzle=crewMuzzle(p,side,j);
 const dir=o.yaw,s=Math.sign(j);
 const dx=clamp(h.vx*.371,-2.78,2.78)+s*5.98*Math.cos(dir);
 const dz=clamp(h.vz*.371,-2.78,2.78)-s*5.98*Math.sin(dir);
 const x=h.x+dx,z=h.z+dz,y=Math.max(q.field.floor(x,z,h.y+2.089),crewWaterline(q,x,z));
 const end=q.t+(o.second?122:167)-q.level*8;
 const shot={x,y,z,r:o.second?3.31:3.68,from:muzzle,arc:23.47,start:q.t,end,post:o.nest,owner:o.id,
    id:++q.next,mirror:0,turned:false,done:false};
 c.shots.push(shot);
 crewEvent(q,'shell',muzzle,{foe:o.id,span:end-q.t});
}
function crewCannonReturn(q,b,o){
 b.from=crewCannonPoint(b,q.t);
 b.x=o.x;b.y=o.y+o.height*.44;b.z=o.z;b.turned=true;
 b.start=q.t;b.end=q.t+53;b.arc=12.81;
}
function crewCannonTick(q,o){
 const c=q.carbon,h=crewLead(q);
 if(!o){c.shots.length=0;c.barrage=null;return;}
 if(!c.barrage)c.barrage={at:q.t+399,n:0};
 const g=c.barrage;
 o.signal=ss(144,32,g.at-q.t);
 if(!o.angry&&!o.open&&q.t>=g.at){
    crewCannonRound(q,o,[0,-1,1][g.n++]);
    if(g.n===(o.second?3:1)){
       g.at=q.t+(o.second?623:891);g.n=0;
    }else g.at=q.t+31;
 }
 for(const b of c.shots){
    if(b.done||q.outcome)continue;
    if(!b.turned&&c.trace.enemy?.turned&&c.trace.enemy.turnedAt>=b.start)crewCannonReturn(q,b,o);
    if(b.turned){b.x=o.x;b.y=o.y+o.height*.44;b.z=o.z;}
    if(q.t<b.end)continue;
    b.done=true;
    if(!b.turned&&crewGap(h,b)<b.r+h.r&&Math.abs(h.y-b.y)<3.45&&crewSight(q,{...b,height:1.82},h)){
       const had=q.stats.parries+q.stats.perfect;
       crewHurt(q,h,o,{kind:'shell',power:214,stun:31,lift:6.9,push:8.2});
       if(q.stats.parries+q.stats.perfect>had){crewCannonReturn(q,b,o);b.done=false;continue;}
    }
    if(b.turned)crewDeal(q,h,o,{kind:'shell',power:519,guard:193,bypass:true,passive:true});
    crewEvent(q,'battery',b,{foe:o.id,slot:h.slot,returned:b.turned});
 }
 while(c.shots.length&&q.t-c.shots[0].end>96)c.shots.shift();
}
