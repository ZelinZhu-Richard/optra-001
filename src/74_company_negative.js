/* A stolen stroke prints in vermilion and points inward. A friendly
   one draws a second, outward ring with turquoise dashes. The shape,
   motion, sound and words all change on a turn, as well as the hue. */
const crewNegative=0xff3354,crewPositive=0x4cffee;
function crewProofCircle(fx,k,age,bad,cannon=false){
 const {add,paint}=fx,angle=fx.time*(bad?1.32:-1.72);
 const col=bad?crewNegative:crewPositive;
 const bright=bad?0xffd086:0xc6fff4;
 const r=k.r,u=sat(age),on=ss(0,.126,u),radius=r*ss(0,1,u);
 if(!on)return;
 crewMarkArc(fx,paint,k,.014,r,bad?0x9f0032:0x007587,(bad?.223:.091)*on,0,Math.PI,.057,29);
 crewMarkArc(fx,add,k,r-.118,r,col,on,0,Math.PI,.116,38);
 crewMarkArc(fx,add,k,Math.max(0,radius-.079),radius,bright,on*.758,0,Math.PI,.107,31);
 if(!bad)crewMarkArc(fx,paint,k,r-.243,r-.194,0x05385a,on,0,Math.PI,.116,31);
 const n=cannon?8:bad?5:4;
 for(let j=0;j<n;j++){
    const a=angle+j*TAU/n;
    const base=bad?r+.029:r-.411,tip=bad?r-.539:r-.069;
    const v=crewDeckAt(fx,k,a,tip,.163),l=crewDeckAt(fx,k,a-.129,base,.169),
       m=crewDeckAt(fx,k,a+.129,base,.169);
    if(bad)paint.face(l,m,v,0xffb062,on*.781);
    add.dash(l,v,.052,bright,on,on*.918);
    add.dash(v,m,.052,bright,on*.918,on);
    if(cannon&&!(j%2))add.dash(crewDeckAt(fx,k,a,r*.37,.142),v,.063,col,.11,on*.872);
 }
 if(bad&&u>.714){
    const size=ss(.714,1,u);
    for(const d of [-1,1]){
       const p=crewV(k.x,k.y+.923,k.z);
       const w=.691*size,x=add.across.clone().multiplyScalar(w);
       const l=p.clone().addScaledVector(x,d),v=p.clone();v.y+=w+1.102*(1-size);
       add.dash(v,l,.062,col,size,.961);
    }
 }
}
function crewProofRig(v,q,key){
 if(!v.proofs){
    const set=v.proofs={};
    v.live.push(()=>{for(const r of Object.values(set))crewDropRig(r);});
 }
 const b=q.carbon.trace[key],a=crewTraceBody(q,b);
 let r=v.proofs[key];
 if(!a||a.fade<.02){if(r)r.mesh.visible=false;return;}
 if(!r||r.role!==crewRole(a)||r.arm!==a.arm){
    crewDropRig(r);
    r=v.proofs[key]=crewRig(crewRole(a),a.arm,true);
    r.mesh.renderOrder=6;
    v.sc.add(r.mesh);
 }
 // The enemy sheet is offset, including the bow's world-space aim.
 if(a.action?.aim){
    const t=a.action.aim;
    a.action={...a.action,aim:{x:t.x+b.x,y:t.y+b.y,z:t.z+b.z}};
 }
 r.mesh.material.userData.u.uSilk.value.set(b.good?crewPositive:crewNegative);
 r.mesh.visible=true;
 crewPose(r,a,a.t*CREW_DT,{wind:q.climate.windX});
 return a;
}
function crewProofBody(fx,v,q,key){
 const a=crewProofRig(v,q,key);
 const b=q.carbon.trace[key];if(!b)return;
 const {paint,add}=fx;
 const col=b.good?crewPositive:crewNegative;
 if(a){
    const at=crewV(a.x,a.y+a.height+.423,a.z);
    const age=ss(0,.136,a.fade);
    const size=.291;
    for(const d of [-1,1]){
       const side=at.clone().addScaledVector(add.across,size*d);
       const end=at.clone();end.y+=b.good?.352:-.352;
       add.dash(side,end,.083,col,.271*age,age);
       paint.dash(side,end,.043,b.good?0xacffee:0xff7881,.6*age,age);
    }
    add.card(at,.819,.764,col,age*.378,2);
    let prev=null;
    const step=fx.level?2:4;
    for(let i=Math.max(0,b.at-25);i<=b.at;i+=step){
       const p=b.poses[i];
       const curr=crewV(p.x+b.x,p.y+b.y+.291,p.z+b.z);
       if(prev&&prev.distanceToSquared(curr)>.002){
          add.dash(prev,curr,.089,col,.671*(1-(b.at-i)/26)*a.fade,.618*a.fade);
       }
       prev=curr;
    }
 }
 const span=b.good?33:88;
 for(let i=b.played;i<b.strikes.length&&i<b.played+5;i++){
    const k=b.strikes[i],t=k.at-q.t;
    if(t>span)break;
    if(i>b.played&&crewGap(k,b.strikes[i-1])<k.r*.738)continue;
    crewProofCircle(fx,k,1-t/span,!b.good);
 }
}
function crewProofPulse(fx,k,t,col){
 const {paint,add}=fx;
 const fade=ss(.917,.032,t),r=k.r*ss(-.069,.783,t);
 const hit=crewV(k.x,k.y+.918,k.z);
 if(fade<=.001)return;
 crewMarkArc(fx,add,k,Math.max(0,r-.197*fade),r,col,fade,0,Math.PI,.172,27);
 add.card(hit,4.591*fade,3.19*fade,col,fade*.562,2);
 if(k.turned||k.fromX!=null&&Math.abs(k.x-k.fromX)>.41){
    const from=crewV(k.fromX??k.x,k.fromY??k.y,k.fromZ??k.z);from.y+=.783;
    add.dash(from,hit,.196,col,.56*fade,fade);
 }
 for(let i=0;i<(fx.level?11:6);i++){
    const p=crewPolar(k,i*2.399+fx.time*.49,r*(.629+.22*Math.sin(i)),.243);
    const end=p.clone();end.y+=.13+(1+Math.sin(14.362*i)*.69)*t*3.18;
    add.dash(p,end,.043,col,fade,0);
    paint.card(end,.131,.308,i%2?col:crewFoil,fade,5,2.18*t+i);
 }
}
function crewSkyRounds(fx,q){
 const {add,paint}=fx;
 for(const b of q.carbon.shots){
    if(b.done){
       crewProofPulse(fx,b,(q.t-b.end)/82,b.turned?crewPositive:0xff8836);continue;
    }
    const k=sat((q.t-b.start)/(b.end-b.start));
    if(!b.turned)crewProofCircle(fx,b,k,true,true);
    const col=b.turned?crewPositive:0xff642b;
    let at=crewCannonPoint(b,q.t,crewV());
    add.card(at,2.43,2.31,col,.976,2);
    paint.card(at,.682,.83,0x231428,1,2,k*TAU*2);
    add.card(at,.441,.818,crewFoil,.964,5,k*TAU*2);
    for(let j=1;j<=11;j++){
       const p=crewCannonPoint(b,q.t-j*2,crewV());
       if(at.distanceToSquared(p)<.0001)break;
       const u=1-j/12;
       add.dash(p,at,.387*u,col,u*.799,u*.954,3,.844,crewFoil);
       paint.card(p,.973*(1-u),.896*(1-u),crewRuskPlum,u*.497);
       at=p;
    }
 }
}
function crewCarbonInk(fx,v,q){
 const d=q.carbon.trace;
 crewCarbonMarkers(fx,v,q);
 crewProofBody(fx,v,q,'ally');crewProofBody(fx,v,q,'enemy');
 for(const k of d.pulses)crewProofPulse(fx,k,(q.t-k.t)/78,k.good?crewPositive:crewNegative);
 crewSkyRounds(fx,q);
}
function crewCarbonMarkers(fx,v,q){
 const {add,paint,time}=fx,h=crewLead(q),p=q.carbon.ledger;
 if(h.slot===3)for(const b of q.field.beams){
    const far=crewGap(h,b),dy=b.y-h.y;
    if(far>57||dy>34||dy<-48)continue;
    const focus=q.tow&&!q.tow.enemy&&q.tow.post===b.id;
    const size=focus?1.18:.677,k=focus?1:.597*ss(57,45,far);
    const at=crewVec(b),u=focus?crewFoil:crewOld;
    const rim=t=>at.clone().addScaledVector(add.across,Math.cos(t)*size*.52).addScaledVector(add.up,Math.sin(t)*size*.52);
    let prev=rim(0);
    for(let i=1;i<=14;i++){
       const end=rim(i/14*TAU);
       paint.dash(prev,end,.079,u,k,k);
       if(focus)add.dash(prev,end,.157,crewGold,.65,.75);
       prev=end;
    }
    add.card(at,size*.489,size*.661,crewGold,k,5,time*.61);
 }
 for(const g of q.field.nests){
    const n=g.id,col=CREW_COLOURS[n-1]?.[1]||0xffb858;
    if(!crewCarbonAvailable(p,n)||crewGap(g,h)>(n===p.path?178:77))continue;
    const range=crewGap(g,h),k=ss(2,11,range);
    if(k<.001)continue;
    const mid=crewV(g.x,g.y+5.822+.236*Math.cos(time*1.874),g.z);
    const size=1+ss(14,77,range)*2.362;
    add.card(mid,size*2.25,size*2.67,col,.53*k,2);
    paint.card(mid,size*.713,size*1.093,crewRuskInk,k,5);
    add.card(mid,size*.473,size*.759,col,k,5);
    if(fx.level)for(const d of [-1,1]){
       const high=mid.clone().addScaledVector(add.across,d*size*.947).addScaledVector(add.up,size*.346);
       const low=mid.clone().addScaledVector(add.across,d*size*.379).addScaledVector(add.up,-size*.117);
       paint.face(low,high,mid,col,.807*k);
       add.dash(high,mid,.037*size,crewFoil,k*.347,k);
    }
    if(n===p.path&&range>18){
       const h=mid.clone();h.y+=71;
       add.dash(mid,h,.168*size,col,.489*k,0);
    }
 }
 for(const [o] of v.foes){
    if(!o.hp||!o.plate?.closed||!o.aware||o.home)continue;
    const b=o.plate,alpha=ss(33,21,crewGap(o,h));
    for(let j=0;j<2;j++){
       const color=crewDyeFor(CREW_PAIRS[b.active].pair[j]);
       const radius=o.r*1.176+.147;
       const p=crewPolar(o,time*1.677+j*Math.PI,radius,.29*o.height);
       add.card(p,.376,.577,color,alpha,5,.481);
       if(fx.level)crewMarkArc(fx,add,o,radius-.053,radius,color,.471*alpha,
          time*1.677+j*Math.PI,1.391,.139,14);
    }
 }
}
