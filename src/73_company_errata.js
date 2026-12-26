/* Errata. The postmark is a jaw. The letters it has swallowed make
   up two wings, which open a feather at a time after it loses the
   first shell. The press wheel behind it supplies the face of the seal. */
const crewRuin=0x241531,crewWax=0xb91c32,crewSpill=0x520b29,crewBlank=0xffefcb;
function crewCrownWheel(S){
 const r=2.357;
 S.hoop([0,0,0],[0,0,1],r,.143,crewOld,72,6);
 S.hoop([0,0,0],[0,0,1],r-.177,.073,crewFoil,72,5);
 S.gilt(1.96).hoop([0,0,0],[0,0,1],r+.131,.047,0xff8834,72,5);
 for(let i=0;i<32;i++){
    const t=i*TAU/32;
    S.at(0,0,0,0,0,t).gilt(.863);
    S.box(0,r+.226,0,.231,.476,.267,crewBronze,crewGold);
    S.gilt(2.031).badge(0,r+.193,-.149,.079,.21,-.058,crewGold);
    if(i%4)continue;
    S.gilt(.62).plate([0,r*.584,-.132],[.217,r*.91,0],[-.217,r*.91,0],.05,crewWax,crewOld);
    S.rod([0,r*.573,-.136],[0,r*.936,-.051],.016,.067,crewGold,4);
    S.plate([0,r+1.066,.116],[.211,r+.347,.026],[-.211,r+.347,.026],.059,crewGold,crewOld);
 }
 S.reset();
}
function crewErrataHead(S){
 S.jewel(0,0,.069,1.257,.883,.949,crewRuin,14,7);
 S.lathe([[-.377,.714,.627,0,-.31,crewCoal],[-.26,1.037,.867,0,-.327,crewSpill],
    [.102,1.238,.913,0,-.27,crewWine],[.364,1.108,.757,0,-.131,crewGold],
    [.713,.862,.61,0,-.167,crewWax],[.913,.476,.241]],14,crewWine,.225,.036);
 for(const d of [-1,1]){
    S.plate([d*.097,-.487,-1.346],[d*.152,.467,-1.218],[d*1.211,.271,-.752],.119,crewBlank,crewOld);
    S.plate([d*.097,-.487,-1.346],[d*1.216,.27,-.751],[d*.719,-.65,-.656],.121,0xe1ae70,crewBronze);
    const brow=[[d*.041,.217,-1.406],[d*.574,.441,-1.189],[d*1.223,.673,-.665],[d*1.863,.987,-.017]];
    S.strip(brow,[.171,.24,.38,0],.149,[0,0,-1],crewBlank,crewGold,crewShine);
    const eye=[[d*.131,-.081,-1.447],[d*.431,.072,-1.382],[d*.953,.304,-1.071]];
    S.strip(eye,[0,.299,.091],.061,[0,0,-1],crewRuin,crewBlack);
    S.gilt(2.83).strip(eye.map(([x,y,z])=>[x,y+.051,z-.074]),
       [.037,.136,.026],.056,[0,0,-1],crewRed,crewWax,crewGold).gilt(0);
    S.plate([.729*d,.361,-.361],[1.539*d,1.649,.011],[1.134*d,.22,.27],.186,crewWax,crewSpill);
    S.strip([[.69*d,.217,-.227],[1.334*d,.797,-.146],[1.539*d,1.649,.011],[1.414*d,1.92,.377]],
       [.273,.139,.094,0],.103,[0,0,-1],crewGold,crewBronze,crewSalt);
    for(let i=0;i<5;i++){
       const x=d*(.766+i*.144),y=.347-i*.251;
       S.plate([x,y-.383,.218],[x,y+.231,-.061],[(1.736+i*.159)*d,y-.752,.92],.141,i%2?crewWax:crewSpill,crewGold);
    }
    S.rod([d*.636,-.376,-1.031],[d*.463,-1.133,-1.121],.17,.012,crewBlank,7);
    S.line([[d*.174,-.37,-1.358],[d*.827,-.446,-1.517],[d*1.774,-.121,-.94],[d*2.241,.14,-.542]],
       [.031,.057,.036,.006],crewGold,5);
 }
 S.strip([[0,.441,-.887],[0,.067,-1.127],[0,-.197,-1.551],[0,-.693,-1.696]],
    [.182,.134,.26,0],[.132,.144,.166,0],[0,0,1],crewGold,crewBronze,crewBlank);
 crewDial(S,0,.628,-1.071,.444,-1,11);
}
function crewErrataWing(g,d){
 const key='fold'+d;
 g.joint('mantle',key,.773*d,.17,.591,S=>{
    S.rod([0,0,0],[2.081*d,.336,0],.41,.169,crewWax,9);
    S.rod([.313*d,.179,0],[2.284*d,.547,-.073],.181,.099,crewGold,6);
    S.plate([1.371*d,.144,.161],[1.542*d,.513,.151],[2.87*d,1.381,0],.139,crewSpill,crewGold);
    S.jewel(2.1*d,.37,.017,.471,.481,.312,crewRuin,10,6);
    crewDial(S,2.1*d,.37,-.311,.436,-1,8);
 });
 for(let j=0;j<8;j++){
    const length=4.168-j*.247;
    const name='quill'+d+'-'+j;
    g.joint(key,name,2.092*d,.36,j*.076,S=>{
       const L=length*d;
       const edge=[L,.063,.121],a=[0,0,0],b=[L*.719,.371,-.067],c=[L*.836,-.34,.049];
       S.plate(a,b,edge,.063,j%2?crewWax:crewBlank,crewSpill);
       S.plate(a,edge,c,.036,j%2?crewSpill:0xe29b56,crewRuin);
       S.rod(a,edge,.077,.017,crewGold,6);
       S.tri([L*.617,.131,-.137],[L*.617,-.083,-.123],[L*.951,0,-.053],crewRuin);
       if(j%2===0){
          for(let k=0;k<5;k++){
             const span=.126+.101*hash2(k,j);
             S.box(L*(.31+k*.059),.071,-.156,.041,span,.046,crewSpill);
          }
          S.gilt(1.557).badge(.738*L,.213,-.146,.134,.109,-.037,crewRed,crewSpill);
       }
    });
 }
}
function crewErrata(g){
 g.joint('root','mantle',0,3.072,.248,S=>{
    S.lathe([[-2.557,.216,.283,0,.714,crewSpill],[-1.427,.752,.844,0,.351,crewRuin],
       [-1.06,.753,.788,0,.114,crewGold],[-.872,.853,.834,0,0,crewWine],
       [-.174,1.221,1.063,0,0,crewRuin],[.249,1.214,.911,0,0,crewSpill],[.716,.723,.624]],12,crewRuin,.23,.056);
    crewDial(S,0,-.634,-.916,.527,-1,15);
    S.gilt(1.37).badge(0,-.628,-1.09,.183,.343,-.186,crewRed,crewWine).gilt(0);
    for(let i=0;i<14;i++){
       const d=i%2?-1:1,L=.57+.511*hash2(i,33);
       S.at(0,0,0,i*TAU/14);
       S.plate([-.54,-1.17,-.733],[.271,-.93,-.816],[.384*d,-1.594-L,-1.209],.06,i%2?crewSpill:crewWax,crewGold);
       S.plate([-.26,-1.09,-.827],[-.173,-1.09,-.821],[.384*d,-1.594-L,-1.25],.036,crewGold,crewBronze);
    }
    S.reset();
 });
 g.joint('mantle','face',0,.666,-.685,crewErrataHead);
 g.joint('face','postmark',0,-.298,-.206,S=>{
    S.lathe([[-.503,.243,.349,0,-.631,crewSpill],[-.269,.67,.559,0,-.536,crewBronze],
       [-.113,.776,.761,0,-.461,crewOld],[.071,.662,.648,0,-.431]],10,crewRuin);
    S.gilt(2.9).jewel(0,.071,-.546,.475,.119,.477,crewRed,12,5);
    for(const d of [-1,1])for(let i=0;i<3;i++){
       const x=d*(.106+.128*i);
       S.rod([x,-.167,-1.121+.134*i],[x*.944,.197,-1.286+.14*i],.071,.013,crewBlank,6);
    }
 });
 g.joint('mantle','halo',0,1.31,1.281,crewCrownWheel);
 for(const d of [-1,1]){
    crewErrataWing(g,d);
    g.joint('root','arm'+d,0,0,0,S=>{
       S.rod([0,-1,0],[0,0,0],.269,.413,crewRuin,8);
       S.rod([0,-.801,0],[0,-.752,0],.381,.395,crewGold,8);
       S.jewel(0,.011,0,.637,.559,.597,crewWax,9,5);
       S.jewel(0,-1,0,.386,.261,.395,crewOld,8,4);
    });
    g.joint('root','wrist'+d,0,0,0,S=>{
       S.lathe([[-1,.34,.378,0,0,crewGold],[-.901,.394,.401,0,0,crewSpill],
          [-.174,.497,.443,0,0,crewWax],[-.071,.563,.519,0,0,crewBronze],[0,.514]],9,crewRuin);
       for(let j=0;j<6;j++){
          S.at(0,0,0,j*TAU/6);
          S.plate([-.183,-.057,-.492],[.183,-.057,-.492],[.117,.441,-.793],.069,crewGold,crewBronze);
       }
       S.reset();
    });
    g.joint('root','fist'+d,0,0,0,S=>{
       S.jewel(0,0,0,.592,.514,.59,crewRuin,9,6);
       crewDial(S,0,.039,-.519,.457,-1,8);
       for(let k=0;k<4;k++){
          const x=.294*(k-1.5);
          S.strip([[x*.841,.021,-.173],[x*1.169,-.281,-.477],[x*1.396,-.579,-.635],[x*1.233,-.871,-.394]],
            [.161,.159,.103,0],[.178,.121,.101,0],[0,0,1],crewBlank,crewOld,crewGold);
       }
    });
 }
 let parent='mantle';
 for(let i=0;i<9;i++){
    g.joint(parent,'tail'+i,0,i===0?-1.674:0,i===0?.341:.52,S=>{
       const w=.284-.018*i;
       S.rod([0,0,0],[0,0,.539],w,w-.024,crewRuin,7);
       S.rod([0,0,.363],[0,0,.432],w+.031,w+.042,crewGold,7);
       S.plate([w,0,0],[-w,0,.246],[0,w*2.1,.527],.049,crewWax,crewSpill);
       if(i===8)S.plate([.435,0,.41],[-.435,0,.41],[0,0,1.56],.137,crewGold,crewWine);
    });
    parent='tail'+i;
 }
}
function crewErrataPose(r,a,v){
 const {j}=r,{time:t,wind:w,hit:h,slump:s,rage,run,hop}=v;
 const flap=Math.sin(t*2.72),splay=a.second?ss(0,73,160-a.angry):0;
 const m=j.mantle;
 m.position.y=3.216+.184*hop+.187*splay+.517*w-.651*h-1.392*s+.711*rage;
 m.position.z=.17+w*.433-h*.488;
 m.rotation.set(-.137*run+.183*w-.386*h-.651*s,.163*run*Math.sin(a.stride),.093*v.toss+.078*flap);
 j.face.rotation.set(-.197-.089*hop+.443*w-.126*h+.39*rage-.208*(a.salute||0),-m.rotation.y,.171*v.toss-.101*flap);
 j.postmark.rotation.x=-.127+.083*hop-.433*w-.287*h-.413*rage;
 j.halo.rotation.set(-m.rotation.x*.681,.058*Math.sin(t*2.036),t*(a.second?.319:.147)+w*.167);
 for(const d of [-1,1]){
    const fold=j['fold'+d];
    const fan=.449+.543*splay+.267*w-.17*s;
    fold.rotation.set(-.134,-d*(.633-.473*splay-.314*w+.281*h),d*(.18+.309*w-.6*s+.12*flap));
    for(let i=0;i<8;i++){
       const g=i/7;
       j['quill'+d+'-'+i].rotation.set(.364*flap+.17*g,-d*(.432+.173*g-.351*splay),
          d*(.314+.431*splay+(.185-.129*g)*Math.sin(t*2.72-i*.111)-fan*g*1.771-.76*s));
    }
    const start=crewV(d*.926,-.313,-.52).applyQuaternion(m.quaternion).add(m.position);
    const hand=crewV(d*(1.686+.98*w-.663*h+.151*flap),1.264+.131*hop+2.297*w-.29*s+.412*rage,
       -.969+.44*w-1.821*h+.43*d*run*Math.cos(a.stride));
    const elbow=crewBend(start,hand,crewV(d*1.126,.147,.982),1.531,1.476);
    crewPoseLink(j['arm'+d],start,elbow,1,1);
    crewPoseLink(j['wrist'+d],elbow,hand,1,1);
    j['fist'+d].position.copy(hand);j['fist'+d].rotation.set(.271+.391*w-.41*h,d*(.161+.506*w),d*(.18*w-.361*h));
 }
 for(let i=0;i<9;i++){
    j['tail'+i].rotation.set((i===0?.353:0)-.111+.094*Math.sin(t*2.67-i*.373),.183*Math.sin(t*3.341-i*.34),0);
 }
}
