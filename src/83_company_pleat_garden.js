function crewPleatPetalCue(c,x,y,r,i,fill,opacity=1){
 const color=i<0?'#7695ac':crewColorHex(CREW_PLEAT_BLOOMS[i].tint);
 c.save();c.translate(x,y);c.globalAlpha*=opacity;
 c.lineWidth=Math.max(1.31,r*.081);
 c.fillStyle=fill?color:'#0b2338df';c.strokeStyle=fill?'#0f2939':color;
 c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.stroke();
 if(i>=0){
    c.rotate(i*Math.PI*.5);
    c.strokeStyle=fill?'#102942':color;c.lineWidth=.183*r;c.lineJoin=c.lineCap='round';
    c.beginPath();c.moveTo(0,.531*r);c.lineTo(0,-.573*r);
    c.moveTo(-.437*r,-.083*r);c.lineTo(0,-.573*r);c.lineTo(.437*r,-.083*r);c.stroke();
 }else{
    c.beginPath();c.arc(0,0,.121*r,0,TAU);c.fillStyle=color;c.fill();
 }
 c.restore();
}
function crewPleatGardenHUD(d,q,u){
 const m=q.pleat.active,{w,h,c,x,touch,scale:s}=u;
 const short=h<474,px=clamp(s,.827,1.131);
 const play=m.mode==='play',age=q.t-m.since;
 const cue=m.report&&age<m.delay?'Listen once more':play?'Your turn':'Listen';
 const title='Salt Garden   ·   '+(m.round+1)+' / '+CREW_PLEAT_TUNES.length;
 const hint=play?'Step on the flowers in order':'Watch the petals';
 const scale=Math.max(12,px*15),tight=w<511;
 const r=short?11.24:16*px;
 const top=short?20:tight?68:px*27;
 const bar=short?44:top+r*2.118;
 c.save();
 const shade=c.createLinearGradient(0,0,0,h);
 const topAt=Math.min(.39,(bar+2.176*r)/h);
 shade.addColorStop(0,'#061529e8');shade.addColorStop(topAt*.53,'#08203987');
 shade.addColorStop(topAt,'#07182a00');shade.addColorStop(.79,'#08182a00');shade.addColorStop(1,'#09172bdb');
 c.fillStyle=shade;c.fillRect(0,0,w,h);
 crewLabel(c,title,Math.max(12,18*s),tight&&!short?32:top,scale,crewHUDPaper,'left','Body',700,1.31,w*.38);
 if(!tight)crewLabel(c,cue,x,top,short?17:23.22*px,crewHUDGold,'center','Deck',620,1.4);
 else crewLabel(c,cue,x,top,scale,crewHUDGold,'center','Body',700,1.362,w*.483);
 for(const [j,i] of m.tune.entries()){
    const heard=Math.floor((age-m.delay)/m.every);
    const known=play?j<m.head:heard>=j;
    const selected=play?j===m.head:j===heard;
    const xx=x+(j-(m.tune.length-1)*.5)*r*2.654;
    crewPleatPetalCue(c,xx,bar,selected?r*1.093:r,known?i:-1,known,selected?1:.83);
 }
 for(const n of m.notes){
    const lift=ss(m.every,0,q.t-n.last);
    const at=crewV(n.x,n.y+.74,n.z).project(d.view.cam);
    if(at.z>1||at.z<0)continue;
    const active=lift>.35;
    const radius=(short?10.63:14.341*px)*(1+lift*.49);
    crewPleatPetalCue(c,(1+at.x)*x,(1-at.y)*h*.5,radius,n.i,active,active?1:.93);
 }
 crewLabel(c,hint,x,h-(short?19:31*px),scale,crewHUDPaper,'center','Body',680,1.571,w*.78);
 c.restore();
}
