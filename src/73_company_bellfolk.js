function crewApron(S,o,p){
 const sk=[1,2,3].includes(o.town);
 const baker=o.town===2,clerk=o.town===6;
 const shirt=baker||clerk?p.lace:p.base,coat=o.town===1?p.lace:p.trim;
 S.lathe([[-.286,sk?.269:.191,.192,0,0,p.trim],[-.243,sk?.266:.192,.184,0,0,p.base],
    [-.111,.211,.147,0,.014,p.base],[.041,.164,.131,0,.008,shirt],
    [.247,.166,.148,0,-.013,shirt],[.347,.199,.148,0,-.013,shirt],
    [.422,.164,.116,0,0,p.base],[.457,.06]],12,shirt,.013,.027);
 S.rod([0,.418,0],[0,.587,0],.071,.059,p.skin,9);
 S.lathe([[.004,.194,.147,0,0,p.deep],[.027,.187,.147,0,0,p.trim],[.084,.179,.146]],12,p.trim);
 S.box(0,.054,-.147,.092,.072,.019,crewGold);
 for(const d of [-1,1]){
    const a=[.132*d,.409,-.117],b=[.047*d,.45,-.095],c=[0,.218,-.178];
    S.plate(a,b,c,.018,coat,p.deep);
    S.rod(a,c,.008,.004,baker?crewOld:p.lace,4);
    if(o.town===1||o.town===2||o.town===7){
       const dye=baker?crewFoil:o.town===7?p.deep:p.lace;
       S.strip([[.099*d,.389,-.139],[.12*d,.298,-.158],[.068*d,.194,-.154],[.106*d,.09,-.141]],
          [.027,.027,.022,.023],.012,[0,0,-1],dye,p.base,p.lace);
       S.plate([d*.212,-.281,-.132],[0,-.269,-.21],[0,.038,-.156],.016,dye,p.trim);
       S.plate([d*.212,-.281,-.132],[d*.121,.012,-.109],[0,.038,-.156],.015,dye,p.trim);
    }
 }
 if(o.town===4){
    S.hoop([0,.435,0],[0,1,0],.138,.047,p.trim,11,6);
    S.strip([[.029,.441,.106],[.087,.386,.161],[.109,.196,.221],[.023,-.091,.231]],
       [.118,.064,.046,0],.018,[0,0,1],p.trim,p.base,p.lace);
    S.box(0,.228,.177,.268,.222,.097,p.deep,crewOld);
    S.badge(0,.25,.241,.086,.097,.019,p.lace,p.base);
 }
 for(let i=0;i<3;i++)S.jewel(0,.124+.044*i,-.168,.012,.013,.009,crewGold,6,3);
 S.badge(0,.359,-.166,.032,.048,-.019,crewGold,p.trim);
}
function crewBellProp(S,o,p){
 const n=o.town;
 if(n===2){
    S.at(0,.064,-.049,.119,.146,-.38);
    S.jewel(0,.079,-.041,.279,.127,.138,0xd9772c,15,7);
    for(let i=0;i<4;i++){
       const x=(i-1.5)*.104;
       S.strip([[x-.027,.144,-.129],[x,.19,-.064],[x+.024,.193,.017],[x+.047,.158,.049]],
          [.006,.032,.026,0],.008,[0,1,0],crewSalt,0x763116,crewBlank);
    }
    S.reset();
 }else if(n===3||n===6){
    S.at(0,.092,0,0,.303,-.214);
    S.box(0,.111,0,.239,.318,.079,crewBlank);
    for(const d of [-1,1])S.box(0,.11,.054*d,.253,.334,.019,p.trim,crewOld);
    S.box(-.116,.101,0,.046,.332,.122,p.deep,crewGold);
    S.badge(0,.128,-.069,.079,.117,-.016,crewGold,p.base);
    S.reset();
 }else if(n===4){
    S.rod([0,-.103,0],[0,.511,0],.013,.013,crewBronze,6);
    for(const d of [-1,1]){
       S.plate([0,.138,0],[.177*d,.421,0],[0,.604,0],.013,d<0?p.trim:crewGold,p.deep);
       S.plate([0,.288,-.024],[.164*d,.419,-.011],[0,.472,-.029],.014,crewSalt,p.base);
    }
 }else if(n===7){
    S.rod([0,-.134,0],[0,.42,0],.023,.02,crewOld,7);
    S.box(0,.412,0,.289,.119,.106,0x344352,crewGold);
    S.box(.131,.412,0,.054,.142,.127,crewBronze,crewFoil);
 }else if(n===1){
    S.hoop([0,-.151,0],[0,0,1],.168,.016,p.deep,12,5);
    S.lathe([[-.291,.182],[-.147,.232],[-.117,.224]],10,crewOld);
    for(let i=0;i<6;i++){
       const a=i/6*TAU;
       S.jewel(Math.cos(a)*.141,-.102,Math.sin(a)*.141,.072,.061,.061,i%2?0xdc3418:0x97c253,7,4);
    }
 }else{
    S.hoop([0,-.071,0],[0,0,1],.077,.009,crewGold,9,5);
    S.gilt(1.833).lathe([[-.34,.063,undefined,0,0,crewBronze],[-.293,.099,undefined,0,0,0xffb64c],
       [-.159,.096,undefined,0,0,crewOld],[-.107,.037]],8,crewGold);
    S.gilt(.7);
    for(let j=0;j<6;j++){
       const a=j*TAU/6,x=Math.cos(a)*.093,z=Math.sin(a)*.093;
       S.rod([x,-.31,z],[x,-.133,z],.009,.009,crewOld,4);
    }
    S.gilt(0);
 }
}
function crewCivilRig(o,cut=null){
 const p=cut?.ink||crewBellLook(o),look=o.face;
 const r=crewTailor(cut?.pattern||'folk-'+o.town,g=>{
    g.joint(null,'root');
    g.joint('root','chest',0,.777,0,S=>(cut?.coat||crewApron)(S,o,p));
    g.joint('chest','head',0,.621,0,S=>{
       crewSculptFace(S,look,p);(cut?.hair||crewBellHair)(S.reset(),o,p);
    });
    g.joint('head','mouth',0,-.116,-.1445,S=>crewMouth(S,look,p));
    for(const d of [-1,1]){
       g.joint('head','eye'+d,.066*d,look===0?-.021:-.018,-.1484,S=>crewEyes(S,look,d,p));
       g.joint('head','brow'+d,.066*d,look===3?.021:.033,-.149,S=>crewBrow(S,look,d,p));
       g.joint('root','upper'+d,0,0,0,S=>{
          S.jewel(0,-.03,0,.096,.103,.094,p.base,8,5);
          S.rod([0,0,0],[0,-.299,0],.086,.069,p.base,8);
          S.rod([0,-.181,0],[0,-.22,0],.083,.079,p.lace,8);
       });
       g.joint('root','fore'+d,0,0,0,S=>{
          S.rod([0,0,0],[0,-.318,0],.071,.046,p.skin,8);
          S.rod([0,.041,0],[0,-.13,0],.083,.101,p.base,9);
          S.rod([0,-.11,0],[0,-.138,0],.104,.097,p.lace,9);
       });
       g.joint('root','hand'+d,0,0,0,S=>{
          if(cut?.palm)return cut.palm(S,d,p);
          S.jewel(0,-.027,0,.054,.077,.059,p.skin,8,4);
          S.jewel(-d*.043,-.017,-.019,.029,.054,.028,p.skin,6,3);
          if(d===-1&&!cut)crewBellProp(S,o,p);
       });
       g.joint('root','thigh'+d,0,0,0,S=>S.rod([0,0,0],[0,-.373,0],.089,.074,p.deep,8));
       g.joint('root','knee'+d,0,0,0,S=>{
          S.rod([0,.032,0],[0,-.351,0],.072,.041,crewMidnight,8);
          S.rod([0,-.083,0],[0,-.111,0],.083,.079,p.trim,8);
       });
       g.joint('root','shoe'+d,0,0,0,S=>{
          S.jewel(0,-.026,-.057,.083,.069,.149,crewBronze,8,5);
          S.box(0,-.076,-.053,.131,.031,.233,p.deep);
       });
    }
    if(cut?.props)cut.props(g,o,p);
 },o.sash);
 r.o=o;
 return r;
}
function crewCivilPose(r,time,yaw,look,talk=0,greet=0){
 const {o,j}=r,t=time+o.town*1.876;
 const bob=.016*Math.sin(t*3.442),tilt=.037*Math.cos(t*1.789);
 const child=o.town===4;
 const y=.773+bob;
 const w=o.width;
 r.mesh.position.set(o.x,o.y,o.z);r.mesh.visible=true;
 j.root.scale.setScalar(o.scale);j.root.rotation.y=yaw;
 j.chest.position.y=y;j.chest.scale.x=w;
 j.chest.rotation.set(.035+tilt*.4,.071*Math.sin(t*2.01),tilt);
 const head=j.head;
 head.scale.set((child?1.32:1.134)/w,child?1.28:1.106,child?1.28:1.119);
 head.rotation.set(-.018+.041*Math.sin(t*3.422)+talk*.087,look,.049*Math.sin(t*2.176));
 const blink=1-ss(.049,0,Math.abs(Math.sin(t*1.442)))*.91;
 j.mouth.scale.set(1+talk*.126,1+talk*2.186,1);
 j.mouth.position.y=-.116-.0047*talk;
 for(const d of [-1,1]){
    j['eye'+d].scale.y=blink;
    j['eye'+d].rotation.y=-.398*d;
    j['brow'+d].rotation.set(.04,-.384*d,d*tilt*2+talk*.1,'YXZ');
    const start=crewV(.106*w*d,y,0);
    const end=crewV(d*.161*w,.091,d*.06);
    crewChain(j,d,false,start,end,crewV(.183*d,.133,-.996),.358,.36,1,.08*d);
    j['shoe'+d].position.copy(end);j['shoe'+d].rotation.y=-d*.184;
    const shoulder=crewV(.176*w*d,.34,0).applyQuaternion(j.chest.quaternion).add(j.chest.position);
    const lift=d>0?greet:0,prop=d<0;
    const ready=prop&&(o.town===2||o.town===3||o.town===6);
    const x=d*(prop?ready?o.town===2?.224:.284:.337:.284+lift*(.184+.091*Math.cos(t*9.71)));
    const hand=crewV(x*w,(prop?ready?o.town===2?.951:.853:.819:.627)+lift*.743+bob,-.126-(prop?.262:.061)-lift*.159);
    crewChain(j,d,true,shoulder,hand,crewV(d*.791,-.86,.892),.297,.304,1,.024*d);
    const palm=j['hand'+d];palm.position.copy(hand);
    palm.rotation.set(prop?-.012:.15+lift*.267,-.131*d,prop?.086:lift*(2.71+Math.sin(t*9.71)*.294));
 }
 r.show.set(1,0,0,0);
}
