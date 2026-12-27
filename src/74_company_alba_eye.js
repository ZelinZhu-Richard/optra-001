/* Thunderhead. At the change of watch the three flights close into
   a second parasol, its ribs in the order of the handle below it.
   The far tips of a ray are shared marks for the birds and lightning. */
function crewAlbaHalo(t){
 return .097+.00439*(t-143)+.127*ss(202,369,t);
}
function crewAlbaHaloPoint(t,i,k,out={}){
 const phase=crewAlbaHalo(t);
 const theta=i*TAU/24+phase;
 const lift=2.717*Math.sin(3*theta-phase*4)*k;
 const radius=k*(30.72+.873*Math.cos(12*theta)+3.117*ss(383,417,t));
 out.x=radius*Math.sin(theta);
 out.y=31.34-10.391*k+lift;
 out.z=radius*Math.cos(theta);
 return out;
}
function crewAlbaVortex(g,w,b,s){
 const t=w.moment;
 const id=b.i,layer=Math.floor(id/24),spoke=id%24;
 const flow=layer<24,ring=layer===24||layer>32;
 const u=flow?.183+.816*(layer/23):ring?1.017:.327;
 const gather=ss(29+54*b.shade,229+27*b.shade,t);
 const depart=ss(384+27*b.shade,538+58*b.shade,t);
 const mix=gather*(1-depart);
 if(mix<.00001)return;
 const i=flow?spoke:ring?(id<600?id-576:id-768)/231*24:spoke+(layer-24)*.117;
 const f=crewAlbaHaloPoint(t,i,u,g.fringe||(g.fringe={}));
 const k=ss(283,316,t)*ss(443,386,t);
 const wave=Math.sin(.059*t+b.phase);
 const rosette=flow?.943:(layer>32?.818:.902);
 if(layer>=24){
    f.y+=.7*wave;
    const d=ring?1.017+.021*wave:1+.29*wave;
    f.x*=d;f.z*=d;
 }
 const bend=13.91*Math.sin(Math.PI*mix);
 const distance=Math.hypot(f.x,f.z)||1;
 const orthogonal=.743+3.717*Math.sin(t*.0121+b.phase);
 const dx=f.z/distance,dz=-f.x/distance;
 const impulse=ss(365,424,t);
 const force=1+impulse*.683;
 const x=f.x*force,z=f.z*force;
 const y=f.y+(flow?.263*wave:.587*wave)+impulse*(11+13*b.shade);
 const edge=ring?.921:.57;
 g.where.setXYZW(id,lerp(s.x,x+wave*.176+dx*bend,mix),lerp(s.y,y,mix)+.482*bend,
    lerp(s.z,z+dz*bend,mix),.247+.717*Math.cos(w.t*.074+u*3.17+b.phase));
 g.head.setXYZW(id,lerp(s.vx,dx*13+orthogonal,mix),lerp(s.vy,.33*wave+impulse*5,mix),
    lerp(s.vz,dz*13,mix),b.shade+mix*(edge+k*1.271));
 g.trim.setXYZW(id,lerp(s.red,flow&&spoke%2?.082:1.91,mix),lerp(s.green,.284+.468*k,mix),
    lerp(s.blue,flow&&spoke%2?2.213:.073,mix),lerp(b.size,rosette,mix));
}
function crewAlbaThunderhead(fx,w,tip){
 const t=w.moment;
 const active=ss(194,244,t)*ss(417,382,t);
 if(active<.004)return;
 const q=crewAlbaHaloPoint(t,0,0);
 const center=crewAlbaTrack(w.pose,q.x,q.y,q.z);
 const contact=ss(341,316,t)*ss(302,316,t)+ss(397,374,t)*ss(367,374,t);
 const hot=0xff7f4c,cold=0x51bbff;
 const shade=active*(CALM?.221:.556);
 let last=null;
 for(let i=0;i<=24;i++){
    const a=crewAlbaHaloPoint(t,i,1);
    const end=crewAlbaTrack(w.pose,a.x,a.y,a.z);
    if(last)fx.add.dash(last,end,.178,cold,.79*shade,.91*shade);
    last=end;
    if(i===24)break;
    const arc=.48+.29*Math.sin(w.t*.104+i);
    fx.add.dash(end,center,.449,i%2?0x7761e3:hot,shade*arc,.41*shade);
    fx.add.card(end,2.719,2.379,i%2?cold:hot,shade*.72);
    if(i%4===0){
       const k=ss(29,8,Math.abs(t-225-i*6));
       if(k>.01)crewIroBolt(fx,end,center,101+i,k*shade,i%8===0,3.71);
    }
 }
 if(contact>.003){
    const hit=shade*contact;
    crewIroBolt(fx,tip,center,691,hit,true,7.9);
    fx.add.card(center,19.1,19.1,cold,hit*.81);
    crewFlair(fx,center,1.216+.005*t,hit,13,hot,crewShine);
 }
}
