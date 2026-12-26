/* The fold transforms live in the simulation. Every other face of an
   accordion rotates about the next hinge. The paper length stays fixed
   as its projection shrinks. This also gives us a material coordinate
   in which to carry a passenger, even between two rotating faces. */
function yesterdayFloor(p,phase=0){
 const f={p,progress:phase,open:false,lock:false,x:p.x,z:p.z,h:p.h,angle:p.angle,
    c:1,s:0,run:1,rise:0};
 return windYesterday(f);
}
function windYesterday(f){
 const p=f.p,t=ss(0,1,f.progress);
 if(p.kind==='bridge'){
    const a=(1-t)*1.54;f.run=Math.cos(a);f.rise=Math.sin(a);
 }else if(p.kind==='lift')f.h=p.h+p.height*t;
 else if(p.kind==='ferry'){
    f.x=p.x+p.dx*t;f.z=p.z+p.dz*t;
 }else if(p.kind==='hand'){
    f.angle=p.angle+p.delta*t;
    f.x=p.x+p.r*Math.sin(f.angle);f.z=p.z+p.r*Math.cos(f.angle);
 }
 f.s=Math.sin(f.angle);f.c=Math.cos(f.angle);return f;
}
function yesterdayWorld(f,u,v,h=0,out={}){
 let d=v;
 if(f.p.kind==='bridge'){
    const pitch=f.p.d/f.p.count;
    const k=clamp(v/pitch,0,f.p.count),face=Math.floor(k);
    h-=f.rise*pitch*(face%2?1+face-k:k-face);
    d*=f.run;
 }
 out.x=f.x+f.c*u+f.s*d;
 out.y=f.h+h;
 out.z=f.z-f.s*u+f.c*d;
 return out;
}
function yesterdayLocal(f,x,z,out={}){
 const dx=x-f.x,dz=z-f.z;
 out.u=f.c*dx-f.s*dz;
 out.v=(f.s*dx+f.c*dz)/f.run;
 return out;
}
const yesterdayDatum=(q,d,h=0,out={})=>yesterdayWorld(q.floors[d.i],d.u,d.v,h,out);
const yesterdayDist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const yesterdayScratch={};
function yesterdayUnder(q,a,upper,horizon=-10,out={}){
 const t=yesterdayScratch;
 out.i=-1;out.y=horizon;
 for(const f of q.floors){
    const p=f.p;
    yesterdayLocal(f,a.x,a.z,t);
    if(Math.abs(t.u)>.5*p.w+.125)continue;
    if(p.kind==='bridge'){
       if(t.v<-.034||t.v>p.d+.062)continue;
    }else if(Math.abs(t.v)>p.d*.5+.125)continue;
    const h=yesterdayWorld(f,t.u,t.v,0,t).y;
    if(h<=upper&&h>=out.y){
       out.i=p.i;out.u=t.u;out.v=t.v;out.y=h;
    }
 }
 return out;
}
function yesterdayContacts(q){
 let mask=0;
 for(const n of q.page.notes){
    const f=q.floors[n.i];
    if(n.kind==='high'&&f.progress<.992)continue;
    for(const a of q.actors){
       if(a.foot===n.i&&Math.hypot(a.u-n.u,a.v-n.v)<1.376){mask|=n.bit;break;}
    }
 }
 return mask;
}
function yesterdayGears(q){
 const mask=yesterdayContacts(q);
 q.changed=q.keys^mask;q.keys=mask;q.heard|=mask;
 for(const f of q.floors){
    const p=f.p;
    if(!p.mask)continue;
    const lit=(mask&p.mask)===p.mask;
    if(lit&&p.latched)f.lock=true;
    f.open=f.lock||lit;
    const inc=1/(Math.round(YDAY_HZ*p.seconds));
    const up=f.open?1:-1;
    const t=sat(f.progress+up*inc);
    if(t===f.progress)continue;
    f.progress=t;windYesterday(f);
 }
}
function yesterdayCarry(q,a){
 let dx=0,dy=0,dz=0;
 if(a.foot>=0){
    const p=yesterdayWorld(q.floors[a.foot],a.u,a.v,0,yesterdayScratch);
    dx=p.x-a.x;dy=p.y-a.y;dz=p.z-a.z;
    a.x=p.x;a.y=p.y;a.z=p.z;
 }
 a.px=dx*YDAY_HZ;a.py=dy*YDAY_HZ;a.pz=dz*YDAY_HZ;
}
function yesterdayHinge(q,i,j,side=0,out={}){
 const f=q.floors[i];
 return yesterdayWorld(f,side*f.p.w*.5,f.p.d*j/f.p.count,0,out);
}

/* The free edge lags behind the spine, then curls ahead. Each strip
   spans the whole depth of the page with its original length and angle
   to the spine. Its neighbouring panels meet at the same vertices. */
const yesterdayPaperWidth=21.04,yesterdayHinges=48;
function yesterdayCurve(t,direction,points=[]){
 const amount=clamp(t,0,1),a=Math.PI*amount;
 const bend=1.134*Math.sin(a),n=yesterdayHinges,width=yesterdayPaperWidth/n;
 let x=0,y=0;
 for(let i=0;i<=n;i++){
    const p=points[i]||(points[i]={});p.x=x;p.y=y;
    const k=(i+.5)/n;
    const angle=a+bend*(.651-k)+.721*bend*(2*amount-1)*k*k;
    x+=direction*Math.cos(angle)*width;y+=Math.sin(angle)*width;
 }
 return points;
}
