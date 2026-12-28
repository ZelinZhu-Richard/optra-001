/* Nacre and the Dredge. The winches hang above Windrow Shore.
   A cross on the same patch of ground never starts the fight.
   Follow the bell's own address to answer the distress call. */
const nacreSite={id:'nacre',type:'nacre',title:'Nacre',icon:'◎',ink:'#883242',x:-141,y:104,z:52,
 hint:'A bell above Windrow Shore. Turn the Dredge’s hooks back and cut three anchor lines.'};
const nacreOpen=()=>moraEarned()&&trip.focus===nacreSite.id;
const nacreFight=()=>freeMora()?.nacre;
const nacreLog=()=>highLog()?.nacre;
const nacreAnchors=[2,3,5];
const nacreSnares=[
 ['hook','low'],
 ['low','hook','right'],
 ['high','left','right','hook','low','hook']
];
const nacreMoves={
 hook:{title:'Flying hook',hit:327,window:56},
 low:{title:'Chain at the waterline',hit:256,window:127},
 high:{title:'Falling boom',hit:238,window:134},
 left:{title:'Break to port',hit:217,window:139},
 right:{title:'Break to starboard',hit:217,window:139}
};
const nacreOpening=750,nacreFarewell=1140;
function nacreBook(v){
 const wins=Number.isSafeInteger(v?.wins)&&v.wins>0&&v.wins<=99999?v.wins:0;
 const cuts=Number.isSafeInteger(v?.cuts)&&v.cuts>0&&v.cuts<=2?v.cuts:0;
 return {wins,cuts,best:wins&&Number.isSafeInteger(v.best)&&v.best>=1800&&v.best<=86400*120?v.best:0,
    clear:!!wins&&v.clear===true,pearls:!!wins&&v.pearls===true};
}
function nacreStart(r){
 const book=highLog().nacre??=nacreBook();
 const part=book.cuts;
 const g=r.nacre={...nightString(),state:'rise',tick:0,age:0,
    angle:Math.atan2(P.x-nacreSite.x,P.z-nacreSite.z),part,from:part,life:5,
    lock:nacreAnchors[part],turn:0,guard:0,wait:0,stun:0,ring:0,kick:0,shot:null,
    flash:0,good:false,bright:false,elapsed:0,hurt:0,parries:0,whiteShots:0,arrows:0};
 r.beat=-1;
 onHigh('sos',nacreSite,g);
 return g;
}
function nacreState(g,state){
 Object.assign(g,nightString());
 g.state=state;g.age=g.guard=g.wait=0;g.shot=null;g.kick=0;
 if(state==='fight')onHigh('alarm',nacreSite,g);
}
function nacreLeave(r){
 delete r.nacre;
 moraSteer(r);
 IN.sunTap=IN.sunbow=0;
 if(trip.focus===nacreSite.id)trip.focus=highPost.id;
 onHigh('clear-air',nacreSite);
}
function nacreAttack(g){
 const list=nacreSnares[g.part];
 const move=list[g.turn%list.length];
 const q=nacreMoves[move],left=q.hit-g.age;
 return {move,title:q.title,hit:q.hit,left,soon:left<=q.window&&left>=0};
}
function nacreAngle(g,t=g.tick){
 return g.angle-t*(.193/120);
}
function nacrePoint(angle,side,y,out){
 const s=Math.sin(angle),c=Math.cos(angle);
 return {x:nacreSite.x+c*side+s*out,y:nacreSite.y+y,z:nacreSite.z-s*side+c*out};
}
// Tag each brass clasp at the same moving socket the artist draws.
// This is a world point. The arrow approaches in the island's wind.
function nacreLock(g,t=g.tick,part=g.part){
 const u=t/120,a=nacreAngle(g,t);
 const phi=2.087*part+.363*Math.cos(u*1.146)-1.32;
 return nacrePoint(a,5.16*Math.sin(phi),6.173+4.61*Math.cos(phi)+Math.sin(u*1.171)*.718,5.893);
}
function nacreSeat(g,r){
 const a=nacreAngle(g),s=Math.sin(a),c=Math.cos(a);
 const live=g.state==='fight'||g.state==='open';
 const x=live?clamp(IN.x,-1,1)*6.63:0;
 const y=live?clamp(IN.y,-1,1)*5.64:0;
 const lift=nightLift(r)*6.48;
 const q=nacrePoint(a,x,y+lift,22);
 // Follow the orbit tangent. Crosswind and impulse decay into the
 // target smoothly. Neither the turn nor a hit teleports either boot.
 const yaw=a+.24;
 const turn=clamp(angDiff(yaw,P.yaw)*5.317,-1.923,1.923);
 r.turn=damp(r.turn,clamp(-turn/.169+x*1.14,-11.93,11.93),5.99,STEP);
 P.yaw+=turn*STEP;
 const pull=d=>clamp(d*5.127,-17.25,17.25);
 return {vx:-4.246*c+pull(q.x-P.x),vy:clamp(6.19*(q.y-P.y),-23.62,23.62),vz:4.246*s+pull(q.z-P.z)};
}
function nacreLocal(g,p=P){
 const a=nacreAngle(g),x=p.x-nacreSite.x,z=p.z-nacreSite.z;
 return {x:Math.cos(a)*x-Math.sin(a)*z,y:p.y-nacreSite.y,z:Math.sin(a)*x+Math.cos(a)*z};
}
function nacreSafe(g,move=nacreAttack(g).move){
 const p=nacreLocal(g);
 if(move==='hook')return Math.hypot(p.x,p.y)>3.713;
 if(move==='low')return p.y>2.69;
 if(move==='high')return p.y< -2.69;
 return move==='left'?p.x< -2.92:p.x>2.92;
}
function nacreRelease(g){
 const book=nacreLog();
 g.lock=0;g.ring=82;
 if(g.part<2){
    book.cuts=g.part+1;
    nacreState(g,'sever');onHigh('cut-cable',nacreSite,g);return;
 }
 book.wins=Math.min(99999,book.wins+1);
 book.cuts=0;
 if(!g.from){
    book.best=Math.min(book.best||Infinity,g.elapsed);
    if(!g.hurt)book.clear=true;
    if(g.whiteShots===g.arrows&&g.arrows>0)book.pearls=true;
 }
 nacreState(g,'free');onHigh('freed',nacreSite,g);
}
function nacreBolt(g){
 const b=solarShot(g.bow,IN.cam,IN.pitch,-1,t=>nacreLock(g,g.tick+t*120));
 b.id=g.arrows+1;
 return b;
}
function nacreBow(g,down){
 if(g.shot){
    const b=g.shot;
    if(b.tip<b.span){
       solarFly(b,STEP);
       if(b.tip===b.span){
          const hit=!b.blocked&&distanceTo(solarArc(b,b.tip),nacreLock(g))<.737;
          g.flash=47;g.good=hit;
          if(hit){
             if(b.perfect)g.whiteShots++;
             g.lock-=b.perfect?g.bright?3:2:1;
             g.bright=false;
             if(g.lock<=0){nacreRelease(g);return;}
          }
          onHigh(hit?'strike-lock':'glance',nacreSite,g);
       }
    }else if((b.age+=STEP)-b.span>.1)g.shot=null;
    return;
 }
 if(down&&g.age<nacreOpening){
    g.held=true;g.bow=Math.min(3,g.bow+STEP);
    if(solarWhite(g.bow)&&!g.white)onRoad('white',g);
    g.white=solarWhite(g.bow);g.aim=nacreBolt(g);
 }else if(g.held){
    g.shot=nacreBolt(g);g.arrows++;g.kick=.276;Object.assign(g,nightString());
    onRoad('fire',g.shot);
 }
}
function nacreHit(g,move){
 if(move==='hook'&&g.guard>0&&!nacreSafe(g,move)){
    g.bright=g.guard>=38;
    g.parries++;g.ring=78;
    nacreState(g,'back');onHigh('deflect',nacreSite,g);
 }else if(nacreSafe(g,move)){
    g.guard=0;
    onHigh('evade',nacreSite,g);
 }else{
    g.life--;g.stun=71;g.hurt++;
    if(!g.life){nacreState(g,'fall');onHigh('lost-hook',nacreSite,g);return;}
    onHigh('snagged',nacreSite,g);
 }
}
function nacreStep(r,g,go,lift,draw){
 g.tick++;g.age++;
 for(const key of ['guard','wait','stun','ring','flash'])if(g[key])g[key]--;
 if(g.kick)g.kick=Math.max(0,g.kick-STEP);
 if(g.state==='rise'){
    if(g.age>=454||go||lift||draw)nacreState(g,'fight');
 }else if(g.state==='fall'){
    if(go&&g.age>44)nacreStart(r);
 }else if(g.state==='free'){
    if(go||g.age>=nacreFarewell)nacreLeave(r);
 }else{
    g.elapsed++;
    if(lift&&(r.beat<0||r.tick-r.beat>=131)){
       r.beat=r.tick;onHigh('upstroke',supper,r);
    }
    if(g.state==='fight'){
       const v=nacreAttack(g);
       if(go&&v.move==='hook'&&v.left>=0&&!g.wait){
          // The player pressed with age-1 on screen. This step is
          // already the first of the 56 ticks in the white band.
          g.guard=nacreMoves.hook.window;g.wait=107;
          onHigh('catch-hook',nacreSite,g);
       }
       if(v.left===nacreMoves[v.move].window)onHigh('brace',nacreSite,g);
       if(v.left===0)nacreHit(g,v.move);
       else if(v.left< -81){
          g.turn++;nacreState(g,'fight');
       }
    }else if(g.state==='back'){
       if(g.age>=73){nacreState(g,'open');onHigh('open-lock',nacreSite,g);}
    }else if(g.state==='open'){
       nacreBow(g,draw);
       if(g.state==='open'&&g.age>nacreOpening&&!g.shot){
          g.bright=false;g.turn++;nacreState(g,'fight');
       }
    }else if(g.state==='sever'&&g.age>=221){
       g.part++;g.turn=0;g.lock=nacreAnchors[g.part];g.bright=false;
       g.life=Math.min(5,g.life+1);nacreState(g,'fight');
    }
 }
 if(r.nacre)moraGlide(r,nacreSeat(r.nacre,r));
}
