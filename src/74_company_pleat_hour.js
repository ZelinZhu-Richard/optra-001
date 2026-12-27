/* The brass dials are divided into minutes on the actual sheet,
   including the last dial which crosses the fold line. A rewind
   retraces the same ribbon in reverse as the quays slide in. */
const crewHourTints=[0x67edff,0xfe83cf];
function crewHourFigures(v,q,m,t){
 const live=m?.i===3&&(m.mode==='rewind'||m.mode==='play');
 const a=crewLead(q),p=v.pleat;
 if(!live&&!p.clocks)return;
 if(!p.clocks){
    const clocks=p.clocks=[];
    v.live.push(()=>{for(const r of clocks)crewDropRig(r);});
 }
 for(let i=0;i<2;i++){
    const o=live?m.friends[i]:null;
    let r=p.clocks[i];
    if(!o?.here){if(r)r.mesh.visible=false;continue;}
    if(!r||r.role!==crewRole(a)||r.arm!==a.arm){
       crewDropRig(r);
       r=p.clocks[i]=crewRig(crewRole(a),a.arm,true);
       // Render the tinted figure after the translucent faces and minute hands.
       r.mesh.renderOrder=i+43;r.mesh.castShadow=false;
       r.mesh.material.userData.u.uSilk.value.set(i?0x9742aa:0x0e94aa);
       v.sc.add(r.mesh);
    }
    const d=crewGap(a,o.here);
    r.mesh.visible=d>.073;
    if(!r.mesh.visible)continue;
    const fade=lerp(.113,.896,ss(.071,1.672,d));
    const shadow={...a,...o.here,action:null,flash:0,fade,travel:null,stun:0};
    crewPose(r,shadow,m.cursor*CREW_DT+.17*i,{wind:q.climate.windX});
    r.show.set(fade,0,.493,1);
 }
}
function crewHourDial(fx,b,m,dial,i,phase){
 const {add,paint,time}=fx;
 const friend=m.friends.findIndex(o=>o.mark===i);
 const filled=friend!==-1,hue=filled?crewHourTints[friend]:0xffb932;
 const active=m.stand===i;
 const pressed=filled?+(m.friends[friend].spot===i):active?sat(m.press/66):0;
 const tick=ss(0,.171,pressed);
 const ink=filled?0x213663:0x511f28;
 const P=(angle,r,h=.164)=>crewVec(crewHourPlace(b,{
    u:dial.u+r*Math.cos(angle),s:dial.s+r*Math.sin(angle),h
 }));
 const mid=P(0,0),n=36;
 let a=P(0,1.649),c=P(0,1.52);
 for(let j=1;j<=n;j++){
    const angle=j*TAU/n;
    const end=P(angle,1.649),inner=P(angle,1.52);
    paint.face(mid,c,inner,ink,.891);
    paint.band(a,end,inner,c,j%3?hue:crewFoil,.933);
    if(!(j%3)){
       const big=j%9===0;
       const post=P(angle,big?.971:1.164,.206);
       paint.dash(P(angle,1.472,.193),post,big?.136:.077,big?crewFoil:hue,.928);
    }
    if(pressed>=j/n){
       add.band(P(angle-TAU/n,1.873),P(angle,1.873),end,a,hue,.861);
       paint.dash(a,end,.12,crewFoil,1);
    }
    a=end;c=inner;
 }
 const long=phase*TAU,short=phase*TAU/12+2.097*(i+1);
 paint.dash(mid,P(long,1.31,.209),.115,crewFoil,.969);
 paint.dash(mid,P(short,.827,.209),.192,hue,.933);
 const stem=P(0,0,.273);
 paint.card(stem,.156,.222,crewFoil,.984,1);
 add.card(stem,1.57,1.57,hue,filled?.164:.273+.21*tick);
 for(let j=0;j<10;j++){
    const spin=TAU*j/10+time*.88;
    const spot=P(spin,1.799,.232);
    const light=P(spin,1.799,.262+tick*(.417+.263*Math.sin(spin*3)));
    const mag=.053+.037*tick;
    paint.card(light,mag,mag*1.517,j%2?hue:crewFoil,.926,1);
    add.card(light,.393,.393,hue,.389);
    if(tick)add.dash(spot,light,.06,hue,tick*.843,.012);
 }
}
function crewHourThread(fx,b,tape,index,col,weight){
 const {add,paint}=fx;
 let after=null;
 for(let i=0;i<=24;i++){
    const sample=tape[index-3*i];
    if(!sample)return;
    const pt=crewVec(crewHourPlace(b,sample));pt.y+=.326;
    const f=weight*(1-i/24);
    if(after&&pt.distanceToSquared(after)>.0001){
       paint.dash(after,pt,.084,col,f);
       add.dash(after,pt,.426,col,.641*f);
    }
    after=pt;
 }
}
function crewHourGlow(fx,v,q,m){
 const {add,paint,time}=fx,b=q.field.pleat.wards[m.i];
 const cursor=m.cursor;
 const phase=cursor/CREW_HOUR_TAPE;
 for(const [i,dial] of m.marks.entries())crewHourDial(fx,b,m,dial,i,phase);
 crewHourThread(fx,b,m.walk,Math.min(m.walk.length-1,cursor),0xffc141,.916);
 for(const [i,o] of m.friends.entries()){
    if(!o.here)continue;
    const color=crewHourTints[i],pt=crewVec(o.here);
    const weight=ss(.013,1.493,crewGap(crewLead(q),o.here));
    const head=pt.clone().add(crewV(0,2.386+.091*Math.sin(3.57*time+i),0));
    add.card(head,.712,.84,color,.526*weight);
    paint.card(head,.138,.227,color,weight,1);
    add.card(pt.clone().add(crewV(0,.97,0)),.957,1.139,color,.119*weight);
    crewHourThread(fx,b,o.tape,Math.min(o.tape.length-1,cursor),color,.933*ss(o.tape.length+47,o.tape.length,cursor));
    if(o.spot===o.mark&&m.stand!==o.mark&&m.press){
       const h=crewVec(crewLead(q));h.y+=.839;
       pt.y+=.839;
       const k=Math.min(m.press/66,1);
       const link=pt.clone().lerp(h,k);
       paint.dash(pt,link,.064,color,.826);
       add.dash(pt,link,.421,color,.621);
       add.card(link,.467,.459,color,.861);
    }
 }
}
function crewHourLens(v,q,m,aspect){
 const b=q.field.pleat.wards[m.i],seam=b.r-CREW_PLEAT.quay;
 const opening=m.round?b.open:0;
 const r=seam+(m.round?-2.841+1.795*opening:9.117);
 const slim=ss(1.217,.463,aspect);
 const dist=Math.max(17.292,15.226/Math.max(.318,aspect));
 const height=dist+opening*5.81;
 const eye=crewVec(crewPleatPoint(b,r-6.217-2.13*slim+opening*4.792,0,height));
 const at=crewVec(crewPleatPoint(b,r,0,.413+opening*2.712));
 crewViewSet(v,at,eye,aspect,51.671);
 v.eye.yaw=m.yaw;v.eye.start=true;
 v.stone.userData.u.sight.value.w=0;
 return true;
}
