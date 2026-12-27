function crewSaddleView(v,q,time){
 const s=q.stag,o=s.o;
 if(s.show<.009)return;
 if(!v.stag){
    v.stag=crewEnemyRig('aster');v.sc.add(v.stag.mesh);
 }
 const stag=v.stag,k=CREW_STAG_SCALE;
 crewEnemyPose(stag,o,time);
 stag.root.scale.setScalar(k);
 stag.show.x=s.show;
 stag.show.z=lerp(.061,.673,s.stance);
 stag.mesh.castShadow=s.show>.47;
 if(s.on)crewRiderPose(v.heroes[q.front],stag,q,crewLead(q),time);
 else{
    for(const d of [-1,1])stag.j['iron'+d].position.set(.827*d,-.853,.124);
 }
 if(crewHasDawn(q.book.port?.archive)&&!q.book.hart.foldWings){
    crewDawnPose(v,stag,time,s.wings||0,s.show,s.o.bank||0);
 }
}
/* The tack follows both solved skeletons. No camera-facing reins. */
function crewStagReins(fx,v,q,stag,s,a){
 const actor=v.heroes[q.front],t=q.t;
 const color=s.rank===2?0xffb348:0xe45126;
 const {paint,add}=fx;
 for(const d of [-1,1]){
    const left=stag.j.head.localToWorld(crewV(d*.266,-.346,-.777));
    const point=actor.j['hand'+d].getWorldPosition(crewV());
    const bit=stag.j.neck.localToWorld(crewV(d*.592,.748,.014));
    const cast=ss(0,13,t-s.cast)*ss(39,15,t-s.cast);
    if(d===1){
       point.lerp(actor.j['hand-1'].getWorldPosition(crewV()),cast);
       const hand=actor.j.hand1.getWorldPosition(crewV());
       if(cast>0){
          const glow=crewDyeFor(a.slot,'bright');
          add.card(hand,.461,.461,glow,cast*.91);
          add.card(hand,.051,.421,0xffdfa1,cast,1,s.head);
       }
    }
    for(const [from,to] of [[left,bit],[bit,point]]){
       let p=from;
       for(let i=1;i<=7;i++){
          const f=i/7,z=from.clone().lerp(to,f);
          z.y-=4*f*(1-f)*(.093+.022*Math.sin(t*.116+d+f));
          paint.dash(p,z,.024,0x411f26,.947);
          add.dash(p,z,.012,color,.733);
          p=z;
       }
    }
    const buckle=stag.j.body.localToWorld(crewV(.869*d,.059,.247));
    if(s.rank===2){
       add.card(buckle,.233,.233,0xffb744,.537);
       add.card(buckle,.066,.133,0xffffe5,.86,1);
    }
 }
}
function crewStagInk(fx,v,q){
 const s=q.stag,o=s.o,a=crewLead(q),stag=v.stag;
 if(!stag?.mesh.visible)return;
 crewDawnInk(fx,v,q.t/120,s.wings||0);
 const t=q.t,{paint,add}=fx;
 const at=crewPrintAt(fx,o.x,o.z,.034,o.y+.468);
 const k=s.show*ss(6.88,0,o.y-at.y);
 paint.card(at,.899,1.698,0x192339,.452*k,7,o.yaw,crewAside,crewBack);
 if(!s.on)return;
 crewStagReins(fx,v,q,stag,s,a);
 const call=ss(96,0,t-s.call),jump=ss(62,0,t-s.leap);
 const gold=s.rank===2?0xffc951:0x8dfbec;
 if(call||jump){
    const base=crewVec(o),w=Math.max(call,jump);
    const radius=1.81-.797*w;
    crewArc3D(add,base,radius-.061,radius,gold,w*.876,0,Math.PI,.264*w,32);
    const n=fx.level?24:9;
    for(let j=0;j<n;j++){
       const r=j*2.399+t*.021;
       const v=crewPolar(base,r,.919+.322*Math.sin(j*1.37),.125+hash2(j,31)*4.8*(1-w));
       add.card(v,.064,.143,gold,w,1,t*.029+r);
    }
 }
 if(s.stance>.02){
    for(const d of [-1,1]){
       const tip=stag.j['crown'+d].localToWorld(crewV(d*1.113,1.281,.267));
       const back=crewVec(crewPoint(o,1.469*d,3.011,-3.36));
       add.dash(tip,back,.124,gold,.761*s.stance,0,3,.1);
    }
 }
 for(const mark of s.traces){
    const age=(q.t-mark.t)/164;
    const wet=mark.wet;
    if(age<0||age>1||!wet&&!mark.dash&&s.rank<2&&age>.294)continue;
    const h=wet?crewWaterline(q,mark.x,mark.z):mark.y;
    const p=crewVec(crewPoint({...mark,y:h},mark.side?.29:-.29,.063,0));
    const scale=wet?.347+age*1.046:.189+.477*age;
    const glow=wet?0x98eeff:gold;
    const fade=(1-age)**2;
    if(wet){
       crewArc3D(add,p,scale,scale+.027,glow,.931*fade,0,Math.PI,.013,15);
       add.card(p,.591,1.354,0x90f4ff,.331*fade,2,-mark.yaw,crewAside,crewBack);
    }else add.card(p,.241,.352,gold,.56*fade,2,-mark.yaw,crewAside,crewBack);
    if(fx.level>0&&(mark.dash||s.rank===2||wet)){
       const d=mark.side?1:-1;
       for(let j=0;j<3;j++){
          const point=crewPolar(p,2.091*j+mark.yaw,age*(.353+.467*j),.81*age+Math.sin(age*Math.PI)*.521*j);
          add.card(point,.036,.117,gold,fade*.893,1,d*t*.079+j*2.12);
       }
    }
 }
}
