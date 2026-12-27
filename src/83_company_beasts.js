function crewFoldTutor(q,a,step,touch){
 const key=padUI?crewPrompts:touch?crewNames:crewLetters;
 if(!step){
    if(crewNinthOpen(q.ninth))return key.heavy+'  ·  Strike or wait to heal';
    if(q.ninth)return q.ninth.path?'Letterwing':'Watch the envelope';
    return q.book.folds===255?'Three folds call Letterwing':'Party map  ·  Folds to keep them';
 }
 const active=q.beasts?.filter(b=>!b.dive).length||0;
 if(active>=3)return key.heavy+'  ·  Hit a post now';
 if(a.action?.key==='skill'&&!a.action.unfolded)return 'Wait for the fold';
 const canCall=t=>t.hp>0&&(!t.skill||t.reprise)&&!crewBeastGet(q,crewRole(t));
 if(canCall(a))return (touch&&!padUI?crewBio(a).skill:key.skill)+'  ·  Call '+CREW_BEASTS[crewRole(a)].animal;
 const next=q.heroes.find(canCall);
 if(!next){
    if(!canCall(q.reserve[a.slot]))return 'Let a skill recharge';
    return (padUI?['↑','→','↓','←'][a.slot]:touch?'Your portrait':'Z')+'  ·  Hand off';
 }
 const id=next.slot;
 return (padUI?['↑','→','↓','←'][id]:touch?'Tap':id+1)+'  ·  '+crewBio(next).name;
}

/* Each little fold carries its own six-second fuse. Sorting by
   remaining time would hide the order of the next reaction. */
function crewBeastGauge(d,q,u,cx,cy,room){
 if(!q.beasts?.length&&!crewNinthOpen(q.ninth))return;
 const {c,scale:s,touch}=u;
 const k=padUI?crewPrompts:touch?crewNames:crewLetters;
 const key=q.thread?[crewThreadPromptKey(d,q,0,'heavy',touch),
    q.thread.person?crewThreadPromptKey(d,q,1,'heavy',touch):null].filter(Boolean).join(' / '):k.heavy;
 if(crewNinthOpen(q.ninth))return crewNinthGauge(q,u,cx,cy,room,key);
 const ready=q.beasts.filter(b=>!b.dive),live=ready.length;
 if(!live)return;
 const short=room<183*s;
 const word=live>=3&&q.book?.folds===255?'Letterwing':live===1?CREW_BEASTS[ready[0].role].animal:short?'×'+live:'Parade ×'+live;
 const building=q.playlist?.foldsmith&&q.lesson?.flags!==7&&live<3;
 const text=building?'Gather '+live+' / 3':key+'  ·  '+word;
 const size=Math.max(10.71,s*12.2),ink=crewHUDPaper;
 c.save();c.font='700 '+size+'px Body, sans-serif';
 const label=Math.min(c.measureText(text).width,room*.68);
 const edge=Math.max(6.9,Math.min(18.26*s,(room-label-21*s)/live));
 const width=label+edge*live+23*s,x=cx-width*.5;
 c.beginPath();c.roundRect(x,cy-12*s,width,24*s,7*s);c.fillStyle='#0d1a2eee';c.fill();
 c.strokeStyle='#fbe6aa59';c.lineWidth=1;c.stroke();
 crewLabel(c,text,x+8*s,cy+.16,size,ink,'left','Body',700,0,label);
 for(const [i,b] of ready.entries()){
    const cX=x+label+15*s+(i+.5)*edge,r=Math.min(edge*.414,7.447*s);
    const f=sat(1-b.age/CREW_BEAST_TIME);
    const hue=crewColorHex(CREW_BEASTS[b.role].tone);
    c.save();c.translate(cX,cy);
    c.strokeStyle='#ffffff44';c.lineWidth=Math.max(1.1,1.64*s);
    c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
    c.strokeStyle=f<.21?'#ffaf78':hue;
    c.beginPath();c.arc(0,0,r,-Math.PI/2,-Math.PI/2+f*TAU);c.stroke();
    crewLozenge(c,0,0,r*.422,r*.616,b.glow>0||b.caught||b.heat?crewHUDGold:hue);
    c.restore();
 }
 c.restore();
}

function crewNinthGauge(q,u,cx,cy,room,key){
 const {c,scale:s}=u,n=q.ninth;
 const size=Math.max(10.548,s*12.761);
 const compact=room<208*s;
 const label=key+(compact?' hit · Wait to heal':' hit to send   /   Wait to heal');
 const ratio=sat(1-(n.age-n.ready)/CREW_NINTH_WINDOW);
 c.save();c.font='700 '+size+'px Body, sans-serif';
 const w=Math.min(room,c.measureText(label).width+39*s);
 const x=cx-w*.5,mid=cy-1.913*s;
 c.beginPath();c.roundRect(x,cy-15*s,w,30*s,7*s);c.fillStyle='#101931f2';c.fill();
 c.strokeStyle='#ffe5aece';c.lineWidth=1;c.stroke();
 c.translate(x+14.9*s,mid);
 c.fillStyle='#fff0d2';c.fillRect(-8*s,-5*s,16*s,10*s);
 c.strokeStyle='#975529';c.lineWidth=1;
 c.beginPath();c.moveTo(-8*s,-5*s);c.lineTo(0,1*s);c.lineTo(8*s,-5*s);c.stroke();
 crewLozenge(c,0,1.02*s,3.21*s,3.61*s,'#d84137');
 c.restore();
 crewLabel(c,label,x+29*s,mid,size,crewHUDPaper,'left','Body',700,1.01,w-34*s);
 crewGauge(c,x+7*s,cy+8.4*s,w-14*s,2.79*s,ratio,ratio<.24?'#77f3c4':'#ffc66f');
}
