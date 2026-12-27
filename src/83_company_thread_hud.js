/* The two ends of the HUD use fixed colours even when a courier
   changes hands. Gold always follows P1, mint always follows P2. */
const CREW_LOOM_INK=['#ffda85','#8bf6e8'];
function crewThreadPromptKey(d,q,i,name,touch){
 const pad=q.thread.person?(d.dual?.indices[i]??-1)>=0:padUI;
 if(pad)return crewPrompts[name];
 if(!i&&touch)return {cut:'Attack',heavy:'Heavy',use:'Stitch',jump:'Jump',evade:'Dodge',skill:'Skill',burst:'Burst'}[name];
 return i?{cut:'N',heavy:'M',use:'Enter',jump:'R Shift',evade:'/',skill:',',burst:'.'}[name]:crewLetters[name];
}
function crewThreadCue(d,q,u){
 const t=q.thread,o=crewThreadTarget(q),b=t.bird,w=t.waves;
 const key=(i,name)=>crewThreadPromptKey(d,q,i,name,u.touch);
 const pair=name=>key(0,name)+(t.person?' + '+key(1,name):'');
 const hot='#ffb5a0',lit='#acf6d8',gold=crewHUDGold;
 const down=t.down.findIndex(Boolean);
 if(down>=0){
    const who=crewBio(crewThreadPlayer(q,down)).name;
    return [t.help[down]?'Lifting '+who:'Stand close to revive '+who,lit,t.help[down]/83];
 }
 if(t.unpick)return ['Come together to mend the thread',hot,1-t.unpick/387];
 if(t.person&&!t.cross){
    for(const i of [0,1])if(q.t>0&&t.ask[i]>=q.t&&t.ask[1-i]<q.t)
       return ['P'+(2-i)+'   ·   '+key(1-i,'use')+' to join',CREW_LOOM_INK[1-i],(t.ask[i]-q.t)/108];
 }
 if(w)for(const a of w){
    if(q.t<a.at||q.t>a.hitAt+a.span||a.hit===3)continue;
    if(a.kind==='pin'&&q.t<a.hitAt)return ['Move out of the red circles',hot];
    if(a.kind==='pin')continue;
    const first=crewStormETA(q,a,crewThreadPlayer(q,0));
    const second=t.person?crewStormETA(q,a,crewThreadPlayer(q,1)):Infinity;
    const soon=value=>value>=-3&&value<54;
    if(soon(first)||soon(second)){
       const press=soon(first)&&soon(second)?pair('jump'):key(soon(first)?0:1,'jump');
       return [press+'   ·   '+(a.back?'Jump the return':'Jump the wave'),hot,1-Math.min(soon(first)?first:Infinity,soon(second)?second:Infinity)/54];
    }
    if(a.back&&Math.min(first,second)>54&&Math.min(first,second)<115)return ['The wave is coming back',hot];
 }
 if(t.cross)return ['Cross-stitch',gold];
 if(b?.plan&&b.phase==='wind'){
    const jump=b.plan.low&&b.plan.form!=='beak';
    return [b.plan.name+'   ·   '+(jump?'Jump':'Dodge'),hot,b.plan.age/b.plan.wind];
 }
 if(b?.sail){
    const f=b.sail;
    return [f.entrance?'The Tailorbird':b.spool.left===3?'The second wing':'Watch where it lands',gold,(q.t-f.at)/f.span];
 }
 const exposed=t.wardens.find(h=>h.hp>0&&h.spool.unbound);
 if(exposed){
    const s=exposed.spool;
    return ['Strike now   ·   '+(s.winch/120).toFixed(1)+' s',lit,s.winch/s.lockSpan];
 }
 if(!o)return [t.lifted<8?'Head for the two windlasses':'Look up',gold];
 if(crewThreadReady(t)){
    if(!t.pass)return [pair('use')+'   ·   Cross-stitch',gold];
    return ['Stand on opposite sides',lit];
 }
 if(!t.lifted){
    if(!t.spark[0]&&!t.spark[1])return ['Hold '+pair('cut')+' to light the thread',gold];
    if(!t.spark[0]||t.person){
       const i=+!!t.spark[0];
       return [(t.person?'P'+(i+1)+'   ·   ':'')+'Hold '+key(i,'cut')+' to strike',CREW_LOOM_INK[i]];
    }
    return ['Keep striking together',gold];
 }
 if(o.spool&&(crewGap(crewThreadPlayer(q,0),o)>o.r+8||crewGap(crewThreadPlayer(q,1),o)>o.r+8)){
    if(!t.pass)return [pair('use')+'   ·   Vault to the knot',gold];
    return [o.boss?'Close in on the bird':'Head for a windlass',gold];
 }
 if(t.rung>125)return ['Thread cooling',crewHUDPaper];
 if(!t.spark[0]&&!t.spark[1])return ['Hold '+pair('cut')+' to light both ends',gold];
 const i=+!!t.spark[0];
 return [i&&!t.person?'Bring the knot between you':'P'+(i+1)+'   ·   Hold '+key(i,'cut')+' to strike',CREW_LOOM_INK[i]];
}
function crewThreadTell(d,q,e){
 if(e.type==='tow'){crewSay(d,'Kite Relay   ·   Land for a shockwave',1.91,6);return true;}
 if(e.type==='kitefall'){
    if(e.hits)crewSay(d,'Kitefall   ·   '+e.hits+(e.hits===1?' hit':' hits'),1.24,6);
    return true;
 }
 if(!q.thread)return false;
 let title,urgent=false,quiet=false;
 switch(e.type){
    case 'inStep':title='In step  ·  Cross-stitch restored';urgent=true;break;
    case 'doused':title=(e.side?q.thread.person?'P2':'Ally':'P1')+' lost a spark';break;
    case 'lit':title=(e.side?q.thread.person?'P2':'Ally':'P1')+' lit the thread';quiet=true;break;
    case 'threadCut':title=e.perfect?'Perfect cut':'Thread cut';quiet=!e.perfect;break;
    case 'unbound':title='Knot open. Strike now.';quiet=true;break;
    case 'kites':title=e.count+' of 20 airborne';urgent=true;break;
    case 'windlass':title='Free both windlasses';urgent=true;break;
    case 'crossStitch':title='Cross-stitch';quiet=true;break;
    case 'tailor':title='Six knots in the Tailorbird’s wings';urgent=true;break;
    case 'frayThread':title='Thread snapped';urgent=true;break;
    case 'mended':title='Mended';break;
    case 'catchShears':title='Caught the shears';break;
    case 'wakeRing':title=e.back?'Jump the returning wave':'Jump the wave';quiet=true;break;
    case 'down':title='Stand by your partner';quiet=true;break;
    case 'revive':title='Back on your feet';break;
    case 'wave':case 'second':return true;
    default:return false;
 }
 if(!quiet)crewSay(d,title,urgent?1.49:1.07,urgent?6:3);
 crewLiveWords(d,title);
 return true;
}

function crewThreadGauges(d,q,u){
 const {w,h,c,scale:s,compact,touch}=u,t=q.thread;
 // Keep both health bars in sight at the foot of the frame. The
 // second pilot has their own skill and burst clocks on one screen.
 const margin=compact?12:26*s;
 const stacked=w<636||touch&&w<808||h<456;
 const gap=(stacked?17:28)*s;
 const room=stacked?w:touch?w-242:w-Math.min(402,338*s);
 const width=Math.min((room-2*margin-gap)/2,224*s);
 const base=h-(stacked?21:54*s);
 const start=stacked?(w-2*width-gap)*.5:margin;
 for(let i=0;i<2;i++){
    const h=crewThreadPlayer(q,i),meta=crewBio(h),left=start+i*(width+gap),hp=h.hp/h.max;
    const ink=CREW_LOOM_INK[i],pad=crewThreadPromptKey(d,q,i,'use',touch)==='LS';
    const name=i?t.person?'P2':'ALLY':'P1';
    const g=t.down[i]?t.help[i]/83:hp;
    const vignette=c.createLinearGradient(0,base-28*s,0,base+26*s);
    vignette.addColorStop(0,'#09172d00');vignette.addColorStop(.5,'#09172d86');vignette.addColorStop(1,'#09172d00');
    c.fillStyle=vignette;c.fillRect(left-7*s,base-28*s,width+14*s,61*s);
    const titleY=base-11*s;
    crewLabel(c,name,left,titleY,13.4*s,ink,'left');
    const offset=(name==='ALLY'?39:25)*s;
    crewLabel(c,meta.name,left+offset,titleY-1,19.4*s,crewHUDPaper,'left','Deck',600,1,width*.39);
    const readout=t.down[i]?'Down':Math.ceil(h.hp)+'';
    crewLabel(c,readout,left+width,titleY,14.5*s,hp<.26?crewHUDRed:crewHUDPaper,'right');
    crewGauge(c,left,base,width,10.66*s,g,t.down[i]?ink:hp<.25?'#ff775a':ink,'#112036ed',true);
    crewGauge(c,left+2*s,base+11*s,width-4*s,5.01*s,(i?t.other:q).vigor/100,'#ffe7a9');
    if(stacked)continue;
    const cd=h.reprise?0:h.skill,ready=h.energy>=100&&!h.burstWait;
    const h1=pad?'RT':i?',':'E',h2=pad?'RB':i?'.':'Q';
    const a=pad?h1:i?t.person?'[ , ] Skill':'Skill':touch?'Skill':'E';
    const b=pad?h2:i?t.person?'[ . ] Burst':'Burst':touch?'Burst':'Q';
    const adj=base+29*s;
    crewLabel(c,a+'  '+(cd?Math.ceil(cd/120)+'s':'ready'),left,adj,12.52*s,!cd?ink:crewHUDPaper,'left','Body',700,1,.49*width);
    crewLabel(c,b+'  '+(ready?'ready':Math.floor(h.energy)+'%'),left+width,adj,12.52*s,ready?ink:crewHUDPaper,'right','Body',700,1,.48*width);
    if(t.person&&!touch&&width>158*s&&u.h>498&&d.book.cues!==false){
       const glint=pad?'X  Attack     Y  Heavy     B  Dodge':i?'N  Attack     M  Heavy     /  Dodge':'J  Attack     K  Heavy     ⇧  Dodge';
       crewLabel(c,glint,left,base-38*s,12.24*s,ink,'left','Body',700,1,width);
    }
 }
}
function crewThreadTitle(q,u){
 const {w,c,x,scale:s,compact}=u,t=q.thread;
 const margin=compact?13:26*s,y=margin+5*s;
 const tiny=w<561;
 if(!tiny)crewLabel(c,'THE RED THREAD',margin,y,13.49*s,crewHUDGold,'left');
 const countY=tiny?y+4:y+24*s;
 crewLozenge(c,margin+7*s,countY,7.43*s,11.03*s,'#ee452f','#ffefc0');
 crewLabel(c,t.lifted+' / 20 kites',margin+22*s,countY,21.74*s,crewHUDPaper,'left','Deck',600);
 if(!tiny&&!compact)crewLabel(c,crewTime(q.real,true),margin,countY+24*s,13.72*s,crewHUDPaper,'left');
 const b=t.bird;
 if(!b||!b.hp)return;
 const width=Math.min(452*s,tiny?w*.38:w*.46),left=x-width*.5;
 const title=tiny?'Tailorbird':b.second?'Tailorbird   ·   Second wing':'Tailorbird   ·   First wing';
 crewLabel(c,title,x,y+3*s,20.7*s,crewHUDPaper,'center','Deck',600,1,width*1.06);
 const pos=y+18*s;
 crewGauge(c,left,pos,width,9.04*s,b.hp/b.max,'#ef6141','#39172bef',true);
 for(let i=0;i<6;i++){
    const alive=i<b.spool.left,open=alive&&i+1===b.spool.left&&b.spool.unbound;
    crewLozenge(c,left+(i+.5)*width/6,pos+4.52*s,4.98*s,8.26*s,open?'#8ffacf':alive?'#ffd779':'#3b2933',alive?'#fff0bf':'#9e9488');
 }
}
function crewThreadHUD(d,q,u){
 const {c,x,w,h,scale:s,cut,compact,touch}=u,t=q.thread;
 if(cut>.93)return;
 c.save();c.globalAlpha=1-cut;
 crewThreadTitle(q,u);
 crewThreadGauges(d,q,u);
 const marks=[0,1].map(i=>{
    const a=crewThreadPlayer(q,i);
    return crewProject(u,d.view.cam,a,a.height+.31);
 });
 for(let i=0;i<2;i++){
    const p=marks[i],a=marks[1-i];
    if(!p?.inFrame)continue;
    const nx=a&&Math.abs(a.x-p.x)<41*s&&Math.abs(a.y-p.y)<32*s?p.x+(i?1:-1)*21*s:p.x;
    const label=i?t.person?'P2':'ALLY':'P1';
    const ny=p.y-12*s,r=(label==='ALLY'?22:14)*s,ink=CREW_LOOM_INK[i];
    if(ny<36*s||ny>h-52*s)continue;
    c.fillStyle='#08182fcb';c.beginPath();
    c.roundRect(nx-r,ny-9*s,r*2,18*s,4*s);c.fill();
    c.fillStyle=ink;c.beginPath();c.moveTo(nx-4*s,ny+8*s);c.lineTo(nx+4*s,ny+8*s);c.lineTo(p.x,ny+15*s);c.fill();
    crewLabel(c,label,nx,ny+.2,12.6*s,ink);
 }
 const tiny=w<550;
 const ty=h-(tiny?touch?Math.min(h*.393,249):154:touch?Math.min(h*.222,147):compact?105:137*s);
 const [words,tone,value]=crewThreadCue(d,q,u);
 if(q.beasts?.length||q.ninth&&crewNinthOpen(q.ninth))crewBeastGauge(d,q,u,x,ty-35*s,w*(tiny?.741:.434));
 const maxW=tiny?w*.796:w*.45;
 const size=(compact?17.23:15.91)*s;
 c.font='700 '+size+'px Body, sans-serif';
 const span=Math.min(c.measureText(words).width,maxW)+64*s;
 const shade=c.createLinearGradient(x-span*.643,ty,x+span*.643,ty);
 shade.addColorStop(0,'#0b193000');shade.addColorStop(.2,'#08172ee3');shade.addColorStop(.8,'#08172ee3');shade.addColorStop(1,'#0b193000');
 c.fillStyle=shade;c.fillRect(x-span*.643,ty-15*s,span*1.286,32*s);
 crewLabel(c,words,x,ty,size,tone,'center','Body',700,1,maxW);
 for(let i=0;i<2;i++){
    const px=x+(i?1:-1)*(span*.5-12*s);
    const r=t.spark[i]?7:5.27,ink=CREW_LOOM_INK[i];
    crewLozenge(c,px,ty,r*s,r*1.515*s,t.spark[i]?ink:'#112543',ink);
    if(t.spark[i])crewGauge(c,px-11*s,ty+12*s,22*s,3.88*s,t.spark[i]/561,ink);
 }
 if(value!==undefined)crewGauge(c,x-span*.37,ty+13*s,span*.74,4.43*s,value,tone);
 c.restore();
}
