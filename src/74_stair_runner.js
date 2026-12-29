/* Local ground under both soles, sampled on this frame of the coil.
   Keep the old coat and the travelling coat on the same stride. */
function stairStand(q,t,phase,yaw,v){
 const a=stairAxis(q.s,t),step=.17;
 const fore=stairFoot(stairAxis(q.s+step,t),q.x);
 const back=stairFoot(stairAxis(q.s-step,t),q.x);
 const length=Math.max(.044,Math.hypot(fore.x-back.x,fore.z-back.z));
 const grade=(fore.y-back.y)/length,lean=a.camber-.046*q.x;
 const nx=a.dz*grade+a.dx*lean,nz=-a.dx*grade+a.dz*lean;
 const read=(x,z)=>{
    const u=x-P.x,w=z-P.z;
    const s=q.s+(a.dz*u-a.dx*w)*(2*step/length);
    const b=stairAxis(s,t);
    const r=b.dx*(x-b.x)+b.dz*(z-b.z);
    return stairFoot(b,r).y+.027;
 };
 const speed=Math.hypot(q.speed,q.dx);
 const p={x:P.x,y:P.y,z:P.z,yaw,speed,nx:-nx,ny:1,nz:-nz};
 const boots=crewHillWalk(p,phase,read,P.y+.751,v);
 return boots;
}
function stairPilot(v,q){
 const root=TK.root,body=TK.body,j=TK.j,blade=featherGear.blade;
 const t=q.tick*STEP,air=stairJump(q)/3.19;
 const phase=q.run*2.347+t*.044,run=ss(.089,7.17,Math.abs(q.speed));
 const step=Math.sin(phase)*run,bank=q.dx/6.578;
 const slide=ss(.1,.42,q.slip/stairRescue)*ss(1,.657,q.slip/stairRescue);
 const vault=ss(0,stairMount*.45,q.tick)*ss(stairMount,stairMount*.44,q.tick);
 const leap=Math.min(1,air+slide+vault);
 const landed=q.landing?ss(0,29,q.landing)*ss(42,31,q.landing):0;
 const since=113-q.flash,hit=ss(0,9,since)*ss(55,16,since);
 const strike=ss(0,23,since)*ss(58,38,since);
 const swing=ss(0,17,q.lift)*ss(stairSpring,stairSpring-25,q.lift);
 const current=1<<q.next;
 const gold=q.flash&&(q.gold&(q.lit&current?current:current>>1));
 const spin=gold&&!CALM?TAU*ss(7,84,since):0;
 const yaw=P.yaw-.37*bank;
 root.visible=true;root.position.set(P.x,P.y,P.z);
 root.rotation.set(0,yaw-spin,0,'YXZ');
 body.rotation.set(-.144*run+.182*leap-.189*landed,0,-.197*bank-.227*hit);
 body.position.y=.756-.091*landed+.115*leap+.037*Math.cos(phase*2)*run;
 j.torso.rotation.set(-.087*run-.197*landed-.241*hit,.213*step-.36*swing+.764*strike,.081*step);
 j.head.rotation.set(.144*run+.086*Math.sin(t*2.2)-.25*air,-j.torso.rotation.y*.824,-body.rotation.z*.476);
 for(const d of [-1,1]){
    const label=d<0?'L':'R',leg=j['l'+label],shin=j['k'+label];
    leg.rotation.set(lerp(.167+step*.877*d,1.16-.641*d,leap)+.383*landed,0,d*(.066+.281*slide));
    shin.rotation.set(-.295-.75*Math.max(0,step*d)-.856*leap-.603*landed,0,0);
 }
 const grip=ss(stairMount-54,stairMount+32,q.tick);
 j.aL.rotation.set(.145+.63*step-.221*strike,0,-.181-1.162*leap-.25*bank);
 j.eL.rotation.set(.342+.623*run-.264*leap,0,0);
 j.aR.rotation.set(.18-.36*step+1.316*swing-.845*hit,0,.26+.81*swing-.871*strike);
 j.eR.rotation.set(.357+.716*leap-.418*strike,0,0);
 const feet=!q.lift&&!q.slip&&q.tick>=stairMount;
 if(feet&&!hillClassic){
    const old=v.owner===q&&v.tick<q.tick&&q.tick-v.tick<17?v.stride:null;
    const stride=v.owner===q&&v.tick===q.tick&&v.stride?v.stride:stairStand(q,t,phase,yaw,old);
    hillStride=v.stride=stride;
    body.position.y=stride.y-P.y;
    j.torso.rotation.x+=stride.pitch;
 }else v.stride=hillStride=null;
 v.owner=q;v.tick=q.tick;
 blade.root.visible=grip>.01;
 inHand(blade,TK,1.931-.938*swing-1.836*strike,.286+.647*swing-1.05*strike,.217+.26*bank);
 blade.root.scale.setScalar((.823+.556*swing+.275*hit)*grip);
 quillSeals(blade,journal.duels);blade.glow.material.opacity=.447+.486*air;
 root.updateMatrixWorld(true);
 const active=!CALM&&since<42;
 v.trail.sample(blade.root,t,active,gold?0xffe267:0x46ffff,'swift',since*STEP);
 v.tip=blade.root.localToWorld(crewV(.16,.013,-1.88));
}
