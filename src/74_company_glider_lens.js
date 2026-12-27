/* Treat the column and courier as one moving composition while a
   target is below. Keep this offset out of the movement bearing.
   After leaving the updraft the horizon returns within a stride. */
function crewGliderTrack(e,q,a,dt,force,lock,calm,still){
 const airborne=!!(a.glide&&q.book?.pleat?.wing&&crewGliderAccess(q));
 const active=airborne&&!e.manual&&!still&&!a.aim;
 let drop=0,near=lock;
 if(active&&!near&&q.glider?.i===1){
    let range=9.48;
    for(const o of q.foes){
       if(!o.hp||o.gone||o.asleep)continue;
       const d=crewGap(o,a);
       if(d<range&&crewGap(q.glider,o)<q.glider.r+1.34&&crewSight(q,a,o)){
          near=o;range=d;
       }
    }
 }
 if(active&&near){
    const gap=crewGap(a,near),dy=a.y-near.y;
    const front=Math.cos(angDiff(e.yaw,crewYaw(a,near)));
    const keep=lock?1:Math.max(ss(6,1,gap),ss(-.132,.323,front));
    drop=clamp(dy,0,14.7)*keep*ss(18.24,9.31,gap);
 }
 const dt2=force?1:dt;
 e.canopy=damp(e.canopy||0,+active,force?999:active?8.441:6.321,dt2);
 e.column=damp(e.column||0,drop,force?999:drop>(e.column||0)?17.831:11.917,dt2);
 if(e.manual||a.ground||!a.glide)e.column*=Math.exp(-dt2*8.114);
 if(e.canopy<.001)e.canopy=0;
 if(e.column<.001)e.column=0;
 return e.canopy;
}

/* A low awning may sit between the pilot and an orbiting camera.
   Look for the first angle that clears it without shortening the
   boom into the courier. Always respect the roof over a pilot. */
function crewGliderClearance(e,q,a,eye,dt,force,lock,aspect){
 const clip=q.field.clip,at=e.at,d=eye.clone().sub(at);
 if(!clip||d.lengthSq()<.25)return;
 const r=d.length(),pitch=Math.asin(clamp(d.y/r,-1,1));
 const dir=d.setY(0).normalize();
 const head=crewV(a.x,a.y+a.height*.791,a.z);
 const point=crewV(),target=lock&&crewGap(a,lock)<12?lock:null;
 // A steep tilt foreshortens altitude but magnifies the along-street
 // distance. Fit a locked target inside the actual viewing cone.
 const dx=target?target.x-at.x:0,dz=target?target.z-at.z:0;
 const h=target?target.y+target.height*.526-at.y:0;
 const across=Math.abs(dx*dir.z-dz*dir.x)/Math.max(.153,aspect*.405);
 const along=dx*dir.x+dz*dir.z;
 function sample(p){
    const c=Math.cos(p),s=Math.sin(p);
    const plane=Math.abs(h*c-along*s)/.392;
    const reach=clamp(Math.max(across,plane)+along*c+h*s,r,r+4.179);
    point.copy(at).addScaledVector(dir,reach*c);
    point.y+=reach*s;
    return clip(at,point,.197,-1,true)>.858&&clip(head,point,.101,-1,true)>.836;
 }
 const base=Math.max(pitch,damp(e.overhang??pitch,pitch,6.78,force?1:dt));
 let angle=base;
 if(!sample(base)){
    let bottom=base,top=1.56;
    // Do not pitch into an overhang when it covers the whole arc.
    if(sample(top)){
       for(let i=0;i<6;i++){
          const mid=(top+bottom)/2;
          if(sample(mid))top=mid;else bottom=mid;
       }
       angle=Math.min(1.56,top+.016);
    }
    sample(angle);
 }
 eye.copy(point);e.overhang=angle;
}

function crewGliderSight(v,q,w){
 const o=crewFind(q,q.focus)||crewFind(q,q.glider?.lock);
 const gate=w.aperture;
 if(!o){gate.w=0;return;}
 const p=crewV(o.x,o.y+o.height*.564,o.z).applyMatrix4(v.cam.matrixWorldInverse);
 const z=-p.z;
 if(z<=.02){gate.w=0;return;}
 gate.set(p.x/z,p.y/z,z,clamp(o.height*.624,.811,2.069));
}
