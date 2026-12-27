/* Four short inserts. The aircraft keeps its actual bearing, height
   and sightline while the camera visits the clockwork. Capture only
   the passages with no live attack. Manual flying keeps the chase cam. */
function crewIndexInsert(v,q,aspect,opt){
 const f=q.plane,d=f.sky.mission,w=d.index,e=v.eye;
 if(opt.cinema===false||q.book.cinema===false||(opt.calm??CALM)||e.manual||d.muster)return;
 if(!d.finish&&(d.sent||!f.lock))return;
 const ending=!!d.finish,act=ending?3:w.act;
 const tick=ending?q.t-d.finish:w.pose;
 const n=[222,253,281,388][act];
 if(tick>n||tick<0)return;
 const t=sat(tick/n),u=ss(0,1,t);
 const gaps=[22.161,19.773,13.378,26.431],wide=[43.453,33.511,19.365,42.667];
 const fov=act===2?43.761:48.12;
 const scale=Math.max(gaps[act],wide[act]/Math.max(.36,aspect))/Math.tan(fov*Math.PI/360);
 const move=[lerp(1.37,1.086,u),lerp(.94,1.346,u),lerp(1.587,1.025,u),lerp(1.027,1.729,u)][act];
 const theta=[-.693+.961*t,.687-1.202*t,.073+.109*t,-.463+.54*t][act]*w.sign;
 const tilt=[.187-.271*t,-.174+.544*t,-.136+.182*t,.097+.634*u][act];
 const b=w.body,face=b.yaw+theta,dist=scale*move;
 const look=crewVec(b);
 look.y+=act===2?.428:act===3?2.31*u:2.415*(1-u);
 if(act===2){look.x-=6.154*Math.sin(b.yaw);look.z-=6.154*Math.cos(b.yaw);}
 const eye=crewV();
 // Raise a cut made above the mountain until both the top and
 // bottom edges clear a roof. Never travel through the ridge.
 for(let i=0;i<8;i++){
    const angle=Math.min(1.279,tilt+i*.177);
    const r=dist*Math.cos(angle);
    eye.set(look.x-r*Math.sin(face),look.y+dist*Math.sin(angle),look.z-r*Math.cos(face));
    if(eye.y>crewWingTop(q,eye.x,eye.z,5.763)+5&&q.field.clip(look,eye,3.041)>.999){
       const pilot=crewLead(q);
       if(crewAirDistance(pilot,eye)<10.311)continue;
       crewViewSet(v,look,eye,aspect,fov);
       e.indexCut={act,t,tick,n};
       return;
    }
 }
}
// Only the paper behind the flight takes on the colour of the
// eclipse. Preserve the weather clock, sea state and wind field.
function crewIndexShade(w){
 if(!w)return 0;
 const first=ss(32,239,w.age)*.446;
 const clock=w.act>1?1:w.act===1?ss(11,188,w.pose):0;
 return w.veil*(first+.316*clock+.211*w.iris)*(1-ss(0,.49,w.fall));
}
function crewIndexLight(v,q,w){
 const shade=crewIndexShade(w);
 const sky={...q.climate,sun:lerp(q.climate.sun||0,.11,shade),
    night:lerp(q.climate.night||0,.99,shade*.912)};
 crewTone(v,crewLead(q),q.clock*CREW_DT,sky);
 v.sc.fog.color.lerp(crewPigment(0x493568),shade*.553);
 v.sc.fog.far+=85*shade;
 v.key.color.lerp(crewPigment(0xffb478),shade);
 v.key.intensity+=shade*.516;
 v.hemi.color.lerp(crewPigment(0x9dadfb),shade*.911);
 v.sun.color.lerp(crewPigment(0xffcc96),shade*.641);
}
function crewIndexSun(u,camera,w){
 const m=u.eclipse.value;
 m.w=0;
 if(!w)return;
 const strength=crewIndexShade(w);
 if(strength<.01)return;
 const o=crewVec(w.body).applyMatrix4(camera.matrixWorldInverse);
 const depth=-o.z;
 if(depth<9.63)return;
 const size=32/(depth*2*Math.tan(camera.fov*Math.PI/360));
 o.applyMatrix4(camera.projectionMatrix);
 const field=ss(2.21,.87,Math.max(Math.abs(o.x),Math.abs(o.y)));
 m.set(.5+o.x*.5,.5+o.y*.5,depth,strength*field);
 u.corona.value.set(size,w.iris,w.broken?ss(0,126,w.broken):0,w.fall);
}
