/* One more circle. This chapter receives its own encounter state
   over the live Quire field. Its map, conditions, party and arms
   come from home. Nothing up here can become a landing checkpoint. */
const CREW_ALBA_SCENES={arrive:1728,change:684,lift:159,quiet:925,home:1632,lost:516};
function crewAlbaBegin(q,options={}){
 const h=crewLead(q),arrival=!!options.arrive;
 if(q.alba?.keeper)return q.alba;
 const w=crewAlbaWatch(q,options.t??(arrival?930:2658),options.bank||0);
 q.foes=[];q.stag=null;q.spring=null;
 q.effects.length=0;q.shots.length=0;
 q.playlist={type:'alba',title:'One More Circle',id:0};
 const c=q.carbon;
 c.dialog=null;c.notices.length=0;c.threat=1;c.save=false;
 const hp=options.hp??[37400,79700,129450][q.level];
 const o=crewFoe(q,'iro',w.pose.x,w.pose.z,{hp,aware:true,wait:options.wait??98});
 o.iro={side:1,previous:null,after:null,height:0,canopy:0,cover:0,
    glance:0,puncture:false,half:Math.round(hp*.532),count:0,reel:0};
 o.anchored=true;o.agro=500;
 o.poise=[555,901,1314][q.level];
 Object.assign(w,{keeper:o,mode:arrival?'arrive':'duel',moment:0,duel:0,duration:0,hands:0,
    night:1,storm:options.bank||0,rise:0,thunder:0,bolts:[],breaks:0,finishes:0,
    leaps:0,returns:0,rescues:0,reaches:0,round:1,lastFoot:0,focusAt:0,stage:0,
    letter:!!options.letter,home:!!options.home,soft:!!options.soft,
    onTick:crewAlbaStory,options:{...options},seat:{x:0,z:4.2},skip:false});
 crewAlbaBoard(q,h,0,4.2);
 crewAlbaBoard(q,o,0,-3.03,angDiff(w.pose.yaw+Math.PI,0));
 c.boss=o;
 q.focus=q.soft=o.id;
 q.threat=568;q.peace=0;
 for(const a of q.heroes)a.energy=Math.max(a.energy,48);
 q.vigor=100;
 crewClear(q);q.events=[];
 if(arrival)crewAlbaCurtain(q);
 crewEvent(q,'circle',h,{mode:w.mode,round:1});
 return w;
}
function crewAlbaMode(q,mode){
 const w=q.alba;
 w.mode=mode;w.moment=0;w.skip=false;
 crewAlbaCurtain(q);
 crewEvent(q,'circle',crewLead(q),{mode,round:w.round});
}
function crewAlbaQuiet(q){
 const h=crewLead(q),w=q.alba,o=w.keeper;
 crewClear(q);
 q.focus=q.soft=0;
 q.shots=[];q.effects=[];q.kite=q.stars=q.spare=q.relay=q.ninth=null;q.beasts=[];
 q.jolt=0;q.halt=q.slow=q.fraction=0;q.slowRate=1;q.assist=0;q.rest=0;q.tagCool=0;
 o.plan=null;o.iro.after=null;o.iro.cover=0;
 o.pull=null;o.vx=o.vz=o.iro.glance=0;
 o.open=o.stun=o.flash=o.iro.height=o.iro.reel=0;
 o.phase=o.hp?'rest':'down';o.age=0;
 for(const a of q.roster){
    a.action=null;a.aim=false;
    a.stun=a.stay=a.chain=a.entry=a.flash=0;
    a.fade=a===h?1:0;a.kx=a.kz=a.vx=a.vz=0;
 }
}
function crewAlbaRelease(q,wait=71){
 const w=q.alba,h=crewLead(q),o=w.keeper;
 crewClear(q);
 crewAlbaMode(q,'duel');
 o.wait=wait;o.phase='rest';o.age=0;o.iro.height=o.iro.cover=o.iro.canopy=0;
 q.focus=q.soft=o.id;q.threat=490;
 q.vigor=100;h.safety=Math.max(h.safety,40);
 q.controls.yaw=q.controls.dir=crewYaw(h,o);
 w.call=w.gaze=0;w.lastFoot=w.t;
}
function crewAlbaFall(q,w,h){
 const o=w.keeper;
 w.rescues++;
 const off=crewIroLocal(w,h);
 const pull=crewIroLimit(clamp(w.seat.x,-21,21)*.707,clamp(w.seat.z,-3.2,3.2),2.811);
 if(Math.hypot(pull.x-o.feather.x,pull.z-o.feather.z)<3.67)pull.x+=o.feather.x>0?-4.741:4.741;
 w.catch={x:off.x,z:off.z,y:off.lift,to:pull,fast:false};
 crewAlbaQuiet(q);
 crewAlbaMode(q,'lift');
 h.feather=null;
 h.ground=false;h.glide=true;
}
function crewAlbaLift(q,w){
 const h=crewLead(q),o=w.keeper,a=w.catch,t=w.moment;
 const finish=a.fast?127:CREW_ALBA_SCENES.lift;
 if(!a.fast&&t>23&&t<83&&crewConsume(q,CREW_KEY.cut)){
    a.fast=true;
    crewEnergy(h,29);crewPower(q,8);
    crewEvent(q,'feather',h,{slot:h.slot});
 }
 const u=ss(21,finish,t),r=ss(0,65,t);
 const x=lerp(a.x,a.to.x,u),z=lerp(a.z,a.to.z,u);
 const y=lerp(a.y,0,r)-2.45*Math.sin(r*Math.PI)+6.18*Math.sin(Math.PI*u);
 const at=crewIroWorld(w,x,z,y,w.mark);
 h.x=at.x;h.y=at.y;h.z=at.z;
 h.yaw=crewYaw(h,o);h.vy=t<48?1:-1;
 if(t<finish)return;
 crewAlbaBoard(q,h,a.to.x,a.to.z,h.yaw);
 if(!a.fast&&w.rescues>1)h.hp=Math.max(1,h.hp-Math.round(h.max*.084));
 crewAlbaRelease(q,103);
}
function crewAlbaStory(q,w){
 const o=w.keeper,h=crewLead(q);
 if(!o)return;
 if(w.mode==='duel'){
    w.duel++;w.elapsed++;
    q.threat=Math.max(468,q.threat);q.peace=0;
    q.carbon.threat=1;
    if(w.round===2)w.stage++;
    if(q.outcome==='lost'){
       q.outcome=null;
       crewAlbaQuiet(q);crewAlbaMode(q,'lost');return;
    }
    if(!o.hp){
       crewAlbaQuiet(q);crewAlbaMode(q,'quiet');return;
    }
    if(!o.second&&o.hp<=o.iro.half){
       crewAlbaQuiet(q);w.round=2;crewAlbaMode(q,'change');
       o.second=true;o.cycle=0;
       return;
    }
    if(h.ground&&h.feather){
       w.lastFoot=w.t;w.seat.x=h.feather.x;w.seat.z=h.feather.z;
    }else{
       const m=crewIroLocal(w,h,w.edge);
       if(m.lift< -3.26||m.edge< -8.63||m.edge>=-.111&&m.lift<-.293||h.swim||w.t-w.lastFoot>423)
          crewAlbaFall(q,w,h);
    }
 }
}

function crewAlbaDirected(q){
 const w=q.alba,o=w.keeper,h=crewLead(q),m=w.mode;
 if(w.skip&&m!=='duel'&&m!=='lift'&&CREW_ALBA_SCENES[m]){
    // Consume the same ticks when a sequence is skipped. Skill
    // timers, cooldowns, wind and landmarks all agree at handover.
    w.skip=false;
    crewAlbaDirected(q);
    while(!q.outcome&&m===w.mode&&w.moment<CREW_ALBA_SCENES[m])crewStep(q);
    return true;
 }
 w.skip=false;
 w.moment++;
 w.thunder*=.93;
 if(w.curtain&&w.curtain.p!==o.plan){
    const c=w.curtain;if(!c.leave)c.leave=w.t;
    if(w.t-c.leave>131)w.curtain=null;
 }
 while(w.bolts.length&&w.bolts[0].at<w.t-97)w.bolts.shift();
 w.bank=w.storm;
 if(m==='duel'){
    if(w.round===2)w.storm=Math.min(1,w.storm+.001);
    w.call=ss(.918,1,Math.sin(w.t*.00241))*.47;
    return false;
 }
 if(m==='lift')crewAlbaLift(q,w);
 else crewAlbaAct(q,w,h,o,m);
 if(w.mode!=='duel')crewClear(q);
 if(q.onSample)q.onSample(q);
 return true;
}
