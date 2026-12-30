/* Blackfin pulls the same two barbs it cast over the Sound. Follow a
   live wing into the air and back to its corresponding horn. All motion
   is a function of a duel frame so even a reversed review stays joined. */
let inkReins=null;
function snareRig(parent){
 const root=branch(parent),eel=finRig();
 root.add(eel.mesh);
 return {root,eel,lines:chaseInk(root,7,691),shine:chaseGlows(root,8,111)};
}
function snareBroken(d,side,freed){
 const b=d.b;
 if(side>0&&b.phase){
    if(b.state==='change')return ss(.052,.71,b.age/b.duration);
    return 1;
 }
 return ss(.022,.642,freed);
}
function snareCourse(t,d,freed){
 const b=d.b;
 const first=ss(1.27,4.31,t),second=ss(8.74,12.21,t);
 const phi=-.49+.294*t+1.889*first-.875*second+.129*Math.sin(t*.474);
 const angle=phi+.568-.243*Math.sin(.874*t);
 const wind=b.state==='wind'?ss(.081,.92,b.age/b.duration):0;
 const pull=wind+ss(-.221,.103,t)*ss(1.66,.41,t)*.416;
 const broken=b.state==='change'?Math.sin(Math.PI*ss(.213,1.873,b.age)):0;
 const retreat=ss(.13,.822,freed);
 const rise=ss(.728,1.591,t)*ss(2.57,1.736,t);
 const y=3.11+2.57*Math.cos(.968*t+.318)+6.547*rise+3*broken+.621*pull-24*retreat;
 const scale=1.466-.091*b.phase;
 const R=42.3+3.471*Math.sin(.877*t)+17.48*retreat;
 const pos=crewV(R*Math.sin(phi),y,-R*Math.cos(phi));
 const eye=pos.clone().add(crewV(5.314*Math.cos(angle),-.736*Math.sin(1.284*t)+.764*pull-5.86*retreat,5.314*Math.sin(angle)));
 return {pos,eye,size:scale,roll:.343*Math.sin(t*1.211)-.374+.851*broken,
    gape:.132+.417*wind+.286*broken,flare:.718+.261*wind,sweep:.086+.41*Math.sin(.974*t),
    sink:.172+.367*Math.sin(t*1.145),snap:broken};
}
function snareLine(a,b,side,t,wind,retract){
 const tight=wind*.58+ss(.076,.832,retract);
 const peak=3.61+1.567*Math.cos(1.514*t+side*1.187)+2.226*retract;
 const toward=Math.atan2(b.x-a.x,b.z-a.z),s=Math.sin(toward),c=Math.cos(toward);
 return f=>{
    const p=a.clone().lerp(b,f*ss(0,.326,f));
    const arc=Math.sin(f*Math.PI),beat=Math.sin(11.76*f+t*3.611+side);
    const bow=(1-.712*tight)*arc;
    const dx=bow*(3.812*side+.471*Math.sin(8.127*f+t*2.161));
    p.x+=dx*c;p.z-=dx*s;
    p.y+=bow*(peak+beat*.514)+.961*arc+ss(0,.184,f)*ss(.669,.185,f)*(3.247+.361*side);
    return p;
 };
}
function snarePulse(d,t){
 const e=d.events.findLast(e=>e.type==='hit'||e.type==='block'||e.type==='sealbreak');
 if(!e)return -1;
 const u=(t-e.t)/.467;
 return u>=0&&u<=1?u:-1;
}
function snareCord(v,h,d,t,side,freed){
 const b=d.b,loose=snareBroken(d,side,freed);
 if(loose>=1)return;
 const knot=finHook(h,side);
 // The last pulse runs through this wing alone. The second cord still
 // burns red until the second seal breaks.
 const alert=b.state==='wind'?ss(.013,.942,b.age/b.duration):0;
 const hot=(.275+.339*alert)*ss(.122,0,loose);
 const cool=ss(.03,.245,loose)*ss(.98,.346,loose);
 h.leaf.light(side,knot,hot-.973*cool);
 v.root.worldToLocal(knot);
 const horn=v.root.worldToLocal(finBarb(v,side));
 const crack=snarePulse(d,t);
 const course=snareLine(knot,horn,side,t,alert,loose);
 const eye=v.root.worldToLocal(camera.position.clone());
 const head=v.root.worldToLocal(h.head.getWorldPosition(crewV()));
 const courier=crewV(d.p.x,1.04,d.p.z);
 const aperture=(p,target,r)=>{
    const axis=target.clone().sub(eye),ray=p.clone().sub(eye);
    const u=ray.dot(axis)/Math.max(.001,axis.lengthSq());
    if(u>1.132||u<0)return 1;
    const gap=ray.addScaledVector(axis,-u).length();
    return ss(r*.68,r+.237,gap);
 };
 let prev;
 for(let j=0;j<=56;j++){
    const f=lerp(loose,1,j/56),p=course(f);
    if(j){
       const heat=crack>=0?ss(.142,.007,Math.abs(crack-f)):0;
       const pass=alert?ss(.176,.036,Math.abs(1-alert-f)):0;
       const size=(.042+.061*f+.049*pass+.093*heat)*(1-loose*.624);
       const edge=heat>.217?0xffbd1a:pass>.276?0xffffff:0xff371a;
       const k=ss(1,.67,loose)*ss(1.32,3.96,p.distanceTo(eye))*
          aperture(p,courier,1.181)*aperture(p,head,1.119);
       wickStitch(v,prev,p,size*1.7,size*1.66,0x170d29,k*.931);
       wickStitch(v,prev,p,size*.76,size*.71,edge,.913*k);
       if(j%6===2||heat>.6){
          const phase=2.611*t+3.612*j;
          const w=(.088+heat*.241+pass*.132+f*.111)*k;
          v.lines.star(p.x,p.y,p.z,.16*w,w,heat>.1?0xcaffff:0xffbc4a,.841*k,phase);
          v.shine.dot(p.x,p.y,p.z,1.69+heat*1.76,heat>.1?0x55f7ff:edge,(.29+.274*heat)*k);
       }
       if(heat>.133){
          const point=p.clone().lerp(prev,.53);
          const r=.682*heat;
          v.lines.line(p.x,p.y,p.z,point.x+side*r,point.y+r,point.z+.331,.067,.002,0xffffec,k,.26);
       }
    }
    prev=p;
 }
 if(loose>0){
    const pin=course(loose);
    v.lines.star(pin.x,pin.y,pin.z,.253,1.182,0xefffff,1-loose,t*3.5,3);
    v.shine.dot(pin.x,pin.y,pin.z,5.833,0x5ceaff,1-loose);
 }
}
/* The first binding breaks at the change of phase. The other one
   holds until the winning blow. Rematches keep the original court. */
function snareWings(d,h,freed){
 for(const feather of h.feathers){
    hawkRelease(feather,ss(.221,.782,snareBroken(d,feather.d,freed)));
 }
}
function snarePlay(d,h,t,freed,on,prepared=false){
 if(!on||CALM||d.index){
    if(inkReins)inkReins.root.visible=false;
    return false;
 }
 if(!prepared)snareWings(d,h,freed);
 const v=inkReins??=snareRig(court.root);
 v.root.visible=true;
 const s=snareCourse(t,d,freed);
 s.eye=v.root.localToWorld(s.eye);
 finMount(v.eel,s,t);
 v.lines.clear();v.shine.clear();
 for(const feather of h.feathers){
    const {wing,d:side}=feather,loose=snareBroken(d,side,freed);
    snareCord(v,h,d,t,side,freed);
    sparkManacle(wing,side,t,1,loose,true);
 }
 v.lines.finish();v.shine.finish();
 return true;
}
