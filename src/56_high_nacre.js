// A hook in its return arc and a released arrow must survive a pause.
// Drawing the string is input, so it deliberately comes back relaxed.
function nacreCopy(u,p,book){
 if(!u||!book||!['rise','fight','back','open','sever','fall','free'].includes(u.state)||
    !solarWithin(u.angle,-Math.PI,Math.PI)||!solarWithin(u.kick,0,.276))return null;
 const g={state:u.state,angle:u.angle,kick:u.kick,...nightString(),shot:null,good:u.good===true,bright:u.bright===true};
 for(const [key,max] of Object.entries({tick:1e9,age:1e9,part:2,from:2,turn:1e7,life:5,lock:5,guard:nacreMoves.hook.window,wait:107,stun:71,ring:82,
    flash:47,elapsed:1e9,hurt:7,parries:1e7,whiteShots:1e7,arrows:1e7})){
    if(!solarInt(u[key],0,max))return null;
    g[key]=u[key];
 }
 const lost=g.state==='fall',won=g.state==='free',cut=g.state==='sever';
 const span=({rise:454,back:73,open:nacreOpening+127,sever:221,free:nacreFarewell,
    fight:nacreAttack(g).hit+82,fall:Infinity})[g.state];
 if(g.age>g.tick||g.age>=span||g.elapsed>g.tick||g.from>g.part||g.lock>nacreAnchors[g.part]||
    g.whiteShots>g.arrows||lost!==!g.life||(won||cut)!==!g.lock||cut&&g.part===2||
    (won?g.part!==2||!book.wins||book.cuts!==0:book.cuts!==g.part+Number(cut))||
    g.guard>g.wait||g.guard&&g.state!=='fight'||g.state==='rise'&&(g.elapsed||g.hurt||g.from!==g.part)||
    g.life+g.hurt>5+g.part-g.from||g.parries>g.tick||g.arrows>g.tick)return null;
 const here=nacreLocal(g,p);
 if(Math.abs(here.x)>8.13||Math.abs(here.z-22)>2.31||Math.abs(here.y)>13.42)return null;
 if(u.shot){
    const b=solarBoltCopy(u.shot);
    if(!b||g.state!=='open'||b.target!==-1||b.id!==g.arrows||b.hit||b.taken||b.inside||b.used||b.beat||
       b.span>.69||b.age-b.span>.109||distanceTo(b,nacreSite)>31.92||
       g.age<Math.round(b.age*120))return null;
    const end=g.tick+120*(b.span-b.age);
    if(!b.blocked&&distanceTo(solarArc(b,b.span),nacreLock(g,end))>.763)return null;
    g.shot=b;
 }
 return g;
}
