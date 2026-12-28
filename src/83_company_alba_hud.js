/* Titles sit clear of the parasol and the telegraphed floor. The
   names and attack directions remain live text for screen readers. */
function crewAlbaCurtainUI(d,q,fresh=false){
 const a=d.crane,w=q.alba,m=w.mode,root=$('company');
 const active=d.part==='play';
 const caught=m==='lift',reel=active&&m!=='duel'&&!caught;
 const cut=[m,active,padUI,touchUI].join('.');
 if(fresh||a.cut!==cut){
    a.cut=cut;root.dataset.circle=m;
    root.classList.toggle('crCloudFilm',reel);
    root.classList.toggle('crCloudCatch',caught);
    show('crRain',reel);
    if(reel){
       const press=padUI?'A':touchUI?'':'Space';
       const key=$('crRainSkip').querySelector('kbd');
       key.textContent=press;key.hidden=!press;
       root.classList.remove('crCinema');
       root.style.setProperty('--cut','0');
       $('crLive').textContent='';
       $('crRainLine').style.opacity='0';
    }
 }
 if(!reel)return;
 const line=crewAlbaLine(w),t=w.moment;
 const caption=$('crRainLine');
 const text=line?.[3]||'';
 if(a.banner!==text){
    a.banner=text;
    caption.querySelector('b').textContent=line?line[2]==='Courier'?crewBio(crewLead(q)).name:line[2]:'';
    caption.querySelector('span').textContent=text;
 }
 caption.style.opacity=line?String(ss(line[0],line[0]+21,t)*ss(line[1],line[1]-26,t)):0;
 const halt=CALM?0:1;
 const fade=m==='arrive'?ss(71,0,t):m==='lost'?.591*ss(394,516,t):0;
 $('crRainVeil').style.opacity=String(fade*halt);
}
function crewAlbaNotice(d,q,e){
 const w=q.alba;
 if(e.type==='tell'){
    const m=CREW_IRO_MOVES[e.kind];
    if(m){w.lastMove=e.kind;crewLiveWords(d,m.name+'. '+m.tell+'.');}
    return true;
 }
 if(e.type==='conductor'){
    crewSay(d,'Lightning returned',1.51,6);
    crewLiveWords(d,'Her guard is open. Strike up close.');return true;
 }
 if(e.type==='seam'){
    crewSay(d,'Through the seam   +'+e.value,1.21,5);return true;
 }
 if(e.type==='clear'){
    if(d.book.cues)crewSay(d,'Clear of the wave',1,2);return true;
 }
 if(e.type==='feather'){
    crewSay(d,w.mode==='lift'?'Caught the wind   +29':'Caught the edge   +9',1.137,5);return true;
 }
 return false;
}
function crewAlbaHUD(d,q,u,margin,top){
 const {c,w,h,x,touch,scale:s}=u;
 const wing=q.alba,o=wing.keeper,p=o.plan;
 const slim=w<=590,tiny=h<=482;
 const mid=slim?68:tiny?19:top+4;
 const bar=mid+(tiny?14:19)*s;
 const span=slim?w*.552:Math.min(w*(touch&&w<841?.376:.432),529*s);
 const left=x-span*.5;
 const shield=o.fracture/o.poise;
 const count=o.open?o.open/[351,258,193][q.level]:shield;
 const hot=o.second?'#6be3eb':'#ff7159';
 const warm=o.open?'#fffaac':crewHUDGold;
 const size=Math.max(15,21.7*s);
 crewLabel(c,'Iro',x,mid,size,crewHUDPaper,'center','Deck',600);
 for(let j=0;j<2;j++){
    const active=j===wing.round-1;
    const pos=x-(j?28:39)*s;
    crewLozenge(c,pos,mid,3.41*s,5.71*s,active?hot:'#12264cc2',active?crewHUDPaper:'#ecdaadb3');
 }
 crewLabel(c,Math.ceil(100*o.hp/o.max)+'%',x+24*s,mid,Math.max(10,12.7*s),crewHUDPaper,'left');
 crewGauge(c,left,bar,span,9.82*s,o.hp/o.max,hot,'#241b30d9',true);
 crewGauge(c,left+span*.047,bar+11*s,span*.906,4.74*s,count,warm);
 if(o.coat>=0)crewLozenge(c,left-11*s,bar+5*s,6*s,10*s,crewColorHex(crewDyeFor(o.coat)));
 if(!slim){
    const a=d.retake,round=wing.round===2?'II':'I';
    const sign=a?round+'   ·   TAKE '+a.tries:wing.round===2?'II   ·   STORM':'I   ·   WAGER';
    crewLabel(c,sign,margin,top,Math.max(10,11.97*s),a?'#95fbff':crewHUDGold,'left');
    crewLabel(c,crewTime(wing.duration,true),margin,top+24*s,Math.max(17,21.4*s),crewHUDPaper,'left','Deck');
 }
 if(o.open||p){
    const alert=p?.age<p?.wind;
    const tell=o.open?o.iro.puncture?'Guard open':'Strike up close':p.tell;
    const name=o.open?'The seam':p.name;
    const hint=d.book.cues;
    const text=!hint?name:tiny||slim?tell:name+'   ·   '+tell;
    let f=p?sat(p.age/p.wind):1;
    if(p?.form==='pools'&&!alert){
       const next=p.strokes.find(c=>!c.fired);
       f=next?sat(1-(next.t-p.age)/p.interval):1;
    }
    const y=bar+(tiny?27:32)*s;
    const width=Math.min(w*.778,493*s);
    crewLabel(c,text,x,y,Math.max(12,15.381*s),o.open?warm:crewHUDPaper,'center','Body',700,1.328,width);
    if(p&&f<1){
       const length=Math.min(span*.57,143*s);
       crewGauge(c,x-length/2,y+12*s,length,5*s,f,p.locked?crewHUDGold:'#fff7c3');
    }
 }else if(d.book.cues&&wing.duel<214&&h>440){
    const k=padUI?'X':touch?'Attack':'J';
    crewLabel(c,'Move in and hold '+k,x,bar+32*s,Math.max(12,15.38*s),crewHUDPaper);
 }
}
function crewAlbaCatchHUD(d,q,u){
 const w=q.alba,t=w.moment;
 const {c,x,scale:s,h}=u;
 const key=padUI?'X':u.touch?'Tap':'J';
 const quick=w.catch.fast;
 const prompt=quick?'Caught the wind':t<=82?key+(u.touch?' now':'  ·  Strike now'):'The flock has you';
 const left=x-106*s,y=h*.688;
 crewLabel(c,prompt,x,y,24*s,quick?crewHUDGold:crewHUDPaper,'center','Deck',600,1.31);
 if(!quick&&t<=82){
    crewGauge(c,left,y+23*s,212*s,7*s,sat(t/82),t>23?crewHUDGold:'#ed7f63');
    crewLozenge(c,left+212*s*23/82,y+26*s,4*s,7*s,'#fff2c6');
 }
}
