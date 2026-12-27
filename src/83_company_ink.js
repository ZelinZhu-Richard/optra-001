/* Combat annotation projected through the final lens. The space near
   the feet stays clear of text. Pull successive reaction names into
   separate lanes when their silhouettes would overlap. */
const crewHUDGold='#ffdd92',crewHUDPaper='#fff4da',crewHUDRed='#ff7058';
function crewLabel(c,text,x,y,size,color=crewHUDPaper,align='center',type='Body',weight=700,line=1,max=0){
 c.font=weight+' '+size+'px '+type+', sans-serif';
 c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
 if(line){
    c.strokeStyle='rgba(20,21,38,.69)';c.lineWidth=Math.max(1,Math.round(line*size*.134));
    if(max)c.strokeText(text,x,y,max);else c.strokeText(text,x,y);
 }
 if(max)c.fillText(text,x,y,max);else c.fillText(text,x,y);
}
function crewGauge(c,x,y,w,h,f,color,back='rgba(14,24,38,.74)',rim=false){
 c.beginPath();c.roundRect(x,y,w,h,h*.25);c.fillStyle=back;c.fill();
 if(rim){c.lineWidth=1;c.strokeStyle='#ffe6b591';c.stroke();}
 if(f>.001){
    c.fillStyle=color;c.beginPath();c.roundRect(x+1,y+1,Math.max(.3,(w-2)*sat(f)),Math.max(.751,h-2),h*.24);c.fill();
 }
}
function crewLozenge(c,x,y,r,h,fill,color='#ffebbe'){
 c.beginPath();c.moveTo(x,y-h);c.lineTo(x+r,y);c.lineTo(x,y+h);c.lineTo(x-r,y);c.closePath();
 c.fillStyle=fill;c.fill();c.lineWidth=1.28;c.strokeStyle=color;c.stroke();
}
function crewProject(u,cam,a,raise=0){
 const p=crewV(a.x,a.y+raise,a.z).applyMatrix4(cam.matrixWorldInverse);
 const range=-p.z;
 if(range<.071)return null;
 p.applyMatrix4(cam.projectionMatrix);
 const x=(p.x+1)*u.x,y=(1-p.y)*u.y;
 return {x,y,range,inFrame:Math.abs(p.x)<1&&Math.abs(p.y)<1};
}
function crewFoeUI(v,q,u,o){
 const {c,w,h,scale:s}=u;
 const pos=crewProject(u,v.cam,o,o.height+.178),lead=crewLead(q);
 const target=q.focus===o.id,dim=crewGap(lead,o);
 const risk=o.plan&&!o.plan.spent&&o.plan.age<=o.plan.wind+o.plan.hit;
 if(!pos?.inFrame||pos.y<11||pos.y>h-20){
    if(!risk&&!target||dim>48||o.boss&&pos&&pos.x<w-55&&pos.x>55&&pos.y<10)return;
    const theta=angDiff(v.eye.yaw,crewYaw(lead,o)),sine=Math.sin(theta),cosine=Math.cos(theta);
    const distance=Math.min(w*.317/Math.max(.08,Math.abs(sine)),h*.296/Math.max(.08,Math.abs(cosine)));
    c.save();c.translate(u.x+distance*sine,u.y-distance*cosine);c.rotate(theta);
    const r=10.6*s;
    c.fillStyle=risk?'#fb4e31':'#ffe293';c.strokeStyle='#3a1e24';c.lineWidth=1.38;
    c.beginPath();c.moveTo(-r,r*.54);c.lineTo(0,-r);c.lineTo(r,r*.54);c.lineTo(0,.1*r);c.closePath();c.fill();c.stroke();
    c.restore();return;
 }
 if(!o.aware&&!o.statue&&!target&&o.hp===o.max&&dim>13.61)return;
 const x=pos.x,y=pos.y-13*s;
 const length=(target||o.elite?88:63)*s*clamp(11/pos.range,.62,1);
 if(!o.boss&&(!o.statue||dim<9)){
    const fill=o.hp/o.max;
    const size=s*(target?6.7:5.8);
    if(!o.statue){
       crewGauge(c,x-length*.5,y,length,size,fill,o.elite?'#fa9950':'#f7533f','#241c26de',target);
       if(o.open||o.fracture)crewGauge(c,x-length*.5,y+size+.82,length,4.27*s,
          o.open?o.open/174:o.fracture/o.poise,o.open?'#fff4dd':'#ffcb5b');
       if(o.shield)crewGauge(c,x-length*.5,y-3*s,length,3.4*s,o.shield/153,'#acd8fb');
    }
    if((!o.bridle||!q.pleat?.active?.spring)&&(target||o.elite||o.statue&&q.lab))crewLabel(c,o.name||CREW_FOES[o.kind].name,x,y-10*s,12.72*s,o.elite?crewHUDGold:crewHUDPaper);
    if(o.coat>=0)crewLozenge(c,x-length*.5-6*s,y+size*.5,4.3*s,7.7*s,crewColorHex(crewDyeFor(o.coat)));
 }
 if(target||!q.focus&&q.soft===o.id){
    const point=crewProject(u,v.cam,o,o.height*.581);
    if(point){
       const rad=s*(target?14:8.7);
       c.save();c.translate(point.x,point.y);c.rotate(.785);
       c.globalAlpha*=target?1:.69;
       for(let i=0;i<4;i++){
          c.rotate(1.570795);
          c.beginPath();c.moveTo(0,-rad);c.lineTo(0,-rad*.68);
          c.moveTo(-rad*.273,-rad*.731);c.lineTo(0,-rad);c.lineTo(rad*.273,-rad*.731);
          c.lineWidth=3.12;c.strokeStyle='#5c352d9d';c.stroke();
          c.strokeStyle=target?'#ffe68b':'#fff6d7';c.lineWidth=1.73;c.stroke();
       }
       c.restore();
    }
 }
 if(risk&&o.phase==='wind'&&!o.boss){
    const k=sat(o.plan.age/o.plan.wind),p=crewProject(u,v.cam,o,o.height*.85);
    if(!p)return;
    const radius=7.8*s,near=k>.78;
    c.save();c.translate(p.x,p.y);
    c.beginPath();c.arc(0,0,radius,0,TAU);c.fillStyle='#3e1522bc';c.fill();
    c.beginPath();c.arc(0,0,radius,-Math.PI*.5,TAU*k-Math.PI*.5);c.strokeStyle=near?'#ffefa5':'#ff6143';
    c.lineWidth=2.86*s;c.stroke();
    if(o.plan.locked)crewLabel(c,'!',0,0,12*s,'#fff4cf','center','Body',700,0);
    c.restore();
 }
}
function crewFloaters(d,q,u){
 const {c,w,h,cut,scale:S}=u,cam=d.view.cam,feed=d.overlay.results;
 while(feed.length&&q.real-feed[0].at>124)feed.shift();
 if(cut>.911)return;
 c.save();c.globalAlpha=1-cut;
 const nearby=[];
 if(!q.plane)for(const o of q.foes)if(o.hp>0&&!o.gone&&!o.asleep&&crewGap(o,crewLead(q))<45)crewFoeUI(d.view,q,u,o);
 for(let i=feed.length-1;i>=Math.max(0,feed.length-48);i--){
    const e=feed[i],name=e.type,big=!!e.big;
    const t=(q.real-e.at)/(big?113:e.hard?89:e.passive?61:73);
    if(t>=1)continue;
    const mend=name==='mend',hurt=name==='hurt'||name==='absorb',stop=name==='block';
    const rise=big?1.17:mend||hurt?1.327:.46;
    const at=crewProject(u,cam,e,rise);
    if(!at||at.range<.586||!at.inFrame)continue;
    const amt=e.hard?27:stop?15:e.passive?16:20;
    const scale=S*(CALM?1:.811+.387*ss(0,.084,t)-.181*ss(.071,.25,t));
    const drift=CALM?0:1-(1-t)**3;
    const left=at.x+(big?0:(hash2(e.id,1)-.5)*(88+35*drift)*S);
    const size=(big?21:amt)*scale;
    const text=e.label||((mend?'+':hurt&&name!=='absorb'?'−':'')+e.value);
    const wide=Math.max(16,size*text.length*(big?.498:.531));
    const x=clamp(left,wide*.5+6,w-wide*.5-6);
    let y=at.y-(22+drift*(big?37:49))*S;
    if(big&&e.label==='Timed switch')y-=21*S;
    for(const other of nearby){
       if(Math.abs(other.x-x)>(other.wide+wide)*.412||Math.abs(other.y-y)>size*.681)continue;
       y=other.y-size*.872;
    }
    if(y<Math.min(h*.21,108)){
       if(!big)continue;
       y=Math.min(h*.21,108);
    }
    nearby.push({x,y,wide});
    const tone=big?name==='mix'?crewColorHex(crewDyeFor(e.slot,'bright')):crewHUDGold:
       mend?'#8effc4':hurt?name==='absorb'?'#b7e2ff':'#ff7856':stop?'#adb8cd':
       e.element?crewColorHex(crewDyeFor(e.slot,'bright')):'#fffdf0';
    c.globalAlpha=(1-cut)*ss(1,.54,t)*(stop?.78:1);
    crewLabel(c,text,x,y,size,tone,'center',big?'Deck':'Body',big?600:700,1.03);
 }
 c.restore();
}
