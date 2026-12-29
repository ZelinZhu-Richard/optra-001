/* Follow the last few feet of the bird's dive. The paper guide hovers
   over the real match target, rides the player's updraft and peels off
   at the first seal. It can be ignored. It has no physics or map pin. */
let sparkGuide=null,sparkYard=null;
function sparkLandmark(q){
 const p=roundFilm.bird.position.clone();
 sparkGuide={book:journal,p,at:clock,side:q.side,n:q.caught,lit:null,flying:null,last:clock,tail:[]};
}
function sparkYardArt(){
 const root=branch(scene),bird=roundFilm.bird.clone();
 const halo=bird.children.find(o=>o.isSprite);halo.material=halo.material.clone();
 root.add(bird);bird.visible=true;
 return {root,bird,halo,lines:chaseInk(root,8,686),shine:chaseGlows(root,10,100)};
}
function sparkAboveFire(a,t,heat,lift){
 const idle=ss(0,.886,t),wind=heat>0?ss(0,.738,heat):0;
 const move=lift>0?ss(.036,.913,lift):0;
 const side=a.side;
 const theta=t*1.712+wind*4.763;
 const x=GRATE.x+side*(.863*Math.sin(theta)+wind*.592);
 const y=GRATE.y+1.673+wind*1.961+.116*Math.sin(t*5.431);
 const z=GRATE.z+.576*Math.cos(theta);
 const point=crewV(x,y,z);
 // Stay just ahead of a gliding pilot, then run the leading edge of
 // the seal when the forecast has placed the course in the wind.
 if(move){
    const aim=flyleafInland(P),span=5.297+ss(.921,3.65,lift)*2.26;
    const lane=side*(1.83+.543*Math.sin(lift*3.22));
    const head=crewV(P.x+lane*Math.cos(aim)+span*Math.sin(aim),P.y+3.472+.315*Math.sin(lift*3.8),
       P.z+lane*Math.sin(aim)-span*Math.cos(aim));
    const gate=trip.classRun?.gates?.[0];
    if(gate)head.lerp(crewV(gate.x,gate.y,gate.z),ss(0,.718,(trip.classRun.tick||0)*STEP));
    point.lerp(head,move);
 }
 return a.p.clone().lerp(point,idle);
}
function sparkAsh(a,v,t,heat,lift,visible){
 const w=v.lines,l=v.shine;
 const base=v.bird.position,hue=a.side<0?0x5aeaff:0xff6234;
 l.dot(base.x,base.y,base.z,1.837,0xffb821,visible*.656);
 if(!a.tail.length||t-a.tail[0].t>1/91){
    a.tail.unshift({point:base.clone(),t});
    if(a.tail.length>51)a.tail.pop();
 }
 let prev=base,k=visible;
 for(const sample of a.tail){
    const age=t-sample.t;
    if(age>.62)break;
    const b=sample.point,power=visible*ss(.62,.06,age);
    wickStitch(v,prev,b,.032*k,.032*power,hue,.843*k,.843*power);
    wickStitch(v,prev,b,.011*k,.011*power,0xfffce1,k,power);
    k=power;prev=b;
 }
 const drive=ss(0,.292,heat),hot=drive*ss(3.196,.563,heat);
 const over=ss(2.375,.213,lift)*visible;
 if(over<.001)return;
 const x=GRATE.x,y=GRATE.y,z=GRATE.z;
 const halo=ss(.001,.416,t);
 for(let i=0;i<3;i++){
    let last;
    for(let j=0;j<=46;j++){
       const u=j/46,angle=TAU*(i/3+u*(.31+.264*drive))-(.827+drive*1.243)*t;
       const h=(.141+.306*drive)*u+drive*u*u*(3.421+.942*hot);
       const radius=1.267+.584*drive+.315*h;
       const p=crewV(x+Math.sin(angle)*radius,y+.51+h,z+Math.cos(angle)*radius);
       const alpha=over*halo*ss(.053,.32,u)*ss(1,.713,u);
       if(last)wickStitch(v,last,p,.033,.031,i===0?hue:0xffd465,alpha*(.86-.4*drive));
       last=p;
    }
 }
 const count=9+a.n*2+Math.floor(20*hot);
 for(let i=0;i<count;i++){
    const u=(.256*t+.672*heat+1.957*i)%1;
    const r=1.279+.282*Math.cos(i*6.013+t*2)+.274*drive+.744*hot;
    const phase=t*1.079+i*2.948+u*.687;
    const X=x+Math.sin(phase)*r,Y=y+.532+u*(.914+drive*3.169+hot*4.192),Z=z+Math.cos(phase)*r;
    const a=over*ss(0,.26,u)*ss(1,.679,u)*halo;
    const c=i%4?0xffce49:hue;
    w.star(X,Y,Z,.023*a,.123*a,c,a,phase);l.dot(X,Y,Z,.749,c,.73*a);
 }
}
function sparkFirstFire(){
 const a=sparkGuide;
 if(sparkYard)sparkYard.root.visible=false;
 if(!a)return;
 const t=clock-a.at;
 if(journal!==a.book||t<-.001||t>32||mode==='title'||P.fade||horiz(P,GRATE)>54||
    a.flying!==null&&(t-a.flying>5.134||P.state!=='glide')){
    sparkGuide=null;return;
 }
 if(CALM||!canUseGifts()||mode!=='play'||passage||trip.focus==='road'||isHeronZone()||caravan.rider)return;
 const hot=currents[0].heat>0;
 if(hot&&a.lit===null)a.lit=t;
 if(hot&&P.state==='glide'&&trip.thermal>0&&a.flying===null)a.flying=t;
 const heat=a.lit===null?0:t-a.lit,lift=a.flying===null?0:t-a.flying;
 const v=sparkYard||(sparkYard=sparkYardArt());
 const b=v.bird;
 const dt=clock-a.last;a.last=clock;
 if(t<=0||dt<0||dt>.27)a.tail.length=0;
 const p=sparkAboveFire(a,t,heat,lift);
 const phase=hot&&a.flying===null&&said.landed!=null&&horiz(P,GRATE)<6.5?clock-said.landed:-1;
 const example=launchExample(phase);
 if(example.jump||example.open){
    p.y+=example.jump*.812+example.open*1.635;
    p.x+=Math.sin(phase%2.23*3.3)*.763*example.open;
 }
 const near=camera.position.distanceTo(p);
 const visible=ss(32,26,t)*ss(5.1,3.52,lift)*ss(.846,2.44,near)*ss(30,14,horiz(P,GRATE))*
    (1-ss(.18,.723,(trip.classRun?.tick||0)*STEP));
 if(visible<=.001)return;
 v.root.visible=true;b.position.copy(p);
 b.rotation.set(.114+.326*ss(0,.316,heat)*ss(.941,.369,heat),
   -.549*Math.sin(t*2.076)*a.side,.169*Math.cos(t*4.11),'YXZ');
 b.scale.setScalar(.758*visible);
 b.scale.x*=1+example.open*.739;
 const flap=lerp(.195+.712*Math.sin(10.4*t-.643),.021,example.open);
 b.children[0].rotation.z=-flap;b.children[1].rotation.z=flap;
 v.halo.material.opacity=.337*visible;
 v.lines.clear();v.shine.clear();sparkAsh(a,v,t,heat,lift,visible);
 v.lines.finish();v.shine.finish();
}
