function crewPleatHourHUD(d,q,u){
 const m=q.pleat.active,{w,h,c,x,scale:s}=u;
 const px=clamp(s,.827,1.131),short=h<484,tight=w<511;
 const waiting=m.friends.length===m.marks.length-1;
 const rewind=m.mode==='rewind',free=m.stand>=0&&!crewHourOccupied(m,m.stand);
 const total=free&&m.press?m.friends.length+1:m.friends.length;
 const label='Gilt House   ·   '+(m.round+1)+' / 2';
 const message=rewind?m.returning==='again'?'Try that walk again':m.returning==='next'?'Three hands this time':'Shadow saved':
    free?m.press?'Hold still':'Wait for your shadows':
    !m.friends.length?'Stand on a clock face':waiting?'Take the last gold clock':'Stand on another gold clock';
 const size=short?13.6:tight?15.72:20.73*px;
 const inset=short?19:tight?28:32*px;
 const mid=tight?inset+36:inset;
 const tw=Math.min(147*px,w*.312),z=mid+size*1.314;
 c.save();
 const shade=c.createLinearGradient(0,0,0,Math.min(h*.36,z+51*px));
 shade.addColorStop(0,'#08162aef');shade.addColorStop(.46,'#0917339b');shade.addColorStop(1,'#08163100');
 c.fillStyle=shade;c.fillRect(0,0,w,h*.393);
 crewLabel(c,label,Math.max(12,16*s),inset,short?12:14.186*px,crewHUDPaper,'left','Body',710,1.312,w*.328);
 crewLabel(c,message,x,mid,size,crewHUDGold,'center','Body',711,1.31,tight?w*.83:w*.49);
 const rate=1-sat(m.cursor/CREW_HOUR_TAPE);
 crewGauge(c,x-tw*.5,z-2,tw,4,rate,rate<.27?'#ff8e67':crewHUDGold);
 const seconds=Math.ceil(rate*8);
 crewLabel(c,seconds+' s',x+tw*.5+10,z,short?11:14.513*px,crewHUDPaper,'left','Body',700,1.173);
 const reach=short?12:15*px;
 for(const [i,mark] of m.marks.entries()){
    const at=crewHourPlace(q.field.pleat.wards[m.i],{...mark,h:.292});
    const projected=crewVec(at).project(d.view.cam);
    const cx=(1+projected.x)*x,cy=(1-projected.y)*h*.5;
    if(i===m.stand&&m.press&&!rewind){
       const r=Math.max(15*px,Math.min(38,h*.069));
       c.strokeStyle=crewHUDGold;c.lineWidth=3.83*px;c.lineCap='round';
       c.beginPath();c.arc(cx,cy,r,-TAU/4,(sat(m.press/66)-.25)*TAU);c.stroke();
    }
    const filled=m.friends.findIndex(o=>o.mark===i);
    const hex=filled>=0?crewColorHex(crewHourTints[filled]):crewHUDGold;
    const spot=x-tw*.5-reach*(1+(m.marks.length-1-i)*1.114);
    crewLozenge(c,spot,z,reach*.321,reach*.463,filled>=0||total>m.friends.length&&i===m.stand?hex:'#0a2137',hex);
 }
 c.restore();
}
