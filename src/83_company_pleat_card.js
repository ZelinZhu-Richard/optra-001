/* Set dialogue by actual glyph width. Keep the speaker, the next
   action and the street all legible on a narrow portrait screen. */
function crewPleatLine(c,text,span,size,weight=600){
 c.font=weight+' '+size+'px Body, sans-serif';
 const rows=[];
 let line='';
 for(const word of text.split(' ')){
    const next=line?line+' '+word:word;
    if(line&&c.measureText(next).width>span){rows.push(line);line=word;}
    else line=next;
 }
 if(line)rows.push(line);
 return rows;
}
function crewPleatCard(d,q,u,script=null){
 const m=q.pleat.active,mode=m.mode,letter=script||CREW_PLEAT_LETTERS[m.i];
 const {x,w,h,c,scale:s,touch}=u;
 const win=mode==='won',retry=mode==='miss';
 const px=clamp(s,h<464?.716:.834,1.18),color=crewColorHex(script?.trim??CREW_PLEAT_WARDS[m.i].trim);
 const len=Math.min(w-46,702*px);
 const size=clamp(20*px,15,24);
 const say=retry?m.reason:win?letter.done:letter.ask;
 const words=crewPleatLine(c,say,len,size);
 const advice=script?.hint||(win?(m.gold?'Gold seal   ·   ':'')+crewTime(m.time,true)+'   ·   '+crewCount(q.book.pleat.lit)+' of 4 lamps lit':letter.hint);
 const step=crewPleatLine(c,advice,len,15.694*px);
 if(win&&!script&&m.i<4&&!(q.book.pleat.gliders&1<<m.i)){
    const gift='Collect '+CREW_GLIDERS[m.i+1].name+' at the striped stall.';
    step.push(...crewPleatLine(c,gift,len,15.694*px));
 }
 const head=script?.name||(win?'Lamp lit':retry?'One more try?':letter.name);
 const first=padUI?'A':touch?'Tap':'F',back=padUI?'B':touch?'':'Shift';
 const command=first+'    '+(win?'Continue':retry?'Try again':!script&&m.again?'Replay':'Begin')+(!back||win?'':'         '+back+'   Leave');
 let y=h*.917-words.length*size*1.231-step.length*px*20.14-86*px;
 c.save();
 const shade=c.createLinearGradient(0,y-65*px,0,h);
 shade.addColorStop(0,'rgba(7,16,33,0)');shade.addColorStop(.28,'rgba(8,16,34,.83)');shade.addColorStop(.61,'rgba(7,16,33,.931)');shade.addColorStop(1,'rgba(7,16,33,.991)');
 c.fillStyle=shade;c.fillRect(0,y-65*px,w,h-y+65*px);
 if(!retry&&!win)crewLabel(c,script?.title||CREW_PLEAT_WARDS[m.i].title,x,Math.max(34,h*.129),clamp(25.72*px,20,31),crewHUDPaper,'center','Deck',620,1.341,len);
 crewLabel(c,head,x,y,29.734*px,color,'center','Deck',610,.86);
 y+=35*px;
 for(const line of words){
    crewLabel(c,line,x,y,size,crewHUDPaper,'center','Body',600,.53);
    y+=size*1.231;
 }
 y+=6*px;
 for(const line of step){
    crewLabel(c,line,x,y,15.694*px,'#c0dbe4','center','Body',600,.63);
    y+=20.14*px;
 }
 crewLabel(c,command,x,y+24*px,16.551*px,crewHUDGold,'center','Body',710,.69,len);
 c.restore();
}
function crewPleatRideHUD(d,q,u){
 const m=q.pleat.active;
 const {x,w,h,c,scale:s,touch,compact}=u;
 const px=clamp(s,.89,1.18);
 const cx=x-(w<502?16:0);
 const arm=Math.min(186*px,w*.344);
 const cy=h<521?29*px:54*px;
 c.save();
 c.fillStyle='#081b33c7';c.beginPath();c.roundRect(cx-arm,cy-24*px,arm*2,51*px,6*px);c.fill();
 for(const [i,g] of m.gates.entries()){
    const fresh=i===m.next,lit=g.pass===true;
    const pos=cx+(i-4)*arm*.182;
    const color=fresh?'#fff5cb':lit?g.gold?'#ffbe2a':'#67fdf1':g.pass===false?'#ec5430':'#1c3744';
    crewLozenge(c,pos,cy+10*px,5.5*px,7.56*px,color,fresh?'#fff5cb':lit?'#fff2a4':'#a5c4cc');
 }
 crewLabel(c,'Kite Mill     ·     '+(m.hits<6?m.hits+' / 6 ribbons':m.hits+' ribbons   ✓'),cx,cy-9*px,15.543*px,crewHUDPaper,'center','Body',700,.976,arm*1.79);
 const g=m.gates[m.next];
 if(g){
    const seeking=g.side>0?'Right   ›':g.side<0?'‹   Left':'Centre';
    const early=q.t-m.since<431;
    const key=padUI?'Steer with LS':touch?'Drag to steer':'Steer with A / D';
    const action=early?key+'    ·    '+seeking:seeking;
    crewLabel(c,action,cx,cy+51*px,Math.max(15,18*px),crewHUDGold,'center','Body',720,1.533,w*.791);
    const extent=Math.min(w*.292,165*px);
    const y=h-(h>495?71:31)*px;
    c.fillStyle='#0c263aaf';c.beginPath();c.roundRect(x-extent-14,y-11*px,extent*2+28,22*px,11*px);c.fill();
    for(const side of [-1,0,1]){
       const at=x+side*extent*.759;
       crewGauge(c,at-.199*extent,y-2*px,extent*.398,4*px,1,side===g.side?'#87ffeb':'#739098');
    }
    crewLozenge(c,x+extent*.759*m.slip/7.481,y,6*px,9*px,'#ffc447','#fffded');
 }
 const last=m.gates[m.next-1];
 if(last&&q.t-last.atTick<107){
    const age=q.t-last.atTick;
    c.globalAlpha=ss(107,58,age);
    crewLabel(c,last.pass?last.gold?'Bullseye':'Caught':'Missed',x,h*.712-14*ss(0,86,age),
       Math.max(18,24*px),last.pass?crewHUDGold:crewHUDPaper,'center','Deck',600,1.421);
 }
 c.restore();
}
function crewPleatCutHUD(d,q,u){
 const m=q.pleat.active;
 if(!m)return false;
 if(m.i===4)return crewLumiHUD(d,q,u);
 if(m.mode==='haul'){crewWharfFilmHUD(d,q,u);return true;}
 if(['letter','won','miss'].includes(m.mode)){crewPleatCard(d,q,u);return true;}
 if(m.i===2){crewPleatGardenHUD(d,q,u);return true;}
 if(m.i===3){crewPleatHourHUD(d,q,u);return true;}
 if(m.mode==='ribbon'){crewPleatRideHUD(d,q,u);return true;}
 if(m.mode==='tow'||m.i===0){
    const {x,h,c,w,scale:s,touch}=u;
    const f=padUI?'A':touch?'Tap':'F',jump=padUI?'A':touch?'Tap':'Space';
    const b=q.field.pleat.wards[0];
    const ready=m.mode==='tow';
    const cue=ready?f+'   Start the fold':q.pleat.vault?'Catch the loop':jump+'   Jump as it folds';
    if(ready){
       const shade=c.createLinearGradient(0,h*.785,0,h);
       shade.addColorStop(0,'#04162c00');shade.addColorStop(.51,'#031527cd');shade.addColorStop(1,'#031527ee');
       c.fillStyle=shade;c.fillRect(0,h*.785,w,h*.215);
    }
    if(b.move&&!q.pleat.vault)crewPleatMeter(u,q,b,true);
    if(!b.move||!!q.pleat.vault)crewLabel(c,cue,x,h*.886,Math.max(15.81,20.31*s),crewHUDGold,'center','Body',690,1.671,w*.73);
    if(ready)crewLabel(c,'Then '+(touch?'tap again':jump)+' to jump through the gold loop',x,h*.951,
       Math.max(13.56,15.654*s),crewHUDPaper,'center','Body',600,1.331,w*.811);
    return true;
 }
 return false;
}
