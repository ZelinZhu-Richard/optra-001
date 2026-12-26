
/* Play a full postal round without assigning player coordinates, objects,
   inventory, weather or stats. A second order keeps playing after the lamp.
   All navigation is achieved with move, jump, use, grab and drop. */
import {strict as assert} from 'node:assert';
import {Bot,light} from './bot.mjs';
import {dry,gate,gutter,flueJump} from './routes.mjs';
import {walk} from './route_walk.mjs';

const has=(b,id)=>b.S.found.includes(id);
const ease=(b,time=.24)=>{b.IN.pitch=0;b.idle(time);};
const requireAt=(b,x,z,options)=>{
 const ok=b.go(x,z,options);assert.ok(ok,'Missed waypoint '+x+', '+z);
};
const via=(b,points)=>{for(const [x,z] of points)requireAt(b,x,z);};
function deliver(b,id){
 const {W,P}=b,m=W.MAIL.find(v=>v.id===id);
 assert.ok(has(b,id),'Missing letter '+id);
 // On a steep landing let Tuck get back on their feet before reaching
 // for the satchel. A glide that stopped short is fine too.
 for(let k=0;k<108&&(P.state==='air'||P.stun>0||P.fade>0);k++)b.idle(.04);
 for(const [dx,dz] of [[0,1.78],[1.59,0],[-1.69,0],[0,-1.92]]){
    if(W.activeDelivery()?.id===id)break;
    b.go(m.x+dx,m.z+dz,{time:11,tol:.917,until:()=>W.activeDelivery()?.id===id});
    ease(b,.12);
 }
 assert.equal(W.activeDelivery()?.id,id,'Could not approach '+id);
 b.face(m.x,m.z);b.grab();ease(b,3.16);
 assert.ok(W.completed(id),'Delivery '+id);assert.equal(m.openness,1);
 b.say('DELIVERED '+id+' #'+b.S.delivered.length+' · '+P.matches+' matches');
}
function glider(b,x,z,{drop=7,time=38,until=()=>false}={}){
 const {P,W,IN}=b;
 b.rest(.8);ease(b,.21);
 // Turn and run before jumping. Opening over the same flat patch of
 // ground with no horizontal speed leads to a perfectly safe short hop.
 b.face(x,z);IN.y=1;IN.sprint=true;
 for(let k=0;k<57&&P.state==='ground';k++)b.tick();
 if(P.state==='ground')b.jump();
 IN.sprint=false;b.tick(22);
 if(P.state==='air')b.jump();
 const takeoff=W.clock;
 const end=W.clock+time;
 while(!until()&&W.clock<end){
    if(P.state==='climb'){IN.drop=1;b.tick(5);}
    if(P.state==='ground'||P.state==='swim')break;
    if(b.dist(x,z)<drop&&P.state==='glide'&&P.y<W.groundAt(x,z)+11){b.jump();IN.y=0;break;}
    b.face(x,z);IN.y=1;
    IN.sprint=W.clock-takeoff>.82&&P.y-W.groundAt(x,z)>10&&b.dist(x,z)<(P.y-W.groundAt(x,z))*2.37;
    if(P.state==='air'&&P.airT>.13&&P.vy<0&&P.stam>4)b.jump();
    b.tick(5);
 }
 ease(b,.35);b.say('glide toward '+x+', '+z);
}
function reed(b){
 const {P,W,IN}=b;
 via(b,[[7,172],[-20,150],[-34,110],[-44,92]]);
 requireAt(b,-46.4,81,{tol:.68});dry(b,-52,79,.35);
 b.face(-58,79);IN.pitch=0;b.use();b.tick(20);b.face(-58,79);b.use();
 b.go(-38,86);b.idle(29);
 b.say('thicket opening');
 b.go(-47,81);
 requireAt(b,-58,79,{time:25,until:()=>has(b,'thicket')});
 b.say('thicket found');
 via(b,[[-47,81],[-53,92],[-69,99]]);
 deliver(b,'thicket');
}
function spindle(b){
 const {W,P}=b,S=W.SPINDLE;
 via(b,[[-101,84],[-126,63],[-144,44],[-166,24]]);
 b.rest(.99);requireAt(b,-174,22,{time:40});b.say('landed on skirt');
 for(const [i,tab] of W.TABS.slice(-3).entries()){
   for(const y of [tab[1]-.1,[20.5,44,68][i]]){
      // The face above a narrow tab may still be wet when Tuck's own
      // foothold has dried. Check the next stretch of wall before leaving.
      dry(b,P.x,P.z,.28);b.rest(1);
      for (const u of [.10,.22,.34]){
         dry(b,P.x+(S.x-P.x)*u,P.z+(S.z-P.z)*u,.25);
      }
      const dx=tab[0]-S.x,dz=tab[2]-S.z;
      const r=Math.hypot(dx,dz);
      if(y<tab[1]){
         const mid=[25.5,17.98,11.18][i];
         assert.ok(b.orbit(S.x,S.z,mid,Math.atan2(dz,dx),{time:14}),'Missed terrace '+i);
         requireAt(b,S.x+dx/r*(r+1.7),S.z+dz/r*(r+1.7),{tol:.5,time:12});
         dry(b,P.x,P.z,.31);
         b.rest(1);
      }
      const ok=b.climb(y,{x:S.x,z:S.z,time:30});b.say('climb to '+y+' · '+ok);
      assert.ok(ok,'Spindle tab '+y);b.rest(1);
   }
 }
 requireAt(b,S.x,S.z,{time:8,until:()=>has(b,'spindle')});
 glider(b,-118.5,55);
 deliver(b,'spindle');
}
function chimney(b){
 const {W,P,IN}=b,Q=W.POST;
 via(b,[[-131,32],[-140,10],[-138,-60],[-112,-116],[-81,-125],[-65.6,-127]]);
 requireAt(b,Q.x,Q.z+7.47,{tol:.43});
 b.say('outside sorting house');
 requireAt(b,Q.x,Q.z+.74,{tol:.32,time:7});ease(b);b.rest(1);
 b.face(Q.x,Q.z);b.use();b.tick(6);
 assert.ok(W.currents[4].heat>0,'Chimney grate');
 IN.y=0;b.jump();b.tick(17);b.jump();
 let high=false;
 for(let k=0;k<120&&!has(b,'loft')&&P.state!=='ground';k++){
    high||=P.y>Q.y+16.5;
    const z=Q.z+(high?-1.3:.75),dx=Q.x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);
    b.face(Q.x,z);IN.y=high?1:Math.min(1,Math.max(0,d*.6-(dx*P.vx+dz*P.vz)/Math.max(d,.2)*.12));
    b.tick(10);
 }
 b.say('inside chimney');requireAt(b,Q.x,Q.z-1.2,{time:5,until:()=>has(b,'loft')});
 b.face(Q.x,Q.z+10);IN.y=1;b.tick(76);ease(b);
 if(P.state==='glide')b.jump();
 b.go(Q.x,Q.z+5.2,{time:12});
 deliver(b,'loft');
}
function crossCoast(b){
 const {W}=b;
 via(b,[[-78,-122],[-112,-116],[-138,-60],[-137,9],[-124,68],[-72,137],[-23,150],[7,172]]);
 b.say('back at Flyleaf');via(b,W.LOWPATH.slice(1));gutter(b);
}
function parcel(b){
 const {W,P,IN}=b,D=W.DOGEAR;
 via(b,[[105,71],[116,82]]);b.say('under folded arch');
 // Stand on the southwest approach, clear of the folded foot of the arch.
 requireAt(b,D.x-3.18,D.z+3.36,{tol:.7});
 for(let k=0;k<7&&!W.ROPES[0].cut;k++){
   dry(b,P.x,P.z,1);b.face(D.x,D.z);b.use();b.tick(16);
   // Watch the physical preview and aim for the centre of the band
   // that reaches the line. Compensate for headwind or crosswind.
   const p=W.THINGS.find(t=>t.letter);
   b.face(p?.x??D.x,p?.z??D.z);
   const head=IN.cam;
   let aimed=false;
   for(const offset of [0,.08,-.08,.16,-.16,.24,-.24]){
      const hits=[];
      for(let j=0;j<15;j++){
        const pitch=.678+j*.033;
        if(W.matchFlight(head+offset,pitch).contact==='string')hits.push(pitch);
      }
      if(hits.length){
        IN.cam=head+offset;IN.pitch=hits[Math.floor(hits.length/2)];aimed=true;break;
      }
   }
   if(!aimed)IN.pitch=.94;
   b.use();b.idle(2.5);
   if(P.matches<1){b.go(116,82);b.go(D.x-3.18,D.z+3.36,{tol:.7});}
 }
 ease(b,2);
 const l=W.postBoxFor('parcel');
 requireAt(b,l.x,l.z,{time:17,until:()=>has(b,'parcel')});
 deliver(b,'parcel');
}
function garden(b){
 const {W}=b;
 via(b,[[116,82],...W.MIDPATH.slice(2,6),[136,-52],[124,-58],[116,-50],[107,-45]]);
 requireAt(b,97.5,-45,{tol:.4,time:18,until:()=>has(b,'falls')});
 via(b,[[109,-45],[118,-53]]);
 deliver(b,'falls');
}
function upperRoad(b){
 const {W}=b;
 via(b,[[134,-66],...W.MIDPATH.slice(-2),...W.HIGHPATH.slice(1,10)]);
 gate(b);via(b,W.HIGHPATH.slice(11,14));b.say('above the Inkwell');
}
function inkwell(b){
 const {W,P}=b;
 via(b,[[60,-69],[56,-66]]);
 const w=W.THINGS.find(t=>t.kind==='weight');
 b.go(w.x,w.z,{tol:1.33});b.face(w.x,w.z);b.grab();
 assert.equal(P.carry?.kind,'weight','Missed glass weight');
 requireAt(b,70,-45,{time:38,tol:.8,until:()=>has(b,'tarn')});
 b.say('at lake bed');
 b.grab();b.idle(2);b.go(50,-58,{time:30,until:()=>P.state==='ground'});
 via(b,[[55,-66],[65,-76],[78,-82]]);
 glider(b,98,-130.8);
 deliver(b,'tarn');
}
function finalAscent(b){
 const {W,P}=b;
 b.go(106,-114);
 b.go(113,-88);
 via(b,[[103,-88.8],...W.HIGHPATH.slice(1,10)]);
 gate(b);
 via(b,W.HIGHPATH.slice(11,17));flueJump(b);
 assert.ok(P.y>58);via(b,W.HIGHPATH.slice(18));assert.ok(light(b));b.say('lit the lamp');
}
export function fullRound(day='2026-12-25',summitFirst=false){
 const b=summitFirst?walk(day):new Bot(day),{W}=b;
 b.verbose=!!process.env.TRACE;
 // Respond to the fire warning as a player could. Q is ignored on a
 // ledge in the air. Keep facing the same waypoint throughout a roll.
 b.onTick=()=>{
   const P=b.P;
   if(P.burning>0&&P.scorch>2.76&&P.state==='ground'&&P.fade<=0&&P.stun<=0){
     b.say('roll to extinguish coat');b.IN.drop=1;
   }
 };
 let card;
 if(summitFirst){
   assert.ok(b.S.done);W.freezePostcard();card=JSON.stringify(W.journal.summit);
   glider(b,7,172);via(b,[[7,172]]);
 }else W.onLamp(()=>{W.freezePostcard();});
 try{
   for(const leg of [reed,spindle,chimney,crossCoast,parcel,garden,upperRoad,inkwell]){
     b.say('start '+leg.name);leg(b);
   }
   if(!summitFirst)finalAscent(b);
   assert.ok(W.festivalReady());assert.equal(b.S.delivered.length,6);
   if(summitFirst)assert.equal(JSON.stringify(W.journal.summit),card);
   const newDay=new Bot('2027-02-01').W;
   assert.ok(newDay.loadRecord(JSON.parse(JSON.stringify(W.snapshot()))));
   assert.ok(newDay.festivalReady());assert.deepEqual(newDay.journal.summit,W.journal.summit);
   return b;
 }catch(err){
   b.say('Failed · '+err.message);
   if(!b.verbose)console.error(b.log.slice(-9).join('\n'));
   throw err;
 }
}
if(process.argv[1]?.endsWith('round.mjs')){
 const days=process.argv.slice(2);
 for(const day of days.length?days:['2026-12-25']){
    for(const first of process.env.ORDER?[process.env.ORDER==='summit']:[false,true]){
       const b=fullRound(day,first);
       console.log(day,first?'lamp first':'mail first',Math.round(b.W.clock)+'s','falls',b.S.falls,'letters',b.S.delivered.join(', '),'postal round complete');
    }
 }
}

