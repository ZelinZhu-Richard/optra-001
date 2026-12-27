/* Sen's folding letters. The forward seam and the stamped trailing
   edge meet on the spar. Each outer panel opens around that seam,
   then flexes independently as the pilot banks. */
const crewWingShot=a=>a.slot===1&&a.action?.key==='air';
const crewSailCuts=[
 {span:2.254,tip:-.06,pen:0xec4723,body:0xffedc0,hem:0xe1b878,edge:0x973628},
 {span:2.488,tip:-.44,pen:0x0f9d7b,body:0xe2fff0,hem:0x8bcfc0,edge:0x126578},
 {span:2.163,tip:.628,pen:0x3d7bdc,body:0xc9e1ff,hem:0x9899df,edge:0x402670},
 {span:2.273,tip:.241,pen:0xda921e,body:0xffe7ac,hem:0xe5af52,edge:0x324461}
];
function crewSailPattern(g,i){
 const p=crewSailCuts[i],root=1.119,tip=p.span-root;
 g.joint(null,'root');
 g.joint('root','kite',0,0,0,S=>{
    S.strip([[0,.03,-1.075],[0,.063,-.722],[0,.078,-.116],[0,.061,.766],[0,.094,1.292]],
       [0,.083,.113,.061,0],[0,.077,.13,.049,0],[0,1,0],p.edge,crewBronze,p.pen);
    S.gilt(1.117).rod([0,.102,-.781],[0,.153,.113],.014,.022,crewGold);
    S.rod([0,.153,.113],[0,.092,1.192],.022,.003,crewFoil);
    S.jewel(0,.159,.001,.111,.068,.166,p.pen,10,4);
    S.hoop([0,.162,0],[0,1,0],.126,.014,crewGold,12,5);
    S.rod([0,-.143,.18],[0,.027,.18],.031,.046,crewOld);
 });
 for(const d of [-1,1]){
    const fore=[0,.009,-.914],aft=[0,.008,1.193],inside=[0,.068,.122];
    const bow=[root*d,0,-.417],tail=[root*d,0,.793],pleat=[root*d,0,.099];
    const name='fan'+d,flap='flap'+d;
    const stripe=(S,a,b,c,h,w,t,color)=>{
       const a0=crewLerp3(a,b,t),b0=crewLerp3(c,h,t);
       const k=crewLerp3(c,h,t+w),f=crewLerp3(a,b,t+w);
       const up=(p,y)=>[p[0],p[1]+y,p[2]];
       for(const side of [-1,1]){
          const y=.004*side;
          S.quad(up(a0,y),up(b0,y),up(k,y),up(f,y),color);
       }
    };
    g.joint('kite',name,0,0,0,S=>{
       S.tri(inside,fore,bow,p.body);
       S.tri(inside,bow,pleat,p.hem);
       S.tri(inside,pleat,aft,p.body);
       S.tri(aft,pleat,tail,p.hem);
       S.rod(fore,bow,.029,.019,p.edge,6);
       S.rod(aft,tail,.017,.011,crewGold,4);
       S.line([bow,pleat,tail],.012,crewOld,5);
       S.rod(aft,pleat,.009,.009,crewFoil,5);
       S.rod(inside,bow,.008,.008,p.pen,4);
       // A stamped edge of alternating post and airmail colours.
       for(let j=0;j<13;j++){
          const a=crewLerp3(aft,tail,j/13),b=crewLerp3(aft,tail,(j+.72)/13);
          stripe(S,a,pleat,b,pleat,.094,.131,j%2?p.edge:p.pen);
       }
       stripe(S,fore,inside,bow,inside,.089,.117,p.pen);
       stripe(S,fore,inside,bow,inside,.254,.027,crewOld);
       const mid=[d*.525,.044,.349];
       S.hoop(mid,[.022*d,1,-.019],.188,.011,p.pen,23,4);
       for(let s=0;s<4;s++){
          const a=s*Math.PI*.5;
          const edge=(theta,r)=>[mid[0]+Math.sin(theta)*r,.058,mid[2]+Math.cos(theta)*r];
          const b=edge(a,.156),c=edge(a-.664,.079),f=edge(a+.664,.076);
          S.tri(edge(a,.012),b,c,p.edge);S.tri(edge(a,.012),f,b,p.pen);
       }
       S.jewel(mid[0],.065,mid[2],.039,.024,.047,crewGold,7,4);
    });
    g.joint(name,flap,root*d,0,0,S=>{
       const o=[0,0,-.417],c=[0,0,.099],t=[0,0,.793];
       const k=[tip*d,.087,p.tip],m=[tip*d*.532,.127,p.tip*.41+.074];
       const e=[tip*.876*d,.033,.569+(i===2?.341:.018)];
       const f=[tip*.64*d,.089,.729];
       const l=[tip*d*.361,.051,.637];
       S.tri(o,k,m,p.body);S.tri(o,c,m,p.hem);S.tri(c,t,m,p.body);
       S.tri(m,k,e,p.pen);S.tri(m,e,f,p.edge);S.tri(f,l,m,p.pen);S.tri(m,l,t,p.body);
       stripe(S,o,m,k,m,.024,.187,p.pen);
       stripe(S,o,m,k,m,.218,.039,crewGold);
       S.rod(o,k,.019,.007,p.edge,6);
       S.rod(c,k,.015,.004,p.pen,4);
       S.gilt(1.423).line([k,e,f,l,t],.009,crewGold,4);
       S.gilt(0);
       const n=i===1?5:i===2?4:3;
       for(let j=0;j<n;j++){
          const u=j/(n-1),side=crewLerp3(l,e,u);
          const zone=crewLerp3(m,k,u*.69);
          const front=crewLerp3(zone,side,.291);
          const end=crewLerp3(zone,side,.751);
          const wing=[end[0]+d*(i===0?.342:i===3?.119:.203),end[1]-.033+.137*u,
             .899+(i===1?.212:i===2?.522:i===3?.053:0)+Math.sin(u*3.14)*.196];
          const spine=crewLerp3(end,wing,.441);
          S.strip([front,end,spine,wing],[.018,.108,.079,0],[.01,.027,.022,0],[0,1,0],
             j%2?p.pen:p.body,p.edge,i===3?crewGold:p.hem);
          if(i===1)S.rod(end,wing,.011,0,crewFoil,5);
          if(i===2)S.gilt(1.463).jewel(spine[0],spine[1]+.019,spine[2],.042,.016,.088,crewFoil,6,3).gilt(0);
       }
       if(i===3){
          S.hoop([d*tip*.62,.102,.319],[0,1,0],.189,.02,p.edge,12,5);
          for(let n=0;n<8;n++){
             const a=n*TAU/8,p=[d*tip*.62,.119,.319];
             S.rod(p,[p[0]+.234*Math.sin(a),.085,p[2]+.234*Math.cos(a)],.016,.009,crewOld,5);
          }
       }
       S.gilt(1.956).jewel(k[0],k[1],k[2],.046,.046,.046,crewFoil,7,4);
    });
    crewSailRigging(g,d,p.edge);
 }
}
function crewSailFold(w,a,t){
 const {j,i}=w;
 const k=ss(0,17,a.sail),fold=ss(5,24,a.sail),opening=ss(0,7,a.sail);
 w.mesh.position.set(a.x,a.y,a.z);
 w.root.rotation.y=a.yaw;w.show.set(opening,0,.149,0);
 const bank=clamp((Math.cos(a.yaw)*a.vx-Math.sin(a.yaw)*a.vz)*.041,-.393,.393);
 const boom=j.kite;
 const height=a.height+[.346,.243,.264,.241][i];
 boom.position.set(0,lerp(a.height*.797,height,k),lerp(.228,-.112,k));
 boom.rotation.set((w.wing?.062:-.191)+.027*Math.sin(t*3.09)+clamp(a.vy*.024,-.164,.21),0,
    bank+.031*Math.cos(t*2.87),'ZXY');
 boom.scale.setScalar(.03+.97*opening);
 for(const d of [-1,1]){
    const half=j['fan'+d],end=j['flap'+d];
    half.rotation.z=d*lerp(-1.562,.164+.051*Math.sin(t*4.78-.55*d),k);
    end.rotation.z=d*lerp(2.911,-.323-.119*Math.cos(t*4.77+.486*d),fold);
 }
 if(w.wing)crewGliderPose(w,a,t,bank);
}
function crewSailPose(w,a,pilot,t){
 crewSailFold(w,a,t);
 const {j}=w,boom=j.kite;
 for(const d of [-1,1]){
    const half=j['fan'+d];
    const harness=crewV(d*.21,a.height*.637,.131);
    const grip=crewWingShot(a)||!a.glide&&a.travel?.kind!==1?crewV(d*.322,a.height*.846,.147):pilot.j['hand'+d].position;
    const point=(x,z)=>crewV(d*x,0,z).applyQuaternion(half.quaternion).multiplyScalar(boom.scale.x)
       .applyQuaternion(boom.quaternion).add(boom.position);
    crewPoseLink(j['strap'+d],harness,grip,1,1);
    crewPoseLink(j['tack'+d],grip,point(.574,-.62),1,1);
    crewPoseLink(j['stay'+d],grip,point(.946,.822),1,1);
 }
}
function crewShowWings(v,q){
 const lead=crewLead(q),second=q.thread?crewThreadPlayer(q,1):null;
 if(!lead.sail&&!second?.sail&&!v.sails)return;
 if(!v.sails)v.sails=[];
 for(const w of v.sails)if(w)w.mesh.visible=false;
 crewSailCourier(v,q,lead);
 if(second)crewSailCourier(v,q,second);
}
function crewSailCourier(v,q,a){
 if(a.hp<=0||!a.sail||crewRole(a)===8)return;
 const i=a.slot;
 const wing=crewGliderAccess(q)&&q.book.pleat?.wing||0;
 let w=v.sails[i];
 if(!w||w.wing!==wing){
    crewDropRig(w);
    w=v.sails[i]=crewGliderRig(i,wing);
    v.sc.add(w.mesh);
 }
 w.mesh.visible=true;
 crewSailPose(w,a,v.heroes[i],q.clock*CREW_DT);
}
