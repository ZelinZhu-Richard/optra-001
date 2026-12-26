/* Every shot is evaluated from the same clock as the tassel. There is
   no animation clock to get ahead on a slow frame or a saved ticket. */
const lineLens={pitch:0,h:0,roll:0,room:0,live:false,foot:{},lead:{},base:{},eye:{},focus:{},head:{},tip:{}};
turnWithTrain=delta=>{
 CAM.yaw+=delta;
 if(CAM.bearing)CAM.bearing.yaw+=delta;
};
function lineLensReset(){
 Object.assign(lineLens,{pitch:0,h:0,roll:0,room:0,live:false});
 if(!caravan.rider&&!caravan.call&&!caravan.grace)return;
 const free=caravan.rider||caravan.grace;
 CAM.yaw=free?IN.cam:P.yaw;
 CAM.pitch=free?clamp(IN.pitch,-1.18,.68):-.15;
 CAM.bearing=null;CAM.idle=0;CAM.want=CAM.dist=7.57;
 CAM.flyleaf=0;CAM.tx=P.x;CAM.ty=P.y+1.54;CAM.tz=P.z;
}
function railShot(x,y,z,a,b,c,lens,bank=0){
 camera.position.set(x,y,z);camera.lookAt(a,b,c);
 if(bank&&!CALM)camera.rotateZ(bank);
 if(Math.abs(camera.fov-lens)>.001){camera.fov=lens;camera.updateProjectionMatrix();}
}
function railCamera(dt,instant=false){
 const l=lineLens,r=caravan,bed=r.now;
 const q=lineFloor(bed,P.x,P.y,P.z,6,l.foot);
 if(!q&&!r.rider)return false;
 const {u,v}=r.rider||q,yaw=CAM.yaw;
 const forward=lineSpot(bed,Math.min(dragonSpan,u+5.8),v,0,l.lead);
 const behind=lineSpot(bed,Math.max(0,u-5.8),v,0,l.base);
 const x=Math.sin(yaw),z=Math.cos(yaw);
 const tilt=Math.atan2(forward.y-behind.y,Math.hypot(forward.x-behind.x,forward.z-behind.z));
 const ahead=-(forward.ax*x+forward.az*z);
 const angle=Math.cos(yaw)*forward.rx-Math.sin(yaw)*forward.rz;
 const roll=Math.asin(clamp(forward.ry,-.21,.21));
 const shift=tilt*ahead-(x*forward.rx+z*forward.rz)*roll;
 const snap=instant||!l.live||dt>.27;
 const ease=(v,w,k)=>snap?w:damp(v,w,k,dt);
 l.pitch=ease(l.pitch,shift,6.971);
 const boot=q?.y??P.y;
 l.h=ease(l.h,Math.max(0,P.y-boot),8.28);
 l.roll=ease(l.roll,-.291*roll*angle,5.71);
 l.live=true;
 const fast=CALM?0:ss(5.2,9.3,P.speed)*(r.rider?1:.39);
 const track=r.duty?ss(7,99,r.duty.tick):0;
 const vertical=CAM.pitch-.092-.126*track+l.pitch*(CALM?.47:.93);
 const pitch=clamp(vertical,-1.31,Math.min(.635,.136+l.pitch));
 CAM.tx=P.x;CAM.ty=boot+1.63+l.h*(.836-.268*track)+.274*track;CAM.tz=P.z;
 const width=1+(.22+track*.227)*ss(.97,.45,camera.aspect);
 const limit=clamp((dragonSpan-u+2.5)/Math.max(.012,-ahead),2.94,16);
 CAM.dist=ease(CAM.dist,Math.min((CAM.want+1.87*track)*width+fast*.64,limit),6.3);
 CAM.dist=Math.min(limit,CAM.dist);
 const frame=track*ss(.46,.96,ahead)*ss(.57,.136,Math.abs(CAM.pitch+.15));
 CAM.fov=ease(CAM.fov,58+fast*6.2+Math.max(0,width-1)*22+4.33*frame,5.82);
 const d=CAM.dist*Math.cos(pitch);
 const a=P.x+x*d,b=CAM.ty-Math.sin(pitch)*CAM.dist,c=P.z+z*d;
 const ground=lineFloor(bed,a,b,c,11,l.eye);
 const y=ground?Math.max(b,ground.y+.83):b;
 // Fit the span of the two upper wings and the courier's feet on
 // the changing grade. Follow the envelope, never individual beats.
 // Horizontal aim remains the player's. Looking away releases the tilt.
 const reach=d+.847,aim=Math.atan2(CAM.ty-y,reach);
 let adjust=0;
 if(frame&&r.duty.phase!=='rescue'){
    const gate=lineSpot(bed,lineGates[r.duty.stage].at,0,0,l.focus);
    const dist=Math.max(1,-x*(gate.x-a)-z*(gate.z-c));
    const tip=gate.y+10.78+Math.abs(gate.ry)*6.82;
    const top=Math.atan2(tip-y,dist);
    const heel=Math.atan2(boot-y,d),half=CAM.fov*Math.PI/360;
    const roof=heel+half*.631,room=Math.max(0,Math.min(.169,roof-aim));
    adjust=clamp(top-aim-half*.888,0,room)*frame;
 }
 l.room=ease(l.room,adjust,6.82);
 railShot(a,y,c,P.x-x*.847,y+Math.tan(aim+l.room)*reach,P.z-z*.847,CAM.fov,l.roll);
 return true;
}
function lineLiftCamera(){
 const a=caravan.call,t=a.tick/lineLiftTicks,bed=caravan.now,l=lineLens;
 const portrait=ss(1.13,.52,camera.aspect);
 const head=lineOffset(bed.joints[9],17,0,1,l.head);
 const p=lineSpot(bed,lineLiftSeat,0,0,l.tip);
 const yaw=lineHeading(bed,lineLiftSeat);
 CAM.yaw=yaw;CAM.pitch=-.15;CAM.bearing=null;CAM.idle=0;
 CAM.dist=CAM.want=7.57;
 CAM.tx=P.x;CAM.ty=P.y+1.63;CAM.tz=P.z;
 CAM.fov=58;CAM.flyleaf=0;l.live=false;
 if(CALM){
    railShot(P.x+14,P.y+6,P.z+18,P.x,P.y+1.66,P.z-5,61);return;
 }
 if(t<.191){
    // The angle starts below the courier's shoulder. The head rises
    // into the centre as the paper leaves the sand.
    const rise=ss(.052,.194,t),lead=lerp(.069,.149,1-rise);
    const x=P.x-1.74+2.48*t,y=P.y+1.17+rise*.51,z=P.z+6.92+2.48*t;
    railShot(x,y,z,lerp(P.x,head.x,lead),lerp(P.y+1,head.y,lead*.949),lerp(P.z,head.z,lead),59+9*rise+8*portrait);
 }else if(t<.395){
    // Crossing the bow. The gold whisker leads the cut.
    const u=ss(.191,.395,t);
    const f=lineOffset(bed.joints[9],43-u*5+5*portrait,24+u*13+13*portrait,3+u*10,l.focus);
    const h=lineOffset(bed.joints[9],15-u*4+3.5*portrait,1,1.82,l.base);
    railShot(f.x,f.y,f.z,h.x,h.y,h.z,41+portrait*18.5+3*u,.032);
 }else if(t<.704){
    const u=ss(.395,.704,t),range=lerp(12.41,22.4,u);
    // Follow the letter wing level with the moving windows.
    const dx=lerp(-.521,.798,u),dz=Math.sqrt(1-dx*dx);
    const k=(1+.35*portrait)*range;
    railShot(P.x+dx*k,P.y+lerp(-.048,.311,u)*k,P.z+dz*k,
       P.x+(-1.72+u*2.7)*(1-.73*portrait),P.y+1.62+1.08*u,P.z-4.73+3.3*portrait,49+u*3+portrait*9,-.041+.08*u);
 }else{
    const turn=ss(.704,1,t),arc=yaw+1.051*(1-turn);
    const up=ss(.704,.961,t),dist=lerp(17.23,7.57,turn)*(1+portrait*.213);
    const pitch=lerp(-.488,-.242+Math.asin(p.ay)*.93,up);
    const x=Math.sin(arc),z=Math.cos(arc),back=dist*Math.cos(pitch);
    const y=P.y+1.63,look=lerp(2.71,.847,turn);
    railShot(P.x+x*back,y-Math.sin(pitch)*dist,P.z+z*back,P.x-x*look,y,P.z-z*look,
       lerp(49,58,turn)+portrait*6,.045*(1-turn));
 }
}
function lanternCamera(dt){
 const r=caravan;
 if(mode==='play'&&r.call){lineLiftCamera();return true;}
 if(mode==='play'&&r.duty?.phase==='finish'&&!CALM){giftCamera(r.now,r.duty);return true;}
 if(mode==='play'&&r.awake&&(r.rider||r.grace>0&&P.state==='air')){
    afterThrow();easeBearing(dt);CAM.idle+=dt;
    if(railCamera(dt))return true;
 }
 lineLens.live=false;
 return false;
}

/* Three connected shots. Start with the only lamp that was never
   stolen. Pull out to show where the silk leads. End with the gift
   in Tuck's hand, with the lit coaches running out behind it. */
function giftCamera(bed,d){
 const at=linePrizeTicks-d.cue,l=lineLens;
 const wide=ss(1.26,.48,camera.aspect),turn=ss(0,368,at);
 const look=(frame,du,dv,h,a,b,c,fov,roll=0)=>{
    const f=lineOffset(frame,du,dv,h,l.focus),p=lineOffset(frame,a,b,c,l.base);
    railShot(f.x,f.y,f.z,p.x,p.y,p.z,fov,roll);
 };
 if(at<368){
    const q=lineSpot(bed,letterSeat,letterEdge,0,l.tip);
    const fly=1+.541*wide,arc=lerp(-.187,.106,turn);
    const r=fly*(2.49+.712*turn);
    look(q,r*Math.cos(arc),r*Math.sin(arc),1.408+.324*turn,
       .316,.298,.968-.083*turn-.091*wide,44+9*wide+.73*turn,.04-.083*turn);
 }else if(at<728){
    const u=ss(333,753,at),q=bed.joints[9],dist=1+.491*wide;
    const x=lerp(32.1,34.9,u),z=lerp(31.53,71.4,u)*dist;
    look(q,x+wide*12,z,lerp(4.3,22.53,u),lerp(13,-7.43,u)+11*wide,2,-1.89-3.97*u,43+9*u+15*wide,.035-.056*u);
 }else{
    const u=ss(703,linePrizeTicks+42,at),q=lineSpot(bed,d.u,d.v,0,l.tip);
    const k=(3.73+2.36*u)*(1+.625*wide);
    const theta=lerp(.643,-.21,u);
    look(q,k*Math.cos(theta),k*Math.sin(theta),lerp(1.117,2.58,u),
      .14,.914+.766*u-.741*wide,1.074-.35*u,47+wide*11+3.7*u,-.031+.04*u);
 }
}
