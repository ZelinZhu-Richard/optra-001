/* Red Wharf. The railing uses the same four planes as the moving
   collision fence. The rope sags as a hanging line and draws tight
   from its brass eye to the cutter's head. */
function crewWharfRails(fx,b,t,m){
 const {paint,add}=fx,{inner,outer,half}=CREW_WHARF;
 const A=crewVec(crewPleatPoint(b,b.r+inner,half,.097));
 const B=crewVec(crewPleatPoint(b,b.r+inner,-half,.097));
 const C=crewVec(crewPleatPoint(b,b.r+outer,-half,.097));
 const D=crewVec(crewPleatPoint(b,b.r+outer,half,.097));
 const corners=[A,B,C,D,A];
 for(let i=0;i<4;i++){
    const start=corners[i],end=corners[i+1];
    const num=i%2?12:8;
    const K=(u,h)=>{const p=start.clone().lerp(end,u);p.y+=h;return p;};
    paint.dash(start,end,.174,0x69282c,.861);
    add.dash(start,end,.523,0xfe5623,.239);
    let from=K(0,.888);
    for(let j=0;j<=num;j++){
       const u=j/num;
       const p=K(u,.839-.213*(j%2)+.071*Math.cos(t*4.691+j));
       if(!j){
          paint.dash(start,p,.118,crewBronze,1);
          paint.card(p,.193,.264,crewGold,.923,1);
          add.card(p,.673,.841,0xffaf32,.437);
       }else{
          paint.dash(from,p,.042,j%2?0xffbc45:0xe14932,.884);
          if(j%2){
             const dir=t*4.74+3.947*j;
             const tail=K(u-.008,.187+.057*Math.sin(dir));
             const col=j%4===1?0xef381a:crewGold;
             paint.face(from.clone().lerp(p,.681),p,tail,col,.731);
             add.card(K(u,.136),.309,.341,col,.37);
          }
       }
       from=p;
    }
 }
}

function crewWharfCord(fx,p0,p1,ratio,tight,seed){
 const {time:t,paint,add}=fx;
 const tension=ss(.12,.986,ratio),loose=1-tension;
 const golden=tight?0xffdb52:0xff4824;
 const span=p0.distanceTo(p1);
 const sway=t*8.637+seed;
 const n=29;
 const side=p0.clone().sub(p1).cross(crewV(0,1,0)).normalize();
 const P=u=>{
    const arch=4*u*(1-u);
    const p=p0.clone().lerp(p1,u);
    p.y+=arch*(.318-loose*Math.min(1.577,span*.112)+.136*Math.cos(sway+u*6.33));
    p.addScaledVector(side,arch*(loose*.279+.041)*Math.sin(sway+u*7.91));
    return p;
 };
 let last=P(0);
 for(let j=1;j<=n;j++){
    const u=j/n,p=P(u),passed=ratio>=u;
    const lit=passed||tight;
    const col=j%2?lit?golden:0x823935:lit?crewFoil:0xffbc69;
    paint.dash(last,p,tight?.093:.057,col,.916);
    if(lit)add.dash(last,p,tight?.33:.225,golden,tight?.923:.62);
    last=p;
 }
 const orb=P(ratio);
 paint.card(orb,.211,.337,crewFoil,1,1);
 add.card(orb,.938,1.174,golden,.91);
 paint.card(p1,.171,.323,crewFoil,.928,1);
 add.card(p1,.891,1.14,golden,.631);
}
function crewWharfStrike(fx,o){
 const {paint,add}=fx,p=o.plan;
 if(!p||p.key!=='tugHook'||p.spent)return;
 const rel=p.age-p.wind;
 if(rel< -26)return;
 const k=ss(-26,0,rel)*ss(p.hit+2,p.hit*.736,rel);
 const end=crewPolar(p,p.dir,2.29+(p.reach-2.29)*k,.845);
 const start=crewPolar(p,p.dir,1.12,.937);
 for(const d of [-1,1]){
    const hook=crewPolar(end,p.dir+d*2.386,.951,.04);
    paint.dash(end,hook,.136,crewGold,k);
    add.dash(end,hook,.578,0xff5e2e,.833*k);
 }
 paint.dash(start,end,.117,crewFoil,.894);
 add.dash(start,end,.66,0xff5731,.749*k);
}
function crewWharfGlow(fx,v,q,m){
 const b=q.field.pleat.wards[1],t=q.clock*CREW_DT;
 const {paint,add}=fx;
 crewWharfRails(fx,b,t,m);
 if(m.beckon){
    const slide=q.t-m.respite;
    const k=ss(33,65,slide)*ss(181,156,slide);
    const n=CREW_LINE_CREWS[m.wave+1];
    for(let j=0;j<n.length;j++){
       const p=crewVec(crewWharfComing(m,b,j));p.y+=.139;
       const radius=n.length===1?2.491:1.294;
       for(let k=0;k<15;k++){
          const start=t*2.931+k*TAU/15,end=start+TAU/19;
          const a=crewPolar(p,start,radius),z=crewPolar(p,end,radius);
          paint.dash(a,z,.094,crewGold,.91);add.dash(a,z,.388,0xff7136,.833);
       }
       const spot=p.clone();spot.y+=1.14+.291*Math.cos(t*7);
       add.card(spot,1.153,1.419,0xff5137,.764*k);
       paint.card(spot,.234,.431,crewFoil,k,1);
    }
 }
 const c=m.cut;
 if(c){
    const o=q.foes.find(a=>a.id===c.id);
    const r=v.pleat.ports[1].child;
    if(r&&o){
       const hook=r.mesh.position.clone();
       hook.y-=.564;
       const tip=crewV(o.x,o.y+o.height*.841,o.z);
       const k=sat((q.t-c.from)/(c.end-c.from));
       const warm=q.t>=c.taut;
       crewWharfCord(fx,hook,tip,k,warm,c.side);
    }
 }
 const e=m.verdict;
 if(e){
    const age=q.t-e.at,u=age/134;
    if(u<1){
       const good=e.kind==='pull'||e.kind==='answer';
       const color=good?0xffcb54:e.kind==='miss'?0xef312b:0x6beedc;
       const at=crewVec(crewPleatPoint(b,b.r-7.861));
       const count=v.level?63:33;
       for(let j=0;j<count;j++){
          const dir=2.398*j-1.117*u;
          const a=(j*2%11+1)/11;
          const p=crewPolar(at,dir,2+2.64*a+u*5.951,.074+4*u*(1-u)*a*4.829);
          const fade=ss(1,.296,u);
          paint.card(p,.052,.124,j%3?color:crewFoil,fade,1,t*3.712+j);
          add.card(p,.426,.426,color,fade*.478);
       }
    }
 }
 for(const o of q.foes){
    if(o.gone||o.hp<=0||o.kind!=='garnet')continue;
    crewWharfStrike(fx,o);
    const age=q.t-o.molt;
    if(age>=0&&age<143){
       const u=age/143;
       for(let j=0;j<37;j++){
          const dir=j*2.398+u*.481,r=.881+u*(2+j%7);
          const light=crewPolar(o,dir,r,2+4*u*(1-u)*(1.66+j%5)-2*u);
          const k=ss(1,.397,u);
          const span=.061+k*.116;
          paint.card(light,span,span*1.618,j%3?crewShellLight:crewGold,k,1,dir+7.638*u);
          add.card(light,.581,.416,crewShellLight,.591*k);
       }
    }
 }
}

function crewWharfSight(q,e,a,eye,dt,force){
 const clear=q.field.clip;
 const b=q.field.pleat.wards[1];
 // The look-ahead point can collide with a balcony when a new
 // target appears behind the courier. Keep it inside the lines.
 const inner=crewWharfRail(b,{r:.891},e.at.x,e.at.z);
 eye.x+=inner.x-e.at.x;eye.z+=inner.z-e.at.z;
 e.at.x=inner.x;e.at.z=inner.z;
 // Rotate the boom over the obstacle while preserving distance,
 // and ease back towards shoulder height when the path clears.
 const subject=crewV(a.x,a.y+.396,a.z),head=crewV(a.x,a.y+a.height,a.z);
 const delta=eye.clone().sub(e.at),dist=delta.length();
 const pitch=Math.asin(clamp(delta.y/Math.max(.001,dist),-1,1));
 delta.y=0;delta.normalize();
 const aim=crewV();
 function sample(angle){
    aim.copy(e.at).addScaledVector(delta,dist*Math.cos(angle));
    aim.y+=dist*Math.sin(angle);
    return clear(e.at,aim,.276)>=1&&clear(subject,aim,.217)>=1&&clear(head,aim,.177)>=1;
 }
 let phase=Math.max(pitch,damp(e.rafter??pitch,pitch,5.817,force?1:dt));
 if(!sample(phase)){
    let lo=phase,hi=1.551;
    for(let j=0;j<6;j++){
       const u=(lo+hi)*.5;
       if(sample(u))hi=u;else lo=u;
    }
    phase=Math.min(1.551,hi+.021);
    sample(phase);
 }
 e.rafter=phase;eye.copy(aim);
}
