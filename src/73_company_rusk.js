/* Rusk wears the map on the inside of her coat. The six vanes
   open like the ribs of a folding fan to signal the flagship.
   Local front is -Z. Both legs and the sabre arm solve in root space. */
const crewRuskInk=0x13162b,crewRuskPlum=0x412657,crewRuskRose=0xda305c;
const crewRuskLight=0x8ff6ee,crewRuskNavy=0x223654;
function crewRusk(g){
 const ink=crewRuskInk,plum=crewRuskPlum,rose=crewRuskRose,navy=crewRuskNavy;
 g.joint('root','crown',0,1.682,0,S=>{
    S.lathe([[-.291,.568,.431,0,.056,crewGold],[-.242,.574,.441,0,.06,navy],
       [.134,.39,.296,0,.013,ink],[.341,.297,.278,0,-.012,crewOld],
       [.372,.399,.348,0,-.015,rose],[.423,.382,.326,0,-.015,crewGold],
       [.48,.382,.316,0,-.012,navy],[.912,.574,.394,0,-.035,ink],
       [1.146,.659,.367,0,.017,plum],[1.259,.342,.298],[1.343,.214,.224]],18,ink,.15,.06);
    for(const d of [-1,1]){
       S.plate([.72*d,1.163,.212],[d*.393,1.28,-.157],[d*.121,.375,-.36],.098,ink,crewOld);
       S.plate([.447*d,1.359,-.147],[d*.051,1.119,-.427],[d*.148,.464,-.381],.041,plum,rose);
       S.line([[.729*d,1.267,.293],[d*.421,1.361,-.203],[d*.087,.491,-.399]],
          [.039,.04,.017],crewGold,6);
       S.plate([.519*d,1.745,.382],[.534*d,1.271,-.244],[d*.132,1.049,-.287],.041,rose,crewOld);
       for(let j=0;j<4;j++)crewRivet(S,d*(.162+j*.049),.624+j*.155,-.413,.042);
       S.jewel(.622*d,1.157,0,.354,.158,.383,crewGold,10,4);
       for(let k=0;k<8;k++){
          const a=k*.414;
          const x=d*(.619+.287*Math.sin(a)),z=-.329*Math.cos(a);
          S.rod([x,1.139,z],[x+d*.04,.904+.041*(k%2),z],.039,.024,k%2?crewOld:crewFoil,4);
       }
       S.plate([.132*d,1.156,-.356],[.017*d,.72,-.45],[0,1.11,-.438],.051,crewPaper,crewGold);
    }
    crewGem(S,0,.403,-.37,.134,rose,crewFoil);
    crewGem(S,0,1.104,-.444,.117,crewRuskLight,crewFoil);
    S.hoop([0,.927,.48],[0,0,1],.459,.073,crewBronze,16,5);
 });
 g.joint('crown','visor',0,1.548,-.064,crewRuskFace);
 g.joint('visor','plume',.528,.337,-.095,S=>{
    const points=[[0,0,0],[.239,.226,.057],[.451,.51,.22],[.421,.727,.562],[.23,.874,.921]];
    S.strip(points,[.029,.098,.151,.105,0],[.03,.071,.076,.082,0],[.85,-.18,.3],rose,plum,crewGold);
    S.line(points,[.023,.019,.014,.009,0],crewFoil,4);
    for(let j=0;j<12;j++){
       const i=Math.floor(j/3),a=crewLerp3(points[i],points[i+1],j%3/3);
       for(const d of [-1,1])S.plate(a,[a[0]+d*.171,a[1]+.155,a[2]+.093],
          [a[0]+.064,a[1]+.132,a[2]+.146],.007,j%3?rose:0xff9b8a,plum);
    }
 });
 for(const d of [-1,1]){
    for(let i=0;i<3;i++){
       const col=CREW_COLOURS[i+(d>0?3:0)][1];
       g.joint('crown','pen'+(i+1)*d,.208*d,1.039,.602+i*.07,S=>crewRuskVane(S,i,d,col));
    }
    for(let i=0;i<3;i++)g.joint('crown','trains'+(i+1)*d,d*(.276+.048*i),.303,.063,S=>{
       const col=i===1?navy:ink,z=.27-i*.26,l=1.85-i*.258;
       const a=[d*.063,0,z],b=[d*.061,0,z+.289],m=[d*.37,-l*.622,z+.37],n=[d*.297,-l*.628,z+.931],
          tip=[d*(.572-i*.12),-l,z+.923];
       S.plate(a,b,m,.073,col,rose);
       S.plate(b,m,n,.053,col,crewWine);
       S.plate(m,n,tip,.037,col,crewOld);
       S.line([a,m,tip,n],[.032,.024,.034,.019],crewGold,5);
       S.badge(d*.441,-l*.72,z+.697,.062,.122,.035,crewFoil,rose);
    });
    for(const part of ['thigh','boot','sleeve','glove'])g.joint('root',part+d,0,0,0,S=>crewRuskLimb(S,part,d));
    g.joint('root','heel'+d,0,.189,0,S=>{
       S.lathe([[-.189,.189,.342,0,-.126,crewOld],[-.122,.205,.359,0,-.113,ink],
        [-.051,.212,.337,0,-.092,navy],[.092,.176,.174]],9,ink);
       S.plate([-.14,-.093,-.319],[.14,-.093,-.319],[0,.069,-.563],.119,crewGold,crewOld);
    });
 }
 g.joint('root','cutlass',0,0,0,crewRuskBlade);
 g.joint('root','astrolabe',0,0,0,crewRuskGlass);
 g.joint('astrolabe','rim',0,.607,0,S=>{
    S.hoop([0,0,0],[0,0,1],.572,.033,crewFoil,28,5);
    for(let i=0;i<12;i++){
       const a=i*TAU/12,s=Math.sin(a),c=Math.cos(a),x=s*.567,y=c*.567;
       S.plate([x+.061*c,y-.061*s,0],[x-.061*c,y+.061*s,0],[s*(i%3?.46:.31),c*(i%3?.46:.31),-.041],.02,
          i%3?crewGold:rose,crewBronze);
    }
    S.rod([0,-.652,0],[0,.652,0],.017,.02,crewOld,6);
    crewGem(S,0,0,-.031,.182,crewRuskLight,crewFoil);
 });
}
function crewRuskFace(S){
 const ink=crewRuskInk,navy=crewRuskNavy,rose=crewRuskRose;
 S.lathe([[-.312,.088,.08,0,-.161,crewGold],[-.243,.211,.182,0,-.094,crewPaper],
    [-.062,.323,.307,0,-.036,crewShine],[.097,.317,.313,0,-.028,ink],
    [.245,.31,.306,0,-.014],[.362,.147,.16]],14,crewPaper,.232);
 for(const d of [-1,1]){
    S.plate([.316*d,.12,-.131],[.213*d,-.073,-.338],[.018*d,.002,-.358],.062,ink,crewWine);
    S.gilt(2.3).rod([.066*d,-.028,-.374],[.223*d,.018,-.32],.014,.034,crewRuskLight,6).gilt(0);
    S.plate([.031*d,-.011,-.369],[.257*d,.09,-.291],[.109*d,.131,-.348],.023,crewGold,crewOld);
    S.hoop([d*.317,-.151,.013],[0,0,1],.099,.02,crewGold,11,5);
    S.jewel(d*.322,-.284,.013,.04,.071,.04,rose,6,3);
    for(let i=0;i<4;i++){
       const x=(.233+.029*i)*d,z=-.085+.079*i;
       S.strip([[x,.15,z],[x+.101*d,0,z+.096],[x+.152*d,-.116,z+.251],[x+.243*d,-.346-.061*i,z+.551]],
          [.061,.093,.081,0],[.062,.081,.077,0],[.71,.18,.23],
          i%2?crewPaper:0xcbc7dd,0x85879c,crewShine);
    }
 }
 S.plate([-.036,0,-.337],[.034,0,-.337],[0,-.177,-.423],.032,crewGold,crewOld);
 S.rod([-.064,-.2,-.306],[.054,-.203,-.311],.013,.01,crewWine,5);
 S.lathe([[.091,.456,.391,0,.001,crewGold],[.142,.456,.397,0,0,navy],
    [.42,.41,.355,0,.037,rose],[.453,.418,.364,0,.049,ink],[.56,.24,.267,0,.046]],15,ink);
 for(const d of [-1,1]){
    const nose=[0,.317,-.599],mid=[.51*d,.333,-.281],end=[.956*d,.566,.096],tail=[0,.35,.592];
    S.plate(nose,[d*.265,.082,-.317],mid,.071,ink,rose);
    S.plate(mid,[d*.309,.091,-.273],end,.096,navy,ink);
    S.plate(end,[d*.356,.063,.064],tail,.075,ink,crewRuskPlum);
    S.plate(tail,[d*.251,.173,.376],[0,.093,.243],.043,crewRuskPlum,ink);
    S.line([nose,mid,end,tail],[.033,.049,.041,.032],crewGold,5);
    S.line([[0,.267,-.584],[.487*d,.285,-.282],[.884*d,.483,.098]],[.018,.016,.008],crewFoil,4);
 }
 crewGem(S,0,.304,-.629,.13,rose,crewShine);
}
function crewRuskVane(S,i,d,col){
 const h=[2.03,1.91,1.69][i];
 S.rod([0,0,0],[0,h,0],.057,.019,crewGold,7);
 for(const sign of [-1,1]){
    S.plate([0,.17,0],[.319*sign*d,h*.689,.023],[0,h,0],.057,crewRuskInk,crewRuskPlum);
    S.plate([0,.39,-.036],[.24*sign*d,h*.691,-.037],[0,h*.918,-.039],.016,col,crewGold);
    S.line([[0,.16,0],[.317*sign*d,h*.683,.031],[0,h,0]],[.026,.023,.02],crewGold,5);
 }
 S.gilt(1.32).rod([0,.207,-.075],[0,h*1.11,-.08],.024,.01,crewFoil,4).gilt(0);
 crewGem(S,0,h,-.032,.097,col,crewShine);
}
function crewRuskLimb(S,key,d){
 const ink=crewRuskInk,rose=crewRuskRose,navy=crewRuskNavy;
 const low=key==='boot'||key==='glove';
 const base=key==='boot'?.194:key==='glove'?.176:.232;
 S.lathe([[-1,base*.58,base*.61,0,0,ink],[-.91,base*.584,base*.62,0,0,crewGold],[-.854,base*.684,base*.729,0,0,low?ink:navy],
    [-.428,base*.817,base*.849,0,0,low?navy:ink],[-.243,base,base,0,0,crewGold],
    [-.175,base*1.092,base*1.131,0,0,low?rose:navy],[-.044,base*.894,base*.878],[.041,base*.627,base*.781]],11,navy);
 if(low){
    S.plate([-base,-.146,-.126],[base,-.146,-.126],[0,-.784,-.157],.071,crewBronze,crewGold);
    S.plate([-base*.67,-.17,-.168],[base*.67,-.17,-.168],[0,-.646,-.205],.052,navy,crewOld);
    crewRivet(S,0,-.257,-.244,.062,crewFoil);
 }else S.line([[.231*d,-.155,0],[.189*d,-.445,0],[.155*d,-.869,0]],[.025,.013,.021],crewGold,5);
}
function crewRuskBlade(S){
 S.jewel(0,0,0,.147,.219,.148,crewRuskInk,10,5);
 crewGrip(S,3,-.334,.368,.092);
 S.hoop([.086,0,0],[0,0,1],.322,.055,crewGold,12,5);
 S.jewel(0,-.447,0,.128,.174,.116,crewOld,8,4);
 S.plate([-.406,.224,0],[.541,.269,0],[.247,.652,0],.084,crewGold,crewBronze);
 crewGem(S,.011,.316,-.084,.168,crewRuskRose,crewFoil);
 crewEdgeFold(S,[[.04,.415,.142,.204,.059],[.079,.747,.18,.137,.047],[.092,1.737,.173,.111,.067],
    [.111,2.064,.154,.101,.062],[.332,2.473,.137,.162,.054],[.669,2.846,0,0,0]],
    crewRuskNavy,0xd0e9ee,crewRuskLight);
 for(const d of [-1,1]){
    S.line([[.063,.412,d*.073],[.119,1.968,.059*d],[.212,2.287,.047*d],[.508,2.651,.031*d]],
       [.025,.017,.012,.003],crewGold,5);
    for(let i=0;i<6;i++)S.badge(.007,.72+i*.224,.071*d,.028,.084,.008*d,i%2?crewOld:crewFoil,crewGold);
 }
}
function crewRuskGlass(S){
 S.jewel(0,0,0,.169,.191,.146,crewRuskInk,10,5);
 S.rod([0,-.273,0],[0,.247,0],.071,.082,crewBronze,8);
 S.hoop([0,.606,0],[0,0,1],.532,.063,crewGold,32,5);
 S.hoop([0,.606,0],[0,0,1],.339,.016,crewOld,18,4);
 for(const d of [-1,1]){
    S.plate([0,.074,0],[d*.547,.633,0],[d*.683,.35,0],.057,crewRuskNavy,crewGold);
    S.rod([d*.656,.31,0],[d*.251,.101,0],.041,.019,crewOld,5);
 }
}
function crewRuskPose(r,a,v){
 const j=r.j,{time:t,wind:w,hit,slump,run,rage,pain}=v;
 const slash=v.plan?.form==='fan',swipe=hit*(slash?1:.293);
 const gun=v.plan?.form==='arrows'||v.plan?.form==='rake';
 const cast=v.p&&(gun||v.p.low||v.p.form==='shell')?w+hit*.571:0;
 const salute=Math.max(rage,cast,a.signal||0);
 const pace=Math.sin(a.stride),lean=(w*.173-run*.154+run*Math.cos(a.stride)*.047);
 const draw=w*(slash?1:.586);
 const yaw=.753*draw-.932*swipe+pace*.21*run;
 const hip=1.682-slump*.84+v.hop*.034+.063*run*v.beat-w*.186-hit*.125+rage*.147;
 j.crown.position.set(.081*run*pace,hip,.113*w-.129*hit);
 j.crown.rotation.set(lean-slump*.796+.296*pain-.268*hit,yaw,-.121*draw+.231*swipe,'YXZ');
 j.visor.rotation.set(-.11-.113*lean+.176*rage-pain*.281,-yaw*.71,-.088-.093*salute,'YXZ');
 j.plume.rotation.set(.167*run+.097*Math.sin(t*5.138)+slump*.357,.18*v.hop,.245*swipe+.084*Math.sin(t*2.411));
 j.rim.rotation.set(.41*Math.cos(t*2.28),.419*Math.sin(t*3.72),t*(a.second?3.951:1.236)+w*3.643);
 for(let i=0;i<3;i++)for(const d of [-1,1]){
    const n=d*(i+1),open=.23+.42*salute+(a.second?.304:0)+w*.187;
    j['pen'+n].rotation.set(.613-.533*open+.038*Math.cos(t*4.18+n),-.224*d,
       -d*(.48+(.112+.463*open)*i-.248*open+slump*1.46+.076*Math.sin(t*3.823+i)),'YXZ');
    j['trains'+n].rotation.set(-.091-.436*run-.171*draw+.097*Math.sin(t*5.893+n)-.51*slump,
       d*(.386-i*.147)+yaw*.147,d*(.051+.21*run+.207*slump+.033*i),'YXZ');
 }
 for(const d of [-1,1]){
    const stride=pace*d*run;
    const foot=j['heel'+d];
    const start=crewV(d*.254,-.113,0).applyQuaternion(j.crown.quaternion).add(j.crown.position);
    const lift=Math.max(0,d*Math.cos(a.stride))*run;
    foot.position.set(d*(.347+.168*w+.09*slump),.189+.366*lift,d*.197-.684*stride+d*.267*w-d*.258*hit);
    foot.rotation.set(.336*lift,-d*.226-yaw*.197,0);
    let end=foot.position;
    const knee=crewBend(start,end,crewV(.365*d,.48,-1),.769,.752);
    crewPoseLink(j['thigh'+d],start,knee,1,1);
    crewPoseLink(j['boot'+d],knee,end,1,1);
    const shoulder=crewV(d*.621,1.072,.012).applyQuaternion(j.crown.quaternion).add(j.crown.position);
    const hand=d===1?j.cutlass:j.astrolabe;
    if(d===1){
       const l=.719+draw*1.431-swipe*2.021;
       hand.position.set(.523+.833*Math.sin(l),hip+.366+.946*draw+.212*swipe+.158*run*pace,
          -.171-1.183*Math.cos(l)+.211*run);
       const pitch=-1.351+.956*draw-.441*swipe-.18*run;
       hand.rotation.set(pitch,-l+.216,-.174-.361*draw+swipe*.438,'YXZ');
    }else{
       hand.position.set(-.914-.395*salute-.292*draw,hip+.491+salute*1.187+.092*pace*run,
          -.682-.556*salute+.181*run-.196*swipe);
       hand.rotation.set(.115-.45*salute+.146*hit,.118-.476*salute,.386+.522*salute,'YXZ');
    }
    end=hand.position;
    const elbow=crewBend(shoulder,end,crewV(d*.853,-.721,.669),.764,.814);
    crewPoseLink(j['sleeve'+d],shoulder,elbow,1,1);
    crewPoseLink(j['glove'+d],elbow,end,1,1);
 }
}
