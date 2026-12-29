/* The Long Night. The moth, her light and every telegraph share the
   simulation clock, so a photograph holds even the tips of the wings. */
function makeMora(parent){
 const actor=branch(parent),mat=paper({crease:.119,extra:moraLustre});
 const body=moraInsect(actor,mat),wings=[];
 for(const fore of [false,true])for(const side of [-1,1])wings.push(moraWing(body.root,fore,side,mat));
 return {actor,body,wings,mat};
}
function moraPose(m,g,q){
 const {actor,body,wings,mat}=m;
 const {root,tail,legs,heart,head}=body;
 const t=g.tick/120,a=g.age,b=g.state;
 const landing=b==='open'?ss(0,86,a)*ss(514,442,a)*(g.struck?ss(44,21,g.cut):1):0;
 const won=b==='won'?ss(4,317,a)*ss(892,664,a):0;
 const rise=b==='rise'?ss(92,341,a):1;
 const change=b==='shift'?moraFlourish(a/393):0;
 const flying=b==='battle'&&moraFigure(g)==='dive';
 const dive=flying?ss(85,211,a)*ss(429,303,a):0;
 const hurt=g.burst?ss(0,31,g.burst):0;
 const impulse=g.last===8?.136:g.last===21?.63:.227;
 const recoil=g.last&&g.burst?edgeFlex((31-g.burst)/120-(g.last===8?.114:0))*impulse:0;
 const wave=moraWarning(g);
 const sweep=wave?ss(wave.tell-69,wave.tell-7,a)*ss(wave.tell+42,wave.tell-2,a)*(CALM?.15:1):0;
 const blink=ss(.114,0,Math.abs((t+.917)%4.13-.831));
 const lower=landing+.763*won;
 const calm=CALM?.161:1;
 const pace=3.346*t+.481*Math.sin(1.783*t);
 const bank=flying?moraSide(g)*moraFlourish((a-282)/153):0;
 const rush=flying?moraSide(g)*TAU*ss(273,444,a):0;
 const span=rise*(1-.496*landing-.247*won-.391*change);
 actor.position.set(q.x,q.y,q.z);
 actor.scale.setScalar(.857-.252*landing-.29*dive-.188*won);
 actor.rotation.y=moraFacing+rush;
 const focus=moraLocal(q),p=moraLocal();
 const turn=clamp(Math.atan2(p.x-focus.x,Math.max(5,focus.v-p.v)),-.68,.68);
 root.rotation.set(-.046-.212*hurt+.581*dive+.114*lower+.061*Math.cos(pace)*calm,
    .594*turn*(1-dive)+.04*calm*Math.sin(.974*t),
    -.79*bank+.086*calm*Math.sin(1.23*t)+.084*hurt,'YXZ');
 head.root.rotation.set(.193+.221*lower-.503*dive+.113*calm*Math.cos(.86*pace),turn*.372,
    .14*calm*Math.sin(1.252*t)+.276*won);
 head.root.rotation.x-=recoil*.638;
 head.root.rotation.z+=moraSide(g)*recoil*.53;
 head.eyes.forEach(eye=>eye.scale.y=(1-.93*blink-.811*landing*(1-blink))*(1-recoil));
 head.antennae.forEach((tip,i)=>tip.rotation.set(-.093-.263*dive+.08*Math.sin(pace+.911)*calm,
    (i*2-1)*(.433*dive+.166*Math.sin(.782*pace)*calm),
    (i*2-1)*(.064*Math.sin(pace-.32)*calm-.188*lower)));
 for(const w of wings){
    moraWingBeat(w,pace,span,dive,lower,CALM);
    const [base,wrist,tip]=w.bones;
    base.rotation.z+=w.d*(sweep*(wave?.high ? .416 : -.34)+(w.fore?.83:-.224)*recoil);
    wrist.rotation.y+=w.d*(recoil*.83-.236*sweep);
    tip.rotation.y-=w.d*recoil*.65;
 }
 for(let i=0;i<tail.length;i++){
    const ripple=.122*calm*Math.sin(t*2.561-i*.43);
    tail[i].rotation.set((i===0?.402+.97*dive+.674*lower:-.051)+ripple,
       .067*calm*Math.cos(t*1.86-i*.39),.067*calm*Math.sin(t*2.06-i*.52)-.059*bank);
 }
 for(const {hip,foot,d,k} of legs){
    const sway=.186*Math.sin(pace-1.261*k+.39*d)*calm;
    hip.rotation.set(.74*dive+.37*lower+sway,.071*d,(.139+.118*lower)*d);
    foot.rotation.set(-.497+.283*lower+dive-.746*sway,.156*d,-.093*d);
 }
 heart.scale.setScalar(1+.292*hurt+.244*landing+.11*Math.sin(2*pace)*calm);
 mat.userData.u.uFx.value.set(0,.141*g.phase,.006+.11*hurt+.079*change+.034*won,CALM?0:t*.217);
}
function drawMora(a,sky,g){
 const active=g?.kind===0;
 if(sky.night)sky.night.actor.visible=active;
 if(!active)return;
 const m=sky.night??=makeMora(sky.root);
 const q=moraCore(g);
 moraPose(m,g,q);
 if(g.bolt)solarWake(g.bolt);
 moraTrail(a,g,q);moraRiposte(a,g,q);
 if(g.state==='battle')moraSignals(a,g,q);
 if(g.state==='lens')moraKeyhole(a,g,q);
}
