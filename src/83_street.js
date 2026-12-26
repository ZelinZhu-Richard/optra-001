/* Cut to a portrait from a clear camera lane. Street time, the
   courier and any open flame wait on the exact tick of the greeting. */
let meeting=null,streetReturn=false;
const rainLabels=['blue fish','three bells','silver star'];
function meetPoint(p){
 const u=sat((simAcc+stepAccum)/.1),x=lerp(p.ox,p.x,u),z=lerp(p.oz,p.z,u);
 const size=p.who.size;
 return {x,z,y:soleAt(x,z)+size*1.148,size};
}
function meetAngle(p,aim){
 const {x,y,z,size}=aim,first=Math.atan2(P.x-x,P.z-z);
 let low=Infinity,best;
 for(const d of [0,-.425,.425,-.871,.871,-1.34,1.34,-1.82,1.82,-2.51,2.51,Math.PI]){
    const yaw=first+d,c=Math.cos(yaw),s=Math.sin(yaw);
    let room=3.85*size;
    for(const n of [0,-.39,.48]){
       const dx=x+n*c*size,dz=z-n*s*size;
       room=Math.min(room,rayHit(dx,y,dz,s*.998,.063,c*.998,room));
    }
    for(const q of village.all){
       if(q===p||Math.abs(q.y-p.y)>2.2)continue;
       const u=q.x-x,v=q.z-z,depth=u*s+v*c;
       if(depth>.38&&depth<room+.42&&Math.abs(c*u-s*v)<.87)room=Math.min(room,depth-.6);
    }
    const cost=Math.abs(d)*.315+Math.max(0,3.78*size-room)*(room<1.66?10:1);
    if(cost<low){
       best={yaw,dist:Math.max(.737,Math.min(3.54*size,room-.247))};
       low=cost;
    }
 }
 return best;
}
function streetLens(){
 const b=$('talkPanel').getBoundingClientRect(),w=innerWidth,h=innerHeight;
 const side=b.left>w*.29;
 const cx=side?b.left*.506:w*.5,cy=side?h*.49:b.top*.514;
 const width=side?b.left:w,height=side?h:b.top;
 const span=Math.min(width/(meeting.p.who.look===1?2.46:2.183),height/(h<505?2.59:2.32));
 meeting.lens={cx,cy,w,h,span:Math.max(46,span)};
 camera.setViewOffset(w,h,w*.5-cx,h*.5-cy,w,h);
}
function startTalk(){
 const p=streetTalker();
 if(!p||mode!=='play'||!speakTo(p))return false;
 const aim=meetPoint(p),angle=meetAngle(p,aim);
 meeting={p,aim,...angle,t:0,at:0,lens:null,fov:camera.fov};
 const w=p.who;
 streetPortrait.weight=1;streetPortrait.id=w.id;streetPortrait.yaw=angle.yaw-.091;streetPortrait.reply=0;
 switchTo('talk');sfx('grip');saveRun();
 talkHello();
 talkFrame(0);
 return true;
}
function endTalk(page=''){
 if(mode!=='talk'||!meeting)return;
 const old=meeting;meeting=null;
 Object.assign(streetPortrait,{weight:0,id:-1,reply:0});
 camera.clearViewOffset();camera.fov=old.fov;camera.updateProjectionMatrix();
 switchTo('play');clearHands();saveRun();moveCamera(0);draw(0);guidance(0);
 if(page){streetReturn=page==='mail';pause(page);}else grabMouse();
}
function streetKey(e){
 if(e.code==='Tab'){
   const opts=[...$('talkAnswers').children],i=opts.indexOf(document.activeElement);
   opts[(i+(e.shiftKey?-1:1)+opts.length)%opts.length]?.focus();e.preventDefault();return;
 }
 if(!['Escape','KeyM','KeyE','Space','Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return;
 e.preventDefault();if(e.repeat)return;
 if(e.code==='Escape'){endTalk();return;}
 if(e.code==='KeyM'){endTalk('mail');return;}
 const o=[...$('talkAnswers').children],i=Math.max(0,o.indexOf(document.activeElement));
 if(e.code.startsWith('Arrow'))o[(i+(/Up|Left/.test(e.code)?-1:1)+o.length)%o.length]?.focus();
 else o[i]?.click();
}
function talkFrame(dt){
 const q=meeting;if(!q)return;
 q.t+=dt;
 if(!q.lens||q.lens.w!==innerWidth||q.lens.h!==innerHeight)streetLens();
 const {x,y,z,size}=q.aim,{h,span}=q.lens;
 const a=q.yaw+(CALM?0:.016*Math.sin(q.t*.75));
 const r=q.dist*(CALM?1:1-.057*ss(0,1.95,q.t)),dx=Math.sin(a),dz=Math.cos(a);
 camera.position.set(x+r*dx,y+r*.061,z+r*dz);
 camera.lookAt(x+.155*size*dz,y,z-.155*size*dx);
 camera.fov=2*Math.atan(h*size/(2*span*q.dist))*180/Math.PI;
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 streetPortrait.greet=1-ss(1.1,1.83,q.t);
 streetPortrait.reply=CALM?0:Math.sin(Math.PI*sat((q.t-q.at)*1.49));
 draw(dt);
}
function talkPage(title,body,line,actions,note=null){
 const box=$('talkPanel'),answers=$('talkAnswers'),w=meeting.p.who;
 show('talkWeave',false);
 box.classList.toggle('reading',!!note);
 box.style.setProperty('--talkColor',note?.tone||'#ad3c23');
 setText('talkPlace',note?'The Rain Letters   ·   '+wards[w.r].name:wards[w.r].name);
 setText('talkName',title);setText('talkWords',body);setText('talkLine',line);show('talkLine',!!line);
 answers.replaceChildren();
 for(const [name,action] of actions){
    const b=document.createElement('button');
    b.className=answers.childElementCount?'alt':'go';b.textContent=name;
    b.onclick=()=>{
       if(mode!=='talk'||!meeting)return;
       sfx('pick');action();
    };
    answers.append(b);
 }
 box.scrollTop=0;
 answers.firstElementChild.focus({preventScroll:true});
 meeting.at=meeting.t;streetLens();
}
const closeTalk=['Farewell',()=>endTalk()];
const returnMail=['Open letters',()=>endTalk('mail')];
function talkHello(){
 const p=meeting.p,w=p.who,n=localEnvelope(p);
 const go=!journal.rain.taken?['Ask about the mail',rainOffer]:n?['Read the damp letter',readDampLetter]:null;
 let words=byStreet[w.id];
 if(w.id===0&&journal.rain.taken)words=journal.rain.seals===7?
    'All three delivered! Now I can take down the washing line. And you can sleep a little easier, Tuck.':
    'I wonder what happened to the child in the tin boat. Let me know if you find out.';
 const found=rainNotes.find(n=>n.to===w.id&&rainFound(n.place));
 if(found)words=found.reply;
 const extra=journal.rain.taken&&!n&&!found&&journal.rain.seals!==7?['Where next?',askAway]:null;
 talkPage(w.name,words,go||extra?'The Rain Letters  ·  '+rainCount()+' of 3 delivered':'',
   [go||extra,found?returnMail:null,closeTalk].filter(Boolean));
}
function rainOffer(){
 const p=meeting.p;
 talkPage(p.who.name,'Three letters washed ashore in a tin. The rain took every name. Can you work out who they’re for?',
    'An optional delivery  ·  The Rain Letters',
    [['Take the letters',()=>{
       takeRainPost(p);saveRun();
       if(localEnvelope(p))readDampLetter();else askAway();
    }],['Another time',()=>endTalk()]]);
}
function askAway(){
 const n=rainNotes.filter(n=>!rainFound(n.place)).sort((a,b)=>horiz(wards[a.place],P)-horiz(wards[b.place],P))[0];
 if(!n){talkHello();return;}
 talkPage(meeting.p.who.name,'I’d try '+wards[n.place].name+' first. '+n.reminder,
   'Your journal holds all three letters.',[[ 'Track '+wards[n.place].name,()=>followRain(n)],returnMail,closeTalk]);
}
function followRain(n){
 if(rainAddress(n.id))trip.focus=n.id;
 endTalk();
}
function readDampLetter(){
 const p=meeting.p,n=localEnvelope(p);
 if(!n){talkHello();return;}
 talkPage(n.title,'“'+n.writing+'”','— The child in the tin boat',[
    ['Give to '+p.who.name,()=>replyRain(false)],
    ['Ask for a clue',()=>replyRain(true)],['Keep looking',()=>followRain(n)]
 ],n);
}
function replyRain(ask){
 const p=meeting.p,w=p.who,result=giveRainPost(p,ask);
 if(!result){talkHello();return;}
 saveRun();
 const {given,note:n,known,last}=result;
 if(!given){
    const line=known?'I remember that little boat. I think this one’s for me.':(ask?'':'It belongs to someone else. ')+n.lead;
    const choice=known?['Give to '+w.name,()=>replyRain(false)]:['Find '+townsfolk[n.to].name,()=>followRain(n)];
    talkPage(w.name,line,'The letter is still in your bag.',[choice,closeTalk]);return;
 }
 sfx('letter');
 talkPage(w.name,n.reply,n.stitch,[
   [last?'Join the three pieces':'See the new stitch',()=>readHem(n,last)],closeTalk
 ]);
}
function readHem(n,last){
 const t=rainCount();
 const e=rainNotes.find(n=>!rainFound(n.place));
 const follow=e?['Track '+wards[e.place].name,()=>followRain(e)]:null;
 talkPage(last?'Rainstitch':['A blue fish','Three bells','A silver star'][n.place],
    last?'The fish, bells and star fit together. There’s a tiny boat caught between them.':
    'A new pattern runs along the edge of your scarf. Bring the other letters home to finish the embroidery.',
    last?'Wear this scarf to grip wet rock.':'The Rain Letters  ·  '+t+' of 3 delivered',
    [last?['Open the little boat',()=>tinStory('street')]:follow,returnMail,closeTalk].filter(Boolean),n);
 const ctx=$('talkWeave').getContext('2d');ctx.clearRect(0,0,512,64);
 ctx.drawImage(hemFabric(journal.rain.seals).map.image,0,0);
 show('talkWeave',true);streetLens();
}

function openRainDesk(){
 const post=journal.rain,tab=$('rainDesk'),t=rainCount();
 const pin=(id,text)=>`<button class="alt" data-pin="${id}" aria-pressed="${trip.focus===id}">${trip.focus===id?'Tracking':text}</button>`;
 if(!post.taken){
    tab.innerHTML=`<h3>Three letters in a tin</h3>
     <p>The rain washed away the names on three envelopes. Ask Kit at Flyleaf Beach about the mail, or speak to anyone you find walking on the island.</p>
     ${pin('rainKit','Find Kit')}`;
    return;
 }
 const rows=rainNotes.map(n=>{
    const i=n.place,delivered=rainFound(i),who=townsfolk[n.to].name,lead=rainKnows(i)?n.lead:n.reminder;
    return `<article>
       <div class="row"><i class="seal" style="--wax:${n.tone}">${delivered?'✓':n.icon}</i><b>${wards[i].name}</b></div>
       <p>“${n.writing}”</p>
       <small>${delivered?'Delivered to '+who+'  ·  '+rainLabels[i]:lead}</small>
       ${delivered?'':'<small>'+n.road+'</small>'+pin(n.id,rainKnows(i)?'Find '+who:'Track this town')}
    </article>`;
 }).join('');
 tab.innerHTML=`<div class="hemTitle"><h3>${t===3?'Rainstitch':'The child in the tin boat'}</h3>
   ${t?'<canvas width="512" height="64" id="clothSample" role="img" aria-label="Your embroidered scarf"></canvas>':''}</div>
   <p>${t===3?'Your scarf helps you hold on to wet cliffs. The silk tells a story.':'Find the people described in the letters. Talk to them to deliver the mail, or ask a neighbor for a clue.'}</p>
   <div class="row">${t===3?'<button class="go" id="tinShow">'+(post.saw?'Replay':'Open')+' the little boat</button>':''}
    ${t?'<button class="alt" id="hemToggle">'+(post.worn?'Wear red scarf':'Wear '+(t===3?'Rainstitch':'blue scarf'))+'</button>':''}
   </div>
   <div class="rainColumns">${rows}</div>`;
 if(t){
    $('clothSample').getContext('2d').drawImage(hemFabric(post.seals).map.image,0,0);
    $('hemToggle').onclick=()=>{
       post.worn=!post.worn;saveRun();openMail();$('hemToggle').focus({preventScroll:true});draw(0);
    };
 }
 if(t===3)$('tinShow').onclick=()=>tinStory('journal');
}
function changeMailTab(on){
 wetLetters=on;openMail();$('pages').scrollTop=0;refreshPageMark();
}
$('oldMail').onclick=()=>changeMailTab(false);
$('wetMail').onclick=()=>changeMailTab(true);
