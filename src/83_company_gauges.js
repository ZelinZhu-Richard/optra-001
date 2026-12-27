/* Center the personal resource and the two optional stamps together.
   The four seal diamonds remain independent of the current weapon. */
function crewResourceBar(q,u,a,cx,ty,width){
 const {c,scale:s}=u;
 const guest=crewRole(a)===8;
 const i=a.slot,count=guest?3:CREW_PIP_MAX[i],lit=guest?a.rain:a.pips,full=lit===count;
 const worn=crewCountBits((q.port||q.carbon)?.log.worn||0);
 const offset=worn?(worn*32+9)*Math.max(s,.88):0;
 const span=Math.max(68*s,Math.min(width-offset,220*s));
 const left=cx-(offset+span)*.5,mid=ty-23.36*s;
 const label=span>132*s?guest?'Rain':['Heat','Plumes','Stars','Notes'][i]:'';
 const size=label?55*s:0,dx=(span-size-10*s)/count;
 const dye=guest&&a.arm?'#76f5ff':crewColorHex(crewBio(a).color);
 c.save();
 c.fillStyle='#0e1c2bd9';c.beginPath();c.roundRect(left,mid-9*s,span,18*s,6*s);c.fill();
 if(label)crewLabel(c,label,left+size*.5+3*s,mid+.8*s,Math.max(10,12.1*s),full?'#fff1ab':'#fff5e5','center','Body',700,0);
 for(let j=0;j<count;j++){
    const x=left+size+5*s+dx*j;
    const on=j<lit;
    c.beginPath();
    c.moveTo(x,mid+4.49*s);c.lineTo(x+3*s,mid-4.49*s);
    c.lineTo(x+dx-2*s,mid-4.49*s);c.lineTo(x+dx-5*s,mid+4.49*s);c.closePath();
    c.fillStyle=on?dye:'#55636f';c.fill();
    if(on){
       c.lineWidth=full?1.667:1;
       c.strokeStyle=full?'#fff5b7':'#fff2e492';c.stroke();
    }
 }
 if(i===2&&q.stars&&lit){
    c.fillStyle='#fffadd';c.fillRect(left+size+5*s,mid+6*s,(span-size-10*s)*sat(1-q.stars.age/q.stars.life),1.5*s);
 }
 c.restore();
 if(worn)crewStampRow(q,u,cx+span*.5+4.5*s,ty);
}
function crewTrainingHint(q,step,touch){
 const who=q.playlist.player,a=crewLead(q);
 if(q.playlist.foldsmith)return crewFoldTutor(q,a,step,touch);
 if(who==null||!step)return '';
 const hand=padUI?'D-pad':touch?'Portrait':'Z';
 const k=padUI?crewPrompts:touch?crewNames:crewLetters;
 const lead=crewRole(a)===who;
 if(!lead&&step.key!=='relay'){
    const target=q.heroes[who%4];
    const key=who%4===a.slot?hand:padUI?['↑','→','↓','←'][who%4]:touch?crewBio(target).name:1+who%4;
    return key+'  ·  Call '+CREW_ROSTER[who].name;
 }
 switch(step.key){
    case 'punch':return 'Hold '+k.cut+' near a post';
    case 'pressure':
       if(a.action?.key==='skill'||a.action?.key==='heavy')return 'Let the steam hit a post';
       if(a.pips<6)return 'Hold '+k.cut+' to fill Heat';
       if(q.queue.some(v=>v.after&&v.key===CREW_KEY.skill)&&!a.skill)return 'Flashpoint next';
       return a.skill?k.heavy+'  ·  Hold and release':k.skill+'  ·  Flashpoint';
    case 'ignite':return q.assist?hand+'  ·  Hand off now':k.cut+' then '+hand+' on contact';
    case 'pole':return k.skill+'  ·  Vault near a post';
    case 'skylark':return a.ground?k.jump+' then '+k.cut:'Hold '+k.cut+' in midair';
    case 'dive':return a.ground?k.jump+' then '+k.heavy:k.heavy+'  ·  Plunge now';
    case 'chart':return k.skill+'  ·  Little Bear';
    case 'relay':return lead?hand+'  ·  Call Miri':'Hold '+k.cut+' near a post';
    case 'parallax':return q.stars?k.heavy+'  ·  Parallax':k.skill+'  ·  Restore the stars';
    case 'brace':return 'Hold '+k.heavy+' towards the archer';
    case 'reflect':return k.skill+' just before the hit';
    case 'answer':return a.pips?k.heavy+' close to the archer':k.skill+' to store a note';
 }
 return '';
}
function crewDrawHUD(d,q,u){
 const {w,h,x,y,compact,portrait,c,scale:s,cut,time,touch}=u;
 if(q.alba?.mode==='lift'){crewAlbaCatchHUD(d,q,u);return;}
 if(q.pleat?.active&&crewPleatCutHUD(d,q,u))return;
 if(q.pleat?.arrival){crewPleatCaption(d,q,u);return;}
 if(q.thread){crewThreadHUD(d,q,u);return;}
 if(q.plane){crewFlightHUD(d,q,u);return;}
 if(d.entrance){crewGuardianTitle(u,d.entrance);return;}
 if(q.archive?.line&&cut>.93){crewArchiveCaption(q,u);return;}
 const a=crewLead(q),cast=crewBio(a),o=q.port?q.port.boss:q.carbon?q.carbon.boss:q.foes.find(b=>b.boss&&b.hp>0&&!b.asleep);
 const hide=cut>.93;
 const info=q.playlist;
 if(!hide){
    c.save();c.globalAlpha=1-cut;
    const margin=compact?15:26*s;
    const slim=w<=590;
    const title=info.type==='page'?'LETTER '+crewIndex(info.id):info.type==='lab'?'PRACTICE':info.type==='daily'?'DAILY CROSSING':'MIDNIGHT WATCH';
    const top=margin+(slim?6:1);
    const label=q.lab?info.title:info.waves?.length===1?'Final battle':'Wave '+(1+q.wave)+(info.waves?' / '+info.waves.length:'');
    if(q.vigil)crewVigilHUD(d,q,u,margin,top);
    else if(d.crane)crewAlbaHUD(d,q,u,margin,top);
    else if(q.hart)crewHartHUD(d,q,u,margin,top);
    else if(q.foldTrial)crewFoldHUD(d,q,u,margin,top);
    else if(q.carbon)crewCarbonHUD(d,q,u,margin,top,o);
    else if(q.pleat)crewPleatHUD(d,q,u,margin,top);
    else if(q.port)crewMapOverlay(d,q,u,margin,top,o);
    else{
    crewLabel(c,title,margin,top,Math.max(10,11.43*s),crewHUDGold,'left','Body');
    crewLabel(c,label,margin,top+23*s,Math.max(14,19.36*s),crewHUDPaper,'left','Deck',600,1.097,w*.39);
    if(q.lesson)crewTrainingHUD(d,q,u,margin,top);
    else if(!compact)crewLabel(c,crewTime(q.real,true),margin,top+46*s,13.73*s,crewHUDPaper,'left');
    }
    if(o&&!q.hart&&!q.alba){
       const mid=slim||touch&&w<893?73:top+6;
       const length=Math.min(touch&&w<370?w-135:Infinity,w*(slim?.675:touch&&w<800?.357:.401),469*s),left=x-length/2;
       const pos=mid+19*s;
       const rage=o.second?'  ·  II':'  ·  I';
       const danger=o.plan&&o.phase==='wind',k=o.open?o.open/(q.port?[181,127,98][q.level]:268):o.fracture/o.poise;
       const body=CREW_FOES[o.kind];
       const title=o.name||(o.statue?body.name:body.name+rage);
       crewLabel(c,title,x,mid,Math.max(15,22*s),crewHUDPaper,'center','Deck',600);
       crewGauge(c,left,pos,length,9.87*s,o.hp/o.max,o.second?'#ff5932':'#de4332','#391626d9',true);
       if(o.shield)crewGauge(c,left,pos-4.11*s,length,5*s,o.shield/(o.max*.076),'#a7defb');
       crewGauge(c,left+length*.052,pos+11*s,length*.896,4.66*s,k,o.open?'#fff5c9':'#ffbd46');
       if(o.coat>=0)crewLozenge(c,left-12*s,pos+4*s,6*s,10*s,crewColorHex(crewDyeFor(o.coat)));
       if(o.open||danger||o.angry){
          const wind=o.angry?(o.archiveGuard?'The missing minute':q.port?'Second seal':q.carbon?'Broadside':'The lost fleet'):o.open?'Guard broken':o.plan.name+(o.plan.low?'  ·  Jump':'');
          crewLabel(c,wind,x,pos+29*s,13.7*s,o.open?crewHUDGold:crewHUDPaper);
          if(danger){
             const span=Math.min(length*.44,116*s),f=sat(o.plan.age/o.plan.wind);
             crewGauge(c,x-span/2,pos+40*s,span,4.87*s,f,o.plan.locked?'#ffdf73':'#f26947');
          }
       }
       if(o.writ)crewWritHUD(q,u,o,pos);
    }
    const base=slim?h-(touch?25:36):touch?h-22*s:h-27*s;
    const dim=d.overlay;
    if(dim.sizeW!==w||dim.sizeH!==h||dim.sizeHand!==dim.hand){
       dim.sizeHand=dim.hand;dim.sizeW=w;dim.sizeH=h;
       const right=$('crActions').getBoundingClientRect().left;
       if(!right)dim.sizeW=0;
       dim.available=(right||w*(touch?.68:.74))-(touch?12:18)*s;
       dim.notes=$('crSub').getBoundingClientRect().right+12*s;
    }
    const preferred=Math.min(slim?w*.78:touch?w*.282:w*.381,424*s);
    const pwidth=slim?preferred:Math.max(121*s,Math.min(preferred,dim.available-dim.notes-12));
    const cx=slim?x:clamp(x,dim.notes+pwidth*.5,dim.available-pwidth*.5);
    const left=cx-pwidth*.5,bar=base-8*s;
    const fill=a.hp/a.max;
    const marked=q.signs;
    crewGauge(c,left,bar,pwidth,12.46*s,fill,fill<.22?'#ff6651':'#61dca6','#112838e9',true);
    crewGauge(c,left+4*s,bar+13*s,pwidth-8*s,4.711*s,q.vigor/100,'#ffcd62');
    if(q.ward>0)crewGauge(c,left,bar-5*s,pwidth,5.27*s,q.ward/810,'#ffb84b');
    const ty=bar-(q.ward>0?17:14.7)*s;
    crewLabel(c,cast.name,left,ty,17.58*s,crewHUDPaper,'left','Deck',600);
    crewLabel(c,a.hp+' / '+a.max,left+pwidth,ty,13.58*s,crewHUDPaper,'right');
    if(pwidth>187*s)for(let i=0;i<4;i++){
       const x=cx+(i-1.5)*17*s;
       const fill=marked&1<<i;
       if(q.duetMask&1<<i)crewLozenge(c,x,ty,7.411*s,10.52*s,'#372a0394','#ffea72');
       crewLozenge(c,x,ty,4.961*s,7.358*s,fill?crewColorHex(crewDyeFor(i)):'#102433c4',fill?'#ffecad':'#e6d5b08c');
    }
    // In a thin window even a physical controller uses the raised
    // action cluster. Give all the auxiliary meters its left bank.
    const bank=slim?w*.268:cx,allow=slim?w*.457:pwidth;
    if(crewPartner(a)||crewRole(a)===8)crewResourceBar(q,u,a,bank,ty,allow);
    else if(q.port||q.carbon)crewStampRow(q,u,bank,ty);
    if(q.beasts?.length||q.ninth&&crewNinthOpen(q.ninth)){
       const high=crewRole(a)===8||crewPartner(a)||(q.port||q.carbon)?.log?.worn;
       crewBeastGauge(d,q,u,bank,ty-(high?52:26)*s,
          slim?allow:Math.min(w*.83,Math.max(pwidth,195*s)));
    }
    if((q.book?.pleat?.wing||q.glider)&&!q.ninth)crewGliderGauge(q,u,a,margin,slim,o);
    if(q.combo>1){
       const hi=q.combo>12,l=q.comboClock;
       const tx=margin+2,ey=(slim?o?149:101:compact?q.lab?104:92:(q.lab?155:133)*s)+(q.lesson?.id>=6&&compact?20:0);
       const sz=hi?42:34;
       c.globalAlpha*=ss(0,58,l);
       crewLabel(c,String(q.combo),tx,ey,sz*s,hi?crewHUDGold:crewHUDPaper,'left','Deck',600);
       const w=c.measureText(String(q.combo)).width;
       crewLabel(c,'HITS',tx+w+6*s,ey+4*s,11.886*s,crewHUDPaper,'left');
       crewGauge(c,tx,ey+27*s,69*s,4*s,l/367,'#ffdf97');
    }
    c.restore();
    if(a.action?.key==='draw'&&!d.retake?.hold){
       const t=a.action.age,n=crewDrawTime(a),prime=t>=n&&t<=n+32;
       const r=29*s,py=y-39*s,back=t>n+32;
       c.save();c.translate(x,py);
       c.lineWidth=4.013*s;
       c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle='#152030bd';c.stroke();
       const t1=prime?(n+32-t)/32:sat(t/n);
       c.beginPath();c.arc(0,0,r,-1.571,TAU*t1-1.571);
       c.strokeStyle=prime?'#ffe777':back?'#ffeebb87':crewColorHex(cast.bright);c.stroke();
       crewLozenge(c,0,0,(prime?8:5)*s,(prime?13:7)*s,prime?'#ffc734':'#d892592d');
       crewLabel(c,prime?'Release':cast.heavy,0,-r-16*s,17.86*s,prime?'#ffe066':'#ffe8bd');
       c.restore();
    }
 }
 const gift=d.overlay.gift;
 if(gift&&d.book.cinema){
    const cer=gift.type==='chorus',skill=gift.type==='skill',end=gift.focus||53,
       t=q.t-gift.t,hero=crewCharacter(gift.role??gift.slot);
    if(t<=end+16&&(!skill||!u.compact&&!q.lab)){
       const full=!skill,word=cer?(gift.eight?'Eightfold':'Four Signatures'):skill?hero.skill:hero.burst;
       const pos=gift.eight?h*(portrait?.938:.876):touch&&w<591?Math.min(h*.514,h-286):full?h*(u.compact?.777:.799):h*.714;
       const opacity=ss(0,8,t)*ss(end+16,end-3,t);
       c.save();c.globalAlpha=opacity;
       if(full&&(!gift.eight||!portrait))crewLabel(c,cer?'THE DROWNED PRESS':hero.name.toUpperCase(),x,pos-29*s,13.68*s,crewColorHex(hero.bright));
       crewLabel(c,word,x,pos,(full?37:20)*s,full?crewHUDPaper:crewColorHex(hero.bright),'center','Deck',600,.913,w*.801);
       c.restore();
    }
 }
}

function crewTrainingHUD(d,q,u,margin,top){
 const {c,w,h,compact,scale:s,cut,x}=u;
 const l=q.lesson,step=crewLessonNext(q),tip=d.overlay.timing,slim=w<=590;
 const room=slim?w*.47:w*.257;
 for(let n=0;n<3;n++){
    const won=l.flags&1<<n;
    crewLozenge(c,margin+5*s+n*16*s,top+45*s,4*s,5.333*s,won?'#ffcf65':'#112230aa');
 }
 if(!slim||!q.foes.some(o=>o.boss)){
    const message=step?step.title+(step.total>1&&step.key!=='gathered'?'  '+step.value+'/'+step.total:''):'Room mastered';
    crewLabel(c,message,margin,top+66*s,Math.max(11.6,14*s),crewHUDGold,'left','Body',700,1.21,room);
    const hint=crewTrainingHint(q,step,u.touch);
    if(hint)crewLabel(c,hint,margin,top+86*s,Math.max(11,13.51*s),crewHUDPaper,'left','Body',600,1.19,room);
 }else{
    const label=step?String(step.j+1)+' / 3':'Done';
    crewLabel(c,label,margin+58*s,top+45*s,12,crewHUDGold,'left');
 }
 if(tip&&q.real-tip.at<225&&cut<.34){
    c.save();
    c.globalAlpha*=ss(225,158,q.real-tip.at);
    crewLabel(c,tip.label,x,h*(slim?.251:compact?.238:.199),Math.max(13,18.12*s),
       tip.good?'#fff1bd':'#ffc5b3','center','Body',700,1.17,w*.59);
    c.restore();
 }
}

function crewGuardianTitle(u,cut){
 const {c,x,w,h,scale:s}=u;
 const {o,age,span}=cut,t=age/span;
 const boss=CREW_FOES[o.kind];
 const y=h*.76+14*ss(.367,0,t);
 const high=ss(0,.19,t)*ss(1,.827,t);
 c.save();c.globalAlpha=high;
 const fade=c.createLinearGradient(0,h*.46,0,h*.94);
 fade.addColorStop(0,'#0a172c00');fade.addColorStop(.61,'#09162a90');fade.addColorStop(1,'#051629ea');
 c.fillStyle=fade;c.fillRect(0,h*.46,w,h*.54);
 const cap=Math.min(w*.179,145*s)*ss(.09,.56,t);
 for(const d of [-1,1]){
    c.beginPath();c.moveTo(x+14*d,y-49*s);c.lineTo(x+cap*d,y-49*s);
    c.lineWidth=1.19;c.strokeStyle='#ffe1ae';c.stroke();
 }
 crewLozenge(c,x,y-49*s,5.33*s,8.01*s,'#ffdc85','#ffd891');
 crewLabel(c,boss.name,x,y,55*s,crewHUDPaper,'center','Deck',600,.72,w*.85);
 crewLabel(c,boss.title.toUpperCase(),x,y+39*s,Math.max(11.4,14*s),crewHUDGold,'center','Body',700,1,w*.78);
 c.restore();
}
