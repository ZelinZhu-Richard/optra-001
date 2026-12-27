/* Storm relay. Iro lends the open parasol after a perfect dodge.
   Each ink colour can answer once before touchdown. Resolve each
   discharge with the incoming courier, even on a one-frame switch. */
function crewRainStreet(q){
 if(q.vigil)return !q.outcome;
 return !!q.book?.crane?.clear&&!q.alba&&!q.thread&&!q.plane&&!q.stag?.on&&
    !q.hart&&!q.pod&&!q.pleat&&!q.foldTrial&&!q.outcome&&
    (q.carbon&&q.playlist?.type==='carbon'||q.port&&q.playlist?.type==='city'&&q.archive?.mode==='idle');
}
function crewRainInvite(q,a,o){
 if(!crewRainStreet(q)||q.t<(q.rainRest||0)||a.swim||a.travel||a.climb||q.spring)return;
 q.rainward={ready:q.t+174,foe:o.id,start:0,marks:0,bolts:[],flying:false};
 crewEvent(q,'rainReady',a,{slot:a.slot,foe:o.id});
}
function crewRainTarget(q,a,z){
 const last=crewFind(q,z.foe);
 if(last&&Math.abs(last.y-a.y)<15&&crewGap(a,last)<21&&crewSight(q,a,last))return last;
 return crewChoose(q,a,{reach:19,forced:true,free:true});
}
function crewRainJump(q,a){
 const z=q.rainward;
 if(!z?.ready||q.t>z.ready||!crewRainStreet(q)||a.stun||a.swim||a.travel||a.climb||q.spring)return false;
 const o=crewRainTarget(q,a,z);
 const yaw=o?crewYaw(a,o):a.yaw;
 const floor=crewFloor(q,a.x,a.z,a.y+.28);
 z.foot={x:a.x,z:a.z,y:Math.max(a.y-2.6,floor,crewWaterline(q,a.x,a.z)),yaw};
 z.ready=0;z.start=q.t;z.flying=true;
 q.rainRest=q.t+615;
 a.glide=a.swim=a.ground=a.aim=false;
 a.action=null;a.leap=0;a.airDodge=false;a.airCuts=0;
 a.kx=a.kz=0;a.vy=15.93;a.vx*=.67;a.vz*=.67;
 a.safety=Math.max(49,a.safety);q.vigor=Math.min(100,q.vigor+12);
 q.tagCool=0;q.assist=139;
 crewRainStrike(q,z,a,true);
 return true;
}
function crewRainStrike(q,z,a,first=false){
 const mark=1<<a.slot;
 if(z.marks&mark)return;
 z.marks|=mark;
 const o=crewRainTarget(q,a,z);
 if(o)z.foe=o.id;
 z.bolts.push({t:q.t,impact:q.t+(first?22:12),role:crewRole(a),slot:a.slot,
    foe:o?.id||0,point:o?{x:o.x,y:o.y,z:o.z}:{...z.foot},from:{x:a.x,y:a.y+1,z:a.z},first});
 if(!first){
    a.vy=Math.max(a.vy,5.16);
    q.tagCool=Math.min(q.tagCool,39);
    q.assist=Math.max(q.assist,78);
 }
 crewEvent(q,'rainVault',a,{slot:a.slot,marks:z.marks,first});
}
function crewRainRelay(q,a,rescue){
 const z=q.rainward;
 if(!z?.flying||rescue||a.ground||a.swim||q.t-z.start>281||!crewRainStreet(q))return;
 crewRainStrike(q,z,a);
}
function crewRainTick(q){
 const z=q.rainward,h=crewLead(q);
 if(!crewRainStreet(q)||z.ready&&q.t>z.ready||h.hp<=0){
    q.rainward=null;return;
 }
 if(z.ready)return;
 const t=q.t-z.start;
 if(h.ground||h.swim||h.travel||h.climb||t>281)z.flying=false;
 for(const b of z.bolts){
    if(b.struck)continue;
    const o=crewFind(q,b.foe);
    const clear=o&&crewGap(h,o)<24&&Math.abs(h.y-o.y)<17&&crewSight(q,h,o);
    if(clear)Object.assign(b.point,{x:o.x,y:o.y,z:o.z});
    if(q.t<b.impact)continue;
    b.struck=true;
    // Never detonate through the intervening wall. If the foe
    // disappears, the last visible point gets a harmless spark.
    const a=crewOwner(q,b),last=z.marks===15&&b===z.bolts[z.bolts.length-1];
    const power=b.first?196:last?279:131;
    b.last=last;
    if(clear&&a?.hp>0){
       b.hits=crewBlast(q,a,b.point,last?4.39:2.96,{kind:'stormRelay',key:'rain',passive:true,
          power,guard:last?106:b.first?68:38,element:1,crack:last?213:0});
       if(b.hits){
          crewEnergy(a,7);crewPower(q,last?14:5);
          if(last)crewShield(q,a,221,327);
       }
    }
    crewEvent(q,'rainFork',b.point,{slot:b.slot,role:b.role,foe:b.foe,hits:b.hits||0,last});
 }
 if(!z.flying&&t>137&&q.t-z.bolts[z.bolts.length-1].impact>75)q.rainward=null;
}
