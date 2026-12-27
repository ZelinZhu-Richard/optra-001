/* An airmail strip for the nine calls. Timing lives in the HUD
   because Flight Film sometimes watches the plane from the front. */
const CREW_SOUND_LENSES=['Chase','Flight Film','Cockpit'];
const crewSoundLensName=i=>i===1&&CALM?'Steady':CREW_SOUND_LENSES[i];
const CREW_SOUND_INK=['#ffd682','#9ceeff','#c0ffa8'];
function crewSoundTell(d,q,e){
 const say=what=>crewLiveWords(d,what);
 const coast=CREW_SOUND_SHORES[+!!e.city];
 switch(e.type){
    case 'mailway':say('Fly through the light to cross to '+coast);break;
    case 'seaPass':say('Starling Sound. Bound for '+coast+'. Hold Reply or tap in the centre.');break;
    case 'newCoast':say('Turning toward '+coast);break;
    case 'calling':say(CREW_SOUND_VOICES[Math.floor(e.i/3)].name+' calls. Reply now.');break;
    case 'refrain':{
       const name=CREW_SOUND_VOICES[Math.floor(e.i/3)].name;
       say((e.gold?'Gold. ':'')+(e.choir?'The choir is complete.':name+(e.newVoice?' sings with you.':' answered.')));
       break;
    }
    case 'piper':say(e.gilt?'Gold wings for Piper.':'Piper is waiting in the Hangar.');break;
    case 'reunion':say('Ravel has found the flock.');break;
    case 'openSea':say(crewSoundLensName(e.view)+' camera');break;
    case 'listen':say('Reply inside a ring.');break;
    case 'landfall':{
       const l=q.plane?.landfall,n=crewCount(l?.notes||0);
       const detail=l?.home?'Home again':l?.express?'From Pleat':crewTime(l?.time||0,true);
       say('Welcome to '+coast);
       const gift=l?.reward;
       if(gift)crewSay(d,(gift.gilt?'Piper’s golden wings':'Piper unlocked')+'   ·   '+(padUI?'LT+LS':touchUI?'Flight plan':'C')+'   ·   Hangar',7.25,8);
       else crewSay(d,coast+'   ·   '+detail+(n?'   ·   '+n+' / 9 replies':''),4.77,8);
       break;
    }
    default:return false;
 }
 return true;
}
function crewSoundRibbon(u,q,top){
 const {c,x,w,h,touch,scale:s}=u,p=q.pod,f=q.plane,a=crewLead(q);
 const small=w<(touch?971:792),px=clamp(s,.858,1.161);
 const width=Math.min(332*px,w-(small?42:228)),arm=width*.426;
 const end=p.town?CREW_PLEAT_GATE:p.gates[+p.city],coast=p.town?'Pleat':CREW_SOUND_SHORES[+p.city];
 const focus=p.call&&p.range<46?p.call:p.aim;
 const id=focus?.family,color=CREW_SOUND_INK[id]||crewHUDGold;
 const range=crewAirDistance(a,end);
 const y=small?Math.min(h*.233,top+(h>490?64:touch?51:41)):top+9*px;
 c.save();c.translate(x,y);
 const ink=c.createLinearGradient(-width*.583,0,width*.583,0);
 for(const [z,v] of [[0,0],[.111,.661],[.5,.816],[.889,.661],[1,0]])ink.addColorStop(z,'rgba(8,26,47,'+v+')');
 c.fillStyle=ink;c.fillRect(-width*.583,-25*px,width*1.166,52*px);
 const tall=13.52*px;
 const towards=coast+'  '+Math.round(range)+' m';
 const lens=p.view?crewSoundLensName(p.view):f.lock?'Follow':'Manual';
 crewLabel(c,towards,-arm-3,-10*px,tall,crewHUDPaper,'left','Body',650,.8,width*.522);
 crewLabel(c,lens,arm+3,-10*px,tall,f.lock?'#99fffa':'#ffcb82','right','Body',650,.8,width*.361);
 c.lineWidth=1.4;c.strokeStyle='#eadcc790';
 c.beginPath();c.moveTo(-arm,9*px);c.lineTo(arm,9*px);c.stroke();
 // Keep the next coast at the right hand end, in either direction.
 for(let i=0;i<9;i++){
    const g=CREW_SOUND_NOTES[p.city?i:8-i];
    const cx=g.x*(p.city?1:-1)*arm/CREW_SOUND_SPAN;
    const active=g===focus,bright=CREW_SOUND_INK[g.family],bit=1<<g.i;
    const lit=p.notes&bit,gold=p.gold&bit;
    const known=q.book.air.sound.notes&bit;
    const size=(active?6.31:4.437)*px;
    crewLozenge(c,cx,9*px,size,size*1.131,gold?'#ffb026':lit?bright:known?'#366f80':'#122743',gold?'#fff3c2':bright);
    if(active&&lit)crewLozenge(c,cx,9*px,1.75*px,2.44*px,'#122743','#122743');
 }
 const pos=clamp(a.x/CREW_SOUND_SPAN,-1,1)*arm*(p.city?1:-1);
 c.fillStyle=color;c.beginPath();
 c.moveTo(pos,14*px);c.lineTo(pos+5.782*px,22*px);c.lineTo(pos-5.782*px,22*px);c.fill();
 c.restore();
 return y+32*px;
}

function crewSoundPrompt(u,q,y){
 const {c,x,w,h,touch,scale:s}=u,p=q.pod,f=q.plane;
 const px=clamp(s,.824,1.157),a=crewLead(q);
 const key=padUI?'LS':touch?'Reply':'F';
 const note=p.reply,t=note?q.t-note.at:1e6;
 const g=p.call,near=g&&p.range<54&&(p.spent!==g.i||p.near&&t>36);
 const onTime=near&&p.range<8.64,ready=near&&p.near;
 const alpha=near||t<213||t>=282?1:ss(282,213,t);
 let color=crewHUDGold,text='',cue=false;
 const answer=note&&t<282;
 const reunion=p.reunion&&q.t-p.reunion<387;
 if(near){
    const v=CREW_SOUND_VOICES[g.family];
    const sign=onTime?'Gold':ready?'Reply':p.spent===g.i?'Answered':v.name+' calls';
    text=touch?onTime?'Tap for gold':ready?'Reply now':sign:key+'   ·   '+sign;
    color=onTime?'#ffcc50':CREW_SOUND_INK[g.family];cue=true;
 }else if(p.reward&&q.t-p.reward.at>145&&q.t-p.reward.at<397&&(!reunion||q.t-p.reunion>266)){
    text=p.reward.gilt?'Golden wings for Piper':'Piper awaits in the Hangar';
    color=crewHUDGold;
 }else if(reunion&&q.t-p.reunion>91){
    text='Ravel has found the flock';
 }else if(answer){
    const i=Math.floor(note.i/3),name=CREW_SOUND_VOICES[i].name;
    const swell=p.salute?.i===note.i;
    const reply=note.choir&&t>94?'All three voices':swell?name+' joins you':name+' answered';
    text=(note.gold?'Gold   ·   ':'')+reply;
    color=note.gold?crewHUDGold:CREW_SOUND_INK[i];
 }else if(p.echo&&q.t-p.echo<119){
    text='Listen for a call';
 }else if(p.town){
    text=f.lock?'Landing at the compass':'Fly above the compass';
 }else if(q.t<284){
    text=touch?'Hold Reply or tap in the centre':key+'   ·   Hold to reply or tap in the centre';
 }else if(p.aim?.arch){
    text='Fly through the light';
 }else if(g&&p.range<51&&p.spent===g.i){
    return;
 }else{
    const aim=p.aim;
    if(!aim||crewAirDistance(a,aim)>175)return;
    const piece=CREW_SOUND_VOICES[aim.family];
    const n=crewCount((p.notes>>aim.family*3)&7);
    if(n>1&&f.lock)return;
    text=piece.name+'   ·   '+Math.round(crewAirDistance(a,aim))+' m';
    color=CREW_SOUND_INK[aim.family];
 }
 if(!text)return;
 const readable=w>607&&h>459;
 const below=p.view!==2&&readable&&!touch&&h>=534;
 const cy=below?Math.min(h*.838,h-81):y+19*px;
 c.save();c.translate(x,cy);
 c.globalAlpha=p.reward&&q.t-p.reward.at<397?1:alpha;
 const size=(cue||answer?17.63:14.157)*px;
 c.font='700 '+size+'px Body,sans-serif';
 const half=Math.min(w*(readable?.274:.346),Math.max(c.measureText(text).width*.5+22*px,(cue?106:63)*px));
 const height=cue?49:34;
 const shade=c.createLinearGradient(-half,0,half,0);
 shade.addColorStop(0,'#10213a00');shade.addColorStop(.11,'#10213ac9');shade.addColorStop(.5,'#0c1c35ef');
 shade.addColorStop(.89,'#10213ac9');shade.addColorStop(1,'#10213a00');
 c.fillStyle=shade;c.fillRect(-half,-height*.5*px,2*half,height*px);
 crewLabel(c,text,0,cue?-6*px:0,size,color,'center','Body',700,.69,half*2-26*px);
 if(cue){
    const scale=Math.min(half-14*px,77*px)/54,y=11*px;
    const d=scale*p.range;
    c.fillStyle='#35435d';c.fillRect(-54*scale,y-2.67*px,108*scale,5.341*px);
    c.fillStyle=color+'a7';c.fillRect(-28*scale,y-2.67*px,56*scale,5.341*px);
    c.fillStyle='#ffbc31';c.fillRect(-8.64*scale,y-4*px,17.28*scale,8*px);
    for(const side of [-1,1])crewLozenge(c,side*d,y,3.61*px,7.1*px,'#fffaf3','#101c33');
 }
 c.restore();
}
function crewSoundHUD(d,q,u,left,top){
 const {c,w,h,touch,scale:s}=u,p=q.pod,f=q.plane;
 const small=w<(touch?971:792);
 if(!p||!small&&p.view!==1)crewLarkInstrument(u,q,left,top);
 if(!p){
    const g=f.runway,b=crewAirBearing(u,d.view.cam,g,g.r);
    const coast=CREW_SOUND_SHORES[+!g.city];
    const title=(f.lock?'Following':'Fly to')+'   ·   '+coast+'   ·   '+Math.round(crewAirDistance(crewLead(q),g))+' m';
    const y=small?top+68*s:top+7*s;
    crewLabel(c,title,u.x,y,Math.max(12,16.67*s),crewHUDPaper,'center','Body',700,1.312,w*.653);
    if(!b.front)crewAirPointer(u,b,crewHUDGold);
    return;
 }
 const y=crewSoundRibbon(u,q,top);
 crewSoundPrompt(u,q,y);
 if(!f.lock&&p.aim){
    const b=crewAirBearing(u,d.view.cam,p.aim);
    if(!b.front)crewAirPointer(u,b,crewHUDGold);
 }
 if(!touch&&!small&&h>527&&p.view!==1){
    crewLabel(c,(padUI?'LS':'W / S')+'   Speed      '+(padUI?'LT+LS':'C')+'   Flight plan',
       left,h-103*s,12.34*s,'#ffe5a3','left');
 }
}
