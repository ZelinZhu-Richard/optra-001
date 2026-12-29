/* A familiar silhouette circles the rising paper at the doorstep.
   Capture its flight, so the carrier can bank under Tuck from any part
   of its circle, in the same pose, on a boarding press. */
function northPerch(v){
 const f=clock,t=CALM?1.847:f,side=northSide(),s=side<0?-1:1;
 const home=lanternLaunch;
 const distance=distanceTo(home,P),scale=ss(41,22,distance);
 const arc=t*.778*s;
 const x=home.x-3.221+Math.sin(arc)*2.968,z=home.z-1.312+Math.cos(arc)*4.023;
 const y=Math.max(groundAt(x,z)+2.768,home.y+2.812+Math.sin(arc*2)*.624);
 const at=crewV(x,y,z),yaw=Math.atan2(-Math.cos(arc)*s,Math.sin(arc)*1.312*s);
 const pitch=CALM?0:.171*Math.cos(arc*2),bank=CALM?.041:s*.411;
 const open=northClear(x,y,z,2.457);
 const span=(side<0?5.86:4.703)*scale*(.177+.823*open);
 v.wait={book:journal,at,side,span,t:f,yaw,pitch,bank};
 northFly(v,v.wait,.496,.437,-s*.354);
 const wing=side<0?v.ray:v.fish,tail=replyTail(wing,side);
 const delta=tail.clone().sub(at);
 const ink=side<0?0x61eaff:0xff941a;
 if(span>.1){
    v.shine.dot(tail.x,tail.y,tail.z,2.263,ink,.531*open);
    v.lines.star(tail.x,tail.y,tail.z,.081,.481,0xfffaa1,.941*open,.226);
    for(let k=1;k<=8;k++){
       const a=k/8,q=tail.clone().addScaledVector(delta,.868*a);
       q.y+=.232*Math.sin(4*t-7*a);
       const width=.143*(1-a);
       v.lines.star(q.x,q.y,q.z,width*.422,width,ink,.81*open,2.2*t+a);
    }
 }
}
function northFly(v,p,drive,glow,turn){
 const {side,at,yaw,pitch,bank,span,t}=p;
 const wing=side<0?v.ray:v.fish;
 replyGuide(wing,side,at,yaw,pitch,bank,span,t,drive,glow,turn,CALM);
 (side<0?v.fish:v.ray).mesh.visible=false;
}
function northCastOff(v,q){
 if(!v||v.q!==q||!v.flying)return;
 v.drop={...v.flying,at:v.flying.at.clone(),clock,book:journal,land:q.tick===northEnd};
}
function northAway(v){
 const e=v.drop,t=clock-e.clock;
 if(t<0||t>=2.172||e.book!==journal){v.drop=null;return;}
 const dir=e.side,yaw=e.yaw-dir*ss(0,1.686,t)*1.131;
 const pitch=e.pitch+.62*ss(0,.891,t),bank=e.bank-dir*.516*ss(0,.668,t);
 const d=(e.land?10.26:16.76)*t;
 const at=crewV(e.at.x-Math.sin(yaw)*d,e.at.y+t*3.311+6.817*ss(0,1.533,t),e.at.z-Math.cos(yaw)*d);
 const span=e.span*ss(2.171,1.413,t)*ss(1.624,4.218,camera.position.distanceTo(at));
 northFly(v,{...e,at,yaw,pitch,bank,span,t:e.t+t},.728,.377,dir);
 return true;
}
function northOnPorch(){
 return northCleared()&&!starBlocked()&&!passage&&!airborneShoal&&
    !onSilkLine()&&distanceTo(P,lanternLaunch)<41&&mailFor('parcel').openness>=1;
}
function northOther(v,waiting,live){
 if(v.q){
    featherGear.blade.glow.material.opacity=.38;
    v.ribbon.clear();v.q=null;
 }
 v.wait=null;
 v.seat.visible=v.dragon.root.visible=false;
 if(v.nib)v.nib.root.visible=false;
 v.lines.clear();v.shine.clear();
 v.root.visible=false;
 if(live&&v.drop&&northAway(v))v.root.visible=true;
 else if(waiting){v.root.visible=true;northPerch(v);}
 v.shine.finish();v.lines.finish();
}
