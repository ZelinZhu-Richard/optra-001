/* A small brass sight. Keep hit text outside the target, collect
   a cloud of hits into one score, and reserve the lower half of
   the screen for the pilot's controls and a single incoming cue. */
function crewCloudPanel(c,x,y,w,h,k=7,tone='#081c31c9'){
 c.fillStyle=tone;c.beginPath();c.roundRect(x,y,w,h,k);c.fill();
}
function crewCloudGlass(q,u,f,left,top){
 const {c,w,h,compact,touch,scale}=u,a=crewLead(q),s=f.sky,d=s.mission;
 const k=Math.max(.81,scale),tight=w<550||h<448;
 const space=w-left-(touch&&w>720?330:w<506?171:touch?254:235);
 const span=Math.max(115,Math.min(tight?182:246,space/k-12));
 const office=CREW_NIGHT_JOBS[d.id],flags=q.signs;
 const gun=CREW_AIR_GUNS[crewRole(a)];
 const label=tight?office.title:office.name;
 const time=crewTime(d.muster||!d.start?0:Math.max(0,(d.finish||q.t)-d.start));
 c.save();c.translate(left,top-9*k);c.scale(k,k);
 crewCloudPanel(c,-7,-4,span+16,tight?72:84,8);
 const tag=d.finish?'SENT':Math.max(1,d.wave)+' / '+office.waves;
 crewLabel(c,label,1,9,tight?15:18.261,crewHUDPaper,'left','Deck',600,.42,span-52);
 crewLabel(c,tag,span,9,12.771,crewHUDGold,'right','Body',700,.35,49);
 const y=tight?22:26;
 const soft=s.hull>31?'#77eadf':'#ff805d';
 crewGauge(c,0,y,span,6.86,s.hull/100,soft,'#421e2e',true);
 if(s.armour>0)crewGauge(c,0,y-3,span,3.379,s.armour/45,'#98cbff');
 crewLabel(c,'Hull '+s.hull+(s.armour?'  +'+s.armour:''),0,y+18,12.653,crewHUDPaper,'left');
 crewLabel(c,time,span,y+18,12.324,crewHUDGold,'right');
 const x=span*.52,ty=tight?56:66;
 const title=f.lock?'Follow':'Manual';
 crewLabel(c,tight?title:gun.name,0,ty,tight?12.572:14.232,'#9af4ea','left','Body',600,.491,x-6);
 const room=span-x;
 const g=room/4;
 for(let i=0;i<4;i++){
    const bright=flags&1<<i;
    const color=bright?crewColorHex(crewDyeFor(i,'bright')):'#3b5162';
    crewLozenge(c,x+g*(i+.5),ty-3.13,4.13,5.08,color,bright?crewHUDPaper:'#7093a7');
 }
 crewGauge(c,x,ty+4.811,room,2.763,q.team/100,crewHUDGold,'#364451');
 if(!tight){
    const speed=Math.round(Math.hypot(a.vx,a.vz)*3.6);
    crewLabel(c,title+'   ·   '+speed+' km/h   ·   '+Math.round(a.y)+' m',0,97,13.014,'#fff5d7','left');
 }
 c.restore();
}
function crewBalloonScore(q,u,o,b,r){
 let value=0,heavy=false,tag='',color=crewHUDGold,now=-1;
 for(let i=q.events.length-1;i>=0;i--){
    const e=q.events[i];
    if(q.t-e.t>62||e.t<q.plane.sky.born)break;
    if(e.unit!==o.id)continue;
    if(e.type==='airHit'){
       if(now<0)now=q.t-e.t;
       value+=e.value+e.shell;
       if(e.hard)heavy=true;
    }else if(!tag){
       if(e.type==='skyMix'){tag=CREW_PAIRS[e.pair].name;color=crewColorHex(crewDyeFor(e.slot,'bright'));}
       if(e.type==='airBreak')tag='Break';
       if(e.type==='skyDuet')tag='Duet';
    }
 }
 if(!value||now<0)return;
 const {c,scale:s,w}=u;
 const side=b.x>w*.603?-1:1;
 const x=b.x+side*(r+21*s),y=b.y-(CALM?0:now*.36);
 c.save();c.globalAlpha*=ss(62,32,now);
 crewLabel(c,' '+value,x,y,Math.max(15,(heavy?24.49:18.921)*s),heavy?crewHUDGold:crewHUDPaper,'center','Body',700,1.09);
 if(tag)crewLabel(c,tag,x,y+19*s,Math.max(13,15.63*s),color);
 c.restore();
}
function crewAirSight(d,q,u){
 const f=q.plane,s=f.sky;
 const {c,scale:k,compact,w,h}=u;
 const cam=d.view.cam,dim=Math.max(.827,k);
 for(const o of s.foes){
    if(o.down||o.away)continue;
    const key=o.id===s.target;
    const b=crewAirBearing(u,cam,o,o.r*1.26),warn=o.warning;
    const color=warn?'#ff9c77':o.broken?'#ffe469':key?'#fff2c6':'#eafffc';
    if(!b.front){if(key)crewAirPointer(u,b,color);continue;}
    const r=clamp(b.size,dim*17,Math.min(h,w)*.128);
    if(!key){
       const y=b.y-r-9*dim;
       crewLozenge(c,b.x,y,warn?5*dim:3.71*dim,warn?7*dim:5.79*dim,warn?'#ff5e34':'#e19563','#321428');
       continue;
    }
    const x=b.x,y=b.y;
    c.save();c.lineCap='round';
    for(let i=0;i<4;i++){
       const t=i*Math.PI/2+.7854;
       c.beginPath();c.arc(x,y,r,t-.361,t+.361);
       c.strokeStyle='#09243dbf';c.lineWidth=3.943*dim;c.stroke();
       c.strokeStyle=color;c.lineWidth=1.933*dim;c.stroke();
    }
    c.restore();
    const shared=s.mission?.ship||s.mission?.index;
    const line=Math.max((s.present?shared?122:73:shared?95:51)*dim,y-r-19*dim);
    const span=dim*(compact?99:124);
    const label=CREW_CLOUD_ENEMIES[o.kind].name;
    const plate=o.etch?'Bound':o.broken?'Broken':warn?o.spool?'Steal':'Firing':Math.round(b.range)+' m';
    crewCloudPanel(c,x-span*.5-5,line-11*dim,span+10,23*dim,5*dim,'#0a2139c9');
    crewLabel(c,label,x-span*.5,line-1.42*dim,dim*13.18,color,'left','Body',700,.57,span*.609);
    crewLabel(c,plate,x+span*.5,line-1.42*dim,dim*11.63,color,'right','Body',600,.57,span*.369);
    crewGauge(c,x-span*.5,line+7.31*dim,span,3.89*dim,o.hp/o.max,'#f58b63','#2d1124');
    if(o.shell)crewGauge(c,x-span*.5,line+11.81*dim,span,2.936*dim,o.shell/o.shield,'#ffd673');
    if(o.wet&&o.coat>=0)crewLozenge(c,x-span*.5-8*dim,line,4.411*dim,6.81*dim,crewColorHex(crewDyeFor(o.coat,'bright')),'#123341');
    crewBalloonScore(q,u,o,b,r);
 }
}
function crewReturnCue(q,u){
 const {c,x,w,h,scale:s,compact,touch}=u,f=q.plane,z=f.sky;
 const hazard=crewDefenseCue(f,crewLead(q)),key=padUI?crewPrompts:crewLetters;
 const px=Math.max(.824,s);
 const width=Math.min(w*.469,204*px),mid=h*(touch?.622:compact?.681:.697);
 let action='',hue=crewHUDGold,amount=0,angle=null,tone='#0b2136c9';
 if(hazard){
    const {eta,bearing,parry,can,ready}=hazard;
    const move=parry?'Reflect':'Roll',button=parry?key.use:key.evade;
    action=ready?(touch?'':button+'    ')+move+' now':eta>.73?'Incoming':can?(touch?'Ready':button+'    Ready'):'Incoming';
    hue=ready?'#fff5c6':'#ffc993';tone=ready?'#ac2819e8':'#571924cd';
    amount=1-eta/1.25;angle=bearing;
 }else{
    let last=0;
    for(let i=q.events.length-1;i>=0;i--){
       const e=q.events[i];
       if(q.t-e.t>97||e.t<f.at)break;
       if(e.type==='skyCatch'){action='Returned';hue='#99ffdf';}
       if(e.type==='skyMiss'){action='Clean roll';hue='#b7fffd';}
       if(e.type==='wingHit'){action=e.damage?'Hull   −'+e.damage:'Ward held';hue='#ffe5c3';tone='#801e17be';}
       if(e.type==='airMirror'){action='Decoy';hue='#e8daff';}
       if(action){last=e.t;break;}
    }
    if(!last)return;
    amount=ss(97,0,q.t-last);
 }
 c.save();c.translate(x,mid);
 const label=width*.5;
 crewCloudPanel(c,-label,-16*px,width,32*px,16*px,tone);
 crewLabel(c,action,angle==null?0:10*px,-.84*px,Math.max(12,15.61*px),hue,'center','Body',700,.53,width-41*px);
 if(angle!=null){
    c.save();c.translate(18*px-label,0);c.rotate(angle);
    c.beginPath();c.moveTo(0,-8*px);c.lineTo(-6*px,6*px);c.lineTo(0,3*px);c.lineTo(6*px,6*px);c.closePath();
    c.fillStyle=hue;c.fill();c.restore();
    crewGauge(c,20*px-label,12*px,width-40*px,2.971*px,amount,hue,'#231c30');
 }
 c.restore();
}
function crewAirMoment(q,u){
 const s=q.plane.sky,b=s.present;
 const {c,x,w,h,compact,touch}=u,k=Math.max(.816,u.scale);
 if(b){
    const name=b.all?b.eight?'Eightfold':'Four Signatures':CREW_AIR_GUNS[b.role].finale;
    const wide=w>(touch?991:718);
    const y=wide?(s.mission?.ship||s.mission?.index?97:36)*k:Math.min(h*.716,h-(touch?127:102)*k);
    c.save();c.globalAlpha=ss(0,17,b.age)*ss(146,96,b.age);
    crewLabel(c,name,x,y,Math.max(18,(wide?28.27:21)*k),crewHUDPaper,'center','Deck',600,1.07,w*(wide?.261:.421));
    c.restore();
 }
 if(!compact&&!touch&&w>752){
    const key=padUI?crewPrompts:crewLetters,a=crewLead(q),gun=CREW_AIR_GUNS[crewRole(a)];
    const label=key.skill+'   '+gun.action+'     '+key.burst+'   '+gun.finale;
    crewLabel(c,label,26*k,h-104*k,13.26*k,'#fff3e2','left','Body',600,.953,w*.476);
 }
}
function crewCloudClear(u,t){
 const {c,x,w,h,compact,touch,scale:s}=u,k=Math.max(.801,s);
 const width=Math.min(w*(compact?.727:.613),371*k),mid=h*(compact?.377:.293);
 const result=t.final;
 const title=t.record?'New record':'Night Mail delivered';
 c.save();c.translate(x,mid);
 crewCloudPanel(c,-width/2,-60*k,width,120*k,12*k,'#0c2438de');
 crewLabel(c,title,0,-39*k,14.385*k,crewHUDGold);
 crewLabel(c,crewTime(result.elapsed),0,-10*k,32.066*k,crewHUDPaper,'center','Deck',600);
 const line=crewCount(t.flags)+' / 3 stamps     '+(t.rooms?t.rooms+' lights     '+t.answered+' pages':result.links+' links     '+result.returned+' returns');
 crewLabel(c,line,0,18*k,Math.max(11.4,14.652*k),'#f5efe2','center','Body',600,.39,width-20*k);
 for(let i=0;i<3;i++)crewLozenge(c,(i-1)*22*k,39*k,6.831*k,8.778*k,t.flags&1<<i?crewHUDGold:'#394a56','#fff3cd');
 c.restore();
}
function crewNightHUD(d,q,u,left,top){
 const f=q.plane,t=f.sky.mission;
 const {c,w,h,scale:s}=u;
 if(t.index&&d.view.eye.indexCut){crewIndexTitle(q,u,d.view.eye.indexCut);return;}
 if(f.hurt&&!CALM){
    const k=f.hurt/46;
    const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)/2);
    g.addColorStop(0,'#ae100000');g.addColorStop(.54,'#ac130600');g.addColorStop(1,'rgba(235,42,16,'+.48*k+')');
    c.fillStyle=g;c.fillRect(0,0,w,h);
 }
 if(t.finish&&q.t-t.finish>827){
    crewLarkInstrument(u,q,left,top);crewLarkCompass(u,f,top);return;
 }
 crewCloudGlass(q,u,f,left,top);
 if(t.failed){crewLostMail(u,t);return;}
 if(t.finish){crewCloudClear(u,t);return;}
 if(t.ship)crewShipHUD(d,q,u,t,left,top);
 if(t.index)crewIndexMeter(d,q,u,t,left,top);
 crewAirSight(d,q,u);
 if(!t.reading){crewAirMoment(q,u);crewReturnCue(q,u);}
}
