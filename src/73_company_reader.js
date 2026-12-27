/* Keep the fingertips and the letter together during a reading.
   There are two hinged leaves. The hand targets describe the outside
   corners of the same fold, including the height of each character. */
function crewLetterPose(r,v,page){
 const {j}=r,t=page.t,S=v.size;
 const glance=page.look?ss(.21,1.846,t):.171*ss(3.8,6,t);
 const open=ss(0,1.26,t),raise=ss(.157,1.619,t);
 const reach=S.mitten ** .741;
 const rise=S.shoulder+S.hip-.152*reach+v.breath*.011+raise*.094-glance*.123;
 const z=-.442*reach+.041*(1-raise)+glance*.039;
 const angle=.673*(1-open)+.103+.022*Math.sin(t*1.93);
 const pitch=-.607+raise*.251-.247*glance+v.breath*.021;
 const width=.245*reach;
 const along=-Math.sin(angle)*width,down=-.037*reach;
 Object.assign(page,{width,angle,rise,z,pitch,reach});
 j.chest.rotation.set(-.047-.082*open+glance*.073,.039*Math.sin(t*1.731),-.029,'YXZ');
 j.neck.rotation.set(-.176-.178*raise+.411*glance,.061*Math.sin(t*3.45)+.222*glance,
    -.051+.024*v.breath,'YXZ');
 for(const d of [-1,1]){
    const hand=j['hand'+d];
    hand.position.set(d*width*Math.cos(angle),rise+down*Math.cos(pitch)-along*Math.sin(pitch),
       z+down*Math.sin(pitch)+along*Math.cos(pitch));
    hand.rotation.set(-.244,.177*d,d*(.582+.131*open),'ZXY');
    j['brow'+d].rotation.z-=d*(.181-.123*glance);
 }
}

// He has almost forgotten the used match in his gloved hand.
function crewLastMatchPose(r,v){
 const j=r.j,t=v.time,s=ss(.113,1.762,t),u=ss(1.944,3.482,t);
 const lift=s-.106*u,breath=.007*v.breath;
 j.chest.rotation.set(-.097+.138*u,.176-.262*lift+.038*v.breath,-.052,'YXZ');
 j.neck.rotation.set(-.192+.492*u+.018*v.breath,-.364*s+.488*u,-.071+.109*u,'YXZ');
 j.hand1.position.set(.329-lift*.081,.78+lift*.427+breath,-.194-lift*.232);
 j.hand1.rotation.set(-.106+.172*lift,-.251+.264*lift,-.124-.188*lift,'ZXY');
 j['hand-1'].position.set(-.336+.171*s,.785+.136*s+breath,-.062-.27*s);
 j['hand-1'].rotation.set(-.26,-.23,-.873,'ZXY');
 for(const d of [-1,1])j['brow'+d].rotation.z-=d*(.224-.186*u);
}
/* Two actors reach for the same place in the world. Their shoulders
   and elbow chains still solve separately in each actor's frame. */
function crewTakeHand(r,a,t){
 const i=r.i,{j}=r;
 const talk=ss(.027,1.01,t)*ss(4.423,2.09,t),nod=ss(1.61,2.58,t)*ss(3.44,2.62,t);
 const glance=ss(.02,2.21,t)*ss(6.176,3.433,t);
 j.neck.rotation.y+=[.697,-.312,.351,-.643][i]*(i===0?talk:glance);
 j.neck.rotation.z+=[-.116,.052,.144,.132][i]*glance;
 j.neck.rotation.x+=[.231,.041,.081,-.246][i]*glance-(i===3?.212:.033)*nod;
 if(i!==0&&i!==3)return;
 const k=i===0?ss(.591,1.892,t):ss(1.165,2.311,t),d=i===0?-1:1;
 const hand=j['hand'+d];
 const turn=ss(1.831,2.649,t);
 const target=crewV(9.802+.063*d,99.021+.273*turn+.011*d,-205.646+.128*turn);
 target.sub(crewVec(a)).applyAxisAngle(crewUp,-a.yaw);
 hand.position.lerp(target,k);
 hand.rotation.z+=d*k*.697;
 hand.rotation.x+=k*(i===3?-.761:.72);
 j.chest.rotation.z+=d*(i===3?.074:.046)*k;
}
