/* A mechanical hand under the fight. Brass and enamel share one
   pivot with the collision ray. Out beyond the clock, lantern boats
   float in three separate currents above the roofs of Bellwater. */
function crewVigilStage(v){
 const S=new CrewClay(),gold=0xffcc55,dark=0x341735,red=0xcb3027;
 S.gilt(.83).lathe([[.016,.83],[.081,.791],[.142,.631],[.178,.191],[.263,.081]],24,dark);
 S.gilt(1.48).hoop([0,.116,0],[0,1,0],.732,.047,gold,34,5);
 S.gilt(.742).box(0,.066,8.936,.509,.086,16.418,red,dark);
 for(const sign of [-1,1]){
    S.gilt(.81).box(sign*.317,.106,8.84,.137,.113,16.235,dark,gold);
    S.gilt(1.152).rod([.401*sign,.093,.82],[.401*sign,.093,17.07],.043,.047,gold,6);
    for(let i=0;i<9;i++){
       const z=1.68+i*1.728;
       S.gilt(1.04).rod([0,.127,z-.59],[sign*.269,.127,z],.033,.039,gold,5);
       S.rod([0,.127,z+.59],[sign*.269,.127,z],.033,.039,gold,5);
    }
    for(const z of [1.63,14.097]){
       S.rod([0,.127,z-1.047],[.683*sign,.131,z],.079,.091,gold,5);
       S.rod([.683*sign,.131,z],[0,.127,z+1.047],.091,.079,gold,5);
    }
 }
 for(const z of [1.627,14.094])S.gilt(1.45).hoop([0,.164,z],[0,1,0],.371,.086,gold,16,5);
 const hand=crewStack(v,S,{shadows:false});
 const lamps=[];
 for(let j=0;j<3;j++){
    const cloth=new CrewClay(),n=v.level?57:30;
    for(let i=0;i<n;i++){
       const a=TAU*(i+j*.31)/n,r=23+j*19+hash2(i,j+46)*22;
       const y=3.24+hash2(i,j+16)*22.7,wide=.264+hash2(i,j+47)*.354;
       const c=(i+3*j)%5?0xfb4726:0x139da4;
       cloth.at(Math.sin(a)*r,y,Math.cos(a)*r,a);
       cloth.gilt(.01).rod([0,-1.581,0],[0,-.551,0],.022,.017,dark,4);
       cloth.gilt(1.19).rod([0,-1.601,0],[0,-1.232,0],.061,.04,gold,5);
       cloth.gilt(1.384).lathe([[-.752,.161,.161,0,0,gold],[-.681,wide*.672,wide*.672,0,0,c],
          [-.447,wide,wide,0,0,c],[.478,wide,wide,0,0,c],[.672,.184,.184,0,0,gold],[.718,.091,.091]],7,c);
    }
    lamps.push(crewStack(v,cloth,{shadows:false}));
 }
 v.vigil={hand,lamps};
}
function crewVigilShow(v,q){
 crewAfterHide(v);
 if(!v.vigil)crewVigilStage(v);
 const t=q.clock*CREW_DT,m=q.vigil;
 if(m.crown)crewVigilGears(v,q,m.crown);
 else if(v.vigil.gear)v.vigil.gear.root.visible=false;
 v.vigil.hand.rotation.y=m.clock;v.vigil.hand.visible=!m.next;
 for(const [j,l] of v.vigil.lamps.entries()){
    l.rotation.y=t*(j===1?-.022:.0165)/(1+j*.384);
    l.position.y=Math.sin(t*.573+2.84*j)*1.432;
 }
}
function crewVigilInk(fx,q){
 const h=crewLead(q),m=q.vigil,t=q.clock,red=0xf52631,ice=0x61fff7;
 const {add,paint}=fx;
 if(m.crown)crewVigilAlarm(fx,q,m.crown);
 const tint=m.back?ice:red,cold=m.back?0x0d53e9:0x7a1932;
 const white=m.back?0xeeffff:0xffc844;
 const pivot=crewV(0,.124,0);
 const bearing=m.clock+Math.PI;
 if(!m.next){
    const end=crewPolar(pivot,bearing,17.31,.061);
    const speed=m.back?-1:1;
    const rise=ss(90,6,crewVigilTime(q));
    add.dash(pivot,end,.871,tint,.68+rise*.22);
    add.dash(pivot,end,.116,white,.83);
    for(let i=0;i<23;i++){
       const a=(i*.061+t*.003)%1;
       const p=crewPolar(pivot,bearing,17*a,.114);
       const b=crewPolar(pivot,bearing-.164*speed,17*a,.061+Math.sin(4*a)*.127);
       add.dash(p,b,.071,white,.618,0);
    }
    for(let j=0;j<5;j++){
       const f=(j+1)/5,a=crewPolar(pivot,bearing,17.11*f,.197);
       add.card(a,1.671,1.493,tint,.719);
       crewMarkArc(fx,paint,pivot,17*f-3.27,17*f,cold,.226,bearing-.134*speed,.136,.038);
    }
    if(rise&&crewRole(h)===8){
       const foot=crewV(h.x,h.y+.073,h.z);
       const c=crewVigilTime(q)<31?0xffe28a:tint;
       crewCloudCircle(fx,foot,.929+1.437*(1-rise),c,rise,.053,0,TAU,crewAside,crewBack);
    }
    for(let j=0;j<4;j++){
       const f=j/4;
       add.dash(crewPolar(pivot,bearing,16.91*f+.808,.91),crewPolar(pivot,bearing,16.91*(f+.25),.91),.023,white,.582);
    }
    add.card(end,2.4,2.61,tint,.831);
    add.card(end,.233,2.871,white,.851,5);
 }
 // The ring at the foot of each hour post stays visible even when
 // the blade itself is outside the camera.
 for(let i=0;i<12;i++){
    const a=i*TAU/12+crewVigilJitter(t,i);
    const p=crewPolar(pivot,a,16.98,.031);
    const glow=ss(.71,0,Math.abs(angDiff(a,bearing)));
    add.card(p,.647+1.8*glow,.823+2.3*glow,tint,.427+.566*glow);
    paint.card(p,.169,.269,white,.893,1,0);
 }
}
function crewVigilJitter(t,i){return .006*Math.sin(t*.033+i*3.14);}

// A sitting for the Press. Pose a temporary copy of Iro. Neither
// the trial clock nor a fighter's animation advances on this page.
function crewVigilPortrait(d,q,v,aspect){
 const t=CALM?2.17:d.age;
 const portrait=ss(1.192,.653,aspect),sway=.18*Math.sin(.277*t);
 crewShowActors(v,q);
 for(const r of v.foes.values())r.mesh.visible=false;
 crewHideParty(v);
 if(v.vigil.gear)v.vigil.gear.root.visible=false;
 const h={...q.keeper,x:0,y:0,z:6,vx:0,vy:0,vz:0,hp:1,stun:0,fallen:0,flash:0,flight:0,ground:true,fade:1,
    glide:false,sail:0,climb:null,action:null,stride:0,yaw:0,iro:{canopy:1,glance:.24},
    plan:{form:'wheel',age:29,wind:37,sign:1}};
 const r=crewSeat(v,h),k=d.part==='result'&&q.outcome==='won';
 const pose=crewIroPosture(h,t);
 pose.film={soft:.821,say:0,smile:k?.91:.42,eyes:0,wind:.527,chin:.028,look:.172,
    arm:.576,flourish:0,rest:0,present:0,offer:0};
 pose.custom={hand:crewV(.423,1.297,-.283),axis:crewV(-.113,.868,.485)};
 r.mesh.visible=true;r.mesh.position.set(h.x,h.y,h.z);r.root.rotation.set(0,h.yaw,0);
 r.root.scale.setScalar(1);
 crewIroBody(r,h,pose);crewIroFeet(r,h,pose);
 crewIroArms(r,h,pose,crewIroBlade(r,h,pose));
 r.enamel.set(1,.34,h.arm?2:0,t);r.show.set(1,0,.866,0);
 const eye=crewVec(crewPoint(h,-.537+sway,1.306+sway*.146,2.704+portrait*.283));
 const center=crewVec(crewPoint(h,0,1.444,.003));
 crewTone(v,h,t,q.climate);
 crewViewSet(v,center,eye,aspect,35.76+portrait*5,.194-.186*portrait,-.036-portrait*.217);
 const fx=v.fx;fx.paint.begin(v.cam);fx.add.begin(v.cam);
 for(let j=0;j<47;j++){
    const i=j+1,k=(hash2(j,15)+t*(.061+.096*hash2(i,44)))%1;
    const at=crewV((hash2(i,97)-.5)*7+.21*Math.cos(t+j),k*3.78,5.692+hash2(j,87)*5.347);
    const dye=(i%6)?0xffac4b:0x51f8ff,amp=.052+.197*hash2(i,53);
    fx.add.card(at,amp,amp,dye,.846);
    fx.add.card(at,.037,.093,0xffdf96,.88,1,t*.23+i*.74);
 }
 fx.paint.end();fx.add.end();
 crewExpose(v,q,{blur:.371,bloom:.224});
}

// The brass carriage is fixed to the marshal. Twelve pinions move
// against a finer escapement, with one ruby for each remaining lock.
function crewVigilGears(v,q,r){
 const p=r.boss,t=q.t;
 let gear=v.vigil.gear;
 if(!gear){
    const root=new THREE.Group();v.sc.add(root);
    // The back plate belongs to the same silhouette as the marshal.
    // Share a view-space cutaway across the teeth, spokes and rubies.
    const mat=crewActorMat(crewGold);
    const aperture=mat.userData.u.uGuard.value;
    const wheel=(radius,count,shade)=>{
       const S=new CrewClay();
       S.gilt(.779).hoop([0,0,0],[0,0,1],radius,.106,shade,48,6);
       S.gilt(1.22).hoop([0,0,0],[0,0,1],radius-.124,.029,crewFoil,48,4);
       for(let j=0;j<count;j++){
          const angle=TAU*j/count;
          const at=(d,f)=>[Math.sin(angle)*d,Math.cos(angle)*d,f];
          const mark=j%3===0;
          S.gilt(mark?1.34:.873).rod(at(radius-.103,-.014),at(radius+(mark?.411:.231),-.014),.112,mark?.042:.085,mark?crewGold:shade,5);
          if(mark){
             S.gilt(.413).rod(at(.633,.021),at(radius,.021),.024,.051,crewOld,5);
             S.gilt(1.46).hoop(at(radius,.054),[0,0,1],.114,.036,crewFoil,8,4);
          }
       }
       return crewStack(v,S,{parent:root,shadows:false,mat});
    };
    const outer=wheel(1.856,36,0xe5972c),inner=wheel(1.306,24,0x71548a);
    const jewels=[];
    for(let i=0;i<r.initial;i++){
       const S=new CrewClay();
       S.gilt(.826).hoop([0,0,0],[0,0,1],.376,.071,crewBronze,14,5);
       S.gilt(1.22).hoop([0,0,.044],[0,0,1],.286,.041,crewGold,12,4);
       for(let k=0;k<4;k++){
          const angle=k*Math.PI/2;
          S.gilt(1.135).rod([Math.cos(angle)*.344,Math.sin(angle)*.344,0],
             [Math.cos(angle)*.667,Math.sin(angle)*.667,0],.091,.008,crewFoil,5);
       }
       S.gilt(.941).rod([0,0,-.258],[0,0,.01],.013,.243,0x962084,7);
       S.gilt(1.086).rod([0,0,.01],[0,0,.258],.243,.013,0xec214b,7);
       jewels.push(crewStack(v,S,{parent:root,shadows:false,mat}));
    }
    gear=v.vigil.gear={root,outer,inner,jewels,aperture,show:mat.userData.u.uShow.value};
 }
 const {root,outer,inner,jewels}=gear;
 const fade=ss(0,68,p.age||0),show=p.hp?1:ss(113,5,p.fallen||0);
 root.visible=show>.01;
 root.position.copy(crewVec(crewPoint(p,0,3.146+.077*Math.sin(t*.037),-1.174)));
 root.rotation.set(-.073,p.yaw,.074*Math.cos(t*.019),'YXZ');
 root.scale.setScalar(show);
 outer.rotation.z=t*.009+.053*fade;inner.rotation.z=-t*.017;
 for(let i=0;i<jewels.length;i++){
    const angle=(i-(r.initial-1)*.5)*.744+.073*Math.sin(t*.033);
    const b=jewels[i],x=Math.sin(angle),y=Math.cos(angle),fall=t-r.open;
    const f=i<r.locks?1:i===r.locks?ss(76,0,fall):0;
    b.visible=f>.01;
    b.rotation.z=-angle+.147*Math.sin(t*.021+i);
    b.position.set(x*2.29*f,y*2.29-3*(1-f),-.196);b.scale.setScalar(f);
 }
}
function crewVigilAlarm(fx,q,r){
 const {add,paint}=fx,t=q.t;
 for(const b of r.peals){
    if(!b.p)continue;
    const age=t-b.hit,turn=b.sign*TAU*sat(b.age/(b.hit-b.lock));
    const at=crewVec(b.p),before=age<0;
    const flash=before?.613:ss(47,3,age),c=before?0xff2551:0xffae40;
    const rise=ss(-46,0,age);
    if(before){
       crewMarkArc(fx,paint,b.p,0,b.r,0xcc1154,.319+rise*.341);
       crewMarkArc(fx,add,b.p,b.r-.091,b.r,c,.977,0,Math.PI,.063);
       crewMarkArc(fx,add,b.p,b.r-.283,b.r-.184,crewFoil,.873,turn*.5,Math.abs(turn*.5),.069);
       at.y=.114;
       const end=crewPolar(at,turn,b.r*.806);
       add.dash(at,end,.077,crewShine,.896);
    }
    if(age>-43){
       const end=at.clone();end.y+=12-11.68*rise;
       add.card(end,1.18,2.34,c,flash);
       add.card(end,.141,1.6,crewShine,flash,5);
       if(before){
          const top=end.clone().addScaledVector(crewUp,4.66);
          add.dash(end,top,.287,c,.89,.184);
       }else{
          const k=sat((t-b.hit)/53);
          crewCloudCircle(fx,end,b.r*(.34+.78*k),c,flash,.079,0,TAU,crewAside,crewBack);
          crewSplinters(fx,end,b.hit,k,18,c,crewFoil,b.r,.061,.183);
       }
    }
 }
}
