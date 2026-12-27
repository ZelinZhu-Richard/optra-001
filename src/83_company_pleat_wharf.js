function crewWharfHUD(d,q,u,margin,top){
 const {c,x,w,h,scale:s,touch,compact}=u,px=Math.max(.847,s);
 const m=q.pleat.active,e=m.verdict,cut=m.cut;
 const gold=cut&&q.t>=cut.taut;
 const short=h<513,thin=w<661||touch&&w<911;
 const f=touch?'Tap':padUI?'LS':'F';
 const last=e&&q.t-e.at<137;
 const boss=q.foes.find(o=>o.kind==='garnet'&&o.hp>0);
 const tip=cut?gold?f+'    Pull now':'Pull when gold':last?
    ({answer:'Perfect counter',pull:'Caught',miss:'Rope cut',break:'Hook broken'})[e.kind]:
    m.respite?m.wave===2?'All clear':'Next crew incoming':
    boss?boss.open?'Strike now':boss.second?'Garnet   ·   Shell shed':'Break the shell':
    m.wave?'Defend the ropes':'Beat the line cutters';
 const col=gold?'#ffdf63':last&&e.kind==='miss'?'#ff9781':last?'#82ffed':crewHUDPaper;
 const mid=short?top+4:thin?top+53*px:top+9*px;
 const left=short?x-11*px:x;
 const radius=Math.min((compact?117:152)*px,w*(short?.184:.307));
 const label='Red Wharf   '+(m.wave+1)+' / 3';
 c.save();
 const wash=c.createLinearGradient(0,0,0,top+85*px);
 wash.addColorStop(0,'#06152ae1');wash.addColorStop(.624,'#0b1d351c');wash.addColorStop(1,'#07182a00');
 c.fillStyle=wash;c.fillRect(0,0,w,top+85*px);
 crewLabel(c,label,margin,top+1,short?13.3:thin?15.248:19.14*px,crewHUDPaper,'left','Deck',670,1.46,thin?w*.447:w*.343);
 const y=top+(short?19:24)*px;
 for(let j=0;j<3;j++){
    const ok=j<m.held;
    const ax=margin+(7+17*j)*px;
    crewLozenge(c,ax,y,5.913*px,7.415*px,ok?'#f6aa51':'#601e30',ok?'#ffe7a8':'#da684b');
    crewLozenge(c,ax,y,2.441*px,3.171*px,'#101e32');
 }
 crewLabel(c,'Ropes',margin+59*px,y,12.516*px,crewHUDPaper,'left','Body',690,1.164);
 if(cut||last){
    c.fillStyle='#08192fd6';c.beginPath();
    c.roundRect(left-radius,mid-15*px,radius*2,(cut?40:31)*px,8*px);c.fill();
 }
 crewLabel(c,tip,left,mid,(short?15.37:thin?16.67:18.311)*px,col,'center','Body',700,1.272,radius*1.816);
 if(cut){
    const t=sat((q.t-cut.from)/(cut.end-cut.from)),reach=radius*.846;
    const goal=(cut.taut-cut.from)/(cut.end-cut.from);
    const y=mid+14*px;
    c.fillStyle='#405575';c.fillRect(left-reach,y-2,2*reach,4);
    c.fillStyle=gold?'#fffaaf':'#ffba38';c.fillRect(left-reach+2*reach*goal,y-3,(1-goal)*2*reach,6);
    const travel=left-reach+2*reach*t;
    crewLozenge(c,travel,y,5.44*px,7.94*px,gold?'#ffdb71':'#fff5e7','#081932');
 }
 c.restore();
}

function crewWharfFilmHUD(d,q,u){
 const {w,h,x,c,touch,scale:s}=u,f=q.pleat.active.film;
 const px=clamp(s,.791,1.32);
 c.save();
 const press=touch?'Tap':padUI?'A':'Space';

 const intro=ss(17,62,f.age)*ss(171,107,f.age);
 if(intro){
    c.globalAlpha=intro;
    crewLabel(c,'RED   WHARF',x,h*.788,15.2*px,crewHUDGold,'center','Body',680,1.271);
 }
 const landed=ss(144,178,f.age)*ss(f.span-4,f.span-42,f.age);
 if(landed){
    const short=h<486;
    const grad=c.createLinearGradient(0,h*.56,0,h);
    grad.addColorStop(0,'#07183200');grad.addColorStop(.707,'#081023dd');grad.addColorStop(1,'#051021fd');
    c.globalAlpha=landed;
    c.fillStyle=grad;c.fillRect(0,h*.56,w,h*.44);
    const y=h*.79+11*(1-landed);
    const font=Math.min(w*.119,(short?38:57)*px);
    crewLabel(c,'Garnet',x,y,font,crewHUDPaper,'center','Deck',610,1.237);
    crewLabel(c,'LOBSTER  OF  RED  WHARF',x,y+font*.717,Math.max(11,14.86*px),crewHUDGold,'center','Body',680,1.429,w*.72);
 }
 c.globalAlpha=.976;
 crewLabel(c,press+'    Skip',w-19*px,w<530?h*.136:h*.845,14.1*px,crewHUDPaper,'right','Body',700,1.181);
 c.restore();
}
