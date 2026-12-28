/* A lens on the letter, at the scale of a courier instead of the whole
   heron. Frame both ends of the approach, then orbit the home seal. */
const relayLens={flight:null,slope:0};
function relayCamera(b,dt){
 const r=b.relay,l=relayLens;
 const wide=clamp(1.34/camera.aspect,1,2.6);
 const pan=r.home?ss(0,3.8,r.home):0;
 const open=CALM?1:ss(0,1.78,r.time);
 const chase=CALM?0:ss(0,.85,r.flare);
 const slope=r.home?-.24:clamp(Math.atan2(r.rise-1.62,Math.max(10,r.gap)),-1.24,.41);
 const sharp=l.flight!==r||dt>.25;
 l.flight=r;l.slope=sharp?slope:damp(l.slope,slope,4.7,dt);
 const yaw=r.home?birdYaw(b)+(CALM?.81:.42+pan*2.53):P.yaw;
 const d=(r.home?lerp(10,37,pan):10.12+chase*2.68+(1-open)*28)*wide;
 const tilt=clamp(l.slope-.34,-1.38,.08);
 const reach=d*Math.cos(tilt),cs=Math.cos(yaw),sn=Math.sin(yaw);
 const side=r.home?0:d*(CALM?.19:.31)*ss(1.28,.68,-tilt)/Math.sqrt(wide);
 const x=P.x+reach*sn+cs*side,z=P.z+reach*cs-sn*side;
 let cy=Math.max(P.y+1.36-d*Math.sin(tilt),wakeFloor(b,x,z,true)+2.36);
 // A high fold between the lens and Tuck can hide him on a steep bank.
 for(let j=1;j<4;j++){
    const v=j*.25;
    const floor=wakeFloor(b,lerp(P.x,x,v),lerp(P.z,z,v),false);
    cy=Math.max(cy,P.y+1.12+(floor-P.y-.88)/v);
 }
 const y=P.y+(r.home?1.36:d*.166+1.38);
 camera.position.set(x,cy,z);
 camera.lookAt(P.x+cs*side*.61,y,P.z-sn*side*.61);
 if(!CALM&&!r.home)camera.rotateZ(-.128*r.bank-b.roll*.058);
 camera.fov=r.home?54:CALM?61:61+chase*6+P.dive*4;
 camera.updateProjectionMatrix();
 Object.assign(CAM,{yaw,pitch:tilt,tx:P.x,ty:y,tz:P.z,dist:d,bearing:null});
 skyLook.walkFrom=null;IN.cam=yaw;
}
let relayProps=null;
function glideRelayArt(b){
 if(!b?.relay){
    if(relayProps?.live){relayProps.clear();relayProps.live=false;}
    return;
 }
 if(!relayProps)relayProps=makeRelayArt();
 relayProps.live=true;relayProps.draw(b,b.relay);
}
function makeRelayArt(){
 const ink=swiftPrint(),silk=chaseInk(scene,7,436),light=gleam(0xffba44,21,.53);
 const tones=[0xef7920,0x018da2,0xd12b3c].map(q=>new THREE.Color(q).convertLinearToSRGB());
 const tmp={},lace=makeRelayLace();
 function clear(){lace.hide();light.visible=silk.mesh.visible=false;ink.flush();}
 function draw(b,r){
    const t=r.time+r.home,fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
    const rx=-fz,rz=fx,subtle=CALM?.28:1;
    lace.weave(r,fx,fz,t);
    silk.clear();
    light.visible=r.n<3;
    const p=r.point;
    if(r.n<3){
       const hot=r.near,core=hot&&r.dist<=6.4;
       const pulse=Math.cos(t*4.21)*subtle;
       light.position.set(p.x,p.y,p.z);
       light.scale.setScalar((hot?17:23)+pulse*1.81);
       light.material.opacity=core?.32:hot?.257:.17;
       light.material.color.setHex(core?0xffff98:hot?0xffb434:0xff6529);
       const fade=ss(1.4,5.75,r.dist);
       const scale=.72+.31*ss(3.44,25,r.dist);
       // The golden eye is the small band for a perfect release.
       for(let j=0;j<14;j++){
          const u=t*.42+TAU*j/14,d=6.21*scale+.24*Math.sin(1.5*t+j);
          const x=p.x+rx*Math.cos(u)*d,z=p.z+rz*Math.cos(u)*d;
          silk.star(x,p.y+Math.sin(u)*d,z,hot?.134:.081,core?.89:.51,0xfffada,fade*(hot?1:.61),u);
       }
       ink.write(p.x,p.y,p.z,Math.min(3.11,1.46+ss(2,24,r.dist)*1.65),
         -fx+rx*.32,.067,-fz+rz*.32,.19*Math.sin(t*2),tones[r.n],t*5,.058,subtle*.86);
    }else{
       light.visible=!r.home;
       light.position.set(p.x,p.y+.47,p.z);light.scale.setScalar(12);
       light.material.color.setHex(0xffc965);light.material.opacity=.69;
       const page=paperBird.byName.breast;
       for(let j=0;j<42;j++){
          const u=t*.64+j*TAU/42,d=5.7+.42*Math.cos(t*3.2);
          sheetSpot(page,14.5+Math.cos(u)*d,.18+.21*Math.sin(3*u+t),Math.sin(u)*d,tmp);
          silk.star(tmp.x,tmp.y,tmp.z,.11,j%3?.33:.9,0xffeb96,.94,u);
       }
    }
    for(let j=0;j<r.n;j++){
       const sign=j===1?1:-1,u=t*(1.24+j*.21)+j*2.5;
       const f=1.14+Math.sin(u)*1.41+(j===2?3.5:0);
       const side=sign*(j===2?1.4:3.7)+.84*Math.cos(u*.95);
       const v=r.glow&&j===r.n-1?ss(.0,1.14,r.glow):0;
       silkNest(b,j,t,tmp);
       const x=lerp(P.x+f*fx+side*rx,tmp.x,v),z=lerp(P.z+f*fz+side*rz,tmp.z,v);
       const y=lerp(P.y+(j===2?3.7:1.81)+.64*Math.sin(u*1.77),tmp.y+1.17,v)+Math.sin(v*Math.PI)*4;
       ink.write(x,y,z,(r.home?1.36:.98)+.77*v,fx,.124*Math.sin(u),fz,.37*Math.sin(u),tones[j],t*8.72+j,.016+.14*v,subtle);
       silk.trail((s,m)=>{
          m.x=x-fx*s*3.8;m.y=y+s*Math.sin(u*3+s*6)*.58;m.z=z-fz*s*3.8;
       },9,.053,silkNests[j].ink,.76);
       if(v&&!CALM){
          for(let i=0;i<20;i++){
             const arc=(i*2.399+t),d=2+9*(1-v);
             silk.star(tmp.x+Math.sin(arc)*d,tmp.y+d*.68*Math.cos(arc*3.11),tmp.z+Math.cos(arc)*d,
              .15,.73,0xffefa6,v,arc,3);
          }
       }
    }
    const ghost=showWingTrace(r);
    if(ghost)drawGlideEcho(silk,b,r,ghost);
    silk.finish();ink.flush();
 }
 return {clear,draw,live:false};
}

// A translucent folded envelope races the best flight. The glow gives
// way to the player on coincident paths and in the knot itself.
const echoHead={},echoTail={},echoSample={};
function drawGlideEcho(silk,b,r,route){
 const sample=(at,out)=>{
    const q=tracePlace(route,at,echoSample);
    return wakePoint(b,q.a,q.d,q.h+1.86,out);
 };
 const head=sample(r.time,echoHead),prior=sample(r.time-.225,echoTail);
 const fade=ss(2.5,9,Math.hypot(P.x-head.x,P.z-head.z,P.y+1.86-head.y))*(r.near?.45:.95);
 if(fade<.012)return;
 const yaw=Math.atan2(head.z-prior.z,head.x-prior.x),c=Math.cos(yaw),s=Math.sin(yaw);
 const teal=0x2ddbcf,pearl=0xedffef;
 const x=head.x,y=head.y,z=head.z;
 for(const side of [-1,1]){
    const a=x-c*.84+s*side*1.82,d=z-s*.84-c*side*1.82;
    silk.line(x+c*1.19,y,z+s*1.19,a,y+.46,d,.18,.31,teal,fade);
    silk.line(a,y+.46,d,x,y-.36,z,.195,.26,pearl,fade);
    silk.trail((u,v)=>{
       sample(r.time-u*1.24,v);
       v.x+=-c*.84+s*side*1.82;v.z+=-s*.84-c*side*1.82;v.y+=.46;
    },13,.063,teal,fade*.84);
 }
 silk.line(x+c*1.19,y,z+s*1.19,x-.72*c,y-.5,z-.72*s,.064,.12,pearl,fade);
}
