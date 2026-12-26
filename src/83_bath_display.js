/* The brass sight lives in camera space. A diamond beyond the field
   of view turns into a bearing on the rim. The white ring is sound,
   the gold ring is boost. The hook takes over the sight in a fight. */
const wetReverse=()=>wetKey('S','stick back','stick back');
const wetChart=()=>wetKey('M','Chart','View');
function writeDiveHelp(w){
 const build=(id,k,label)=>'<button data-wet="'+id+'"><kbd>'+k+'</kbd> '+label+'</button>';
 const boss=!!w.d.q.shell;
 $('bathHelp').innerHTML=build('ping',wetPing(),'Ping')+build('hook',wetHook(),'Hook')+
    build('dash',wetDash(),'Burst')+(!boss?build('guide',wetGuide(),'Guide'):'')+
    build('chart',wetChart(),'Chart');
 const kinds=['guide','ping','dash'];
 w.buttons=kinds.map(id=>[...$('bathAim').querySelectorAll('[data-wet='+id+']')]);
 $('bathTouch').querySelector('[data-wet=guide]').hidden=boss;
 w.keyMode=boss;w.quick='';
}
function wheelWords(w,kind){
 const {guided}=w.d.q;
 const touch=touchHints(),way=guided?'Hold '+wetGo()+' to follow':touch?'Tap Guide':wetGuide()+'  Guide';
 switch(kind){
   case 'gate':return touch?'Tap Ping to ring the brass bell':wetPing()+'  Send a ping through the gate';
   case 'steer':return guided?way:touch?'Steer with the stick or tap Guide':wetGo()+'  Pilot    ·    '+way;
   case 'voices':return wetPing()+'  Ring all three bells';
   case 'triangle':return 'Find the centre    ·    '+way;
   case 'mirror':return wetPing()+'  Read the echo';
   case 'bell':return touch?'Tap Hook to take the bell':wetHook()+'  Hook the missing bell';
   case 'carry':return 'Tow it home    ·    '+way;
   case 'centre':return 'Ease the bell into the cradle';
   case 'begin':return wetHook()+'  Take the winch';
   case 'start':return wetHook()+'  Start the race';
   case 'lantern':return wetHook()+'  Light the lamp';
   case 'names':return wetChart()+'  Find all six echoes';
   case 'bars':return touch?'Wake all three districts first':'Wake all three districts    ·    '+wetChart()+'  Chart';
   case 'ride':return touch?'Hold stick up and tap Burst':'Hold '+wetGo()+'    ·    '+wetDash()+'  Burst';
   case 'race':return touch?'Fly through the lit ring':'Fly through the lit ring    ·    '+wetDash()+'  Burst';
   case 'pull':return 'Hold '+wetReverse()+' to pull   ·   '+Math.floor(w.d.q.shell.rope.strain*100)+'%';
   case 'lock':return touch?'Tap Hook to catch the lock':wetHook()+'  Hook the lock';
   case 'nearer':return touch?'Move closer to the lock':wetGo()+'  Move into hook range';
   case 'approach':case 'reload':return touch?'Move closer':wetGo()+'  Move closer';
   case 'strike':return wetPing()+'  Wake the lock';
   case 'reach':return wetHook()+'  Ready the hook';
   case 'home':return wetKey('Esc','Pause','Menu')+'  Return to the island';
   case 'choose':return wetChart()+'  Choose your next bearing';
   default:return '';
 }
}
function inkWarning(q){
 const ink=readStamp(q),el=$('bathWarning');
 el.hidden=!ink;if(!ink)return;
 const {cue,kind,portion}=ink;
 const tip={
    away:'Clear',turned:'Counter set',sliding:'Outrunning ink',now:wetPing()+'  Counter now',
    dodge:wetDash()+'  Burst now',side:wetKey('A / D','Steer','Steer')+'  Move aside',
    rise:touchHints()?'Rise':wetKey('Space','Rise','A')+'  Rise',move:'Leave the mark',wait:'Get ready to ping'
 }[cue];
 const line=typeNames[kind]+'  ·  '+tip;
 const title=el.firstElementChild;
 if(title.textContent!==line)title.textContent=line;
 el.lastElementChild.style.transform='scaleX('+portion.toFixed(4)+')';
 el.classList.toggle('safe',!ink.aimed||ink.counter||ink.rushing);
 el.classList.toggle('now',cue==='now'||cue==='dodge');
}
function ringSight(c,x,y,r,ink,angle=1,line=2,offset=-Math.PI/2){
 c.beginPath();c.arc(x,y,r,offset,offset+angle*TAU);
 c.strokeStyle=ink;c.lineWidth=line;c.stroke();
}
function scopeBelow(w,silent,loaded){
 const {d,s}=w,q=d.q,p=q.p,b=q.shell;
 const size=Math.min(innerWidth,innerHeight),mobile=touchUI&&!padUI;
 const cv=$('bathReticle'),a=innerWidth,h=innerHeight,k=Math.min(2,devicePixelRatio||1);
 if(cv.width!==Math.floor(a*k)||cv.height!==Math.floor(h*k)){cv.width=a*k;cv.height=h*k;}
 const c=cv.getContext('2d');
 c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,a,h);
 const focus=b?printPin(b):whereBelow(d);
 if(!focus)return;
 const gold='#ffda84',mint='#8bffec',milk='#fff7dd';
 const gap=distanceTo(focus,p);
 if(!b&&gap<(q.run?3.2:5.5))return;
 const v=w.projection||(w.projection=new THREE.Vector3());
 const l=s.lens;
 v.copy(focus).applyMatrix4(l.matrixWorldInverse);
 const ahead=v.z<0;
 v.z=-Math.max(.041,Math.abs(v.z));v.applyMatrix4(l.projectionMatrix);
 let x=v.x*a*.5,y=-v.y*h*.5;
 const left=a*.5-clamp(a*.087,36,91);
 const top=h*.5-(h<500?62:Math.min(137,h*.197)),base=h*.5-(mobile?Math.min(173,h*.31):Math.min(155,h*.197));
 const edge=Math.max(Math.abs(x)/left,Math.abs(y)/(y<0?top:base));
 const off=!ahead||edge>1;
 if(off){
    if(!ahead){
       const sign=x>=0?1:-1;
       x=left*sign;y=clamp(y*.55,-top,base);
    }else{x/=edge;y/=edge;}
 }
 const bearing=Math.atan2(y,x);
 x+=a*.5;y+=h*.5;
 const col=b?(b.shine||b.rope?mint:milk):q.guided?mint:gold;
 const r=clamp(size*.017,9,17)*(b?1.44:1);
 const ft=clamp(size*.0167,12,20);
 c.save();
 c.translate(x,y);c.lineJoin='round';c.lineCap='round';
 c.shadowColor='#00192b';c.shadowBlur=4;c.shadowOffsetY=1;
 if(off){
    c.rotate(bearing);
    c.beginPath();c.moveTo(r*.59,-r*.8);c.lineTo(r*1.43,0);c.lineTo(r*.59,r*.8);
    c.strokeStyle=col;c.lineWidth=3;c.stroke();c.rotate(-bearing);
 }
 if(b){
    ringSight(c,0,0,r,'#02182db5',1,6);
    ringSight(c,0,0,r,b.rope?gold:col,b.rope?b.rope.strain:b.shine?1:.59,3.22,
      b.shine||b.rope?-Math.PI/2:CALM?-.56:w.time*1.9);
    if(!b.rope)ringSight(c,0,0,r*.624,col,1,1.44);
 }else{
    c.rotate(Math.PI*.25);
    c.beginPath();c.rect(-r*.558,-r*.558,r*1.116,r*1.116);
    c.fillStyle='#071e37b8';c.fill();c.strokeStyle=col;c.lineWidth=2;c.stroke();
    c.fillStyle=col;c.fillRect(-1.89,-1.89,3.78,3.78);
    c.rotate(-Math.PI*.25);
 }
 c.font='700 '+ft+'px Body, system-ui,sans-serif';c.textAlign='center';
 const words=b?'':Math.round(gap)+' m';
 if(words){
    const line=y>h*.59&&!b?-r-ft*.81:r+ft*1.18;
    c.lineWidth=3;c.strokeStyle='#061832a6';c.strokeText(words,0,line);
    c.fillStyle=milk;c.fillText(words,0,line);
 }
 c.restore();
 if(silent<1||loaded<1){
    v.copy(p).project(l);if(Math.abs(v.x)>1||Math.abs(v.y)>1)return;
    const px=(1+v.x)*a*.5,py=(1-v.y)*h*.5;
    if(py>h*.815)return;
    const rad=clamp(size*.063,21,55);
    for(const [fraction,angle,ink] of [[silent,Math.PI*1.179,mint],[loaded,.259,gold]]){
       if(fraction===1)continue;
       ringSight(c,px,py,rad,'#02152a9a',.28,4.6,angle);
       ringSight(c,px,py,rad,ink,fraction*.28,2.65,angle);
    }
 }
}
function diveDisplay(w){
 const {d}=w,q=d.q,p=q.p,b=q.shell,run=q.run;
 const line=run?'Ring '+run.index+' / '+d.map.course.length:b?'Act '+['I','II','III'][lockRow(b.pin)]+'  ·  '+b.pin+' / 6 locks':
    !q.awake?'Flyleaf · Soundings':!q.clear?lightsBelow(q)+' / 3 districts':lettersBelow(q)+' / 6 echoes';
 const sub=run?diveTime(Math.max(0,reefClock(q)))+'   ·   '+(q.best?'Best '+diveTime(q.best):'Gold 12 s'):b?'Hull   '+'◆ '.repeat(b.lives)+'◇ '.repeat(SETTER_LIVES-b.lives):
    q.tow?'Line load  '+Math.round(q.tow.load*100)+'%':q.focus==='chord'&&!(q.flags&1)&&q.awake?
    q.heard.filter(v=>v>=0).length+' / 3 voices':q.guided?'Guide on':'';
 setText('bathCap',line);setText('bathMission',nameBelow(d));setText('bathProgress',sub);
 setText('bathWord',w.time<w.until?w.note:'');
 const help=wheelWords(w,promptBelow(d));
 setText('bathPrompt',help);show('bathPrompt',!!help);
 const prompt=$('bathPrompt'),force=b?.rope?.strain;
 prompt.classList.toggle('pulling',force!=null);
 if(force!=null)prompt.style.setProperty('--tug',force.toFixed(4));
 inkWarning(q);
 const speed=Math.round(p.glide);
 setText('bathDepth',Math.round(-p.y)+' m deep'+(innerWidth<540||touchUI?'':'   ·   '+speed+' m/s'));
 if(w.keyMode!==!!b)writeDiveHelp(w);
 const silence=sat((q.tick-q.last)/(b?116:195)),load=1-sat(p.rest/(q.tow?395:268));
 const key=[q.guided,silence<1,load<1].join();
 if(key!==w.quick){
    w.quick=key;
    for(const btn of w.buttons[0])btn.setAttribute('aria-pressed',String(q.guided));
    for(const btn of w.buttons[1])btn.classList.toggle('jetting',silence<1);
    for(const btn of w.buttons[2])btn.classList.toggle('jetting',load<1);
 }
 scopeBelow(w,silence,load);
}
