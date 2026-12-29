/* The two broken faces of the seal ride the same wing that struck it.
   The overlay yields to a new stagger or a missed beat. In a paused
   frame the whole motion can be found again from two event times. */
function courtCross(v,d,t,m,source){
 const age=t-source.t;
 if(age<.051||d.b.state==='stagger')return;
 const {root,bits}=courtWax[d.index]??=courtWaxMake(d.index);
 const fly=m.f||0,after=m.after||0;
 const bright=m.e?.k===2&&m.hit?.type==='hit';
 const open=ss(rallySpan,1.037,age);
 const fade=m.e?ss(bright?.166:.328,.027,after):open;
 if(!fade){
    root.visible=false;
    if(bright)crossFlight(v,m);
    return;
 }
 const at=after&&m.hit?crewV(m.hit.x,1.322,m.hit.z):m.at;
 const eye=v.lines.eye,from=crewV(source.x,1.46,source.z);
 const catchUp=ss(.059,.384,age),turn=ss(.092,.417,age);
 const split=Math.min(.483,age/.617),push=1-(1-split)**4;
 const start=Math.PI*.5-1.126;
 const angle=lerp(start,m.side*.672,turn)+m.side*(3.37*ss(.0,.923,fly)+after*4);
 const power=ss(.351,.433,age);
 const apart=(1-ss(.523,1,fly))*(1.24+.526*power+.73*Math.sin(Math.PI*fly));
 const close=lerp(.556+.018*Math.sin(t*5.61),.412+.086*power,catchUp);
 const size=close*fade;
 const depth=Math.max(.53,1-lerp(1.875,1.04,catchUp)/eye.distanceTo(from.lerp(at,catchUp)));
 root.visible=true;
 root.quaternion.copy(camera.quaternion);
 root.rotateZ(angle);
 root.position.copy(from).lerp(eye,1-depth);
 root.scale.setScalar(size*depth);
 for(const {m:half,side:s} of bits){
    const w=Math.sin(Math.PI*catchUp);
    const kick=s*(bright?17:7)*after;
    half.position.set(
       s*lerp(.102+push*3.416,apart+.077,catchUp)+kick,
       lerp(s*push*.634-2.517*split*split,0,catchUp)+w*(1.712+s*1.467),
       .43*push*(1-catchUp)+s*Math.sin(fly*Math.PI)*.384);
    half.rotation.set(.286*push*(1-catchUp)+w*.684,
       -s*(push*1.192*(1-catchUp)+w*2.964+.417*catchUp+.637*Math.sin(fly*Math.PI)),
       -s*push*.861*(1-catchUp)+kick*.482);
    half.material.opacity=fade;
    const p=half.position.clone().multiplyScalar(size*depth).applyQuaternion(root.quaternion).add(root.position);
    v.shine.dot(p.x,p.y,p.z,1.817*size,power>.5?0xffda46:0x65ead9,turn*fade*.332);
 }
 if(bright)crossFlight(v,m);
}

// A pair of folded wings, slit down the back into two long tail
// feathers. The leading edge folds about the shoulder on a downbeat.
function crossBird(parent){
 const root=branch(parent);
 const body=new Sheet(false),wings=[];
 const bill=[0,.037,-.671],keel=[0,-.17,-.148],top=[0,.111,-.215],vent=[0,.01,.412];
 for(const s of [-1,1]){
    const cheek=[s*.119,.008,-.286];
    body.tri(keel,cheek,vent,0x8b132b);body.tri(top,cheek,vent,0xef321f);
    body.tri(top,cheek,bill,0xffc543);body.tri(keel,cheek,bill,0xfa6d1d);
    body.tri(cheek,[.194*s,.065,.356],[.418*s,.129,1.121],0xf33d20);
    body.tri([.418*s,.129,1.121],cheek,vent,0xffbc43);
    const w=new Sheet(false);
    const a=[0,.094,-.31],b=[s*.612,.061,-.178],c=[s*1.039,.178,.471];
    const back=[s*.421,.012,.348];
    w.tri(a,b,vent,0xffd959);w.tri(b,back,vent,0xfa7212);
    w.tri(b,c,back,0xff391e);
    w.tri([s*.463,.049,.127],[s*.852,.151,.357],[s*.43,.022,.253],0xffe984);
    wings.push({s,leaf:flatModel(w,root)});
 }
 flatModel(body,root);
 root.wings=wings;
 return root;
}
function crossFlight(v,m){
 const a=m.after;
 if(a<.024||a>.667)return;
 const pair=v.birds??=[crossBird(v.root),crossBird(v.root)];
 const impact=m.hit,side=m.side;
 const c=Math.cos(impact.yaw-side*.814),s=Math.sin(impact.yaw-side*.814);
 const arc=ss(.024,.666,a);
 for(const n of [-1,1]){
    const bird=pair[+(n>0)];
    const scale=ss(.024,.143,a)*ss(.666,.453,a);
    const path=(u,o)=>{
       const bend=Math.sin(u*Math.PI);
       const x=n*(4.39*u+1.087*bend),z=4.091*u+.719*bend;
       o.x=impact.x+c*x+s*z;
       o.y=1.322+3.761*u+(.642+n*.61)*bend;
       o.z=impact.z-s*x+c*z;
    };
    const p=bird.position;
    path(arc,p);
    const q=crewV();path(arc+.001,q);q.sub(p);
    bird.visible=true;bird.scale.setScalar(scale*(.375+.513*Math.sin(arc*Math.PI)));
    bird.rotation.set(Math.atan2(q.y,Math.hypot(q.x,q.z)),Math.atan2(-q.x,-q.z),n*(.881-arc*1.513),'YXZ');
    for(const {s,leaf} of bird.wings)leaf.rotation.z=s*(.146+.896*Math.cos(a*23.46+n*.71));
    v.shine.dot(p.x,p.y,p.z,1.859,0xffac1c,scale*.53);
    for(const [w,hue] of [[.061,0xbe2816],[.032,0xffe660]]){
       v.lines.trail((u,o)=>path(Math.max(0,arc-u*.344),o),16,w*scale,hue,scale);
    }
 }
}

// Give the whole timing ring a place in portrait. Ease the third
// subject in with the downstroke and out after the invitation, so a
// button press never cuts the lens to a different side.
function crossShoulder(d,side){
 if(CALM||camera.aspect>=1.42)return;
 const {p,b}=d;
 const down=p.action==='finish'&&!p.spent;
 const seal=!down&&d.events.findLast(e=>e.type==='sealbreak');
 if(!down&&!seal)return;
 const age=down?0:d.time-seal.t;
 const weight=down?ss(.076,.374,p.age):ss(1.55,1.064,age);
 if(weight<=0)return;
 const perch=rallyShoulder(p,b,side,Math.min(age,rallySpan));
 return {weight,at:crewV(perch.x,rallyHeight(age),perch.z),radius:1.087+.349*ss(.396,0,age)};
}
