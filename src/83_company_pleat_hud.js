function crewPleatPrompt(q){
 const cue=crewPleatStatus(q);
 if(cue?.key==='help'&&touchUI&&!padUI)cue.label='To compass';
 return cue;
}
function crewPleatTell(d,q,e){
 const live=text=>crewLiveWords(d,text);
 switch(e.type){
    case 'skyExit':return e.reason==='pleat';
    case 'pleatRoute':live(e.on?'Heading to Pleat. Fly above the compass to land.':'Resuming the crossing.');break;
    case 'townApproach':live('Pleat, the folding harbour');break;
    case 'townArrive':live(q.book.pleat.lit===15?'Welcome back to Pleat. Ring the bell at the compass.':'Light the four lamps. Start on any street.');break;
    case 'townLeave':live('Leaving Pleat for '+CREW_SOUND_SHORES[+e.city]);break;
    case 'townHome':live('Back at the compass');break;
    case 'hinge':live(CREW_PLEAT_WARDS[e.side].name+'. Jump on the moving street.');break;
    case 'harbourPearl':{
       const message='Pearl  '+e.count+' / 4     ·     '+CREW_PLEAT_WHISPERS[e.i];
       live(message);break;
    }
    case 'littleLetter':{
       const letter=CREW_PLEAT_LETTERS[e.i];
       live(letter.name+'. '+letter.ask+' '+letter.hint);break;
    }
    case 'littleLight':live(CREW_PLEAT_WARDS[e.i].name+' lamp lit');break;
    case 'littleMiss':live(q.pleat?.active?.reason);break;
    case 'callHome':live('The Last Mooring. Break eight clasps, or spring up and cut the ropes on gold.');break;
    case 'cordPair':live('Pair '+(e.i+1)+' of four.');break;
    case 'springBack':live('Springfold ready.');break;
    case 'wingGold':live('Cut now.');break;
    case 'cordBreak':live(e.broken+' of eight cables cut.');break;
    case 'cordGift':live(['Travel and skills renewed.','Shield raised.','Fallen couriers revived.'][e.i]);break;
    case 'tideMiss':live('Still tied. '+q.pleat?.active?.reason+' Try again.');break;
    case 'lampsFree':live('Lumi is free. Springfold learned. '+(e.secret?'A full return protects you.':'Look under the folded streets.'));break;
    case 'lampsReply':live('Four pearls. A fifth light.');break;
    case 'windWatch':live('Walk to an empty clock. Eight seconds.');break;
    case 'rewindSteps':live(e.how==='copy'?'Shadow saved':e.how==='next'?'Three hands this time':'Try the walk again');break;
    case 'wharfCrew':live('Red Wharf. Crew '+(e.i+1)+' of three.');break;
    case 'wharfHook':live('A hook is on the rope. Break its guard or pull on gold.');break;
    case 'wharfGold':live('Pull now');break;
    case 'wharfPull':live(e.kind==='miss'?'Rope cut. '+e.held+' left.':'Rope safe.');break;
    case 'shedShell':live('Garnet has shed its guard. Watch for the low claws.');break;
    case 'gardenNote':live(CREW_PLEAT_BLOOMS[e.i].dir);break;
    case 'gardenStep':live('Your turn. Walk over the flowers.');break;
    case 'gardenHush':live('Listen once more.');break;
    case 'kiteHook':live('Steer left and right to catch six ribbons.');break;
    case 'paperLeap':live(e.gold?'Golden launch. Jump again to glide.':'Jump again to glide.');break;
    default:return false;
 }
 return true;
}
function crewPleatCaption(d,q,u){
 const {x,h,w,c,scale:s,touch}=u,v=q.pleat.arrival;
 const t=v.age/v.span;
 const page=ss(.011,.186,t)*ss(.981,.672,t);
 c.save();
 c.globalAlpha=page;
 const y=h*.259;
 crewLabel(c,'STARLING   SOUND',x,y-39*s,Math.max(12,14.12*s),crewHUDGold,'center','Body',680,2.4);
 crewLabel(c,'Pleat',x,y+7*s,Math.min(w*.17,68.4*s),crewHUDPaper,'center','Deck',600,2.3);
 crewLabel(c,'The folding harbour',x,y+58*s,Math.max(15,21*s),crewHUDPaper,'center','Deck',550,1.46);
 c.globalAlpha=ss(.05,.244,t)*ss(.903,.717,t);
 crewLabel(c,(padUI?'A':touch?'Tap':'Space')+'   ·   Skip',w-24*s,h-24*s,Math.max(12,13.41*s),crewHUDPaper,'right');
 c.restore();
}
function crewPleatMeter(u,q,b,rider){
 const {c,x,w,h,scale:s,touch}=u;
 const t=b.move.age/CREW_PLEAT.duration,px=Math.max(.854,s);
 const bright=Math.abs(t-.5)<.17,gold='#ffcb59';
 const arm=Math.min(w*.255,119*px);
 const key=touch?'Jump':(padUI?'A':'Space')+'    Jump';
 const label=rider?bright?key+' now':key+' on gold':'Step onto the moving street';
 const y=Math.min(h*.321,Math.max(touch?113:89,h*.163));
 c.save();c.translate(x,y);
 const wash=c.createLinearGradient(-arm-36,0,arm+36,0);
 for(const [at,ink] of [[0,'#0a1c3400'],[.091,'#0a1c34db'],[.5,'#0b1c32f7'],[.909,'#0a1c34db'],[1,'#0a1c3400']])wash.addColorStop(at,ink);
 c.fillStyle=wash;c.fillRect(-arm-36,-26*px,arm*2+72,52*px);
 crewLabel(c,label,0,-8*px,14.56*px,rider&&bright?gold:crewHUDPaper,'center','Body',700,.5,arm*2+15);
 c.fillStyle='#5a8795';c.fillRect(-arm,9*px,2*arm,4*px);
 c.fillStyle=bright&&rider?'#fff3a6':gold;c.fillRect(-arm*.34,7*px,arm*.68,8*px);
 crewLozenge(c,(t*2-1)*arm,11*px,5.61*px,9.58*px,'#fffdf5','#12253c');
 c.restore();
}
function crewPleatPointer(u,d,q,b,pearl=false){
 const goal=pearl?crewPleatPearl(b):b?b.stand:CREW_PLEAT;
 const dist=crewGap(crewLead(q),goal);
 if(dist<4)return;
 const color=pearl?'#c4ffff':b?crewColorHex(b.trim):crewHUDGold;
 const a=crewAirBearing(u,d.view.cam,{x:goal.x,z:goal.z,y:goal.y+(pearl?.51:4.16)});
 const caption=Math.round(dist)+' m';
 if(!a.front){crewAirPointer(u,a,color,caption);return;}
 const {c,scale:s}=u;
 c.save();
 c.translate(a.x,a.y);
 crewLozenge(c,0,0,6.35*s,8.51*s,color,'#102137');
 crewLozenge(c,0,0,2.72*s,3.77*s,'#132b39',color);
 crewLabel(c,caption,0,-20*s,Math.max(12,14.17*s),crewHUDPaper,'center','Body',680,1.43);
 c.restore();
}
function crewPleatWhisper(u,q,x,y){
 const {c,w,h,touch,scale:s}=u,g=q.pleat.pearl;
 if(!g||q.t-g.at>=591)return;
 const t=q.t-g.at,px=clamp(s,.828,1.217),small=w<714,short=h<476;
 const width=Math.min((small?.686:touch?.468:.512)*w,477*px);
 const cx=small&&w<508?w*.419:x;
 const size=Math.max(12,px*(small?14.16:16.87)),lines=crewPleatLine(c,CREW_PLEAT_WHISPERS[g.i],width,size);
 const rh=size*1.176;
 const cy=short?Math.min(y+22,h*.213):Math.max(y+34,Math.min(127*px,h*.178));
 const wash=c.createLinearGradient(cx-width*.623,0,cx+width*.623,0);
 for(const [p,v] of [[0,'#08193200'],[.09,'#0e1c2ed1'],[.5,'#0e2338ee'],[.91,'#0e1c2ed1'],[1,'#08193200']])wash.addColorStop(p,v);
 c.save();
 c.globalAlpha=ss(0,18,t)*ss(591,507,t);
 c.fillStyle=wash;c.fillRect(cx-width*.623,cy-rh*1.017,width*1.246,(lines.length+1.834)*rh);
 const b=q.field.pleat.wards[g.i];
 crewLabel(c,'PEARL   '+crewCount(q.book.pleat.pearls)+'  /  4     ·     '+b.name,cx,cy,rh*.757,crewColorHex(b.trim),'center','Body',650,1.266,width);
 for(const [j,line] of lines.entries())crewLabel(c,line,cx,cy+rh*(1.16+j),size,crewHUDPaper,'center','Body',550,1.333,width);
 c.restore();
}
function crewPleatHUD(d,q,u,margin,top){
 if(q.pleat.active?.i===4)return crewLumiBattleHUD(d,q,u,margin,top);
 if(q.pleat.active?.i===1)return crewWharfHUD(d,q,u,margin,top);
 const {c,x,w,h,touch,scale:s,compact}=u;
 const a=crewLead(q),l=q.book.pleat,wards=q.field.pleat.wards;
 const b=crewPleatSide(q),at=crewPleatLocal(b,a);
 const on=q.field.solids[a.deck]?.hinge!=null&&a.ground;
 const key=padUI?'View':touch?'Chart':'M';
 const small=w<612,px=Math.max(s,.882);
 const pearl=l.pin>=5?wards[l.pin-5]:null;
 const title=wards[l.pin]?.name||'the compass';
 const loc=at.r<=20.1?'Pleat':at.r>b.r-18?b.name:b.name+'   /   Street';
 const span=small?w*.446:w*.333;
 crewLabel(c,loc,margin,top+3,Math.max(17,(small?18:23.77)*s),crewHUDPaper,'left','Deck',630,1.49,span);
 const y=top+25*px;
 for(const i of [0,1,2,3]){
    const col=crewColorHex(wards[i].trim);
    crewLozenge(c,margin+(4+i*14)*px,y,4.412*px,6.38*px,l.lit&1<<i?col:'#102139',col);
 }
 crewLabel(c,key+(touch?'':'   Chart'),margin+62*px,y,Math.max(11,12.98*s),crewHUDPaper,'left','Body',600,1.37);
 const jump=padUI?'A':touch?'Jump':'Space';
 const focus=l.pin>=0?l.pin:l.lit===15?4:b.i;
 if((l.pin>=0||l.lit===15)&&(!q.pleat.pearl||q.t-q.pleat.pearl.at>145))crewPleatPointer(u,d,q,pearl||wards[focus],!!pearl);
 const move=b.move?b:wards.find(v=>v.move);
 const whisper=q.pleat.pearl&&q.t-q.pleat.pearl.at<591;
 if(move&&!q.pleat.vault&&(!pearl||move.i!==pearl.i))crewPleatMeter(u,q,move,on);
 else if(q.pleat.vault){
    const boosted=q.pleat.vault.gold;
    crewLabel(c,(boosted?'Golden fold    ·    ':'')+jump+'   Glide',x,Math.min(h*.316,h*.119+42*px),16.2*px,
       boosted?crewHUDGold:crewHUDPaper,'center','Body',650,1.336,w*.64);
 }else if(whisper)crewPleatWhisper(u,q,x,y);
 else{
    const text=pearl?
       pearl.goal?'Swim beneath the first fold':a.swim?'Return to the compass to fold the street':
       at.r<14||b!==pearl?'Follow the mark to '+pearl.name:'Fold this street to find a pearl':
       at.r<20.1?l.pin>=0&&l.pin<4?'Follow the mark to '+title:l.lit===15?
          l.pearls===15&&!l.reply?'Bring Lumi the pearls':l.clear?'Lumi is free':'Ring the bell':'Light the four lamps   ·   Choose a street':
       a.swim&&b.goal&&!(l.pearls&1<<b.i)?'Look under the first fold':on?'Jump as the street folds':
       l.lit&~l.gliders&1<<b.i?(crewGliderNear(q)===b.i?'Glider workshop':'Collect '+CREW_GLIDERS[b.i+1].name+'   ·   Striped stall'):l.lit&1<<b.i?'Lamp lit':b.title;
    const mid=small||touch&&w<911;
    const left=mid?margin:x,ty=mid?top+47*px:top+12*px;
    crewLabel(c,text,left,ty,mid?12.77*px:16.927*px,crewHUDGold,mid?'left':'center','Body',680,1.01,mid?w*.71:w*.453);
 }
}
