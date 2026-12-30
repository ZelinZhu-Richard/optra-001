function crewCarbonTell(d,q,e){
 const c=q.carbon,p=c.ledger,touch=touchUI&&!padUI;
 const copy=padUI?'LT + LS':touch?'Overprint':'V';
 if(e.kind==='clear'){
    if(e.index>6&&e.index<13){
       crewSay(d,CREW_CARBON[e.index][0]+'  ·  Patrol cleared',2.3,4);
       crewChime('victory');
    }
    return;
 }
 if(e.kind==='steal'){
    // The moving markers carry the prompt. No second toast over
    // the action buttons just when a player needs to see them.
    if(d.overlay.priority<6)d.overlay.end=0;
    crewLiveWords(d,'Stolen print. Dodge, parry or switch at the flash.');
 }else if(e.kind==='tear'){
    crewSay(d,'Seal torn  ·  '+CREW_PAIRS[e.index].name,1.49,4);
 }else if(e.kind==='turn'){
    crewSay(d,'Returned  ·  '+copy+' ready',1.76,7);
    crewLiveWords(d,'Ink returned. Overprint ready.');
 }else if(e.kind==='play'){
    crewSay(d,'Overprint  ·  '+e.index+(e.index===1?' hit':' hits'),.943,4);
 }else if(e.kind==='approach'&&d.book.cues){
    if(e.index===0&&!p.won){
       crewSay(d,padUI?'Hold X to cut  ·  B to dodge':touch?'Hold Attack  ·  Dodge on red':'Hold J to cut  ·  Shift to dodge',4.7,2);
    }else if(e.index<=6&&p.returns===0){
       crewSay(d,'Mix the two colours to tear their seal',2.56,2);
    }
 }
}
function crewCarbonHUD(d,q,u,x,y,boss){
 const {c,w,h,scale:s,compact,touch}=u;
 const a=crewLead(q),b=q.carbon,p=b.ledger,trace=b.trace;
 const tiny=w<591,short=h<465;
 const g=q.field.nests[b.ward],target=crewFoldTrack(q)||crewCarbonAim(q),n=crewCarbonSeals(p);
 const guard=g?.plate?.closed?CREW_PAIRS[g.plate.active]:null;
 const max=tiny?w-(touch&&w>505?251:175):boss?w*.242:touch?w*.427:w*.494;
 const upper=guard?guard.name.toUpperCase()+'   /   BREAK SEAL':b.threat?'THE CARBON FLEET':
    target?.kind==='fold'?target.line.toUpperCase():n===6&&crewFlagship(p)?p.dawn?'MOUNT QUIRE':'THE LAST REPLY':'COLOURS   '+n+' / 6';
 const pair=guard?.pair.map(i=>crewBio(q.heroes[i]).name).join(' + ');
 const label=guard?pair:b.threat?g?.name||'First impression':target?.label||target?.name||'Free exploration';
 if(max>97){
    crewLabel(c,upper,x,y,Math.max(10,11.396*s),crewHUDGold,'left','Body',700,1.21,max);
    crewLabel(c,label,x,y+21.47*s,Math.max(14,20.36*s),crewHUDPaper,'left','Deck',600,1.1,max);
 }
 const allowed=p.won&&!tiny&&!short;
 if(!compact&&!b.threat){
    const key=padUI?'LS':touch?'Art':'C';
    const end=padUI||touch?'':'     H  ·  Solo';
    crewLabel(c,q.stag?.on?crewStagHint(q,touch):key+'  ·  '+CREW_PASS[q.front].name+end,x,y+44*s,14.47*s,'#e3fff9','left','Body',700,1.17,max);
 }else if(guard&&max>111&&!short&&!tiny){
    const roles=guard.pair.map(id=>CREW_CAST[id].element);
    crewLabel(c,roles.join('  +  '),x,y+43*s,13.43*s,'#e5fefa','left','Body',700,1.03,max);
 }
 if(allowed){
    const ty=y+(compact?45:65)*s;
    const text=b.ink>=100&&!trace.ally?'Ink ready':'Ink  '+Math.floor(b.ink);
    crewLabel(c,text,x,ty,13.171*s,b.ink>=100?'#a9fff5':'#d5ecff','left','Body',700,1.18,81*s);
    const full=b.ink>=100,k=Math.min(115*s,max-87*s);
    if(k>32)crewGauge(c,x+80*s,ty-3.5*s,k,6.18*s,b.ink/100,full?'#60fff1':'#71e5d3');
 }
 if(b.threat&&trace.enemy&&!trace.enemy.good){
    const r=trace.enemy,attack=r.strikes[r.played];
    if(attack){
       const delta=attack.at-q.t;
       const show=delta<=99;
       if(show){
          const x=w*.5;
          const cy=touch&&tiny?clamp(h*.338,boss?159:122,241):h*(short?.544:.424);
          const warn=delta<=q.rules.window;
          const k=ss(99,q.rules.window,delta),col=warn?'#fff08c':'#ff897a';
          const hint=padUI?'B':touch?'Dodge':'Shift';
          const title=warn?hint+' now':hint+' on gold';
          const span=Math.min(w*.18,61*s);
          const font=clamp(13.7*s,12,16),half=Math.min(w*.191,font*4.27),ht=font*1.13;
          c.save();
          c.translate(x,cy);
          c.fillStyle=warn?'#ffdc79':'#210f24e8';
          c.strokeStyle=col;c.lineWidth=warn?2:1;
          c.beginPath();c.roundRect(-half,-ht,half*2,ht*2,ht*.48);c.fill();c.stroke();
          for(const sign of [-1,1]){
             const x=sign*(half+8*s+span*(1-k));
             crewLozenge(c,x,0,(warn?8:5)*s,(warn?12:8)*s,col,'#4d1e2e');
          }
          crewLabel(c,title,0,0,font,warn?'#241428':'#ffe7d0','center','Body',700,0,half*1.79);
          if(!short)crewLabel(c,'STOLEN PRINT',0,-ht-10*s,Math.max(10,11.51*s),'#fff4d6','center','Body',700,1.18);
          c.restore();
       }
    }
 }
 if(b.threat||u.lesson?.active)crewTandemHint(d,q);
 if(!b.threat&&target&&!b.focus)crewCourseMark(d,q,u,target);
 if(!b.threat&&!b.focus&&q.t<618&&p.time<874&&d.book.cues){
    const phrase=padUI?'Walk with LS   ·   View opens the map':touch?'Move on the left   ·   Drag to turn':'WASD to move  ·  M opens the map  ·  H to go solo';
    if(d.overlay.last!==phrase)crewSay(d,phrase,(618-q.t)/120,1);
 }
 if(!b.threat&&!b.focus&&a.climb)crewSay(d,padUI?'A to leap away':touch?'Jump to leap away':'Space to leap away',.231,2);
 if(!b.threat&&!b.focus&&crewGap(a,q.field.post)<8.65&&!q.field.paper.ready?.()){
    crewSay(d,padUI||touch?'Return to Tuck at pause to tend the lamp':'H to go solo and tend the lamp',.42,2);
 }
}
