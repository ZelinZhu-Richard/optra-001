/* Blackfin casts two barbs from the crown. Wind around the outside
   of the sight. On the snap the swallow gets away, but the barbs
   follow Vesper's real wing joints through the cut. */
function finBarb(a,d){
 return a.eel.j.crown.localToWorld(crewV(.694*d,1.11,.572));
}
function finHook(h,d){
 const part=h.feathers[+(d>0)];
 return part.wing.localToWorld(crewV(d*.974,.083,1.44));
}
function finCurl(q,start,tip,d,lens){
 const c=tip.clone().applyMatrix4(lens.matrixWorldInverse);
 const b=start.clone().applyMatrix4(lens.matrixWorldInverse);
 const height=-c.z*Math.tan(lens.fov*.5*DEG);
 const sky=height*Math.min(1,lens.aspect*1.22);
 const x=b.x*c.z/b.z-c.x,y=b.y*c.z/b.z-c.y;
 const origin=Math.hypot(x,y);
 const r=finAperture(q.t)*4.86;
 const turn=d*(2.612+ss(24.336,27.687,q.t)*2.841);
 const first=Math.atan2(y,x);
 const part=(q.t-25)*q.side;
 const spin=first+turn+.242*Math.cos(3*part);
 const lash=ss(.003,.224,q.saveAge);
 const slack=.69*sky*(1-.69*ss(24.144,26.35,q.t));
 return f=>{
    // Keep the silver opening free along the entire arc, including
    // the approach over the moving sea. Start and end at real depth.
    if(!f)return start.clone();
    const u=ss(0,.451,f),bow=Math.sin(Math.PI*f);
    const R=lerp(origin,r*1.211,u)+bow*(slack+r*.653)+.134*bow*Math.cos(f*9.131-6.13*q.t);
    const a=lerp(first,spin,f**1.397);
    const z=lerp(b.z,c.z,ss(0,.953,f))+.19*u;
    const v=crewV((c.x+R*Math.cos(a))*z/c.z,(c.y+R*Math.sin(a))*z/c.z,z);
    if(lash){
       const h=lash*ss(.23,1,f);
       v.x+=h*sky*d*.16;v.y+=h*sky*.19;
    }
    return v.applyMatrix4(lens.matrixWorld);
 };
}
function finSnare(q,a,v,d,tip,lens){
 const {lines,shine}=v;
 const age=q.saveAge,t=q.t;
 const cast=ss(24.183,25.872,t-d*.118);
 const loose=ss(.003,.228,age);
 const tug=ss(24.617,27.539,t);
 if(!cast)return;
 const source=finBarb(a,d);
 const path=finCurl(q,source,tip,d,lens);
 const target=finHook(a.hawk,d);
 let last=source;
 for(let i=1;i<=62;i++){
    const f=cast*i/62;
    const release=ss(.011+.078*(1-f),.218+.067*(1-f),age);
    const w=path(f);
    if(release){
       const line=source.clone().lerp(target,f);
       line.y+=Math.sin(f*Math.PI)*(3.376-1.872*loose);
       w.lerp(line,sparkPass(w,line,release,lens));
    }
    const pulse=ss(.143,.004,Math.abs(f-((t*.88+.21*d)%1)));
    const alpha=ss(0,.24,cast)*ss(0,.174,f)*(.733+.189*tug);
    const width=(.031+.077*(1-f)+.043*pulse)*(1+.231*loose);
    const core=pulse>.673?0xfff78c:i%7?0xff321c:0xff9e36;
    wickStitch(v,last,w,width*1.939,width*1.852,0x1d1033,alpha);
    wickStitch(v,last,w,width*.626,width*.492,core,alpha);
    if(i%8===1)shine.dot(w.x,w.y,w.z,1.094+pulse,0xff6018,(.083+.662*pulse)*alpha);
    last=w;
 }
 const bind=ss(.072,.198,age),lit=ss(.021,.33,cast)*(.639+.361*Math.cos(t*14.614));
 a.hawk.leaf.light(d,last,.99*bind);
 lines.star(last.x,last.y,last.z,.04+.078*bind,.232+.532*bind,0xffc74e,lit,t*3);
 shine.dot(last.x,last.y,last.z,2.111+bind*3.496,0xff4511,.536+.422*bind);
}
function finFlash(q,v,tip,lens){
 const {lines,shine}=v;
 const t=q.saveAge,k=ss(0,.244,t),power=ss(.229,.087,t);
 const r=finAperture(q.t)*4.86;
 const silver=q.save===2;
 const x=crewV().setFromMatrixColumn(lens.matrixWorld,0);
 const y=crewV().setFromMatrixColumn(lens.matrixWorld,1);
 const z=crewV().setFromMatrixColumn(lens.matrixWorld,2);
 for(let i=0;i<24;i++){
    const big=i%4===0;
    const a=TAU*i/24+.277+.316*k;
    const ray=hash2(i,393),edge=k*(2.11+2.47*ray);
    const from=tip.clone().addScaledVector(z,.39+edge*.643);
    const u=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y,Math.sin(a));
    from.addScaledVector(u,r+edge);
    const to=from.clone().addScaledVector(u,(big?1.751:.61)*(.421+ray)*power);
    const alpha=power*(big?1:.312+ray*.631);
    wickStitch(v,from,to,big?.077:.035,.002,silver?0xdcfffa:0xffc241,alpha);
    if(big)shine.dot(from.x,from.y,from.z,2.024,silver?0x7ef4ff:0xffaf26,alpha*.741);
 }
}
function finEscape(q,a,p,s,lens){
 const {bird}=s,age=q.saveAge,aid=q.save<0;
 const k=ss(.009,.228,age);
 const arc=Math.sin(k*Math.PI);
 const hand=sparkPoint(p,1.112*q.side,2.427,.732);
 const goal=aid?sparkBeak(a.hawk):crewV(hand.x,hand.y,hand.z);
 const start=bird.position.clone();
 const f=sparkPass(start,goal,k,lens);
 bird.position.lerp(goal,f);bird.position.y+=arc*(aid?.66:.392);
 bird.scale.setScalar(lerp(bird.scale.x,aid?.89:.453,f));
 bird.rotation.y+=q.side*k*(aid?1.72:2.943);
 s.halo.material.opacity=lerp(s.halo.material.opacity,.597,k);
 a.flare.position.copy(bird.position);
 a.flare.scale.multiplyScalar(1-.462*k);
}
function sparkSnatch(q,a,p,s,lens){
 if(a.blots)a.blots.root.visible=false;
 if(CALM||q.t<24.054||q.saveAge>=.237)return;
 if(!a.blots){
    const root=branch(a.root);
    a.blots={root,lines:chaseInk(root,14,387,false,lens),shine:chaseGlows(root,15,56)};
 }
 const v=a.blots;
 v.root.visible=true;v.lines.clear();v.shine.clear();
 for(const d of [-1,1])finSnare(q,a,v,d,s.bird.position,lens);
 if(q.save){
    finFlash(q,v,s.bird.position,lens);
    finEscape(q,a,p,s,lens);
 }
 v.lines.finish();v.shine.finish();
}
