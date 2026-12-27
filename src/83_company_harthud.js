/* One line tells the player what will move the current knot. The line
   changes with the input device, the actual hit window and fallen pairs. */
function crewHartCue(q,touch=false){
 const s=q.hart,a=crewLead(q),o=q.foes[0];
 const k=padUI?crewPrompts:touch?crewNames:crewLetters;
 const other=padUI?'D-pad '+['↑','→','↓','←'][a.slot]:touch?'your portrait':'Z';
 if(s.ready)return q.stats.eightfold?'All eight voices':k.chorus+'  ·  Free Aster';
 if(s.pending>=0){
    if(s.cord>0)return 'Cut the cord  ·  '+k.cut+' or '+k.skill;
    if(s.delay)return 'Keep clear of the bell';
    return 'Answer the bell  ·  '+k.evade+' to dodge';
 }
 if(s.mask&1<<a.slot){
    const next=q.heroes.find(h=>h.hp>0&&!(s.mask&1<<h.slot));
    if(next){
       const button=padUI?'D-pad '+['↑','→','↓','←'][next.slot]:touch?'Tap '+crewBio(next).name:'Press '+(next.slot+1);
       return button+'  ·  New duet';
    }
    if(!q.assist)return 'Repeat a duet to revive';
 }
 if(crewGap(a,o)>5.18&&(!crewRanged(a)||!crewRanged(q.reserve[a.slot])))return 'Move closer  ·  '+(padUI?'LS':touch?'Left stick':'WASD');
 if(!q.tagCool&&q.assist&&!q.reserve[a.slot].entry&&!q.reserve[a.slot].stay)return (touch&&!padUI?'Tap ':'')+other+' now  ·  Duet';
 return 'Hold '+k.cut+'  ·  '+(touch&&!padUI?'Tap ':'')+other+' on hit';
}
function crewHartThreat(q,touch){
 const s=q.hart,o=q.foes[0],p=o.plan,k=padUI?crewPrompts:touch?crewNames:crewLetters;
 if(s.ready)return s.flight?'The last crossing':'All four bells are loose';
 if(o.angry)return 'The second crossing';
 if(!p)return o.open?'Guard broken':q.t-s.answered<126?'Perfect echo':s.pending>=0?CREW_DUETS[s.pending]+'  ·  Tuned':'';
 const dodge=k.evade;
 return ({knell:k.jump+'  ·  Jump the wave',hartRun:dodge+'  ·  Step aside',hartRake:'Escape the red arc',
    hartRing:'Close in under the crown',snowPrint:'Keep moving',hartRain:dodge+'  ·  Gilt feathers',
    hartFall:'Back away',hartSpin:k.jump+'  ·  Jump the spokes'})[p.key]||p.name;
}
function crewHartHUD(d,q,u,margin,top){
 const {c,w,h,x,touch,compact,scale:r}=u,s=q.hart,o=q.foes[0],a=crewLead(q);
 const small=w<620,few=h<470,S=Math.max(.814,r),left=margin;
 const n=crewCount(s.mask),base=small?68:few?19:top+4;
 const length=Math.min(403*S,w*(small?.59:touch&&w<800?.356:.37));
 const widest=small?Math.min(w-119,length*1.08):length*1.03;
 const bar=base+14*S,bleed=o.plan&&o.phase==='wind',title=s.hard?'THE LAST CROSSING':'THE EIGHTH BELL';
 crewLabel(c,title,left,top,Math.max(10,11.04*S),crewHUDGold,'left','Body',700,1,w*(small?.44:.24));
 const progress=n+' / '+s.need+' cords cut';
 crewLabel(c,progress,left,top+21*S,Math.max(14,19.12*S),crewHUDPaper,'left','Deck',600,1,w*(small?.44:.237));
 for(let i=0;i<4;i++){
    const X=left+(6+i*18)*S,Y=top+44*S,on=s.mask&1<<i;
    const hit=s.pending===i,colour=crewColorHex(crewDyeFor(i));
    if(hit)crewLozenge(c,X,Y,8*S,11.1*S,'#fffacc','#ffdd57');
    crewLozenge(c,X,Y,5.1*S,7.3*S,on||hit?colour:'#0a203cba',on||hit?'#fff1d4':colour);
 }
 if(!small&&!compact)crewLabel(c,crewTime(q.real,true),left+89*S,top+45*S,12.9*S,crewHUDPaper,'left');
 const ready=s.ready&&!q.stats.eightfold;
 const lit=q.assist&&!q.tagCool&&s.pending<0&&(!(s.mask&1<<a.slot)||!q.heroes.some(h=>h.hp>0&&!(s.mask&1<<h.slot)));
 const caption=s.ready?'Aster':s.pending>=0?'Aster  ·  '+CREW_ROSTER[s.pending].element:'Aster  ·  Silk cord';
 crewLabel(c,caption,x,base,Math.max(15,20*S),crewHUDPaper,'center','Deck',600,1,widest);
 crewGauge(c,x-length/2,bar,length,8.73*S,s.ready?1:s.cord/s.max,s.ready?'#77f8cb':s.pending>=0?crewColorHex(crewDyeFor(s.pending)):'#ffc27d','#291931d9',true);
 for(const side of [-1,1]){
    const done=s.tolls>=crewHartQuota(s)||s.hard&&side<0&&s.tolls>0;
    crewLozenge(c,x+side*(length*.5+10.2*S),bar+4*S,4.8*S,7*S,done?'#ffe7a5':'#413036');
 }
 const msg=crewHartThreat(q,touch),ty=bar+44*S;
 if(d.book.cues||ready||s.pending<0){
    const line=crewHartCue(q,touch);
    const dY=bar+22*S;
    const w1=Math.min(widest,Math.max(127*S,(line.length*7.321+45)*S));
    const high=lit||ready;
    const col=high?'#ffeabc':'#102039ce',seed=high?'#212130':crewHUDPaper;
    c.beginPath();c.roundRect(x-w1*.5,dY-11.17*S,w1,22.34*S,4*S);c.fillStyle=col;c.fill();
    crewLabel(c,line,x,dY,Math.max(12.761,14.3*S),seed,'center','Body',700,0,w1-15*S);
 }
 if(msg){
    crewLabel(c,msg,x,ty,Math.max(12.2,14.55*S),bleed?'#ffebae':crewHUDPaper,'center','Body',700,1.214,widest);
    if(bleed){
       const span=Math.min(length*.56,158*S),p=o.plan;
       crewGauge(c,x-span*.5,ty+10*S,span,4.1*S,p.age/p.wind,p.locked?'#ffe388':'#ff7148');
    }
 }
}
function crewHartTell(d,q,e){
 const s=q.hart;
 const say=(t,sec=1.4,p=4)=>{crewSay(d,t,sec,p);crewLiveWords(d,t);return true;};
 switch(e.type){
    case 'wave':crewLiveWords(d,q.playlist.title+' · '+q.playlist.note);return true;
    case 'invite':crewLiveWords(d,crewHartCue(q,touchUI&&!padUI));return true;
    case 'duet':case 'change':return true;
    case 'refrain':return say('Try another colour',1.15);
    case 'attune':return say(CREW_DUETS[e.slot]+'  ·  Tuned',1.22);
    case 'unbind':return say('Cord cut  ·  '+e.n+' / '+e.need,1.62,5);
    case 'eightReady':return say('All eight, together',1.6,6);
    case 'echoToll':return say('Perfect echo',1.16,3);
    case 'clapper':crewLiveWords(d,'Bell '+(e.beat+1));return true;
    case 'released':crewLiveWords(d,'Aster is free');return true;
 }
 return false;
}
