/* Street patrols are indexed by distance along unfolded paper,
   just like the clock shadows. The courier's side of the street
   is kept clear even when two messengers meet on a hinge. */
function crewPostbirdPath(b,j,t){
 const p=CREW_PLEAT;
 const phi=t*.143+j*TAU/5+b.i*.812;
 const side=Math.cos(phi),h=ss(-.15,.15,side);
 const unrolled=44.81+33.946*Math.sin(phi);
 const L=4*p.span;
 const along=clamp(unrolled-p.hub,0,L);
 const r=unrolled+along*(Math.cos(b.theta)-1);
 const lane=(2*h-1)*(3.908+.388*Math.sin(1.396*t+j));
 const across=ss(-.5,2.3,unrolled-p.hub)*ss(L+.31,L-2.36,unrolled-p.hub);
 const floor=crewPleatFoot(b,r);
 // Flap over a moving crease and use a short gliding stride
 // where the resting slope is steeper than a walk.
 const fold=b.move?Math.sin(Math.PI*b.move.age/p.duration):0;
 const high=across*(fold*fold*(4.41+1.071*Math.sin(phi))+b.open*.363);
 const air=across*sat(b.open*.818+fold*1.93);
 const pt=crewPleatPoint(b,r,lane);
 const pace=Math.abs(side)*(1-air);
 const grade=across*Math.tanh(4.733*Math.sin(along*Math.PI/p.span));
 const step=unrolled*3.211+j*.731;
 const hop=Math.abs(Math.sin(step))*.091*pace;
 const yaw=Math.atan2(-b.dx,-b.dz)+(1-h)*Math.PI;
 const slope=grade*(2*h-1)*b.theta;
 return {...pt,y:floor+high+hop+.058,yaw,pace,air,step,slope,ground:floor,
    nod:slope*.189-.142*pace-.39*air,bank:Math.sin(step)*pace*.17+air*.151*Math.sin(t*2.472)};
}

function crewPostbirdRoost(b,j,t){
 const d=j%2?1:-1;
 const lean=Math.sin(t*.891+j+b.i);
 const onHub=j<7;
 const r=onHub?13.89+lean*.541:b.r-(j<8?9.318:4.832);
 const s=d*(onHub?9.961:j<8?8.841:8.713);
 const h=!onHub&&j>=8?1.622:0;
 const base=crewPleatPoint(b,r,s,h);
 const petal=ss(.576,1,Math.sin(2.13*t+j*4.647));
 const yaw=Math.atan2(b.dx,b.dz)-d*(onHub?1.187:1.52)+lean*.219;
 return {...base,y:base.y+.047+petal*.097,yaw,ground:base.y,pace:petal*.427,step:t*8.128,
    slope:0,air:0,bank:.132*lean,nod:-.139*petal};
}
function crewPostbirdLetter(b,i,t){
 const u=(t*.096+i*.223)%1;
 const elbow=Math.sin(Math.PI*u);
 const x=lerp(b.r-2.51,7.631,u);
 const side=(i===1?-1:1)*(3.919+Math.sin(t*1.4+i)*.87)*elbow;
 const p=crewPleatPoint(b,x,side);
 const h=1.991+(7.373+i*1.749+9.71*b.open)*elbow+.417*Math.cos(t*3+i);
 const floor=crewPleatFoot(b,x);
 const y=Math.max(p.y+h,floor+1.516+.643*i);
 return {...p,y,yaw:Math.atan2(b.dx,b.dz)+.143*Math.sin(t*1.327),
    step:t*7.163,pace:0,air:1,ground:floor,slope:0,bank:.273*Math.sin(t*1.643+1.315*i),nod:-.393+.177*u,
    show:ss(0,.08,u)*ss(1,.914,u)};
}
function crewPostbirds(v,q){
 const a=crewLead(q),field=v.pleat,m=q.pleat?.active;
 const close=crewGap(a,CREW_PLEAT);
 const finale=m?.i===4;
 if(close>169||finale){
    if(field.birds){field.birds.at=0;crewPostbirdEnd(field.birds);}
    return;
 }
 const batch=field.birds??=crewPostbirdFlock(v);
 const calm=CALM,limit=v.level?108:65;
 const t=q.t*CREW_DT;
 batch.at=0;
 for(const b of q.field.pleat.wards){
    const lit=q.book.pleat.lit&1<<b.i;
    const active=m?.i===b.i&&m.mode!=='won';
    // The first couriers set off as soon as the lamp is restored.
    const since=q.pleat?.lightAt?.[b.i];
    const mail=since==null?t+3.23*b.i:(q.t-since)/120;
    for(let j=0;j<12;j++){
       if(!lit&&(j===2||j===4||j===10||j===11))continue;
       if(!v.level&&(j===3||j===4||j===6||j===7||j===11))continue;
       const letter=j>=10;
       if(active&&(j>=7||m.i===0&&j<5))continue;
       const u=b.i*.931+j*1.763;
       const k=calm?.571*t:t;
       const o=j<5?crewPostbirdPath(b,j,k):letter?crewPostbirdLetter(b,j-10,mail):crewPostbirdRoost(b,j,k);
       if(letter&&since!=null&&mail<j-10)continue;
       if(active&&crewGap(o,b.stand)<14.91)continue;
       const dist=crewAirDistance(a,o);
       if(dist>limit)continue;
       const near=ss(3.841,.843,dist);
       const shy=ss(2.681,.423,dist)*ss(2.361,.763,Math.abs(o.y-a.y));
       if(shy>.01){
          // Hop clear without changing the player's footing.
          o.y+=shy*1.888;o.air=sat(o.air+shy);
          o.x-=b.dz*shy*(j%2?1:-1)*.936;o.z+=b.dx*shy*(j%2?1:-1)*.936;
       }
       const look=angDiff(crewYaw(o,a),o.yaw);
       if(j>=5&&!letter)o.yaw+=near*.676*look;
       o.glance=clamp(angDiff(crewYaw(o,a),o.yaw),-.799,.799)*ss(8.97,2.74,dist)+.116*Math.sin(k*.92+u);
       o.tip=.121*Math.cos(k*2.372+u)+.134*near;
       o.wing=k*19.371+u;
       const animated=ss(0,.531,mail);
       const size=letter?1.013:j>=5?1.098:.769+.226*(.5+.5*Math.sin(u*3.61));
       o.size=size*ss(limit,limit-14,dist)*ss(.47,2.317,crewAirDistance(o,v.cam.position))*
          (o.show??1)*((j===2||j===4||letter)?animated:1);
       if(o.size<.026)continue;
       o.col=lit?b.trim:b.ink;o.lit=!!lit;o.mail=letter;o.ward=b.i;
       crewPostbirdWrite(batch,o);
    }
 }
 crewPostbirdEnd(batch);
}
function crewPostbirdInk(fx,v,q){
 const flock=v.pleat.birds;
 if(!flock?.at)return;
 const {add,paint}=fx,p=crewLead(q);
 for(const o of flock.record){
    if(crewGap(o,p)>56)continue;
    if(o.mail){
       const at=crewPoint(o,0,.354*o.size,-.312*o.size);
       at.yaw=o.yaw;
       paint.card(at,.444*o.size,.33*o.size,crewFoil,.819,1);
       add.card(at,2.616*o.size,2.616*o.size,o.col,.44);
       for(let j=0;j<6;j++){
          const f=j/6;
          const pt=crewPoint(at,Math.sin(f*3.1+o.wing*.103)*f*.531,.343*f,-f*3.583);
          add.card(pt,.718*o.size,.347*o.size,o.col,.441*(1-f));
       }
    }else{
       const height=o.y-o.ground;
       const alpha=ss(2.78,.11,height)*ss(.34,.671,o.size);
       if(alpha<=.01)continue;
       const along=crewV(-Math.sin(o.yaw),Math.tan(o.slope),-Math.cos(o.yaw));
       const across=crewV(Math.cos(o.yaw),0,-Math.sin(o.yaw));
       paint.card(crewV(o.x,o.ground+.088,o.z),o.size*1.088,o.size*.981,0x201b31,.711*alpha,7,0,across,along);
    }
 }
}
