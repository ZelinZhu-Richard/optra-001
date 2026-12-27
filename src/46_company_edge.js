/* One set of paths drives the wrist, the leading edge, the paint trail
   and the hit test. Coordinates are local right, up and forward until
   the last transform. Blades sweep between consecutive 120 Hz poses. */
const crewBladeRadius=[.153,0,.122,.398,.262,.178,.081,.26,.198];
function crewPath(strike,u){
 const [a,b,h,k]=strike.arc;
 u=clamp(u,-.33,1.33);
 const t=u+(ss(0,1,u)-sat(u))*.28;
 return [lerp(a,b,t)*DEG,lerp(h,k,t)*DEG];
}
function crewBladeArc(a,side,m,age){
 let selected=null,best=Infinity;
 if(m)for(const e of m.strikes){
    if(!e.arc||(e.side||1)!==side)continue;
    const d=Math.max(e.at-age,age-e.end,0);
    if(d<best){best=d;selected=e;}
 }
 if(!selected)return null;
 const e=selected,i=m.strikes.indexOf(e);
 const lead=Math.max(0,e.at-19),tail=Math.min(e.end+27,m.total);
 let alpha=age<e.at?ss(lead,e.at,age):age>e.end?ss(tail,e.end,age):1;
 const u=(age-e.at)/Math.max(1,e.end-e.at);
 const extension=u<0?-.226*ss(-11,0,age-e.at)*ss(0,-5,age-e.at):
    u>1?1+.194*ss(0,10,age-e.end):u;
 const [swing,pitch]=crewPath(e,extension);
 return {e,i,alpha,u,swing,pitch};
}
function crewBlade(a,side=1,age=a.action?.age||0){
 const info=crewBio(a),state=a.action,m=crewFormOf(a);
 const key=state?.key,anchor=crewRole(a)===3,short=crewRole(a)===2,arc=crewBladeArc(a,side,m,age);
 const moving=ss(1,7,Math.hypot(a.vx,a.vz));
 const span=info.height,pace=Math.sin(a.stride||0);
 let swing=(anchor?2.24:short?1.31:1.17)*side,pitch=anchor?.97:short?-.637:-.428;
 let r=(anchor?.181:.23)*side*span,h=span*(anchor?.60:.458)+pace*.023,f=(anchor?.23:.105)*span;
 let flat=.21*side;
 if(!anchor){swing+=moving*.61*side;f-=.25*pace*moving*side;}
 if(key==='dodge'){
    const w=ss(0,9,age)*ss(54,32,age);
    swing=lerp(swing,2.62*side,w);pitch=lerp(pitch,anchor?.51:-.14,w);
    f=lerp(f,-.21,w);h*=1-.261*w;
 }
 if(key==='draw'){
    const t=ss(0,crewDrawTime(a),age);
    const w=ss(0,14,age);
    swing=lerp(swing,(anchor?2.61:short?1.88:2.1)*side,w);
    pitch=lerp(pitch,anchor?.43+.51*t:short?-.12:-.28+.39*t,w);
    h=lerp(h,span*(.54+t*.082),w);f=lerp(f,-.086-.161*t,w);
 }
 if(anchor&&key==='skill'){
    const wind=ss(2,25,age)-ss(60,82,age);
    h=lerp(h,span*.635,wind);r=lerp(r,.22,wind);f=lerp(f,.76,wind);
    swing=lerp(swing,.07,wind);pitch=lerp(pitch,-.105,wind);
 }
 if(key==='chorus'||key==='burst'){
    const lift=ss(4,m.cinema*.73,age)-ss(m.cinema-4,m.cinema+19,age);
    h=lerp(h,span*.986,lift);f=lerp(f,.32,lift);
    swing=lerp(swing,.13*side,lift);pitch=lerp(pitch,1.54,lift);
 }
 if(arc){
    const w=arc.alpha,t=arc.swing,p=arc.pitch;
    const c=Math.cos(t),s=Math.sin(t),flatReach=Math.cos(p);
    const arm=span*(anchor?.345:.339);
    // The hands describe a smaller path than the tip. On the return
    // stroke the wrist rolls around the grip instead of winding up.
    const rr=.172*side+arm*(.71*s+.14*side)*flatReach;
    const hh=span*.611+arm*.88*Math.sin(p)+.035*Math.cos(arc.u*Math.PI);
    const ff=.147+arm*((.49+.49*c)*(.41+.59*flatReach)+.387*ss(.04,-1,c));
    r=lerp(r,rr,w);h=lerp(h,hh,w);f=lerp(f,ff,w);
    swing+=angDiff(t,swing)*w;pitch=lerp(pitch,p,w);
    flat=lerp(flat,(arc.e.arc[1]>arc.e.arc[0]?1:-1)*1.38*(1-Math.abs(Math.sin(p))),w);
 }
 if(crewRole(a)===8)({r,h,f,swing,pitch}=crewKeeperGrip(a,m,age,arc,{r,h,f,swing,pitch}));
 if(crewPartner(a))({r,h,f,swing,pitch,flat}=crewOtherGrip(a,m,key,side,age,arc,{r,h,f,swing,pitch,flat}));
 if(state?.eight){
    const role=crewRole(a),pose=role===7&&side<0?[-.399,1.027,.312,-.369,.171]:[
       [.387,1.608,.269,.66,1.455],null,[.478*side,1.533,.285,side*1.228,1.262],
       [.489,1.689,.307,.728,1.373],[.423*side,1.591,.34,-.12*side,1.214],
       [.437,1.052,.208,1.39,1.402],[.441,1.441,.264,1.311,1.339],[.438,1.58,.32,1.31,1.251]
    ][role];
    if(pose){
       const w=ss(6,49,age)*ss(m.cinema+29,m.cinema-5,age);
       r=lerp(r,pose[0],w);h=lerp(h,pose[1],w);f=lerp(f,pose[2],w);
       swing+=angDiff(pose[3],swing)*w;pitch=lerp(pitch,pose[4],w);
    }
 }
 const previous=state?.prior?.[side===1?0:1];
 if(previous){
    const span=Math.min(13,Math.max(1,(m.strikes[0]?.at||14)-1)),t=ss(0,span,age);
    r=lerp(previous.grip.r,r,t);h=lerp(previous.grip.h,h,t);f=lerp(previous.grip.f,f,t);
    swing=previous.swing+angDiff(swing,previous.swing)*t;
    pitch=lerp(previous.pitch,pitch,t);flat=lerp(previous.flat,flat,t);
 }
 // Preserve room for a bent elbow. A change of grip can otherwise
 // meet the shoulder itself at the top of a backswing. Keep a pocket
 // in front of the chest and route the deep draws round the outside.
 if(key==='dodge'||key==='draw'){
    const bend=ss(-.31,-.106,f)*ss(.371,.038,f);
    r+=side*bend*(anchor?.174:.115)*ss(0,5,age)*(key==='dodge'?ss(54,39,age):1);
 }else{
    const near=ss(.393,.145,Math.abs(r))*ss(.416,.169,f)*ss(.405,.153,Math.abs(h-span*.65));
    f+=near*.143;
 }
 // Keep a space for the guard in front of the clavicle. Apply it
 // before hit tests as well as drawing the individual fists.
 if(crewRole(a)===4||crewRole(a)===7){
    const keep=crewRole(a)===4?.509:.389;
    const bent=ss(.342,.073,Math.abs(h-span*.635))*ss(.29,.069,Math.abs(r-side*.19));
    f+=Math.max(0,keep-f)*bent;
 }
 const tr=Math.sin(swing)*Math.cos(pitch),th=Math.sin(pitch),tf=Math.cos(swing)*Math.cos(pitch);
 const len=crewRole(a)===7&&side<0?.49:info.reach,along=n=>({r:r+tr*n,h:h+th*n,f:f+tf*n});
 return {grip:{r,h,f},heel:along(anchor?.518:.072),tip:along(len),butt:along(anchor?-.552:crewRole(a)===5?-.769:-.15),
    tr,th,tf,swing,pitch,flat,side,arc};
}
function crewBladeWorld(a,side=1,age=a.action?.age||0,frame=a){
 const b=crewBlade(a,side,age);
 const project=v=>crewPoint(frame,v.r,v.h,v.f);
 return {heel:project(b.heel),tip:project(b.tip),grip:project(b.grip)};
}
/* Exact squared distance from an edge to the vertical spine of a
   capsule. Split at its two caps. On each remaining interval the
   closest point is an orthogonal projection in either 2D or 3D. */
function crewBladeDistance(ax,ay,az,bx,by,bz,x,y,z,low,high){
 const u=bx-ax,v=by-ay,w=bz-az;
 const dx=ax-x,dz=az-z,dy=ay-y;
 const h2=u*u+w*w,dot=dx*u+dz*w;
 const t=clamp(-dot/(h2||1),0,1);
 const h=dy+v*t;
 if(h>=low&&h<=high)return (dx+u*t)**2+(dz+w*t)**2;
 const cap=h<low?low:high;
 const tCap=clamp(-(dot+v*(dy-cap))/(h2+v*v||1),0,1);
 const e=dy-cap+v*tCap;
 return (dx+u*tCap)**2+(dz+w*tCap)**2+e*e;
}
function crewBladeSwept(a,b,o,extra=0,contact=null){
 const r=o.r+extra,top=Math.max(o.r,o.height-o.r);
 const u=a.tip,v=b.tip;
 const x0=o.ox??o.x,y0=o.oy??o.y,z0=o.oz??o.z;
 const count=clamp(Math.ceil(Math.hypot(v.x-u.x+x0-o.x,v.y-u.y+y0-o.y,v.z-u.z+z0-o.z)/(.61*r)),1,24);
 for(let j=0;j<=count;j++){
    const t=j/count;
    const x=lerp(x0,o.x,t),y=lerp(y0,o.y,t),z=lerp(z0,o.z,t);
    if(crewBladeDistance(
       lerp(a.heel.x,b.heel.x,t),lerp(a.heel.y,b.heel.y,t),lerp(a.heel.z,b.heel.z,t),
       lerp(u.x,v.x,t),lerp(u.y,v.y,t),lerp(u.z,v.z,t),x,y,z,o.r,top
    )<=r*r){
       if(contact){
          // Locate the contact on the edge, including the first contact
          // in a fast sweep that took place between hand poses.
          const bx=lerp(a.heel.x,b.heel.x,t),by=lerp(a.heel.y,b.heel.y,t),bz=lerp(a.heel.z,b.heel.z,t);
          const dx=lerp(u.x,v.x,t)-bx,dy=lerp(u.y,v.y,t)-by,dz=lerp(u.z,v.z,t)-bz;
          let k=sat(((x-bx)*dx+(z-bz)*dz)/(dx*dx+dz*dz||1));
          const h=by+k*dy-y;
          if(h<o.r||h>top)k=sat(((x-bx)*dx+(y+clamp(h,o.r,top)-by)*dy+(z-bz)*dz)/(dx*dx+dy*dy+dz*dz||1));
          contact.x=bx+k*dx;contact.y=by+k*dy;contact.z=bz+k*dz;
       }
       return true;
    }
 }
 return false;
}
function crewCutTest(q,a,e,k){
 const act=a.action,age=act.age,side=e.side||1;
 const before={x:a.ox,y:a.oy,z:a.oz,yaw:a.oyaw};
 const l=crewBladeWorld(a,side,age-1,before),r=crewBladeWorld(a,side,age);
 const extra=crewBladeRadius[crewRole(a)]+(e.wide||0)+.073*(act.force-1);
 for(const o of q.foes){
    if(o.hp<=0||o.asleep||o.gone||act.cuts[k].has(o.id))continue;
    if(o.bridle){
       const hit=crewLumiBlade(q,o,l,r,extra);
       if(hit){
          act.cuts[k].add(o.id);
          crewStrike(q,a,o,crewCordBlow(e,hit));
          continue;
       }
    }
    if(crewGap(a,o)>5+o.r)continue;
    const contact={};
    if(!crewBladeSwept(l,r,o,extra,contact))continue;
    if(!crewSight(q,a,o))continue;
    act.cuts[k].add(o.id);
    crewStrike(q,a,o,{...e,contact});
 }
}
