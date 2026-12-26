/* Keep the sun on the left and the moon on the right, with the same
   geometry underneath for shot, touch, arrow keys and WASD. */
const sunSeal=`<svg viewBox="0 0 117 95" stroke="#ffce76" stroke-width="1.5" fill="none">
 <g transform="translate(58 47)">
 <circle r="44" stroke-dasharray="1 3"/><circle r="38" stroke-opacity=".61"/><circle r="31"/>
 <path d="M0 -29V29M9 -23Q-23 0 9 23Q6 29 0 29V-29Q6 -29 9 -23Z" fill="#9af1ef" stroke="none"/>
 <path d="M-2 -15a15 15 0 0 0 0 30Z" fill="#ffcd67"/>
 <path d="M-27 0h9M-25 -9l8 3M-20 -17l6 5M-12 -23l4 7M-25 9l8 -3M-20 17l6 -5M-12 23l4 -7M13 -9l4 7 6 2-6 2-4 7-3-7-6-2 6-2Z"/>
 <path d="M-48 0l7-4 7 4-7 4ZM48 0l-7-4-7 4 7 4ZM0 -45l4 6-4 6-4 -6ZM0 45l4-6-4-6-4 6Z" fill="#271e30"/>
 </g></svg>`;
function loomLens(k=1){
   const aspect=camera.aspect,portrait=aspect<.9;
   const frame=innerHeight<500?31.9:27.3;
   const d=Math.max(frame,(portrait?22.8:23.4)/aspect);
   const pitch=1.153;
   const turn=CALM?0:.61*(1-k),sin=Math.sin(turn),cos=Math.cos(turn);
   const r=d*Math.cos(pitch)*k*k+(1-k)*29.1;
   const center=loomAxis+(portrait?.137:.81);
   const q=glassPost;
   const look=cameraAtPost(q,0,lerp(11.24,.55,k),lerp(-5.6,center,k));
   const eye=cameraAtPost(q,sin*r,lerp(7.47,.55+d*Math.sin(pitch),k),cos*r+center);
   storyLens(eye,look,lerp(52,47,k));
}
function viewGlass(p){
   const b=p.post;
   const t=CALM?0:p.pageT,u=sat(p.filmT/p.span);
   const won=p.stage==='won',narrow=camera.aspect<1.125&&innerHeight>=530;
   if(mode==='callCard'){
     const shift=3.7*Math.sin(t*.195);
     storyLens(cameraAtPost(b,(won?-8.17:7.74)+shift,11.2,narrow?63:39.26),
       cameraAtPost(b,0,narrow?11.41:13,-3.61),narrow?52:49,1);
   }else if(!won)loomLens(ss(.087,1,u));
   else{
     const f=ss(0,1,u),s=ss(0,.67,u);
     const eye=cameraAtPost(b,-24.3*f,lerp(26.7,5.4,ss(.04,.62,u))+18*ss(.62,1,u),lerp(13.3,narrow?69:54,f));
     storyLens(eye,cameraAtPost(b,0,.765+12.69*s,lerp(2,-6.43,s)),lerp(47,53,f));
   }
}
const loomButtons=Array.from({length:9},(_,k)=>{
 const el=document.createElement('button');
 el.className='loomPalm';el.hidden=true;el.setAttribute('type','button');
 el.onclick=e=>{e.preventDefault();touchGlass(k);canvas.focus({preventScroll:true});};
 $('illumination').appendChild(el);
 return el;
});
$('loomTip').onclick=()=>{if(weaving()){IN.use=1;canvas.focus({preventScroll:true});}};
const glassScreen=new THREE.Vector3();
function glassGuidance(p,btn){
 const {loom,stamp}=p;
 const turning=p.spool>0;
 const step=Math.min(2,stamp);
 const tip=p.highlight>=0&&p.helpT>0;
 let str='';
 if(p.lit)str=step===2?'The great lens is waking':'Moonlit';
 else if(tip)str='Turn the mirror with the gold ring';
 else if(p.flash>0)str='Gold seal caught';
 else if(step===2&&p.still<4.77)str='The two red pins turn together';
 else if(!p.started)str=key('Click a mirror   ·   Or walk to it and press E','Tap a mirror to walk over and turn it');
 else if(p.near>=0&&!p.reach.length&&!touchUI&&p.still>5.51)str=btn('E','Turn','Turn the nearby mirror');
 else if(p.still>12.09)str=key('F  ·  Show the next turn','Tap Hint to find the next turn');
 else str='Guide sunlight to the crescent moon';
 watchState(p,3,i=>1<<i);
 setText('watchTime',p.turns+(p.turns===1?' turn':' turns'));
 setText('watchPrize','');
 $('marker').hidden=true;
 const width=innerWidth,height=innerHeight;
 // Reproject from the physical pivot after every change of aspect.
 for(let i=0;i<9;i++){
    const el=loomButtons[i],q=loom.mirrors[i];el.hidden=!q||!!p.lit;
    if(el.hidden)continue;
    const pair=loom.link&(1<<i);
    const side=(p.mask&(1<<i))?'backslash':'slash';
    const label=(pair?'Linked mirror ':'Mirror ')+(i+1)+', '+side;
    if(el.getAttribute('aria-label')!==label)el.setAttribute('aria-label',label);
    const v=glassScreen.set(q.x,q.y+.75,q.z).project(camera);
    const x=(v.x+1)*width*.5,y=(1-v.y)*height*.5;
    v.set(q.x+glassPost.sin*1.55,q.y+.75,q.z-glassPost.cos*1.55).project(camera);
    const r=Math.max(21,Math.abs((v.x+1)*width*.5-x));
    el.style.width=el.style.height=(2*r).toFixed(1)+'px';
    el.style.transform='translate('+(x-r).toFixed(1)+'px,'+(y-r).toFixed(1)+'px)';
    el.classList.toggle('lit',tip&&p.highlight===i&&!turning);
 }
 return str;
}
function glassVoice(event,p){
 if(event==='silver'){
    const m=p.loom.mirrors[p.last];
    puff(m.x,m.y+.39,m.z,5,'star');
    if(AC&&!muted){
       const pitch=369.994*Math.pow(2,(m.i*.39+m.j*.51)/12);
       noise(.081,.051,'bandpass',1460,4660,3.1,0);
       tine(pitch,.074,.01,1.16);
       tine(pitch*2.001,.04,.027,.84);
    }
 }else if(event==='stone'||event==='moon'){
    const moon=event==='moon',q=moon?p.loom.moon:p.loom.sigil;
    puff(q.x,q.y+.37,q.z,moon?27:12,'star');
    if(AC&&!muted){
       const f=moon?[293.665,369.994,440][p.stamp]:880;
       tine(f,.1,0,1.9);tine(f*1.5,.067,.114,1.6);tine(f*2,.068,.251,2.24);
    }
 }else if(event==='unfold')sfx('open');
 else if(event==='tip')sfx('page');
}
callPrints.set('glass',{
 crest:sunSeal,headline:'Glasswake',play:'Turn the mirrors',retry:'Weave again',
 offer:'A thread of light still hangs from the lens. A tiny hand has drawn a whale on the silk, and a row of houses on her back.',
 return:'Someone has laid out the silver again. The moon waits at the far end of the thread.',
 prize:()=>key('You learned Mirror Skip. Press F as you glide low over water. The closer you get, the higher you’ll bounce.','You learned Mirror Skip. Tap Skip as you glide low over water. The closer you get, the higher you’ll bounce.'),
 goal:'Guide sunlight to three crescent moons.',
 how:()=>key('Click a mirror or walk over with WASD and turn it with E. Touch a gold diamond with light to keep its seal.','Tap a mirror to walk over and turn it. Touch a gold diamond with light to keep its seal.'),
 pause:()=>key('Click a mirror or walk to it and press E. The red pins turn together. F reveals one move.','Tap a mirror to turn it. The red pins turn together. Hint reveals one move.'),
 intro:'Stitch the sunlight to the moon.',outro:()=>'Down in the dark, one great eye opened.',
 ending:'A silver answer',summary:p=>p.turns+' turns  ·  '+p.result.stars+' of 3 seals',
 cue:p=>'Moon '+Math.min(3,p.stamp+1)+' of 3',
 record:r=>r?'Best '+(r.turns?r.turns+' turns  ·  ':'')+lapTime(r.time)+'  ·  '+sealCount(r.stars):'',
 introTime:3.83,outroTime:5.16,guide:glassGuidance,view:viewGlass,event:glassVoice,
 launch:p=>{
    Object.assign(CAM,{yaw:p.post.yaw,pitch:-.381,cliff:0,dist:8,want:7,
       fov:54,tx:P.x,ty:P.y+1.26,tz:P.z,idle:1.4});
    IN.cam=CAM.yaw;CAM.x=P.x;CAM.z=P.z;
 }
});
