/* Sample the moving tips on the flight clock. This preserves the
   tail's curve even at a low frame rate or through a held impact. */
function wickWake(v,q){
 const n=q.tick;
 if(v.wake&&n<v.wake[0].n)v.wake=null;
 if(!v.wake||v.wake[0].n<=n-4){
    const p=wickHorizon(q),attitude=new THREE.Euler(p.pitch,p.facing,p.bank,'YXZ');
    const sample={n},r=new THREE.Euler();
    for(const d of [-1,1]){
       const b=crewV(d*1.169,.187,2.851).applyEuler(wickTailPose(r,q,d));
       b.x+=d*.066;b.y+=.029;b.z+=.386;
       sample[d]=b.applyEuler(attitude).add(p);
    }
    (v.wake||(v.wake=[])).unshift(sample);
    v.wake.length=Math.min(v.wake.length,54);
 }
}
function wickStitch(v,a,b,wa,wb,c,u=.97,k=u){
 v.lines.line(a.x,a.y,a.z,b.x,b.y,b.z,wa,wb,c,u,k);
}
function wickComet(v,q,p){
 const t=q.time,fold=v.bird;
 const lamp=v.lamp.root.getWorldPosition(crewV());
 v.shine.dot(lamp.x,lamp.y,lamp.z,2.08,0xff960e,.643+.21*q.hit);
 const grip=v.rider.j['hand-1'].getWorldPosition(crewV());
 const beak=v.swift.j.head.localToWorld(crewV(-.234,.042,.063));
 let a=grip;
 for(let i=1;i<=9;i++){
    const b=grip.clone().lerp(beak,i/9);b.y-=.067*Math.sin(Math.PI*i/9);
    wickStitch(v,a,b,.015,.015,0x7f1720);wickStitch(v,a,b,.005,.005,0xffb731);a=b;
 }
 wickWake(v,q);
 const color=wickVoice(q.names[Math.min(2,q.phase)]).color;
 for(const d of [-1,1]){
    const x=d*1.169;
    const point=v.swift.j['tail'+d].localToWorld(crewV(x,.187,2.851));
    const wing=v.swift.j['quill'+d+'.0'].localToWorld(crewV(d*2.987,.19,-.024));
    const m=.24+q.tail*.56;
    v.shine.dot(wing.x,wing.y,wing.z,1.312+q.tail,0xffdc68,m);
    v.shine.dot(point.x,point.y,point.z,1.116,color,.434);
    let a=point,w=.046,k=.85;
    for(const r of v.wake){
       const f=(q.tick-r.n)/213;
       if(f<=0||f>=1)continue;
       const b=r[d].clone();
       b.x+=f*(d*.211-p.fx*1.261);b.y+=.363*f*f;b.z-=f*p.fz*1.261;
       const width=(1-f)*(.054+.083*q.tail),opacity=(1-f)*(.451+.45*q.tail);
       wickStitch(v,a,b,w*1.92,width*1.92,color,k*.711,opacity*.711);
       wickStitch(v,a,b,w,width,0xfff9ad,k,opacity);
       a=b;w=width;k=opacity;
    }
    for(let i=0;i<22;i++){
       const u=(i*.613+t*.726+5)%1;
       const b=fold.localToWorld(crewV(d*(1.17+.516*u*Math.cos(i*2)),.243+.572*u*Math.sin(39*i),3.136+u*6.712));
       const c=0xffe390;
       v.shine.dot(b.x,b.y,b.z,.27,c,(1-u)*.85);
       wickStitch(v,b,sparkPoint({...b,fx:p.fx,fz:p.fz},0,.046,.137),.026*(1-u),0,c,1-u);
    }
 }
}
