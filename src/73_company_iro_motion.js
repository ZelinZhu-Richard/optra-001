function crewIroPattern(g){
 const root=g.joint(null,'root');
 g.joint(root,'waist',0,0,0,crewIroJacket);
 g.joint(root,'skirt',0,0,0,crewIroSkirts);
 crewIroHead(g);
 for(let i=0;i<4;i++)g.joint(root,'train'+i,0,0,0,S=>crewIroTrain(S,i));
 for(const d of [-1,1]){
    g.joint(root,'thigh'+d,0,0,0,S=>crewIroLeg(S,d));
    g.joint(root,'knee'+d,0,0,0,S=>crewIroBoot(S,d));
    g.joint(root,'foot'+d,0,0,0,S=>crewIroSole(S,d));
    g.joint(root,'upper'+d,0,0,0,S=>crewIroSleeve(S,d));
    g.joint(root,'fore'+d,0,0,0,S=>crewIroCuff(S,d));
    g.joint(root,'hand'+d,0,0,0,S=>crewPalm(S,2,d));
 }
 g.joint(root,'haft',0,0,0,crewIroHandle);
 crewIroUmbrella(g);
}
function crewIroRig(ghost=false){
 const r=crewTailor('Iro of the east',crewIroPattern,0x8ffcff,ghost);
 crewIroLacquer(r);
 r.kind='iro';return r;
}
function crewIroPosture(a,time){
 const s=a.iro,p=a.plan,n=p?p.age-p.wind:0;
 const idle=s?.after,move=p||idle;
 const j=p?ss(0,p.wind*.793,p.age):idle?ss(69,9,idle.elapsed):0;
 const ready=p?j:0;
 const strike=move?.form==='sweep'||move?.form==='cleave'||move?.form==='fan';
 const drive=move?.form==='dash'||move?.form==='line';
 const side=move?.sign||1;
 const charge=drive?ready*ss(18,-6,n):0;
 const thrust=drive?j*ss(-13,9,n)*(p?1:ss(39,7,idle.elapsed)):0;
 const leap=s?.height||0;
 const film=s?.film;
 const weak=ss(0,47,a.stun||0)*.999+(film?.lean||0)*.811;
 const open=s?.canopy??(p&&['spokes','arrows','pool','wave'].includes(p.form)?j:0);
 const bend=s?.reel?ss(0,33,s.reel):0;
 const feet=ss(.62,3.518,Math.hypot(a.vx,a.vz));
 const run=feet*(1-thrust)*(1-ss(0,1,leap));
 const beat=Math.sin(a.stride*1.516);
 const attack=ss(-14,12,n)*j;
 const step=run*beat;
 const swing=move?.angle0==null?side*(-1.762+3.524*attack)*j:crewIroSweep(move,p?n:move.hit)-move.angle0;
 const spin=strike?swing*j:0;
 const lower=weak*.33+.091*charge+.17*thrust+.061*attack+.047*bend;
 const breathing=.017*Math.sin(time*2.784)+.008*Math.sin(time*4.481);
 const hip=.968+breathing+.031*run*Math.cos(a.stride*3.032)-lower;
 const yaw=.127+step*.211+.059*Math.sin(time*2.71)+spin*.453+.563*charge-.389*thrust;
 return {s,p,n,time,move,film,ready,strike,side,charge,thrust,leap,weak,open,bend,run,beat,step,attack,spin,lower,hip,yaw};
}
function crewIroBlade(r,a,v){
 const {j}=r;
 const {time:t,move:p,n,spin,attack,ready,open,weak,bend,charge,thrust,run}=v;
 const rest=.073*Math.sin(t*2.107),hand=crewV(.38,v.hip+.177,-.343);
 const axis=crewV(.64,.515+rest,-.516).normalize();
 const turn=(x,y,z,dx,dy,dz,k)=>{
    if(k<=0)return;
    hand.lerp(crewV(x,y,z),k);
    axis.lerp(crewV(dx,dy,dz).normalize(),k).normalize();
 };
 turn(.441,v.hip+.31,-.21,.53,.838,-.194,.7*run);
 if(v.strike){
    const u=p&&v.p?n:26;
    const reach=ready||ss(59,9,v.s?.after?.elapsed||66);
    const readyY=.62*ss(3,-21,u);
    const x=-Math.sin(spin),z=-Math.cos(spin);
    turn(.182+x*.441,v.hip+.423+.23*readyY-.094*attack,-.276+z*.391,
       x,readyY-.103*attack,z,reach);
 }
 turn(.427,v.hip+.467,.304,.127,.027,-1,charge);
 turn(.173,v.hip+.309,-.962,.016,.021,-1,thrust);
 if(open>.001){
    const cover=p?.form==='ribs'||p?.form==='pools';
    const wheel=p?.form==='wheel',dive=p?.form==='dive';
    if(cover)turn(.138,v.hip+.346,-.58,.029,.276,-1,open);
    else if(wheel)turn(.29,v.hip+.413,-.264,-.191,1,-.22,open);
    else turn(.451,v.hip+.563,-.206,-.244,1,dive?.197:.093,open);
 }
 if(p?.form==='dive')turn(.216,v.hip+.31,-.419,.139,-.652,-.831,ss(-34,-9,n)*ss(49,11,n));
 turn(.383,.319,-.339,.972,-.12,-.47,weak);
 hand.y+=bend*.19;
 const film=v.film;
 if(film){
    turn(.416,v.hip+.521,-.27,-.177,1,-.198,film.arm);
    turn(.563,v.hip+.327,-.48,-.695,.183,-.824,film.flourish);
    turn(.427,v.hip+.015,.011,.818,-.387,.757,film.rest);
 }
 if(v.custom){
    hand.copy(v.custom.hand);axis.copy(v.custom.axis).normalize();
 }
 // The upper end of the handle is the weapon axis. The tiny hooks
 // are offset into the palm; the slider turns around that same axis.
 j.haft.position.copy(hand);
 j.haft.quaternion.setFromUnitVectors(crewUp,axis);
 j['hand1'].position.copy(hand);
 j['hand1'].quaternion.copy(j.haft.quaternion);
 crewIroOpen(r,open,t*.317+v.side*ready*1.716+v.side*attack*Math.PI*2+(film?.flourish||0)*3.183);
 return hand;
}
function crewIroBody(r,a,v){
 const {j}=r;
 const {time:t,step,weak,hip,yaw,bend,run,thrust,charge,ready,attack,spin,open}=v;
 const leap=ss(.5,4,v.leap);
 j.waist.position.set(.033*step,hip,.071*charge-.184*thrust+.093*weak+.043*bend);
 j.waist.rotation.set(-.014-.231*run-.357*thrust+.122*charge-.534*weak+.147*bend,
    yaw,.067+.043*step-.096*open-.143*bend,'YXZ');
 j.skirt.position.copy(j.waist.position);
 j.skirt.rotation.set(.088+.119*run+.114*leap+.224*thrust,yaw*.175,.026*step,'YXZ');
 j.skirt.scale.set(1+.067*run,1-.326*weak,1);
 for(let i=0;i<4;i++){
    const o=j['train'+i],d=i%2?-1:1;
    o.position.copy(j.waist.position);
    o.position.x+=d*(i<2?.16:.088);o.position.z+=i<2?.071:.114;
    o.rotation.set(-.104-.469*run-.392*leap-.18*thrust-.41*weak+.142*Math.cos(t*4.989+i*1.76),
       yaw*.543+(i<2?.614:.138)*d,d*(.261+.142*Math.sin(3*t+i)),'YXZ');
 }
 const hurt=ss(0,16,a.flash||0);
 j.head.scale.setScalar(1.164);
 j.head.rotation.set(-.047+.021*Math.sin(t*3.1)+.127*run-.082*ready-.21*weak+.144*bend,
   -.788*yaw+.113*Math.sin(t*.71)-.117*open,-.036-.089*ready+.18*hurt,'YXZ');
 const film=v.film;
 const g=film?.soft||0,talk=film?.say||0,smile=film?.smile||0;
 if(film){
    j.head.rotation.x+=film.chin+.042*talk;
    j.head.rotation.y+=film.look;
    j.head.rotation.z+=.088*film.soft+.068*smile;
    j.waist.rotation.y-=.174*film.flourish+.097*film.look;
    for(let i=0;i<4;i++)j['train'+i].rotation.x-=.429*film.wind;
 }
 const blink=Math.max(film?.eyes||0,ss(.169,.029,Math.abs(Math.sin(t*1.096+.658+.131*Math.sin(t*2.79)))));
 for(const d of [-1,1]){
    const b=j['brow'+d],e=j['eye'+d];
    e.rotation.set(.019,-.382*d,0,'YXZ');
    e.scale.y=(1-.942*Math.max(blink,.84*weak))*(1-.27*ready);
    j['iris'+d].position.x=.0047*Math.sin(t*.73)+.0071*spin;
    b.rotation.set(.04,-.388*d,d*(.078+.221*ready-.237*weak),'YXZ');
    b.position.y=.032-.005*ready+.006*bend+.0031*g+.0024*talk;
    b.rotation.z-=d*.176*g;
    j['drop'+d].rotation.set(-.184-.62*run+.179*Math.sin(4.74*t+d),0,d*.169+.39*spin);
    j['lock'+d].rotation.set(-.069*run+.085*Math.sin(3.83*t+d),-.263*spin,d*(.103+.306*run)+.074*Math.sin(5.22*t));
 }
 j.mouth.scale.set(1+.386*smile,1+3.08*attack+1.716*bend+talk*2.673,1);
 j.mouth.position.y=-.116+.012*smile-talk*.0028;
}

function crewIroFeet(r,a,v,floor){
 const {j}=r,{step,hip,run,yaw,thrust,charge,leap,weak,attack,ready}=v;
 for(const d of [-1,1]){
    const phase=Math.cos(a.stride*1.516)*d;
    const foot=j['foot'+d],rise=Math.max(0,phase)*run;
    const air=ss(.17,2.67,leap);
    const right=.163*d+.083*d*thrust;
    const z=-step*d*.294+d*(.137+.21*thrust+.079*weak)-.074*attack;
    let level=0;
    if(floor&&a.ground&&leap<=.003){
       const c=Math.cos(a.yaw),s=Math.sin(a.yaw);
       const y=floor(a.x+c*right+s*z,a.z-s*right+c*z,a.y+1.482);
       level=clamp(y-a.y,-.179,.219);
    }
    foot.position.set(right,.123+level+.157*rise+air*(d===1?.192:.028),z+air*.195);
    foot.rotation.set(.38*rise+.536*air,-d*(.34+.207*charge),0,'YXZ');
    foot.scale.setScalar(1.141);
    const p=crewV(d*.106,-.013,0).applyAxisAngle(crewUp,yaw*.42).add(j.waist.position);
    const pole=crewV(.393*d,0,-1);
    crewChain(j,d,false,p,foot.position,pole,.446,.438,1.109,d*.075);
 }
}
function crewIroArms(r,a,v,grip){
 const {j}=r,{run,step,open,hip,thrust,charge,ready,bend,attack}=v;
 const free=j['hand-1'];
 free.position.set(-.431-.19*attack,hip+.078+.437*ready-.091*run,-.224-.379*step+.271*thrust);
 free.rotation.set(.081-.78*ready,.223+ready*.836,.171);
 if(v.film){
    const p=v.film;
    free.position.lerp(crewV(-.397,hip+.493,-.391),p.arm);
    free.position.lerp(crewV(-.111,hip+.491,-.508),p.present);
    free.position.y+=p.offer*.028;
    free.rotation.x-=p.present*1.187;free.rotation.z-=p.present*.314;
 }
 if(v.s?.cover){
    free.position.lerp(crewV(-.156,hip+.346,-.489),open);free.rotation.x=-1.371;
 }
 for(const d of [-1,1]){
    const start=crewV(d*.214,.473,.003).applyQuaternion(j.waist.quaternion).add(j.waist.position);
    const hand=j['hand'+d];hand.scale.setScalar(1.108);
    const end=hand.position.clone().add(crewV(d*.048,0,.041).applyQuaternion(hand.quaternion));
    const bend=crewV(d*.619,-.722,.749);
    crewChain(j,d,true,start,end,bend,.328,.361,1,-d*.079);
 }
}
function crewIroPose(r,a,time,floor=null){
 const v=crewIroPosture(a,time);
 r.mesh.visible=true;
 r.mesh.position.set(a.x,a.y,a.z);
 r.root.rotation.y=a.yaw;
 r.root.scale.setScalar(1);
 crewIroBody(r,a,v);crewIroFeet(r,a,v,floor);
 const grip=crewIroBlade(r,a,v);
 crewIroArms(r,a,v,grip);
 r.enamel.set(v.open,v.s?.glance||0,+!!a.second,time);
 r.show.set(1,.92*sat((a.flash||0)/13)+.49*(v.s?.glance||0),.771+.341*v.ready,0);
}
