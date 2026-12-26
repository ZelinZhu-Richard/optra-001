/* A chase camera for jumping between kites. Look farther down the nearer
   the cloth is. Do not flip the view at the centre of a landing. */
function kiteCamera(dt,p){
 const a=p.target,calm=CALM,narrow=ss(1.15,.47,camera.aspect);
 const inRange=ss(19.51,6,p.gap),rising=p.ready?0:ss(5,17,P.vy);
 const above=ss(-3,9,p.height);
 CAM.idle+=dt;
 if(CAM.idle>.55||p.flight<.56){
   const yaw=choirHeading(p,calm);
   CAM.yaw+=angDiff(yaw,CAM.yaw)*(1-Math.exp(-dt*(p.flight<.71?5.53:3.31)));
   const pitch=-(.31+above*.186+inRange*(.35+.218*above)-.155*rising);
   CAM.pitch=damp(CAM.pitch,calm?lerp(-.537,pitch,.52):pitch,calm?3.87:5.31,dt);
 }
 const tilt=clamp(-CAM.pitch,.102,1.29),yaw=CAM.yaw;
 const target=P.y+(p.ready?.95:1.65)+.079*P.vy-.94*above;
 CAM.tx=damp(CAM.tx,P.x,19.74,dt);CAM.tz=damp(CAM.tz,P.z,19.74,dt);
 CAM.ty=damp(CAM.ty,target,10.77,dt);
 if(Math.hypot(CAM.tx-P.x,CAM.ty-P.y,CAM.tz-P.z)>12){
    CAM.tx=P.x;CAM.ty=target;CAM.tz=P.z;
 }
 const dx=Math.sin(yaw),dz=Math.cos(yaw);
 const x=dx*Math.cos(tilt),y=Math.sin(tilt),z=dz*Math.cos(tilt);
 const gap=clamp(CAM.want,4,11)*1.4+4.7+narrow*4+1.9*inRange;
 const far=clamp(rayHit(CAM.tx,CAM.ty,CAM.tz,x,y,z,gap+.33)-.33,1.1,gap);
 CAM.dist=damp(CAM.dist,far,CAM.dist>far?18.4:3.31,dt);
 const ahead=(1-inRange)*3.04;
 camera.position.set(CAM.tx+x*CAM.dist,CAM.ty+y*CAM.dist,CAM.tz+z*CAM.dist);
 camera.lookAt(CAM.tx-dx*ahead,CAM.ty-(p.ready?-.57:.33*above),CAM.tz-dz*ahead);
 CAM.fov=damp(CAM.fov,(calm?58:61+6.18*rising+3.31*p.swoop)+narrow*5.71,4.68,dt);
 camera.fov=CAM.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
}
const rookEtch=`<svg viewBox="0 0 116 94" stroke="#ffd78d" stroke-width="1.36" fill="none">
 <g transform="translate(58 47)">
  <circle r="42" stroke-dasharray="1 3"/><circle r="37" stroke-opacity=".65"/>
  <path d="M0 28l-8-23-24-7-17-21 31 9L0 1l18-15 31-9-17 21L8 5Z" fill="#8de6e1" stroke="none"/>
  <path d="M0 28V1l-18-15-31-9 29 14L0 16l20-25 29-14-31 9L0 1Z" fill="#297da1"/>
  <path d="M-5 -5l5-9 6 10 4 4L0 19-9 0Z" fill="#ffae49"/>
  <path d="M-8 7l-4 18M8 7l4 18M-15 10l-4 9M15 10l4 9M0 -37l5 7-5 13-5-13Z"/>
 </g></svg>`;
function rookView(p){
 const q=p.post,narrow=camera.aspect<1;
 const won=p.stage==='won',page=mode==='callCard';
 if(page){
    const u=CALM?0:p.pageT;
    const eye=cameraAtPost(q,-9+9*Math.sin(u*.239),narrow?21:13,narrow?73:46);
    storyLens(eye,cameraAtPost(q,0,narrow?15:16,-.63),narrow?50:53,1);
    return;
 }
 const k=ss(0,p.span,p.filmT);
 if(won){
    const w=ss(.37,.95,k),s=ss(.02,.68,k);
    const eye=cameraAtPost(q,-19+33*k,lerp(33,9.7,s),lerp(48,30.2,s)+46*w);
    storyLens(eye,cameraAtPost(q,0,19.4+4.7*w,-2.31),narrow?65:51+4*w);
 }else{
    const a=1-k;
    const eye=cameraAtPost(q,-13.4*a,lerp(69.2,9.6,k)+a*18,9.41-3.9*k+12.5*Math.sin(k*Math.PI));
    const look=cameraAtPost(q,0,lerp(15,5.72,k),lerp(0,21.16,k));
    storyLens(eye,look,narrow?66:61);
 }
}
function guideChoir(p,btn){
 const i=p.stamp,a=p.target;
 const range=p.gap,hasGold=!!a.gem;
 const near=range<a.r&&p.height>-.7;
 const poised=range<3.48;
 const fresh=p.ready;
 const distance=!fresh&&p.flight>.74&&range>12?Math.round(range)+' m':'';
 let hint='';
 if(fresh)hint=btn('Space','Fly',p.resets?'Try this leap again':'Leap to the bright kite');
 else if(p.drop)hint=near&&poised?'On the centre':'Steer as you fall';
 else if(near&&p.height>=.14)hint=poised||!hasGold?btn('Space','Drop','Drop now'):
    'Aim for the gold circle';
 else if(range>48||Math.abs(angDiff(p.compass,CAM.yaw))>1.6)hint=btn('E','Reset','Retry this leap');
 else if(!i)hint=btn('W A S D','Stick','Steer')+'  ·  '+key('Release to brake','Let go to brake');
 else if(i===1)hint='Land in the small gold circle for a seal';
 else if(i===3&&p.elapsed>10)hint=btn('E','Reset','Retry this leap');
 setText('watchTime',lapTime(p.elapsed));
 watchState(p,7,j=>choirPath[j+1].gem);
 const star=p.flash>.13&&p.last?.seal;
 setText('watchPrize',star?'Seal caught':distance);
 const behind=Math.abs(angDiff(p.compass,CAM.yaw))>.384+.256*ss(.4,1.53,camera.aspect);
 if((behind||range>45)&&!near&&!fresh)updateMarker(a,String(i+1),range);
 else $('marker').hidden=true;
 if(touchUI){
   for(const id of ['pGift','pUse','pDrop','pRun'])show(id,false);
   show('pJump',!p.drop);show('pGrab',!fresh);
   setText('pJump',fresh?'Fly':'Drop');setText('pGrab','Reset');
 }
 return hint;
}
function soundChoir(event,p){
 if(event==='dive'){sfx('shut');return;}
 if(event!=='chord'&&event!=='land')return;
 const ending=event==='land';
 const pitch=164.8138*2**([0,5,9,12,14,12,17,21][p.stamp]/12);
 if(AC&&!muted){
    const u=ending?.12:.071;
    noise(.31,.065,'bandpass',273,3179,.83,0);
    tine(pitch,.064,0,2);
    tone(pitch,pitch,1.74,u,'sine',.014,1);
    tone(pitch*2.005,pitch*2,1.98,u*.65,'sine',.016,1);
    if(p.last?.seal)tine(pitch*2.997,.046,.117,2.1);
 }
 puff(P.x,P.y+.2,P.z,ending?33:15,'star');
}
callPrints.set('rook',{
 crest:rookEtch,headline:'The Rookery',play:'Take flight',retry:'Fly again',
 offer:'Seven kites are tied to seven pipes. The rook has been keeping watch here for so long that the strings have grown through her feet.',
 goal:'Land on each bright kite to play its note.',
 how:()=>key('Steer with WASD. Let go to brake. Press Space above a kite to drop onto it.','Steer with the stick. Let go to brake. Tap Drop above a kite to land.'),
 pause:()=>key('Steer with WASD. Let go to brake. Space drops you. Land in gold for a seal. E retries just this leap.','Aim for the bright kite. Let go to brake. Tap Drop to land. Gold centres hold seals. Reset retries just this leap.'),
 return:'The strings are free. If you play her song again, the rook will lift her wings.',
 prize:()=>key('You earned Upstroke. Open the letter and press E to beat its wings. Land to use it again.','You earned Upstroke. Open the letter and tap Beat to rise. Land to use it again.'),
 ending:'A feather, freely given',intro:'Strike a note on every kite.',outro:()=>'For the first time in years, the rook lifted her wings.',
 summary:p=>lapTime(p.result.time)+'  ·  '+p.result.stars+' of 3 seals',
 record:r=>r?'Best '+lapTime(r.time)+'  ·  '+sealCount(r.stars)+'  ·  '+r.wins+(r.wins===1?' song':' songs'):'',
 cue:p=>p.stamp===7?'Complete':'Kite '+(p.stamp+1)+' of 7',
 guide:guideChoir,view:rookView,event:soundChoir,
 launch:p=>{
   Object.assign(CAM,{yaw:P.yaw,pitch:-.293,cliff:0,want:6.6,dist:13.82,
     fov:61,tx:P.x,ty:P.y+1.07,tz:P.z,idle:2.43});
   IN.cam=P.yaw;CAM.x=P.x;CAM.z=P.z;letter.open=0;
 },
 introTime:4.61,outroTime:5.83
});
