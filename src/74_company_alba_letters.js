/* Signal from Iro. A hundred birds peel off one of the three
   migratory streams. Outside the stroke each flies its own curve.
   In the dangerous interval, the formation and the collision band
   use the same centre and signed distance across the wing. */
function crewIroFormation(w,p,n,id,b,out={}){
 const row=id%5,col=Math.floor(id/5)%4,depth=Math.floor(id/20);
 const seed=b.phase,t=w.t*CREW_DT;
 const x=crewIroStream(p,n)+p.sign*((2-depth)*1.173+.117*Math.cos(seed+t*4.713));
 const z=p.lane+(row-2)*1.362+.167*Math.sin(.971*t+seed);
 const h=.691+col*1.039+.114*Math.cos(t*5.943+seed);
 const i=crewAlbaPanel(CREW_ALBA_CUT,x,0),a=w.pose.row[i],c=w.pose.row[i+1];
 const u=(x-CREW_ALBA_CUT[i][0])/(CREW_ALBA_CUT[i+1][0]-CREW_ALBA_CUT[i][0]);
 const du=c.u-a.u,dy=c.h-a.h;
 out.x=a.u+u*du;out.y=a.h+u*dy+h*w.pose.up.y;out.z=z+h*w.pose.aft.y;
 out.vx=p.sign*du;out.vy=p.sign*dy;out.vz=-.14;
 return out;
}
function crewAlbaEscort(g,w,c,b,s){
 const p=c.p;
 if((p.sign===1?1:0)!==b.band||b.rank%3||b.rank>=300)return;
 const id=b.rank/3,n=p.age-p.wind;
 const linger=c.leave?ss(131,0,w.t-c.leave):1;
 const approach=ss(b.shade*.193,.914,p.age/p.wind);
 const blend=approach*linger;
 if(blend<.001)return;
 const f=crewIroFormation(w,p,n,id,b,g.point||(g.point={}));
 const time=w.t*CREW_DT;
 const fly=ss(-17,-98,n);
 f.y+=fly*(13.32+4.371*Math.sin(b.phase+time*3.166));
 f.z+=fly*(id%5-2)*1.683;
 f.x-=p.sign*fly*(2.526+8*b.shade);
 const arc=Math.sin(blend*Math.PI);
 const flare=1-linger;
 if(flare>0){
    f.x+=p.sign*12*flare;
    f.y+=flare*(19.6+11*b.shade);
    f.z+=flare*7*Math.sin(b.phase+time);
 }
 const i=b.i,bright=ss(-68,0,n)*linger;
 g.where.setXYZW(i,lerp(s.x,f.x,blend),lerp(s.y,f.y,blend)+arc*(18+9.1*b.shade),
    lerp(s.z,f.z,blend),.319+.612*Math.sin(time*11.86+b.phase));
 const v=12/Math.hypot(f.vx,f.vy);
 g.head.setXYZW(i,lerp(s.vx,f.vx*v,blend),lerp(s.vy,f.vy*v-6.3*fly,blend)+4*arc,
    lerp(s.vz,f.vz*v,blend),b.shade+bright);
 g.trim.setXYZW(i,lerp(s.red,1.54,blend),lerp(s.green,.146+.263*b.shade,blend),
    lerp(s.blue,.048,blend),lerp(b.size,.327+b.shade*.147,blend));
}
function crewAlbaLiftFlock(g,w,h,b,s){
 if(b.band!==2||b.rank>=135||b.rank%3!==1)return;
 const t=w.moment;
 const finish=w.catch?.fast?127:CREW_ALBA_SCENES.lift;
 const k=ss(2,46,t)*ss(finish,finish-46,t);
 if(!k)return;
 const p=w.pose;
 const dx=h.x-p.x,dz=h.z-p.z,dy=h.y-p.y,side=dx*p.right.x+dz*p.right.z;
 const back=dz*p.right.x-dx*p.right.z;
 const u=Math.floor(b.rank/3),a=u*2.39996+t*.018;
 const d=Math.sqrt(u)*.395+Math.cos(b.phase+t*.046)*.08;
 const y=dy-.23-.427*d+.167*Math.cos(b.phase+w.t*.0241);
 const x=side+d*Math.sin(a),z=back*p.up.y+y*p.aft.y+d*Math.cos(a);
 const height=y*p.up.y-back*p.aft.y;
 const i=b.i;
 g.where.setXYZW(i,lerp(s.x,x,k),lerp(s.y,height,k),lerp(s.z,z,k),.329+.754*Math.sin(w.t*.114+b.phase));
 g.head.setXYZW(i,lerp(s.vx,Math.cos(a),k),lerp(s.vy,.127,k),
    lerp(s.vz,-Math.sin(a),k),b.shade+.736*k);
 g.trim.setXYZW(i,lerp(s.red,.177,k),lerp(s.green,.82,k),lerp(s.blue,.936,k),lerp(b.size,.272,k));
}
