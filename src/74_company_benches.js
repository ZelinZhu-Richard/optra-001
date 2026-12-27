/* A floating paper lantern marks a bench without adding a collision
   wall across a familiar route. The animal alights in the open lid. */
function crewBenchLantern(role){
 const tint=CREW_BEASTS[role].tone,deep=crewPaint(tint,.481);
 return crewTailor('fold-lantern-'+role,g=>{
    g.joint(null,'root',0,0,0,S=>{
       S.lathe([[-.636,0],[-.502,.111,undefined,0,0,crewGold],[-.404,.092,undefined,0,0,crewBronze],
          [-.361,.246,undefined,0,0,deep],[-.216,.417,undefined,0,0,tint],[-.164,.48,undefined,0,0,crewGold],
          [-.118,.483,undefined,0,0,crewEdge],[-.077,.523,undefined,0,0,crewGold],[-.047,.51,undefined,0,0,0x522b46],
          [-.021,.441],[-.021,0]],8,deep);
       for(let i=0;i<8;i++){
          S.at(0,0,0,i*TAU/8);
          S.rod([0,-.393,.143],[0,-.196,.427],.012,.021,crewGold,5);
          S.gilt(1.69).badge(0,-.197,.429,.056,.091,.027,crewFoil,tint).gilt(0);
       }
       S.reset().gilt(1.71).hoop([0,-.003,0],[0,1,0],.376,.011,tint,18,5);
       S.jewel(0,-.612,0,.065,.112,.065,crewPaper,8,5);
    });
    g.joint('root','dial',0,.522,.217,S=>{
       for(const d of [-1,1]){
          const portion=Math.PI*(d+1)*.5;
          S.hoop([0,0,0],[0,0,1],.739,.014,crewGold,21,5,portion+.086,portion+2.827);
          S.gilt(1.77).hoop([0,0,0],[0,0,1],.694,.009,tint,19,4,portion+.134,portion+2.461).gilt(0);
          for(let k=0;k<4;k++){
             const t=portion+.584+k*.53;
             const x=Math.sin(t),y=Math.cos(t);
             S.rod([x*.688,y*.688,0],[x*.804,y*.804,0],.014,.021,crewBronze,5);
             S.gilt(1.68).jewel(x*.821,y*.821,0,.036,.038,.038,crewPaper,7,3).gilt(0);
          }
       }
    });
    // An accordion of pale paper opens only during the fitting.
    // Its folds sit behind the darkest wing tips, clear of the tail.
    g.joint('root','screen',0,.544,.451,S=>{
       const cool=role===0||role===3||role===4||role===7;
       const col=cool?[0x15516b,0x123854,0x1e7590]:[0xffdc92,0xffc371,0xf69b54];
       const arc=(i,r,z=0)=>[Math.sin(i*TAU/32)*r,Math.cos(i*TAU/32)*r,z];
       S.gilt(cool?1.34:1.05);
       for(let i=0;i<32;i++){
          const a=arc(i,.698,i%2?.018:0),b=arc(i+1,.698,i%2?0:.018);
          S.tri([0,0,.093],a,b,col[i%2],7);
          S.tri(arc(i,.666,-.005),arc(i+1,.666,-.005),arc(i+.5,i%4?.608:.512,.003),col[2],7);
          if(i%2===0){
             const p=arc(i+.5,.635,-.017);
             S.jewel(...p,.011,.011,.009,crewFoil,5,2);
          }
       }
       S.gilt(1.56).hoop([0,0,-.017],[0,0,1],.693,.014,crewGold,32,5);
    });
    for(const d of [-1,1])g.joint('root','slip'+d,.431*d,-.151,0,S=>{
       S.rod([0,0,0],[0,-.168,.012],.011,.009,crewGold,5);
       S.strip([[0,-.139,.011],[0,-.241,.008],[.057*d,-.414,.019],[.008*d,-.617,.071]],
          [.036,.074,.067,.048],.007,[0,0,1],tint,deep,crewGold);
       S.gilt(1.44).badge(.029*d,-.29,-.002,.031,.064,-.012,crewPaper,crewOld);
    });
 },tint);
}
function crewBenchHide(v,dispose=false){
 if(!v.benches)return;
 for(const {lamp,pet} of v.benches.values())for(const r of [lamp,pet]){
    if(dispose)crewDropRig(r);else r.mesh.visible=false;
 }
 if(dispose)v.benches.clear();
}
function crewBenchSeat(v,q,p,time,closeup=false){
 const role=p.id,a=crewLead(q),dist=crewGap(a,p);
 const table=v.benches??=new Map();
 let old=table.get(role);
 if(!old){
    const pet=crewBeastRig(role),lamp=crewBenchLantern(role);
    old={p,pet,lamp,yaw:crewYaw(p,a)};table.set(role,old);
    v.sc.add(pet.mesh,lamp.mesh);
 }
 const {pet,lamp}=old;
 const found=crewArmOwned(q.book,role,4),t=time+role*.317;
 const x=p.x,z=p.z,y=p.y+1.219+Math.sin(t*1.863)*.079;
 const angle=closeup?p.turn+Math.PI:dist<.64?old.yaw:crewYaw(p,a);
 old.yaw=angle;
 const small=ss(58,39,dist),near=closeup?1:ss(.172,1.211,dist);
 const show=near*small*(found&&!closeup?.789:1);
 lamp.mesh.visible=true;lamp.mesh.position.set(x,y,z);lamp.root.rotation.y=angle;
 lamp.j.dial.rotation.z=t*.432;
 lamp.j.screen.scale.setScalar(closeup?1:.0001);
 lamp.j.screen.rotation.z=-t*.114;
 for(const d of [-1,1])lamp.j['slip'+d].rotation.set(.223+.164*Math.sin(5*t+d),Math.sin(3*t)*.18,.289*d+.164*Math.sin(3*t+d));
 lamp.show.set(show,0,.417+.294*Math.cos(4.13*t),0);
 const size=[.777,.581,.686,.862,.546,.561,.513,.889][role];
 const lift=[.307,.574,.499,.334,.546,.548,.601,.287][role];
 const pos={x,y:y+lift+(role===0||role===3||role===7?0:.078*Math.sin(2.371*t)),z,yaw:angle+.413*Math.sin(t*.94),role};
 crewBeastPose(pet,pos,time,size,true);
 pet.show.x=show;pet.show.z=.533;
 return old;
}
function crewBenchShow(v,q){
 if(q.foldTrial||q.plane||q.archive?.line)return;
 const h=crewLead(q);
 for(const p of crewBenches(q)){
    if(crewGap(h,p)>58||Math.abs(h.y-p.y)>44)continue;
    crewBenchSeat(v,q,p,q.clock/120);
 }
}
function crewBenchInk(fx,v,q){
 if(!v.benches||q.foldTrial)return;
 for(const {p,lamp} of v.benches.values()){
    if(!lamp.mesh.visible)continue;
    const col=CREW_BEASTS[p.id].tone,t=fx.time,active=q.book.foldPin===p.id;
    const k=lamp.show.x,mid=lamp.mesh.position;
    const glow=crewV(mid.x,mid.y+.466,mid.z);
    fx.add.card(glow,.877,.892,col,.248*k);
    const gold=crewFoldGold(q.book,p.id);
    const star=crewV(mid.x,mid.y+1.692+.09*Math.sin(t*2.16),mid.z);
    crewFlair(fx,star,.784,k*.887,gold?.481:.257,gold?crewGold:col,crewShine);
    if(active||!crewArmOwned(q.book,p.id,4)){
       const top=crewV(star.x,star.y+(active?13.45:5.844),star.z);
       fx.add.dash(star,top,.49,col,.427*k,0,3,.27);
       fx.add.dash(star,top,.142,crewShine,.71*k,0,3,.26);
    }
    for(let j=0;j<3;j++)crewMarkArc(fx,fx.add,p,.816,.862,col,.734*k,t*.391+j*TAU/3,.79,.064,11);
    for(let j=0;j<8;j++){
       const u=(j*.125+t*.252)%1,a=j*2.413+t*1.41;
       const dot=crewPolar(p,a,.893+.29*(1-u),.114+u*3.11);
       fx.add.card(dot,.061,.127,j%2?col:crewPaper,k*.537*Math.sin(Math.PI*u),1,a*2);
    }
 }
}
