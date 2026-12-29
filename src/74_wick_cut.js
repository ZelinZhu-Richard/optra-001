/* The interception always happens on the incoming side of the saddle.
   Aim the moth through a point in front of the real lens so a tight
   turn, including portrait mode, cannot hide the counter. */
function wickWingbeat(r,t,face,brake,hold=0){
 const a=t*7.93,hinge=.261+.619*Math.sin(a);
 for(const d of [-1,1]){
    r.j['fore'+d].rotation.set(-.147-.214*Math.cos(a),-d*.072,d*lerp(hinge,.143,brake),'ZYX');
    r.j['hind'+d].rotation.set(-.067-.245*Math.sin(a),-d*.135,
       d*(.179+Math.sin(a-1.21)*.396)*(1-.661*brake),'ZYX');
 }
 r.j.key.rotation.y=1.259+t*3.143+brake*4;
 r.show.set(1,hold,.171+.377*face,0);
}
function wickInterception(q,left,index){
 const slim=ss(1.177,.316,camera.aspect);
 const curve=sat(left/244),d=index%2?1:-1,sail=ss(63,222,left);
 const dx=sail*d*(.084+.547*curve)*(1-.704*slim);
 const dy=.224+.046*slim+.091*sail*Math.sin(curve*6.447);
 // On the tightest bend a ship can pass between us and the moth.
 // Place this last approach just ahead of the saddle, preserving its
 // projected size as it comes through the fleet.
 const reach=14.16+8.693*slim;
 const far=lerp(reach,49.532,curve**1.563);
 const distance=lerp(reach,reach+4.3,curve**1.563);
 const height=distance*Math.tan(camera.fov*DEG*.5);
 const pos=crewV(dx*height*Math.min(1,camera.aspect),dy*height,-distance)
    .applyQuaternion(camera.quaternion).add(camera.position);
 const scale=height*Math.min(1-.348*slim,1.603*camera.aspect);
 const z=crewV(0,0,.216*scale).applyQuaternion(camera.quaternion);
 return {pos,center:pos.clone().add(z),scale,curve,sail,d,zoom:distance/far};
}
function wickMinuteHand(v,q,left,center,scale,dim){
 const plane=edgePlane(v.lines,center.x,center.y,center.z,scale);
 const silver=left<=26,ready=left<=132;
 const key=silver?edgePearl:ready?edgeGold:edgeRose;
 const seal=.166,w=lerp(.0059,.0094,ss(47,26,left));
 const iris=seal+.242*sat((left-26)/176);
 const dot=(a,r)=>plane(Math.sin(a)*r,Math.cos(a)*r);
 function ring(r,start,end,m,width,show){
    width*=scale;
    let last=dot(start,r);
    for(let i=1;i<=m;i++){
       const p=dot(lerp(start,end,i/m),r);
       v.lines.line(...last,...p,width*1.79,width*1.79,key[0],dim*.96);
       v.lines.line(...last,...p,width,width,show,dim*.985);
       last=p;
    }
 }
 if(!silver){
    ring(seal,0,TAU,58,.0039,0xffffdb);
    ring(iris,0,TAU,73,w,key[2]);
 }else{
    ring(seal-.019,0,TAU,64,.0038,key[2]);
    ring(seal,0,TAU,64,w,key[3]);
    ring(seal+.023,-TAU*.5*left/26,TAU*.5*left/26,61,.0063,key[2]);
 }
 for(let j=0;j<4;j++){
    const a=(j+.384)*TAU/4+(CALM?0:.25*q.time);
    const p=dot(a,iris-.019);
    const r=dot(a,iris+.037);
    v.lines.line(...r,...p,.021*scale,0,key[0],dim);
    v.lines.line(...dot(a,iris+.031),...p,.0143*scale,0,key[3],dim);
 }
 const {x,y,z}=center;
 v.shine.dot(x,y,z,scale*.625,key[2],dim*(silver?.495:.21));
}
function wickReleaseFlock(v,k,t,n,hue,miss){
 const {center,scale,d}=n;
 const fade=ss(.86,.22,t);
 const open=1-(1-sat(t*1.305))**2;
 const size=CALM?.38:1;
 if(miss){edgeBlow(v,center.x,center.y,center.z,t,scale*.082,edgeRose,d*.31,false);return;}
 edgeBlow(v,center.x,center.y,center.z,t,scale*.172,hue,d*.783,true);
 for(let j=0;j<(CALM?6:27);j++){
    const a=2.39997*j,dye=hue[j%3?3:2];
    const length=.226+.497*hash2(k.index,j);
    const x=Math.sin(a)*length*open*size,y=Math.cos(a)*length*.471*open*size+t*t*.387;
    const angle=-a+Math.sin(t*7+j)*.18;
    const s=Math.cos(angle),c=Math.sin(angle);
    const at=(u,b)=>crewV(x+s*u-c*b,y+s*b+c*u,.131*open+j*.002)
       .multiplyScalar(scale).applyQuaternion(camera.quaternion).add(center);
    const body=at(0,0);
    for(const wing of [-1,1]){
       const tip=at(.031*wing,.018+.019*Math.sin(26*t+3*j));
       wickStitch(v,body,tip,.0084*scale*fade,0,dye,fade);
    }
    if(j%3===0)v.shine.dot(body.x,body.y,body.z,.22*scale,hue[2],fade*.313);
 }
}
function wickInkMoth(v,q){
 const r=v.counter,k=q.knots[q.next],prior=q.knots[q.next-1];
 r.mesh.visible=false;
 if(prior?.cut&&q.tick-q.last<101){
    const mark=q.marks[q.next-1],age=(q.tick-q.last)/120;
    const n=wickInterception(q,prior.at-q.last,prior.index);
    wickReleaseFlock(v,prior,age,n,mark===2?edgePearl:edgeGold,!mark);
 }
 if(!k?.cut)return;
 const left=k.at-q.tick;
 if(left>244)return;
 const {pos,scale,center,d,curve,sail,zoom}=wickInterception(q,left,k.index);
 const open=ss(244,212,left),hot=ss(142,19,left);
 r.mesh.visible=true;
 r.mesh.position.copy(pos);r.mesh.quaternion.copy(camera.quaternion);
 r.root.rotation.set(.941-.226*sail,Math.PI+d*.251*sail,d*(.528*curve+.135*Math.cos(q.time*3)),'ZXY');
 r.root.scale.setScalar(.008+open*(.513+.059*hot)*zoom);
 wickWingbeat(r,q.time,hot,hot*.849);
 wickMinuteHand(v,q,left,center,scale,open);
}
