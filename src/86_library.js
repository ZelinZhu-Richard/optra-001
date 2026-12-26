/* The view stays level when Edda banks. Keep enough of the horizon
   in the frame that a player can follow the curve of the coast. */
function skyLens(o,u,v,w){
 const s=Math.sin(o.yaw),c=Math.cos(o.yaw);
 return [o.x+c*u+s*w,o.y+v,o.z-s*u+c*w];
}
function libraryCamera(dt,p){
 const t=CALM?0:p.elapsed,narrow=ss(1.11,.472,camera.aspect);
 p.view=damp(p.view||0,p.sideView?1:0,3.49,dt);
 const shift=p.view;
 const o=p.body;
 const level={...o,yaw:Math.PI*.5+.333-TAU*p.elapsed/starSpan};
 // Find the whole curve of the turn. Pull out on narrow screens.
 const angle=shift*1.472;
 const r=107+narrow*54.17;
 // Look over her port shoulder. In profile, leave space at the bow.
 const eye=skyLens(level,lerp(32.3,8.1,shift)+Math.sin(angle)*(r+18*narrow),
     lerp(61.32+narrow*10,18.98,shift)+2.23*Math.sin(t*.41),-Math.cos(angle)*r);
 const aim=skyLens(level,lerp(-12.3,-4.2,shift),lerp(12.96,8.32,shift),lerp(24.114,1.3,shift));
 storyLens(eye,aim,lerp(56.072,48.72,shift)+narrow*15.9);
 CAM.yaw=P.yaw;IN.cam=P.yaw;CAM.pitch=-.32;CAM.dist=r;
 CAM.tx=P.x;CAM.ty=P.y;CAM.tz=P.z;
}
function viewLibrary(p){
 const q=p.post,u=p.filmT,narrow=ss(1.24,.478,camera.aspect);
 const page=mode==='callCard';
 if(p.stage==='offer'){
   const a=CALM?0:p.pageT*.152;
   const eye=cameraAtPost(q,47+6*Math.sin(a),19+3*Math.sin(a),53+narrow*51);
   storyLens(eye,cameraAtPost(q,0,26,-1.44),47+narrow*13,1);
   return;
 }
 const o=showEdda(p);
 const v=(x,y,z)=>skyLens(o,x,y,z);
 if(p.stage==='won'){
   const f=ss(.27,7.98,u),w=ss(7.19,11.01,u),little=WHALE;

   if(page){
      const drift=CALM?0:7.34*Math.sin(p.pageT*.183);
      storyLens(v(82+56*narrow+drift,18+33*narrow,55),v(0,6.9,11),46+16*narrow,1);
   }else if(u<3.69){
      storyLens([little.x-19-.611*u,7+.44*u,little.z+9.12],v(0,6.25,24),48+narrow*18);
   }else{
      const step=ss(3.69,7.51,u);
      const length=lerp(51+46*narrow,93+46*narrow,w);
      const eye=v(length,lerp(3.07+4.231*step,57.63+42*narrow,w),51.32+4.16*f-32.3*w);
      const target=v(0,1.41+4.44*w,lerp(39.57,14.55,w));
      storyLens(eye,target,lerp(41,46,w)+narrow*16);
   }
   const lyric=u>6.18?'And a very small voice said, “Again.”':'She had come to read him a story.';
   if(!page)setText('callLyric',lyric);
   const beat=u>6.28?2:u>1.36?1:0;
   if(beat>0&&p.toneWon!==beat){p.toneWon=beat;libraryVoice(beat===2,beat===2?.71:.88);}
 }else if(u<3.53){
   // The first pinprick of gold breaks the surface, past the beacon.
   const a=u/3.53;
   storyLens(v(78+38*narrow,34+6*a-o.y,22+36*a),v(0,18,-6),47+15*narrow);
 }else if(u<7.65){
   const k=ss(3.53,7.65,u);
   storyLens(v(-43-22*k-48*narrow,lerp(11,1.07,k)-Math.max(0,o.y-22)*.164,50-14*k),
      v(0,7+2.64*k,19-13*k),54+14*narrow);
   setText('callLyric','Every book we lost at sea was still aboard.');
 }else{
   const k=ss(7.65,p.span,u),a=lerp(-.982,.291,k);
   const dist=lerp(98,111.765,k)+narrow*54;
   storyLens(v(Math.sin(a)*dist,lerp(29.16,61.32,k)+narrow*10.13,-dist*Math.cos(a)),
      v(-12.3*k,lerp(5.56,12.96,k),24.114*k),lerp(48,56.072,k)+narrow*15.9);
   setText('callLyric','Fifteen dark rooms. Fifteen missing stars.');
 }
 if(p.stage==='run'&&u>2.319&&!p.spoke){
    p.spoke=true;libraryVoice(false,.99);
 }
}
const librarySeal=`<svg viewBox="0 0 116 94" stroke="#ffcc71" stroke-width="1.24" fill="none">
  <circle cx="57" cy="47" r="41" stroke-dasharray="1 3"/><circle cx="57" cy="47" r="36" stroke-opacity=".41"/>
  <path d="M7 52Q23 31 50 41l22 9Q91 55 94 35L81 21l16 5 12-6-8 13Q97 61 73 65 27 77 7 52" fill="#4ebbc3" stroke="#9af3e2"/>
  <path d="M7 52Q26 60 36 54L70 65Q30 77 7 52" fill="#f1deb6" stroke="none"/>
  <path d="M41 50l23 17 1 8-14-8Z" fill="#163b72" stroke="none"/>
  <path d="M37 41V32l8-10 7 10v9m0 1V24l7-11 7 10v23m1 0v-9l6-5 5 7v11" fill="#a45133"/>
  <path d="M45 31v6m14-14v6m0 5v6m13 0v5m21 7 4 4 5-4M23 32l-1-9m0 6-6-3m6 3 5-6"/>
  <circle cx="25" cy="49" r="2.4" fill="#142d58"/>
 </svg>`;
function libraryVoice(small=false,k=1){
 if(!AC||muted||AC.state!=='running')return;
 const base=small?241:82;
 for(const [n,level] of [[1,.106],[1.006,.065],[2,.046],[2.98,.027],[4.073,.016]]){
    tone(n*base*.78,n*base,small?.54:1.61,k*level,'sine',.023,1);
    tone(n*base,n*base*(small?1.48:.722),small?.72:2.38,k*level*.69,'sine',small?.33:1.084,1);
 }
 noise(small?.51:1.39,.073*k,'bandpass',124,small?2408:773,.57,.02);
}
function soundLibrary(event,p){
 if(event==='changeSeat'){p.viewAt=p.elapsed;sfx('shut');return;}
 if(event==='wake'){libraryVoice();return;}
 if(event==='echo'){libraryVoice(true,.46);return;}
 if(event!=='star'||!AC||muted)return;
 const pitch=261.6256*2**([0,7,12,16,14,4,9,19,16,12,11,2,7,14,19][p.stamp-1]/12);
 tine(pitch,.089,.036,2.71);tine(pitch*1.5,.041,.174,2.28);
 if(p.last.seal)bronzeNote(pitch*.5,.45,.196);
}
function guideLibrary(p,btn){
 const a=nightStars[p.stamp];
 const k=p.stamp+'/'+p.caught;
 if(p.face!==k){
   p.face=k;
   setText('watchLabel',p.caught+(p.caught===1?' star':' stars')+' of 15');
   $('watchProgress').innerHTML=nightStars.map((s,i)=>{
      const sealed=s.seal,hit=p.lit&(1<<i);
      const css=hit?'filled':i===p.stamp?'now':i<p.stamp?'passed':'';
      return '<i class="'+css+(sealed?hit?' prize caught':' prize':'')+'"></i>';
   }).join('');
 }
 const charged=p.charge<=0;
 setText('watchTime',p.echo>0?'Singing':charged?'Song ready':Math.ceil(p.charge)+' s');
 setText('watchPrize',p.flash>.154&&p.last?.lit?p.last.seal?'Golden star':p.streak>2?p.streak+' in a row':'A window lights':'');
 $('marker').hidden=true;
 let prompt='';
 if(!p.started)prompt=btn('Space','Go','Take to the sky');
 else if(!a)prompt='The island is listening';
 else if(p.sideView)prompt=p.elapsed-(p.viewAt||0)<2.24?btn('F','View','Look ahead'):'';
 else{
   const left=a.t-p.elapsed;
   const x=(a.x-p.right)*p.body.scope,y=(a.y-p.up)*p.body.lift;
   const d=Math.hypot(x,y);
   if(left<1.64&&charged&&d>=10&&d<26)prompt=btn('Space','Sing','Sing now to draw it in');
   else if(d>=10.38){
      const lr=Math.abs(x)>8.7,up=Math.abs(y)>7.6;
      const k=(up?(y>0?'W':'S'):'')+(lr?(x>0?' D':' A'):'');
      const note=(up?(y>0?'Rise':'Descend'):'')+(lr?(up?' and turn ':'Turn ')+(x>0?'right':'left'):'');
      prompt=note?btn(k.trim(),'Stick',note):'';
   }else if(p.elapsed<3.9)prompt=btn('F','View','Change view');
   else if(p.flash<=.51&&left>.443)prompt=key('On course · let go to hold steady','On course · release the stick');
 }
 if(touchUI){
   for(const id of ['pDrop','pGrab','pRun','pGift'])show(id,false);
   show('pJump',charged);show('pUse',true);
   setText('pJump',p.ready?'Go':'Sing');setText('pUse','View');
 }
 return prompt;
}
callPrints.set('hush',{
 crest:librarySeal,headline:'Hushlight',play:'Call her',retry:'Ride again',
 offer:'All three notes met in the lighthouse glass. Far out at sea, something as big as a hill turned over in its sleep.',
 return:'Edda comes back to read to the little whale every night. There’s room on her back if you’d like to go again.',
 goal:'Catch the stars that light the library windows.',
 how:()=>key('W and S rise and descend. A and D steer. Space sings to nearby stars. F changes the view.',
    'Use the stick to steer higher, lower, left or right. Sing to nearby stars. Tap View to look around.'),
 pause:()=>key('W rises. S descends. A and D steer. Release to coast. Sing with Space as a star passes. F changes the view.',
    'Steer with the stick. Release to coast. Tap Sing as the star approaches. View changes the camera.'),
 ending:'The smallest reader',intro:'First, a sound like a page turning.',outro:'She had come to read him a story.',
 prize:'Edda left you a little of her sky. The northern lights will follow you home. You can turn them on or off in Settings.',
 summary:p=>p.caught+' of 15 stars  ·  '+p.result.stars+' of 3 gold seals',
 record:r=>r?'Best '+r.lights+' of 15 stars  ·  '+r.wins+(r.wins===1?' crossing':' crossings'):'',
 cue:p=>p.caught+' of 15 stars',guide:guideLibrary,view:viewLibrary,event:soundLibrary,
 launch:p=>{
   p.view=0;p.face='';p.spoke=false;p.toneWon=0;
   Object.assign(CAM,{yaw:P.yaw,fov:51,pitch:-.26,idle:0,dist:91,want:6.6});
   IN.cam=P.yaw;letter.open=0;
 },
 introTime:11.746,outroTime:11.78
});

function libraryPortrait(dt,p){
 const q=p.body;
 const tilt=clamp(-CAM.pitch,-.469,1.27),yaw=CAM.yaw;
 const narrow=ss(1.08,.481,camera.aspect);
 CAM.dist=damp(CAM.dist,CAM.want+63*narrow,7.461,dt);
 const r=CAM.dist*Math.cos(tilt);
 const eye=[q.x+r*Math.sin(yaw),Math.max(2,q.y+6+CAM.dist*Math.sin(tilt)),q.z+r*Math.cos(yaw)];
 storyLens(eye,[q.x,q.y+6.7,q.z],47.5+17*narrow);
}
