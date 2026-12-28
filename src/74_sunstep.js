/* The first little sun accompanies a dash. The broken ring under the
   boots is the same white timing window available to a jump. */
let sunEcho=null;
function sunTuck(w,e){
 const rush=sunRush(e)?ss(0,11,e.tick)*ss(sunTicks,34,e.tick):0;
 if(rush){
    w.tx-=.387*rush;w.by-=.136*rush;w.hx+=.286*rush;
    w.aLx=lerp(w.aLx,-1.146,rush);
    w.aRx=lerp(w.aRx,-1.059,rush);
    w.aLz-=.396*rush;w.aRz+=.394*rush;
    w.eL=lerp(w.eL,.163,rush);w.eR=lerp(w.eR,.162,rush);
 }
 if(e.vault&&P.state==='air'){
    const t=e.tick-e.vault+1,k=ss(0,7,t)*ss(59,17,t);
    w.aRx=lerp(w.aRx,2.933,k);
    w.aLx=lerp(w.aLx,-1.163,k);
    w.eR=lerp(w.eR,.24,k);w.lLx=lerp(w.lLx,1.24,k);
    w.kL=lerp(w.kL,-1.421,k);
    w.lRx=lerp(w.lRx,-.783,k);w.tx+=.27*k;
 }
}
function sunlight(e){
 const t=e.tick;
 if(t>140)return;
 const o=sunEcho??={g:foxPrint(groundAt,4096),f:chaseInk(scene,5,726),l:chaseGlows(scene,6,42)};
 const {g,f,l}=o;
 const k=ss(0,12,t)*ss(96,38,t),a=ss(92,34,t);
 const t0=t-e.vault+1,leap=e.vault?ss(0,8,t0)*ss(87,21,t0):0;
 const amber=0xffad29,honey=0xffe06c,hot=0xfffac7,blue=0x8dfff4;
 const sun=sunWhite(e.vault?e.vault-1:t)?hot:honey;
 if(a>.001){
    const r=ss(0,58,t);
    g.disk(e,.46+r*1.614,.121*(1-r)+.024,amber,.87*a,.092);
    g.disk(e,.322+r*1.616,.063,hot,.813*a,.097);
    for(let i=0;i<12;i++){
       const ang=TAU*i/12;
       const v=(w,m)=>{
          const x=e.x+w*Math.cos(ang+m),z=e.z-w*Math.sin(ang+m);
          return {x,y:groundAt(x,z)+.097,z};
       };
       g.tri(v(.428+.81*r,-.108),v(.428+.81*r,.108),v(.727+1.558*r,0),i%2?hot:honey,.94*a);
    }
    const list=e.trace;
    if(list.length>1){
       for(const d of [-1,0,1]){
          const trail=(u,q)=>{
             const p=u*(list.length-1),i=Math.min(list.length-2,Math.floor(p)),v=list[i],w=list[i+1];
             const x=w[0]-v[0],z=w[2]-v[2],len=Math.max(.053,Math.hypot(x,z));
             q.x=lerp(v[0],w[0],p-i)+d*.237*z/len;
             q.z=lerp(v[2],w[2],p-i)-d*.237*x/len;
             q.y=lerp(v[1],w[1],p-i)+.163+Math.sin(u*6-t*.076)*.036;
          };
          f.trail(trail,23,d?.083:.214,d?honey:amber,.874*a);
       }
    }
 }
 for(let i=0;i<24;i++){
    const age=(t/67+hash2(i,34))%1,w=hash2(i,643),b=TAU*w;
    const power=Math.max(k,leap),r=(.516+.847*age)*power;
    if(power<.034)continue;
    const x=P.x+r*Math.cos(b)+Math.sin(e.yaw)*age*2.146;
    const y=P.y+age*(1.432-leap*3.911)+.046;
    const z=P.z+r*Math.sin(b)+Math.cos(e.yaw)*age*2.146;
    const hue=i%4?sun:blue;
    g.spark({x,y,z},(.132+leap*.054)*(1-age),hue,power,w+t*.026);
    if(i%3===1)l.dot(x,y,z,1.053,hue,power*(1-age)*.529);
 }
 if(sunRush(e)){
    const bright=sunWhite(t);
    g.disk(P,.984,.086,0xd36821,.893,.127);
    g.disk(P,.984,.096,sun,1,.146,(t+1)/sunTicks);
    l.dot(P.x,P.y+.396,P.z,bright?5.179:3.596,bright?hot:amber,k*.634);
 }
 const alive=ss(0,13,t)*ss(139,81,t);
 if(!CALM&&alive>.005){
    if(!o.cub){
       o.cub=crewTailor('Oriel in miniature',makeNoonCub,0xffc751,false);
       scene.add(o.cub.mesh);o.cub.shade=contact(scene,.97,1.307,.57);
    }
    const s=Math.sin(e.yaw),c=Math.cos(e.yaw),side=1.04+.31*leap;
    const x=P.x+c*side+s*.315,z=P.z-s*side+c*.315;
    const base=noonCoast(x,z),near=ss(2.68,.87,Math.abs(base-P.y));
    const y=lerp(P.y,base,near)+.019;
    poseLittleLion(o.cub,{x,y,z,yaw:e.yaw+Math.PI,phase:t*.243,run:1-leap*.53,look:.328,scale:.892,t:t/120,
       air:Math.max(1-near,leap),tilt:leap*-.18,trill:0});
    o.cub.show.set(alive*.942,.106,.61,0);
    o.cub.shade.visible=false;
 }
 g.finish();f.finish();l.finish();
}
function sunTrail(){
 if(sunEcho){
    sunEcho.g.clear();sunEcho.l.clear();sunEcho.f.clear();
    if(sunEcho.cub)sunEcho.cub.mesh.visible=sunEcho.cub.shade.visible=false;
 }
 if(!trip.sun||!knowsSun()||!['play','photo'].includes(mode)||P.fade>0||passage||airborneShoal)return;
 sunlight(trip.sun);
}
