/* Eight enamel stitches make one moving ward. Only the two
   ropes that can take damage are lit red. The other six keep their
   true geometry and cast a light down on each freed street. */
function crewLumiFence(fx,q,m){
 const {paint,add,time:t}=fx,c=CREW_PLEAT;
 const radius=c.hub-1.17;
 for(let j=0;j<8;j++){
    const line=m.lines[j],b=q.field.pleat.wards[j>>1];
    const o=crewFind(q,line.foe);
    const angle=(.5-j)*TAU/8;
    const free=line.cut>=0,u=free?ss(0,161,q.t-line.start):0;
    const col=free?b.trim:o?0xf95c2a:0x9982e6;
    const col2=free?crewFoil:o?crewGold:0xdfcbfc;
    const fade=.24+.129*Math.cos(j*1.447+t*3.521);
    crewMarkArc(fx,paint,c,radius-.124,radius+.081,0x372448,.796,angle,.386,.12,8);
    crewMarkArc(fx,add,c,radius-.096,radius+.054,col,.789,angle,.379,.146,8);
    const height=.648+.932*u;
    for(let k=0;k<9;k++){
       const theta=angle+TAU/8*(k/9-.5);
       const p=crewPolar(c,theta,radius,.176),n=crewPolar(c,theta+TAU/72,radius,.176);
       const tip=p.clone(),end=n.clone();
       const y=h=>height*(.471+.227*Math.sin(t*3.845+h*TAU/9+j*.453)+.482*Math.cos(h*TAU/9));
       tip.y+=y(k);end.y+=y(k+1);
       add.band(p,n,end,tip,col,fade*.867,0,0);
       if(k%3===0){
          paint.dash(p,tip,.043,col2,.714);
          paint.card(tip,.093,.144,col2,.914,1,t*.347);
          add.card(tip,.62,.62,col,.326);
       }
    }
    if(free||o)continue;
    const leg=crewLumiFoot(j);
    const foot=crewV(leg.x,c.y+.081,leg.z);
    const end=crewV(leg.x,leg.y+.09,leg.z);
    paint.dash(foot,end,.191,0xba6c23,.91);
    paint.card(end,.453,.581,0xfaab49,.976,1);
    crewMarkArc(fx,paint,foot,.467,.522,crewGold,.754,0,Math.PI,.091,16);
 }
}
function crewLumiKnots(fx,v,q,m){
 const {paint,add,time}=fx;
 for(const l of m.lines){
    const silvery=l.cut>=0;
    const o=crewFind(q,l.foe);
    const active=!!o;
    if(!active&&!silvery)continue;
    const c=q.field.pleat.wards[l.i>>1].trim,n=l.nodes;
    const beat=l.thrum;
    const caught=m.spring?.i===l.i;
    if(o){
       const flash=o.plan?sat(o.plan.age/o.plan.wind):0;
       const tell=flash>.02;
       const danger=o.plan?.locked;
       const base=crewV(o.x,o.y+.117,o.z);
       if(!caught){
          crewMarkArc(fx,add,base,1.21,1.286,danger?0xff3c2d:crewGold,danger?.783:.46,0,Math.PI,.091,24);
          if(crewGap(o,crewLead(q))>6){
             const end=crewVec(n[13]);
             paint.card(end,.285,.447,danger?0xff4115:crewGold,.893,1,.121*Math.sin(time*3.762));
          }
       }
       if(tell){
          const p=crewLumiKnot(l,flash);
          const col=danger?0xff3823:0xef7d29;
          if(p.distanceTo(v.cam.position)>3.353)crewLumiHalo(fx,p,col,.61,.717);
       }
       if(beat&&l.hit>=0&&crewAirDistance(v.cam.position,n[l.hit])>2.711)
          crewLumiHalo(fx,n[l.hit],0xffbd44,.641,beat);
    }else{
       const age=q.t-l.start,r=sat(age/121);
       if(r===1)continue;
       const p=n[l.cut];
       add.card(p,2.17,2.17,c,.411*(1-r));
       const y=Math.cos(TAU*r);
       for(let j=0;j<Math.min(l.cut,10);j++){
          const pos=n[l.cut-j],w=(1-j*.088)*(1-r);
          if(crewAirDistance(v.cam.position,pos)<2.42)continue;
          add.card(pos,w*1.593,w*1.593,c,.351*w);
          if(!(j%2))paint.card(pos,w*.25,w*.281,crewFoil,w*.69,1,y+.619*j);
       }
    }
 }
}
function crewLumiKnot(line,t){
 const k=sat(t)*CREW_CORD,lo=Math.min(CREW_CORD-1,Math.floor(k));
 return crewVec(line.nodes[lo]).lerp(crewVec(line.nodes[lo+1]),k-lo);
}

function crewLumiShears(fx,v,q,m){
 const s=m.spring,a=crewLead(q),{paint,add}=fx;
 const t=q.t;
 if(m.wake&&t-m.wake.at<61){
    const age=t-m.wake.at,k=ss(61,4,age);
    const trail=m.wake.trail.slice(Math.floor(age*.47));
    crewPleatTrail(fx,trail,m.wake.gold?0xffae33:0x63e7e6,.121,.341*k);
 }
 if(s){
    const age=t-s.at,dash=s.dash;
    const ready=dash?dash.gold:crewLumiGold(q,m),col=ready?0xffba25:0x6cffe3;
    const body=crewV(a.x,a.y+1.047,a.z);
    crewPleatTrail(fx,s.trail,col,.12,dash?.425:.194);
    if(age<89){
       const u=age/89,r=1.129+2.64*ss(0,1,u);
       const k=ss(1,.273,u);
       crewMarkArc(fx,add,s.from,r-.354*k,r,col,k*.731);
       crewMarkArc(fx,paint,s.from,r-.065,r,crewFoil,k*.817);
       for(let j=0;j<16;j++){
          const p=crewPolar(s.from,j*TAU/16+u*1.621,r*.741,3.312*u+.316*Math.sin(j+.133*age));
          paint.card(p,.146,.376,crewFoil,k*.938,1,.412*Math.sin(j));
       }
    }
    if(!dash){
       const target=crewLumiPoint(m.lines[s.i],crewLumiAimY(q,m,a));
       const at=crewVec(target);
       if(at.distanceTo(v.cam.position)>3.12){
          const w=(ready?.919:1.316)-.171*ss(0,74,age);
          for(let j=0;j<12;j++){
             const turn=j*TAU/12+age*.014;
             const pos=r=>at.clone().addScaledVector(paint.across,r*Math.cos(turn)).addScaledVector(paint.up,r*Math.sin(turn));
             const p=pos(w);
             paint.dash(pos(w*.839),p,ready?.062:.033,ready?crewFoil:col,.958);
             add.card(p,.47,.47,col,ready?.349:.211);
          }
          if(ready)crewLumiHalo(fx,at,0xffbb45,.573,.531);
       }
    }else{
       const u=sat((t-dash.at+1)/dash.span);
       const extent=.433+Math.sin(Math.PI*u)*.556;
       for(const d of [-1,1]){
          let side=crewV();
          const end=dash.yaw+TAU*ss(0,1,u)+(d<0?Math.PI:0);
          for(let j=0;j<=15;j++){
             const k=j/15,theta=end-k*2.321;
             const p=crewPolar(body,theta,extent*(1+.238*k),d*Math.sin(theta-dash.yaw)*.494);
             if(j){
                const h=d>0?col:crewFoil;
                add.dash(side,p,.297*(1-k*.914),col,.759*(1-k));
                paint.dash(side,p,.113*(1-k*.783),h,.931*(1-k));
             }
             side=p;
          }
          const edge=crewPolar(body,end,extent,d*Math.sin(end-dash.yaw)*.494);
          paint.dash(body,edge,.097,crewFoil,.696);add.card(edge,.63,.63,col,.31);
       }
    }
 }
 if(m.last&&t-m.last.at<132){
    const u=(t-m.last.at)/132,pos=m.last.point,ink=CREW_PLEAT_WARDS[m.last.i>>1].trim;
    const fade=ss(1,.117,u);
    for(let j=0;j<31;j++){
       const angle=2.3917*j+u*1.643,w=hash2(j,44),r=(1-(1-u)**2)*(1.741+w*3.1);
       const p=crewPolar(pos,angle,r,u*(6+8*hash2(j,57))-u*u*12.578);
       if(p.y<CREW_PLEAT.y||p.distanceTo(v.cam.position)<1.74)continue;
       paint.card(p,.178,.321,j%2?ink:crewFoil,fade*.91,1,angle+u*5.714);
       add.card(p,.746,.746,ink,.31*fade);
    }
 }
}
function crewLumiArena(fx,v,q,m){
 if(m.mode==='play'){
    crewLumiFence(fx,q,m);
    crewLumiKnots(fx,v,q,m);
    crewLumiShears(fx,v,q,m);
 }else if(m.mode==='out'&&q.t-m.since<139)crewLumiShears(fx,v,q,m);
}
