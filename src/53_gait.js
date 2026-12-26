/* Terrain-aware four-beat walk / diagonal trot / bound. Stance is stored
   in world space. Only the swinging paw chases its predicted landing.
   Each leg is solved in 3D with a forearm or hock below the knee. */
function foxStepMark(w,side,lead,ahead=0){
 const r=w.den.size,angle=w.yaw+w.turn*ahead,s=Math.sin(angle),c=Math.cos(angle);
 const u=r*side*(lead>0?.432:.419),d=r*(lead>0?1.16:-1.15);
 const x=w.x+clamp(w.vx*ahead,-r,r)+u*c+d*s;
 const z=w.z+clamp(w.vz*ahead,-r,r)+d*c-u*s;
 return atLand(x,z,.099*r);
}
function foxKnee(a,b,hint,l1,l2){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
 const dist=Math.hypot(dx,dy,dz)||.001;
 const nx=dx/dist,ny=dy/dist,nz=dz/dist;
 const dot=nx*hint.x+ny*hint.y+nz*hint.z;
 let hx=hint.x-nx*dot,hy=hint.y-ny*dot,hz=hint.z-nz*dot;
 if(hx*hx+hy*hy+hz*hz<1e-7){
    if(Math.abs(ny)<.83){hx=nz;hy=0;hz=-nx;}
    else{hx=ny;hy=-nx;hz=0;}
 }
 const d=clamp(dist,Math.abs(l1-l2)+.003,l1+l2-.007);
 const along=(l1*l1-l2*l2+d*d)/(2*d);
 const bow=Math.sqrt(Math.max(0,l1*l1-along*along))/(Math.hypot(hx,hy,hz)||1);
 // For the very last fraction of a stretched stride, share extension
 // between bones. Planted heels never slide back to shorten a limb.
 const u=along*dist/d;
 return wildPoint(a.x+u*nx+hx*bow,a.y+u*ny+hy*bow,a.z+u*nz+hz*bow);
}
function foxLeg(w,p){
 const r=w.den.size,fore=p.lead>0,sign=p.side;
 const y=(fore?1.798:1.733)+w.rise-w.crouch*(fore?.523:.34)+(fore?w.grade:-w.grade);
 p.root=wildFrom(w,sign*(fore?.442:.434)*r,y*r,(fore?.972:-.994)*r);
 const k=fore?-.136:-.326;
 const ankle=wildPoint(p.x+r*k*w.s,p.y+r*(fore?.226:.39),p.z+r*k*w.c);
 p.ankle=ankle;
 const lean=fore?-1:1;
 const pole=wildPoint(w.s*lean+w.c*sign*.081,0,w.c*lean-w.s*sign*.081);
 p.knee=foxKnee(p.root,ankle,pole,(fore?.804:.862)*r,(fore?.781:.837)*r);
}
function foxSwing(w,p,dt,pace,duty){
 const r=w.den.size,lead=p.lead,side=p.side;
 const foot=foxStepMark(w,side,lead),stretch=wildNear(foot,p)/r;
 const phase=(w.stride+p.shift)%1;
 const runout=pace>.29&&phase<p.prev;
 p.prev=phase;
 if(w.lift>.176){
    const t=ss(0,.75,w.lift),reach=(lead>0?.36:-.31)*r*t;
    p.x=damp(p.x,foot.x+reach*w.s,19,dt);
    p.z=damp(p.z,foot.z+reach*w.c,19,dt);
    p.y=Math.max(groundAt(p.x,p.z)+.099*r,w.y+r*(.099+.48*t));
    p.flying=true;p.swing=null;p.stance=false;
 }else{
    if(p.flying){
       p.flying=false;
       p.swing={x:p.x,y:p.y,z:p.z,dur:.091,t:0};
    }
    if(!p.swing&&(runout||stretch>1.03||stretch>.37&&pace<.41&&phase<.49)){
       const dur=Math.min(.269,(1-duty)/w.hz);
       p.swing={x:p.x,y:p.y,z:p.z,t:0,dur};
    }
    const b=p.swing;
    if(b){
       b.t+=dt;
       const t=sat(b.t/b.dur),leadTime=Math.max(0,b.dur-b.t)+duty/w.hz*.48;
       const mark=foxStepMark(w,side,lead,leadTime);
       // Cubic swing with flat endpoint tangents. The terrain sample
       // between endpoints matters on creases and shallow ridges.
       const e=ss(0,1,t);
       p.x=lerp(b.x,mark.x,e);p.z=lerp(b.z,mark.z,e);
       const floor=groundAt(p.x,p.z)+r*.099;
       p.y=Math.max(floor,lerp(b.y,mark.y,e))+4*t*(1-t)*r*lerp(.179,.512,ss(.3,11,pace));
       if(t>=1){p.swing=null;p.y=floor;}
    }
    p.stance=!p.swing;
 }
 foxLeg(w,p);
}
function stepPaws(w,dt){
 const r=w.den.size;
 if(!w.paw){
    w.stride=0;w.grade=0;w.pace=0;w.paw=[];
    for(const lead of [1,-1])for(const side of [-1,1]){
       const shift=lead*side>0?.5:0;
       w.paw.push({...foxStepMark(w,side,lead),lead,side,shift,prev:shift,stance:true});
    }
 }
 const speed=Math.hypot(w.vx,w.vz)/r;
 w.pace=damp(w.pace,speed+Math.abs(w.turn)*.863,23,dt);
 const pace=w.pace,bound=ss(6.4,15,pace);
 w.hz=clamp(1.017+.32*pace,.88,5.66);
 w.stride=(w.stride+dt*w.hz)%1;
 const measure=(s)=>groundAt(w.x+w.s*r*s,w.z+w.c*r*s);
 w.grade=damp(w.grade,clamp((measure(1)-measure(-1))/(2*r),-.34,.34)*(1-ss(.2,1,w.lift)),18,dt);
 const bounce=Math.cos(TAU*(w.stride*.999)*2)*ss(.2,6,pace)*.061;
 w.rise=.041*Math.sin(2.6*w.t)+bounce;
 w.lean=damp(w.lean,clamp(w.turn*.046*ss(0,3,pace),-.21,.21),7,dt);
 for(const p of w.paw){
    const walk=(p.lead<0?-.167:0)*(1-ss(.11,3.25,pace));
    const offset=(p.lead*p.side>0?.5:0)+walk;
    const gallop=(p.lead>0?.46:0)+(p.side>0?.084:0);
    p.shift=(lerp(offset,gallop,bound)+1)%1;
    if(dt)foxSwing(w,p,dt,pace,lerp(.57,.22,ss(1.2,12,pace)));
    else foxLeg(w,p);
 }
}
