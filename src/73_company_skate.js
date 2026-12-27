/* Cut from a single sheet of violet stock. The fish has a creased
   keel, two independent balancing fins and a joint at the notch in
   its tail. The courier's boots fit the flat section between folds. */
function crewSkatePattern(g){
 const blue=0x1268a2,indigo=0x302260,violet=0x7356cc,foam=0xe5ffff,cyan=0x43dcff;
 g.joint(null,'root');
 g.joint('root','keel',0,0,0,S=>{
    const seams=[[-1.846,.282,0],[-1.348,.089,.397],[-.668,.019,.521],[.438,.009,.491],
       [.958,.029,.246],[1.293,.151,.156]];
    for(let i=1;i<seams.length;i++){
       for(const d of [-1,1]){
          const at=(j,u,k=0)=>{
             const [z,y,w]=seams[j];return [d*u*w,y+k,z];
          };
          const rail=(a,b,h,y=0,off=0)=>S.quad(at(i-1,a,y),at(i-1,b,off),at(i,b,off),at(i,a,y),h);
          rail(0,.673,i===1?violet:indigo);
          rail(.673,.788,crewGold,0,.017);
          rail(.788,1,i%2===0?foam:cyan,.017,.041);
          rail(1,.711,blue,.041,-.189);
          rail(.711,0,indigo,-.189,-.277);
          const j=i===4?.621:.671;
          S.tri(at(i-1,j,.019),at(i,j,.011),at(i,.093,.038),i%2===0?blue:violet);
          if(i===2){
             S.gilt(1.821).jewel(d*.34,.061,-1.249,.057,.071,.106,cyan,6,3).gilt(0);
          }
       }
    }
    S.rod([0,.261,-1.832],[0,.043,-.47],.039,.019,crewGold,6);
    S.gilt(1.711).badge(0,.132,-1.394,.172,.099,.19,crewGold);
    S.jewel(0,.049,.688,.171,.039,.204,cyan,8,4);
    S.gilt(0).hoop([0,.057,.687],[0,1,0],.198,.029,crewGold,12,5);
 });
 for(const d of [-1,1]){
    g.joint('keel','wing'+d,d*.414,.004,-.697,S=>{
       const a=[0,.014,0],b=[1.06*d,.102,.948],c=[.931*d,.014,1.542],
          e=[0,-.027,.711],m=[.677*d,.087,.831];
       S.tri(a,b,m,foam);S.tri(b,c,m,cyan);S.tri(c,e,m,violet);S.tri(a,m,e,indigo);
       S.gilt(1.369).rod(a,b,.026,.01,crewGold,4);
       S.rod(b,c,.01,.012,cyan,4);S.rod(m,e,.031,.011,crewGold,4);
    });
    g.joint('keel','fork'+d,0,.122,1.197,S=>{
       const a=[d*.116,0,-.071],b=[d*.853,.263,.476],c=[d*.519,.146,.916],
          e=[0,-.023,.074],m=[.481*d,.393,.571];
       S.tri(e,m,a,indigo);S.tri(a,m,b,foam);S.tri(b,m,c,blue);S.tri(c,m,e,violet);
       S.gilt(1.847).rod(b,c,.035,.008,cyan,5);
       S.rod(e,m,.027,.014,crewGold,5);
    });
 }
}
function crewSkating(v,q){
 const a=crewLead(q),t=a.travel;
 if(!t||t.kind!==2){
    if(v.skate)v.skate.mesh.visible=false;
    return;
 }
 if(!v.skate){
    const r=v.skate=crewTailor('skate',crewSkatePattern,0x74e0ff);
    v.sc.add(r.mesh);
    v.live.push(()=>crewDropRig(r));
 }
 const {mesh,j,root,show}=v.skate;
 const k=ss(0,12,t.age),swim=t.age*.184,atWater=ss(.73,.089,a.y-crewWaterline(q,a.x,a.z));
 mesh.visible=true;
 mesh.position.set(a.x,a.y+.014,a.z);root.rotation.y=a.yaw;
 show.set(k,0,.41+atWater*.21,0);
 j.keel.scale.set(.37+.633*k,.71+.287*k,.237+.763*k);
 j.keel.rotation.set(.021+Math.cos(swim)*.034*atWater+.078*ss(-.71,-9.947,a.vy),0,t.turn*.216);
 for(const d of [-1,1]){
    const bank=.18*Math.sin(swim-.63*d)+.417*t.turn;
    j['wing'+d].rotation.z=d*(lerp(1.422,.107,k)+bank);
    const fin=j['fork'+d];
    fin.rotation.y=.287*Math.sin(swim-1.24)+.327*t.turn-.096*d;
    fin.rotation.x=-.057+.188*Math.sin(swim-.841+d*.347);
 }
}
