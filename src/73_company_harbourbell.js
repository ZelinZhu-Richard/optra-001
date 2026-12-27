/* The compass bell folds inward to ring. The four enamel petals
   have the same north, east, south and west colours as the streets. */
function crewHarbourBell(v){
 const bell=crewTailor('compass-bell',g=>{
    g.joint(null,'root',0,0,0,S=>{
       S.gilt(.643).lathe([[-.397,.331],[-.34,.567],[-.249,.538],[-.183,.446],[.023,.384],
          [.268,.311],[.433,.14],[.46,.077]],16,
          (k,n)=>n===1?crewGold:n===2?0x873c16:n===3?crewFoil:n===7?crewGold:k%2?0xebb241:0xb76122,0,.094);
       S.gilt(.837).hoop([0,.584,0],[0,0,1],.177,.042,crewGold,16,4);
       S.gilt(1.572).jewel(0,-.506,0,.132,.186,.132,0xffd776,8,3);
       for(let i=0;i<8;i++){
          S.at(0,0,0,i*TAU/8).gilt(1.742);
          S.badge(0,-.049,-.429,.073,.126,-.064,crewFoil,crewGold);
       }
    });
    for(let i=0;i<8;i++)g.joint('root','petal'+i,0,-.642,0,S=>{
       const b=CREW_PLEAT_WARDS[i>>1],low=[0,-.187,-.12],tip=[0,.572,-1.256],fold=[0,.161,-.841];
       const left=[-.277,.082,-.725],right=[.274,.02,-.743];
       S.gilt(.221).tri(low,fold,left,b.ink).tri(low,fold,right,b.trim);
       S.tri(left,tip,fold,b.cloth).tri(right,tip,fold,i%2?b.ink:b.trim);
       S.gilt(.861).line([low,left,tip,right,low],.017,crewGold,4);
       S.gilt(1.497).jewel(...tip,.061,.102,.059,b.trim,5,2);
    });
 },0xffcb68);
 v.sc.add(bell.mesh);
 v.live.push(()=>crewDropRig(bell));
 return bell;
}
function crewBellSignal(q,m){
 const l=q.book.pleat,t=q.clock*CREW_DT,p=CREW_PLEAT;
 const free=!m&&l.lit===15&&!q.pleat.arrival;
 const out=m?.mode==='out'&&m.secret,age=m?q.t-m.since:0;
 const home=m?.mode==='won'&&m.secret;
 if(!free&&!out&&!home)return;
 const open=out?ss(1193,1342,age):1;
 const ascend=out?ss(1413,1578,age):0;
 const y=p.y+open*(1.876+Math.cos(t*2.417)*.163)+ascend*7.173;
 const fade=(out?ss(1481,1596,age):0);
 const scale=home?.626:open*(1-fade);
 if(scale<.005)return;
 return {x:p.x,y:home?p.y+5.19+.237*Math.sin(t*2.63):y,z:p.z+(home?2.302:0),
    t,scale,open,ascend,home,out};
}
function crewBellPose(v,q,m){
 const p=v.pleat,l=q.pleat&&crewBellSignal(q,m);
 if(!l){if(p.seal)p.seal.mesh.visible=false;return;}
 const r=p.seal??=crewHarbourBell(v);
 r.mesh.visible=true;r.mesh.position.copy(l);r.mesh.scale.setScalar(l.scale);
 r.j.root.rotation.y=l.t*.447;
 r.j.root.rotation.z=.096*Math.sin(l.t*3.184)+l.ascend*.436;
 for(let i=0;i<8;i++){
    r.j['petal'+i].rotation.set(-.248+.118*Math.sin(i*.794+l.t*3.171)+l.ascend*.326,i*TAU/8,0,'YXZ');
 }
 r.show.set(1,0,.21+.11*Math.sin(l.t*2.16),0);
}
