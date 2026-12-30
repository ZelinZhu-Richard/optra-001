/* Vesper's feather. A spine of nine little paper folds with the same
   navy, gold and vermilion edges as her wing. Pin a vane to each fold.
   Only the ink changes when Tuck frees her. */
const plumeStep=.042,plumeCount=9;
function plumeRig(free=false,silver=false){
 const r=crewTailor(silver?'silver-feather':free?'day-feather':'ink-feather',g=>{
    g.joint(null,'root');
    const blue=silver?0xe3f8ff:free?0x388fde:0x27407f,navy=silver?0x68a9dc:free?0x145aa1:0x161b47;
    const red=silver?0x70f9fd:free?0x7cebee:0xf03918,edge=silver?0xffffff:free?0xfffae2:0xffba3b;
    for(let i=0;i<plumeCount;i++){
       const f=i/(plumeCount-1),h=plumeStep;
       const stem='vane'+i;
       g.joint('root',stem,0,0,0,s=>{
          const radius=.0076-.0042*f;
          s.gilt(.474).rod([0,-.006,0],[0,h+.005,0],radius,radius*.94,crewGold,6);
          if(!i){
             s.gilt(.281).jewel(0,.008,0,.026,.023,.011,0x712439,9,5);
             s.hoop([0,.008,0],[0,0,1],.019,.0036,crewGold,10,4);
             s.gilt(1.08).badge(0,.008,-.013,.011,.016,-.008,crewFoil,edge);
             return;
          }
          const peak=i===plumeCount-1;
          const shape=Math.sin(f*Math.PI)**.69;
          for(const d of [-1,1]){
             const wide=peak?.019:(.024+.057*shape)*(1-.117*d);
             const rise=.053+.035*f+.006*d;
             const p=(x,y,z)=>[d*wide*x,rise*y,z*wide];
             const top=p(peak?.027:1,1,-.084);
             const a=[0,-.003,0],b=p(.65,.332,.038),c=p(.861,.911,.028),e=[0,h+.007,.002];
             const fill=i===2?red:i===6?edge:i%2?blue:navy;
             s.gilt(free?.239:.124);
             crewLeafFold(s,a,b,top,e,fill,i===6?crewOld:navy,[.037*wide*d,.004,-wide*.187]);
             s.tri(c,e,top,i%2?navy:blue);
             const lit=(i+d)%3===0;
             s.gilt(lit?1.537:.641);
             s.tri(p(.658,.49,-.121),p(.794,.813,-.123),top,lit?crewFoil:edge);
             if(i===3||i===5){
                s.gilt(1.032).line([p(.076,.146,-.086),p(.573,.436,-.19),p(.844,.826,-.126)],
                   [.0047,.0033,.00031],red,4);
             }
          }
       });
    }
 },free?0x29ddfb:0xf99d26);
 r.mesh.castShadow=r.mesh.receiveShadow=false;
 return r;
}
function plumeFlex(r,t,wind=0,fold=0,rest=0){
 const p=crewV(),step=crewV();
 for(let i=0;i<plumeCount;i++){
    const j=r.j['vane'+i],f=i/(plumeCount-1);
    const phase=-f*4.281,u=t*5.516+phase;
    const wave=a=>lerp(Math.sin(u+a),Math.sin(phase+a),rest);
    j.rotation.set(f*(.11+.25*wind*wave(Math.PI*.5)+.628*fold),
       -.064+f*(.373+.271*wind*wave(0)),
       f*(.362+.186*wind*wave(1.392)-.28*fold),'ZXY');
    j.position.copy(p);
    step.set(0,plumeStep,0).applyQuaternion(j.quaternion);
    p.add(step);
 }
 return p;
}

/* The forefinger meets the thumb over the little brass stud. Bend
   the remaining fingers around the quill without moving its base. */
function plumeFingers(p,t,close){
 packetFingers(p,1,crewV(),t,1,.168-.694*close);
 const finger=(i,points)=>packetDigit(p,1,i,points.map(a=>crewV(...a)));
 finger(0,[
    [.002,.044,-.034],[-.012,.102,-.079-.026*close],
    [-.054,.147,-.096],[-.081,.167-.028*close,-.084+.046*close]
 ]);
 finger(4,[
    [.054,-.045,.04],[-.026,.012,.063],[-.082,.064,.054],
    [-.111+.026*close,.136,.067-.063*close]
 ]);
}
function plumePinch(r,goal,t,reach,fold){
 const p=r.plunge||(r.plunge=plungeRig(r)),j=p.j;
 p.mesh.visible=true;
 j.breath.scale.setScalar(.0001);j['palm-1'].scale.setScalar(.0001);
 const palm=j.palm1,size=.478;
 palm.scale.setScalar(size);
 const spin=new THREE.Euler(.18-.592*fold,.635-.916*fold,-.374+.699*fold,'YXZ');
 palm.quaternion.setFromEuler(spin);
 const point=crewV(-.084,.137,-.017);
 const grip=r.mesh.worldToLocal(goal.clone());
 palm.position.copy(point).multiplyScalar(-size).applyQuaternion(palm.quaternion).add(grip);
 const wrist=crewV(.078,-.122,.012).multiplyScalar(size).applyQuaternion(palm.quaternion).add(palm.position);
 const top=crewV(1,-.432,.211);
 const adjust=wrist.clone().sub(r.j.hand1.position);
 palm.position.addScaledVector(adjust,reach-1);
 crewHillReach(r,1,wrist,reach,top);
 plumeFingers(p,t,ss(.234,.399,t)*ss(1.393,1.118,t));
 r.j.hand1.scale.setScalar(.0001);
 return palm.localToWorld(point);
}
