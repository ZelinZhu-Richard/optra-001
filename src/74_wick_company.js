/* The companies are remembered in the order on the three panes.
   Accompany the courier along the undisturbed route. Bank and steering
   change the distance to the animal, never its position in the world. */
function wickCompany(v,q){
 v.passengers=[];
 const keep=(root,r)=>{
    v.passengers.push(r);root.add(r.mesh);r.mesh.castShadow=r.mesh.receiveShadow=false;return r;
 };
 return [0,1,2].map(i=>{
    const verse=q.knots[6*i].verse;
    const root=branch(v.sc);
    root.visible=false;
    const a={root,verse,i,d:i===1?-1:1,color:wickVoice(q.names[i]).color};
    if(verse===0){
       if(q.names[i]==='surf'&&journal.wick?.wake)a.fin=keep(root,finRig(true));
       a.rays=[5,1,3].map((id,j)=>!j&&a.fin?null:keep(root,crewManta(id)));
    }
    if(verse===1){
       const m=a.sails=flock(sparkJunk(),16,{shadow:false});
       root.add(m);m.material.emissive.setHex(0x581f0e);
    }
    if(verse===2){
       a.hawk=makeHawk(true);root.add(a.hawk.root);
       a.hawk.root.visible=true;a.hawk.shadow.visible=false;
       a.young=[false,true].map(g=>keep(root,crewLetterwingRig(g)));
    }
    if(verse===3)a.train=wickVermilion(v,q,a);
    if(verse===4)a.flock=['mill','lamp','pin','clip','mill','lamp','pin'].map(h=>keep(root,crewMothRig(h)));
    if(verse===5){
       a.white=keep(root,crewAlbaRig());a.frame=crewAlbaFrame();
       a.young=[true,false,false].map(g=>keep(root,crewLetterwingRig(g)));
    }
    return a;
 });
}
function wickOverture(u){
 return {arrive:ss(-1.35,2.75,u),exit:ss(19.623,21.93,u),
    meet:ss(14.751,19.081,u)*ss(21.38,19.637,u),
    salute:ss(17.719,18.99,u)*ss(20.829,19.376,u)};
}
function wickFellow(a,q,u,n,slim){
 const {arrive,exit,meet,salute}=a.t;
 const d=a.d*(n%2?-1:1),i=a.i,y=u*1.127+1.91*n;
 const lane=i*20.5+u,b=wickBasis(q.names,lane);
 const par=n?1:0,turn=angDiff(wickBasis(q.names,lane+1.16).yaw,b.yaw);
 const high=.94*ss(2.98,5,lane)*ss(9.35,7.85,lane);
 const along=37.5-12.16*arrive+Math.sin(.628*y)*6.37+8.76*n;
 const wide=19-6.13*slim+13.137*(1-arrive)+Math.sin(.874*y)*3.537+4.436*n;
 const close=lerp(1,.682,meet*(1-par));
 const afar=along*close+16*exit;
 const step=wide*close*(1-.4*meet)+exit*36;
 const x=step*d;
 const s=lerp(1,.413,slim);
 // After the last salute the company climbs over the ridge north of
 // Quire. Let them gain height before they turn back inland.
 const up=3.041+ss(7.73,3.413,lane)*2.826+(1-arrive)*7.42+n*2.014+24.5*exit+
    (i===2?ss(19.983,21.527,u)*37:0);
 const h=up+(a.verse===1?-5.169:a.verse===0?1.242:0)+2.84*Math.sin(.74*y)+clamp(b.slope,-.82,.713)*afar*(1-meet*.831)+high*5.164;
 const normal=turn*.733+a.d*meet*.529;
 const yaw=b.yaw+normal;
 const heading={...b,fx:-Math.sin(yaw),fz:-Math.cos(yaw)};
 const fly=sparkPoint(heading,x,h,afar);
 const bank=d*(.176*Math.cos(.88*y)+.332*salute)-.329*turn;
 const scale=ss(-1.35,1.48,u)*ss(21.93,20.58,u);
 return {...fly,pitch:Math.atan(b.slope)*.761+.092*Math.sin(.647*y)+exit*.63,
    yaw:yaw-.152*d+.305*Math.cos(y*.517)+a.d*salute*1.343-d*exit*.98,
    bank,size:Math.max(.001,scale*(1-.114*n)*(.693+.307*s)*(.777+.245*meet)),beat:y};
}
function wickCompanions(v,q){
 const t=q.time,slim=ss(1.481,.42,camera.aspect);
 for(const a of v.companies){
    const u=t-20.5*a.i;
    a.root.visible=u>=-1.35&&u<21.93;
    if(!a.root.visible)continue;
    const {salute}=a.t=wickOverture(u);
    const at=n=>wickFellow(a,q,u,n,slim);
    const f=at(0);
    if(a.fin)wakeInTheSky(a,f,t,salute);
    if(a.rays)for(const [i,r] of a.rays.entries()){
       if(!r)continue;
       const p=i?at(i):f;
       crewRayPose(r,{...p,size:p.size*(i?.671:.728),pulse:.46+.23*Math.sin(p.beat)},t);
    }
    if(a.sails)wickRedSails(a,t,at);
    if(a.hawk){
       const r=a.hawk;
       sparkFloat(r.root,f);
       r.root.rotation.set(f.pitch,f.yaw,f.bank,'YXZ');
       r.root.scale.setScalar(f.size*1.512);
       r.move({b:{phase:0,move:'wing'}},t,
          {wind:.351*salute,attack:0,breakdown:0,charge:0,phase:0,release:0,intro:0});
       r.body.position.y-=2.09;
    }
    if(a.train)a.train(u,t);
    if(a.flock)for(const [i,r] of a.flock.entries()){
       const p=i?at(i):f;
       sparkFloat(r.mesh,p);r.mesh.scale.setScalar(p.size*(1+.327*salute));
       r.mesh.rotation.set(p.pitch-.431,p.yaw,p.bank+Math.sin(p.beat)*.23,'YXZ');
       wickWingbeat(r,t*.673+i*2.69,.674,.04);
    }
    if(a.white){
       const m=a.frame;
       crewAlbaPose(m,Math.round((t+4)*CREW_HZ));
       m.x=m.y=m.z=0;m.pitch=f.pitch;m.yaw=f.yaw;
       crewAlbaPoseRig(a.white,m,t,a.d*.35*salute,salute);
       sparkFloat(a.white.mesh,f);
       a.white.mesh.scale.setScalar(f.size*.221);
    }
    if(a.young)for(const [i,r] of a.young.entries()){
       const p=at(i+1);
       crewLetterwingPose(r,{...p,open:1,light:.135+.32*salute},t+i*1.71,p.size*1.521);
    }
    if(!a.train){
       v.shine.dot(f.x,f.y,f.z,14*f.size,a.color,.215+.096*salute);
       for(let i=0;i<19;i++){
          const h=(t*.46+i*.618+2)%1;
          const s=h*2.693;
          const p=sparkPoint({...f,fx:-Math.sin(f.yaw),fz:-Math.cos(f.yaw)},
             Math.cos(19*i)*s,Math.sin(i*3)*s,-h*11);
          v.shine.dot(p.x,p.y,p.z,1.31*f.size,a.color,.795*(1-h));
       }
    }
 }
}
function wickRedSails(a,t,at){
 const m=a.sails,root=at(0),d=a.d;
 for(let i=0;i<16;i++){
    const p=i===0?root:at(i%4+1),u=Math.ceil(i/4),k=i%2?1:-1;
    const z=sparkPoint({...p,fx:-Math.sin(p.yaw),fz:-Math.cos(p.yaw)},
       (u-1)*k*16*d,Math.sin(t*.43+4.432*i)*2.16+u*2.313,u*14);
    const f=i?z:p,sw=.173*Math.sin(t*.71+i);
    setInst(m,i,f.x,f.y,f.z,Q4.setFromEuler(E3.set(p.pitch*.536,p.yaw+k*.42,p.bank*.523+sw,'YXZ')),p.size*(i?.842:1.109));
 }
 m.count=16;m.instanceMatrix.needsUpdate=true;
}
