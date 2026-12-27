/* Timing and geometry are shared by the brush marks and the blade.
   Angles here run from the tail (+z) toward the right wing (+x). */
function crewIroSpoke(p,i,n){
 return p.angle0+i*TAU/p.count+p.sign*1.735*ss(0,p.hit,n);
}
function crewIroSweep(p,n){
 const second=p.form==='cleave'&&n>=53;
 const start=second?53:0;
 return p.angle0+(second?-p.sign:p.sign)*p.half*(2*ss(start,start+16,n)-1);
}
function crewIroRing(p,n){
 return p.form==='dive'?1.24+ss(0,137,n-26)*22.2:.611+p.reach*sat(n/(p.hit-1));
}
function crewIroStream(p,n){
 return p.sign*lerp(-48,48,sat(n/(p.hit-1)));
}
function crewIroDash(p,n){
 return (p.length||0)*ss(-2,p.hit-3,n);
}
function crewIroLine(x,z,a,width,from,to){
 const c=Math.cos(a),s=Math.sin(a),d=x*s+z*c;
 return Math.hypot(x*c-z*s,d-clamp(d,from,to))<=width;
}
function crewIroContact(p,seat,r,n=p.age-p.wind){
 const u=p.form==='dive'?p.end:p.origin;
 const x=seat.x-u.x,z=seat.z-u.z,d=Math.hypot(x,z);
 if(n<0||n>=p.hit)return 0;
 switch(p.form){
 case 'cleave':
 case 'sweep':{
    const back=n>=53;
    if(n>18&&!back||n>72||d>p.reach+r)return 0;
    const blade=crewIroSweep(p,n),prev=crewIroSweep(p,Math.max(back?53:0,n-1));
    const sector=Math.abs(prev-blade)*.5+.074+Math.asin(Math.min(1,(r+.27)/Math.max(d,.002)));
    if(d<r+.27||Math.abs(angDiff(Math.atan2(x,z),.5*(blade+prev)))<=sector)return back?2:1;
    return 0;
 }
 case 'dash':
    return crewIroLine(x,z,p.angle0,r+p.width,
       Math.max(0,crewIroDash(p,n-1)-1.4),crewIroDash(p,n)+1.643)?1:0;
 case 'dive':
    if(n<17&&d<=p.reach+r)return 1;
    if(n<26)return 0;
    return Math.abs(d-crewIroRing(p,n))<=p.width+r?2:0;
 case 'ring':return Math.abs(d-crewIroRing(p,n))<=p.width+r?1:0;
 case 'wheel':
    for(let i=0;i<p.count;i++){
       if(crewIroLine(x,z,crewIroSpoke(p,i,n),p.width+r,1.846,p.reach))
          return 1<<i;
    }
    return 0;
 case 'pools':
    for(let i=0;i<p.strokes.length;i++){
       const a=p.strokes[i],t=p.age-a.t;
       if(t>=0&&t<=16&&Math.hypot(seat.x-a.x,seat.z-a.z)<r+p.reach)return 1<<i;
    }
    return 0;
 case 'pass':
    return Math.abs(seat.z-p.lane)<=p.width+r&&Math.abs(seat.x-crewIroStream(p,n))<=r+3.17?1:0;
 case 'shelter':
    return d>p.reach?1:0;
 }
 return 0;
}
function crewIroTouch(q,p,h){
 const w=q.alba,seat=crewIroLocal(w,h,w.edge);
 const bit=crewIroContact(p,seat,h.r);
 if(!bit||p.touched&bit||seat.lift< -1.073)return 0;
 const jump=p.low||p.form==='dive'&&bit===2;
 if(jump&&seat.lift>.468){
    if(!(p.leapt&bit)){
       p.leapt=(p.leapt||0)|bit;w.leaps++;
       crewEvent(q,'clear',h,{foe:p.id,kind:p.key,slot:h.slot});
       q.vigor=Math.min(100,q.vigor+16);
    }
    return 0;
 }
 const high=p.form==='pools'||p.form==='shelter'||p.form==='dive';
 if(!high&&seat.lift>(p.form==='pass'?4.712:2.614))return 0;
 return bit;
}
function crewIroFlash(q,o,a,stuns){
 const w=q.alba;
 w.bolts.push({x:a.x,z:a.z,at:w.t,seed:++q.next,direct:stuns});
 w.thunder=Math.max(w.thunder,stuns?.48:.186);
 const at=crewIroWorld(w,a.x,a.z);
 crewEvent(q,'bolt',at,{foe:o.id,kind:'rain',direct:stuns});
}
function crewIroFire(q,o){
 const w=q.alba,p=o.plan;
 if(!p||o.phase!=='attack'||!o.hp||q.outcome||w.mode!=='duel')return;
 const n=p.age-p.wind,h=crewLead(q);
 if(n===0){
    crewEvent(q,'release',o,{foe:o.id,kind:p.key,dir:o.yaw});
    if(p.form==='ribs'){
       const k=(p.count-1)/2+Math.ceil(p.captured*.5);
       const target=crewIroWorld(w,p.mark.x,p.mark.z,h.height*.52);
       target.id=h.id;
       for(let i=-k;i<=k;i++){
          const angle=i*(p.angle/(1+.137*p.captured));
          crewShot(q,o,target,{kind:'shot',power:p.power,chain:true},
             {speed:18.496,r:p.width,steer:0,offset:angle,life:197});
       }
       p.spent=true;
    }
    if(p.form==='shelter'){
       w.thunder=.673;
       crewEvent(q,'bolt',o,{foe:o.id,kind:'dry',direct:false});
    }
 }
 if(p.spent)return;
 let struck=false;
 if(p.strokes.length)for(const a of p.strokes){
    if(!a.fired&&p.age>=a.t){
       a.fired=true;
       struck=!!o.iro.cover&&Math.hypot(o.feather.x-a.x,o.feather.z-a.z)<p.reach+.191;
       crewIroFlash(q,o,a,struck);
    }
 }
 const u=h.action,slip=u?.key==='dodge'&&u.age<=q.rules.window;
 const bit=crewIroTouch(q,p,h)||(slip&&crewIroTouch(q,p,u.origin));
 if(bit){
    p.touched|=bit;
    const low=p.form==='dive'&&bit===2;
    crewHurt(q,h,o,{kind:p.key,power:low?143:p.power,chain:p.chain,
       push:low?6:p.push??8.457,dir:crewYaw(o,h),lift:p.lift||0});
 }
 if(struck&&o.hp>0){
    w.returns++;o.iro.charged=true;
    crewEvent(q,'conductor',o,{foe:o.id,slot:h.slot});
    crewCrack(q,o,h,o.poise);
 }
}
