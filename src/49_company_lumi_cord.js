/* The Last Mooring. One chain of particles per guy line. The artist,
   the spring and the weapons all use these same points in space.
   Index zero travels with the bell. The last knot sits in a winch. */
const CREW_CORD=16;
function crewLumiFoot(i){
 const d=(i-.5)*Math.PI*.25,r=12.23,c=CREW_PLEAT;
 return {x:c.x+Math.sin(d)*r,y:c.y+1.548,z:c.z-Math.cos(d)*r};
}
function crewLumiFloat(q,m){
 const t=(q.t-m.born)*CREW_DT,c=CREW_PLEAT;
 const call=m.mode==='call'?ss(24,433,q.t-m.since):1;
 const reach=m.mode==='call'?1-ss(341,752,q.t-m.since):0;
 const free=m.mode==='out'?ss(45,571,q.t-m.since):m.mode==='won'?1:0;
 const beat=t*2.13+Math.sin(t*.743)*.61;
 const u=Math.cos(beat)*.5+.5;
 const roll=t*.47;
 const ease=m.broken*.126;
 const yaw=.116*Math.sin(roll*.72)+free*.158+reach*.087;
 const a=t*.337,w=2.657+ease*1.372;
 return {x:c.x+w*Math.sin(a)+free*5.1-reach*33.426,y:c.y+15.688+1.458*Math.sin(beat-.9)+ease*3.858-32*(1-call)+free*13+Math.sin(reach*Math.PI)*6.33,
    z:c.z+w*Math.cos(a*1.3)-3.29*free+reach*29.147,yaw,reach,r:6.5+u*1.26,h:7.8-u*1.15,t,beat,call,free};
}
function crewLumiRoot(p,i){
 // Leave the two front flutes clear. Her near-side line fans out
 // along its rib while the winches pull her back over the compass.
 const spread=.213+p.reach*.271;
 const d=(i-.5)*Math.PI*.25+p.yaw+(i===4?-.214:i===5?spread:0);
 const r=p.r*.939;
 return {x:p.x+Math.sin(d)*r,y:p.y+.37*Math.sin(2*d+p.beat),z:p.z-Math.cos(d)*r};
}
function crewLumiCord(m,i){
 const a=crewLumiRoot(m.pose,i),b=crewLumiFoot(i),nodes=[];
 for(let j=0;j<=CREW_CORD;j++){
    const f=j/CREW_CORD,x=lerp(a.x,b.x,f),y=lerp(a.y,b.y,f),z=lerp(a.z,b.z,f);
    nodes.push({x,y,z,ox:x,oy:y,oz:z,vx:0,vy:0,vz:0});
 }
 return {i,b,nodes,cut:-1,hit:-1,thrum:0,start:0,foe:0};
}
function crewLumiRopes(q,m){
 m.pose=crewLumiFloat(q,m);
 m.lines=Array.from({length:8},(_,i)=>crewLumiCord(m,i));
}
function crewLumiThread(q,p,line){
 const n=line.nodes,a=crewLumiRoot(p,line.i),b=line.b,cut=line.cut;
 const span=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);
 const len=(cut<0?Math.max(span*1.013,Math.min(16.15,span*1.14)):line.loose)/CREW_CORD;
 const age=q.t-line.start;
 const wind=p.t*1.617+line.i*3.793;
 const wx=.00079*Math.sin(wind),wz=.00051*Math.sin(1.132*wind);
 line.thrum=Math.max(0,line.thrum-.018);
 for(let j=0;j<=CREW_CORD;j++){
    const v=n[j];
    v.ox=v.x;v.oy=v.y;v.oz=v.z;
    if(!j||j===CREW_CORD){
       const to=j?b:a;
       v.x=to.x;v.y=to.y;v.z=to.z;continue;
    }
    const loose=cut>=0&&j<=cut;
    const wave=loose?ss(0,164,age)*.0032*(j/cut):0;
    v.x+=v.vx*.979+wx+wave*Math.sin(wind-j*.31);
    v.z+=v.vz*.979+wz+wave*Math.cos(wind-j*.19);
    v.y+=v.vy*.979+(loose?-.00109:-.00253);
 }
 // Alternate direction so the two anchors share the residual strain.
 // After a cut the two lips of the tear have independent velocities.
 for(let pass=0;pass<6;pass++){
    for(let j=0;j<CREW_CORD;j++){
       const k=pass%2?CREW_CORD-1-j:j;
       if(k===cut)continue;
       const l=n[k],r=n[k+1],x=r.x-l.x,y=r.y-l.y,z=r.z-l.z;
       const d=Math.sqrt(x*x+y*y+z*z);
       if(d<.00001)continue;
       const cor=(d-len)/d*(k===0||k===CREW_CORD-1?1:.5);
       if(k){l.x+=x*cor;l.y+=y*cor;l.z+=z*cor;}
       if(k!==CREW_CORD-1){r.x-=x*cor;r.y-=y*cor;r.z-=z*cor;}
    }
 }
 for(let j=1;j<CREW_CORD;j++){
    const v=n[j];
    if(p.call===1&&(cut<0||j>cut))v.y=Math.max(CREW_PLEAT.y+.119,v.y);
    v.vx=v.x-v.ox;v.vy=v.y-v.oy;v.vz=v.z-v.oz;
 }
}
function crewLumiSim(q,m){
 m.pose=crewLumiFloat(q,m);
 for(const line of m.lines)crewLumiThread(q,m.pose,line);
}
/* Closest point on segment CD to segment AB. Project the two lines
   in 3D, then re-solve on a cap when either coordinate clamps. Also
   covers flights (zero-length AB) and folded or parallel segments. */
function crewCordDistance(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz,hit){
 const u=bx-ax,v=by-ay,w=bz-az,h=dx-cx,k=dy-cy,l=dz-cz;
 const x=ax-cx,y=ay-cy,z=az-cz;
 const aa=u*u+v*v+w*w,ab=u*h+v*k+w*l,bb=h*h+k*k+l*l;
 const a=u*x+v*y+w*z,b=h*x+k*y+l*z;
 const det=aa*bb-ab*ab;
 let r=det>1e-12?sat((ab*b-bb*a)/det):0;
 let s=bb?(ab*r+b)/bb:0;
 if(!bb||s<0||s>1){
    s=sat(s);
    r=aa?sat((ab*s-a)/aa):0;
 }
 hit.x=cx+h*s;hit.y=cy+k*s;hit.z=cz+l*s;
 return (x+u*r-h*s)**2+(y+v*r-k*s)**2+(z+w*r-l*s)**2;
}
function crewCordSweep(line,a,b,c,d,radius){
 if(!line||line.cut>=0)return;
 const n=line.nodes,contact={};
 const travel=Math.max(Math.hypot(c.x-a.x,c.y-a.y,c.z-a.z),Math.hypot(d.x-b.x,d.y-b.y,d.z-b.z));
 const minY=Math.min(a.y,b.y,c.y,d.y)-radius,maxY=Math.max(a.y,b.y,c.y,d.y)+radius;
 const minX=Math.min(a.x,b.x,c.x,d.x)-radius,maxX=Math.max(a.x,b.x,c.x,d.x)+radius;
 const minZ=Math.min(a.z,b.z,c.z,d.z)-radius,maxZ=Math.max(a.z,b.z,c.z,d.z)+radius;
 let time=2,found;
 for(let j=0;j<CREW_CORD;j++){
    const l=n[j],p=n[j+1];
    if(minY>Math.max(l.y,l.oy,p.y,p.oy)||maxY<Math.min(l.y,l.oy,p.y,p.oy)||
       minX>Math.max(l.x,l.ox,p.x,p.ox)||maxX<Math.min(l.x,l.ox,p.x,p.ox)||
       minZ>Math.max(l.z,l.oz,p.z,p.oz)||maxZ<Math.min(l.z,l.oz,p.z,p.oz))continue;
    const motion=Math.max(Math.hypot(l.x-l.ox,l.y-l.oy,l.z-l.oz),Math.hypot(p.x-p.ox,p.y-p.oy,p.z-p.oz));
    const count=clamp(Math.ceil((travel+motion)/(.54*radius)),1,32);
    for(let k=0;k<=count&&k/count<time;k++){
       const t=k/count;
       if(crewCordDistance(lerp(a.x,c.x,t),lerp(a.y,c.y,t),lerp(a.z,c.z,t),
          lerp(b.x,d.x,t),lerp(b.y,d.y,t),lerp(b.z,d.z,t),
          lerp(l.ox,l.x,t),lerp(l.oy,l.y,t),lerp(l.oz,l.z,t),
          lerp(p.ox,p.x,t),lerp(p.oy,p.y,t),lerp(p.oz,p.z,t),contact)>radius*radius)continue;
       if(contact.y<CREW_PLEAT.y+2.041)continue;
       time=t;
       found={contact:{...contact},cell:j,time};
    }
 }
 return found;
}
function crewLumiBlade(q,o,l,r,extra){
 const line=q.pleat?.active?.lines?.[o.bridle-1];
 return crewCordSweep(line,l.heel,l.tip,r.heel,r.tip,extra+.206);
}
function crewLumiBolt(q,o,b){
 const line=q.pleat?.active?.lines?.[o.bridle-1];
 const old={x:b.ox,y:b.oy,z:b.oz};
 return crewCordSweep(line,old,old,b,b,b.r+.212);
}
function crewCordBlow(h,c){
 return {...h,...c,cable:true,power:h.power*2.714,guard:(h.guard||0)*2.25,bypass:true,strong:true};
}

function crewLumiWound(q,a,o,h,n){
 const m=q.pleat.active,line=m.lines[o.bridle-1];
 if(line.cut>=0)return;
 if(h.cable){
    line.hit=h.cell;line.thrum=1;line.at=q.t;
    const node=line.nodes[clamp(h.cell,1,CREW_CORD-1)],yaw=h.yaw??crewYaw(a,o);
    node.vx-=Math.sin(yaw)*.147;node.vz-=Math.cos(yaw)*.147;
    m.sliced|=1<<line.i;
    const fresh=!m.slash||m.slash.at<q.t-15;
    m.slash={at:q.t,n,foe:o.id,height:h.contact.y};
    if(fresh)crewEvent(q,'cordNote',h.contact,{i:line.i,slot:a.slot});
    crewPower(q,3);
 }
 if(o.hp>0)return;
 const j=h.cable?h.cell:line.hit>=0&&q.t-line.at<16?line.hit:CREW_CORD-1;
 line.cut=j;line.start=q.t;line.thrum=1;
 line.loose=0;
 for(let k=0;k<CREW_CORD;k++){
    const l=line.nodes[k],r=line.nodes[k+1];
    line.loose+=Math.hypot(l.x-r.x,l.y-r.y,l.z-r.z);
 }
 line.loose=clamp(line.loose,9,22);
 const p=line.nodes[j],b=line.nodes[j+1];
 p.vy+=.26;b.vy-=.124;
 const point={x:(p.x+b.x)*.5,y:(p.y+b.y)*.5,z:(p.z+b.z)*.5};
 m.broken++;
 m.last={at:q.t,i:line.i,point};
 crewEvent(q,'cordBreak',point,{i:line.i,slot:a.slot,broken:m.broken});
 crewFreeze(q,5,31,.49);
}
