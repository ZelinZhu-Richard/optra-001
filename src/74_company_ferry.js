/* Marigold is a wind sock, a passenger boat, and a bell. Two shores
   share the paper pattern and moving folds. All dimensions are metres.
   The air spring runs along local x. The mouth faces the rising sun. */
const CREW_FERRY_INK=0x243044,CREW_FERRY_RED=0xc52d23,CREW_FERRY_GOLD=0xffbb4b;
function crewFerryEnvelope(S){
 const ink=CREW_FERRY_INK,red=CREW_FERRY_RED,gold=CREW_FERRY_GOLD;
 const orange=0xf9541c,white=0xffe7aa,cream=0xfff9d8;
 const rows=[[-5.34,5.98,.36,.36],[-4.66,6,.579,.68],[-3.73,6.17,1.283,1.27],
    [-2.45,6.32,1.989,1.771],[-1.085,6.382,2.277,2.112],[.258,6.39,2.429,2.213],
    [1.521,6.33,2.278,2.081],[2.74,6.256,1.935,1.781],[3.517,6.148,1.561,1.364],
    [4.173,6.037,1.127,1.015],[4.506,5.963,.858,.839]];
 const N=20,step=TAU/N;
 const point=(i,j,t=0,d=0)=>{
    const a=rows[i],b=rows[Math.min(i+1,rows.length-1)],k=j*step;
    return [lerp(a[0],b[0],t),lerp(a[1],b[1],t)+(lerp(a[2],b[2],t)+d)*Math.cos(k),(lerp(a[3],b[3],t)+d)*Math.sin(k)];
 };
 S.stock('cloth').satin(.08);
 for(let i=0;i<rows.length-1;i++){
    for(let j=0;j<N;j++){
       const n=j<10?j:19-j;
       const blot=[10,9,3,2,5,6,4,1,3,8][i];
       const color=n<blot?(i===3||i===1||n===0?red:orange):n>=8?white:cream;
       S.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),color);
       if(i>=2&&i<8&&n>0&&n<9){
          // A curved gold seam on the leading edge of each folded scale.
          const a=point(i,j,.042,.014),b=point(i,j+.5,.27,.026),c=point(i,j+1,.042,.014);
          S.quad(a,b,point(i,j+.5,.304,.026),point(i,j,.056,.014),gold);
          S.quad(b,c,point(i,j+1,.056,.014),point(i,j+.5,.304,.026),gold);
       }
       if(i===0||i===3||i===6||i===9){
          S.quad(point(i,j,0,.021),point(i,j+1,0,.021),point(i,j+1,.074,.021),point(i,j,.074,.021),gold);
       }
       if(!i)S.tri(point(0,j),point(0,j+1),[-5.3,5.98,0],ink);
       if(i===9)S.tri(point(10,j+1),point(10,j),[4,5.96,0],0x571b28);
    }
 }
 S.reset().gilt().hoop([4.475,5.963,0],[1,0,0],.844,.101,gold,20);
 S.hoop([-5.233,5.991,0],[1,0,0],.42,.074,gold);
 for(const z of [-1,1]){
    const eye=[3.3,6.67,z*1.422],normal=[.56,.18,z*.82];
    S.jewel(...eye,.47,.5,.294,ink,14,8);
    S.hoop(eye,normal,.509,.077,gold,18);
    S.jewel(3.401,6.71,z*1.557,.31,.416,.274,0xffca68,12,7);
    S.jewel(3.501,6.754,z*1.646,.24,.295,.214,ink,12,6);
    S.jewel(3.61,6.847,z*1.806,.085,.087,.075,cream);
    S.strip([[2.082,7.01,z*1.94],[2.598,7.307,z*1.547],[3.213,7.32,z*1.245],[3.674,7.203,z*.824]],
       [0,.109,.157,.032],.059,[0,0,z],red,0x9f1722,gold);
    S.line([[4.349,5.804,z*.747],[4.881,5.521,z*1.021],[5.218,5.508,z*1.412],
       [5.367,5.727,z*1.805],[5.181,6.028,z*2.112],[4.91,6.212,z*2.108]],.047,gold);
    S.jewel(4.878,6.23,z*2.11,.105,.165,.087,white);
    // The calligrapher's three ink flecks on each cheek.
    for(let i=0;i<3;i++)S.jewel(2.43+i*.288,5.91+.179*i,(1.877-.107*i)*z,.119,.085,.09,0x812733,6,3);
 }
 S.reset().stock('cloth').strip([[-4.79,6.34,0],[-3.69,7.444,0],[-2.7,8.145,0],[-2.194,8.733,0],
   [-1.231,9.28,0],[-.46,9.116,0],[.873,8.649,0]],[.02,.234,.462,.57,.714,.499,.01],.092,[0,0,1],red,0x922329,orange);
 S.line([[-2.95,8.61,0],[-2.272,9.259,0],[-1.189,9.991,0],[-.336,9.592,0],[.871,8.645,0]],.038,gold,4);
 return S.reset();
}
function crewFerryFin(S,side,tail=false){
 const gold=CREW_FERRY_GOLD,red=CREW_FERRY_RED;
 // Fold alternating pleats about the supporting spar.
 const edge=[],rib=[];
 const stem=[0,0,0];
 const count=tail?12:10;
 for(let i=0;i<=count;i++){
    const t=i/count,a=t*Math.PI,s=Math.sin(a),r=Math.cos(a);
    const p=tail?[-1.24-2.411*r*r-.9*s,r*(2.443+.622*s),.089*s]:
      [-2.395*t+1.372*r,-.361+s*.657-.458*t,side*(1.655+2.029*s+1.75*t)];
    const y=i%2===0?-.173:.218;
    const knee=[p[0]*.61,p[1]*.62+(tail?0:y),p[2]*.7+(tail?y:0)];
    const inside=p.map((v,j)=>lerp(knee[j],v,.848));
    if(i){
       S.stock('cloth').tri(stem,rib.at(-1),knee,i%2?red:0xe84621);
       S.quad(rib.at(-1),edge.at(-1).inside,inside,knee,i%2?0xff9734:0xff5c1b);
       S.quad(edge.at(-1).inside,edge.at(-1).p,p,inside,i%2?0xfad680:0xfff2bc);
       S.rod(edge.at(-1).p,p,.027,.029,gold,4);
    }
    if(!(i%2))S.gilt(.7).line([stem,knee,p],.034,gold,5).gilt(0);
    rib.push(knee);edge.push({inside,p});
 }
 return S.reset();
}

function crewFerryBoat(S){
 const gold=CREW_FERRY_GOLD,red=CREW_FERRY_RED,ink=CREW_FERRY_INK;
 const rails=[[-4.662,1.547,.073],[-3.562,.835,.803],[-2.514,.618,1.174],[-1.647,.533,1.344],
   [0,.458,1.444],[1.647,.533,1.344],[2.514,.618,1.174],[3.562,.835,.803],[4.662,1.547,.073]];
 for(const side of [-1,1]){
    for(const [u0,u1,w0,w1,color] of [[-.494,-.276,0,.49,ink],[-.276,.173,.49,.842,0x862735],
       [.173,.228,.842,.875,gold],[.228,.432,.875,1,red],[.432,.497,1,1,gold],[.497,.516,1,0,0xb97441]]){
       const line=(i,h,w)=>{
          const [x,y,r]=rails[i];
          return [x,y+h,w*r*side];
       };
       for(let i=1;i<rails.length;i++)S.stock('wood').quad(line(i-1,u0,w0),line(i,u0,w0),line(i,u1,w1),line(i-1,u1,w1),color);
    }
    for(let i=0;i<rails.length;i++){
       const [x,y,r]=rails[i];
       S.rod([x,y+.485,side*r],[x,y+.902,side*r],.051,.041,ink);
       if(i){
          const [u,v,w]=rails[i-1];
          S.rod([x,y+.902,side*r],[u,v+.902,side*w],.051,.051,gold);
       }
       if(i===2||i===6){
          S.line([[x,y+.499,side*r],[x,2.716,side*1.387],[x-.113,4.378,side*1.412],[x-.171,6.381,side*1.834]],.041,ink);
          S.jewel(x,1.77,side*r,.142,.188,.142,red);
          S.hoop([x,1.777,side*r],[0,1,0],.148,.031,gold,10,4);
       }
    }
    const e=side;
    S.gilt(.7).hoop([e*4.551,2.623,0],[0,0,1],.551,.068,gold,16);
    S.rod([e*4.551,3.217,0],[e*4.551,2.739,0],.028,.028,ink);
    S.jewel(e*4.551,2.581,0,.236,.272,.187,0xffb529);
    S.reset().stock('tiles');
    for(const [j,H] of [[0,2.738],[1,3.251]]){
       const width=j?1.044:1.317,len=j?1.738:2.188;
       S.quad([-len,H,side*width],[len,H,side*width],[len-.532,H+.36,0],[-len+.532,H+.36,0],j?0x2f6864:ink);
       S.rod([-len,H,side*width],[len,H,side*width],.063,.063,gold);
       for(let k=-2;k<=2;k++)S.rod([k*len*.5,H,side*width],[k*(len-.532)*.5,H+.36,0],.03,.041,0x273756);
       for(const u of [-1,1]){
          S.strip([[u*len,H,side*width],[u*(len+.297),H+.069,side*(width+.04)],
             [u*(len+.496),H+.29,side*(width+.119)]],[.081,.05,0],.048,[0,0,side],gold,red);
       }
    }
    S.stock('glass').box(0,1.91,side*.945,3.332,1.294,.075,0xffbd46);
    S.stock('wood');
    for(let i=-4;i<=4;i++)S.box(i*.418,1.83,side*1.005,.073,1.726,.095,i%2===0?red:ink);
    for(const y of [1.213,1.343,2.236,2.528])S.box(0,y,side*1.003,3.453,.066,.103,ink);
    S.box(side*1.647,1.775,0,.109,1.728,2,0xaa3131);
    S.stock('glass').box(side*1.713,1.875,0,.071,1.378,1.578,0xffa73c);
    S.stock(0);
    for(let i=-2;i<=2;i++)S.box(side*1.765,1.848,i*.39,.083,1.68,.062,ink);
 }
 S.stock('wood').box(0,1.141,0,3.479,.293,2.073,0x833329);
 S.box(0,2.711,0,4.18,.216,2.367,red);
 S.box(0,3.092,0,2.812,.491,1.649,0xe68942);
 S.rod([-1.45,3.621,0],[1.45,3.621,0],.092,.092,gold);
 return S.reset();
}
const CREW_GANTRY_LIFT=1.694;
function crewFerryStand(S){
 const gold=CREW_FERRY_GOLD,red=CREW_FERRY_RED,ink=CREW_FERRY_INK;
 S.stock('wood').ring(12,1.381,-.744,1.28,.032,0x654445,ink);
 S.ring(12,1.311,.031,1.305,.094,gold,gold).disc(12,1.293,.094,0x9d4e32);
 S.hoop([0,.111,0],[0,1,0],1.004,.034,gold,12,4);
 const upright=S.p.length;
 for(const z of [-1,1]){
    S.rod([0,.091,z*.828],[0,3.683,z*.828],.136,.082,red,8);
    for(const y of [.192,.788,2.81,3.541])S.rod([0,y,z*.828],[0,y+.142,z*.828],.144,.138,gold,8);
    S.jewel(0,3.81,z*.828,.134,.242,.134,gold);
    S.rod([0,2.543,z*.828],[0,3.036,z*.307],.068,.052,ink);
 }
 S.box(0,3.091,0,.245,.221,2.392,ink,gold);
 S.box(0,3.3,0,.284,.172,2.179,red,gold);
 S.gilt(.97).hoop([0,2.814,0],[0,0,1],.202,.048,gold,12);
 S.lathe([[1.611,.478,.478],[1.734,.478,.478],[1.827,.348,.348],[2.383,.289,.289],[2.541,.236,.236],[2.634,.041,.041]],12,gold);
 S.hoop([0,1.75,0],[0,1,0],.453,.043,red);
 S.jewel(0,1.562,0,.16,.152,.16,red);
 S.rod([0,1.568,0],[0,1.108,0],.038,.038,ink);
 S.jewel(0,1.138,0,.116,.262,.117,gold);
 S.reset().rod([0,3.21,0],[0,5.933,0],.069,.039,ink).jewel(0,5.991,0,.108,.163,.108,gold);
 // Lift the entire bell and pass the arch over the tallest courier.
 for(let i=upright;i<S.p.length;i+=3){
    if(S.p[i+1]>.721)S.p[i+1]+=CREW_GANTRY_LIFT;
    if(Math.abs(S.p[i+2])>.53)S.p[i+2]*=1.312;
 }
 return S;
}
function crewFerryFlag(S){
 S.stock('cloth').satin(.8);
 const spine=[[0,0,0],[-.69,-.061,.14],[-1.497,.045,-.086],[-2.572,-.187,.267]];
 S.strip(spine,[.589,.499,.397,0],.018,[0,0,1],CREW_FERRY_RED,0xe23422);
 S.line(spine.map(([x,y,z],j)=>[x,y+[.59,.499,.397,0][j],z]),.034,CREW_FERRY_GOLD);
 for(const k of [-1,1]){
    const z=k*.113;
    S.tri([-.199,.178,z],[-.651,-.039,z+.071],[-1.116,.16,z-.014],0xffe896);
    S.tri([-.199,-.214,z],[-.651,-.039,z+.071],[-1.116,-.176,z-.014],0xffe896);
 }
 return S;
}

function crewFerryKit(parent,skin){
 const group=new THREE.Group(),keel=new THREE.Group(),float=new THREE.Group(),pier=new THREE.Group();
 parent.add(group);group.add(keel,pier);keel.add(float);
 group.name='Marigold · the Bellwater ferry';
 const make=(where,name,draw,x=0,y=0,z=0)=>{
    const piece=skin(draw(new CrewMason()),name);
    where.add(piece);piece.position.set(x,y,z);piece.name=name;return piece;
 };
 make(float,'Folded silk',crewFerryEnvelope);
 make(keel,'Tea cabin',crewFerryBoat);
 make(pier,'Departure bell',crewFerryStand);
 const fin=[-1,1].map(side=>make(float,'Fan',s=>crewFerryFin(s,side),1.273,5.911,side*1.995));
 const tail=make(float,'Tail',s=>crewFerryFin(s,0,true),-5.331,5.991);
 const flag=make(pier,'Pennant',crewFerryFlag,0,5.316+CREW_GANTRY_LIFT);
 const hawser=make(group,'Mooring',s=>s.rod([0,0,0],[0,1,0],.038,.038,0x692f26,5));
 return {group,keel,float,pier,fin,tail,flag,hawser,up:crewV(0,1,0),end:crewV()};
}
function crewMoor(f,station,town=false){
 f.town=town;
 f.pier.position.set(station.x,station.y,station.z);
 f.pier.rotation.y=town?1.564:1.083;
 f.rest=town?crewV(1.3,34.223,255.92):crewV(-28.117,3.811,205.72);
 f.bearing=town?-.397:.293;
 return f;
}
function crewFerryLife(f,t,depart=0,calm=CALM){
 const {keel,float,pier,hawser}=f;
 const a=calm?0:t;
 const lift=ss(0,1,depart);
 keel.position.copy(f.rest);
 keel.position.y+=Math.sin(a*1.074)*.34+lift*8.761;
 keel.position.z+=Math.sin(a*.713)*.481+depart*depart*20.76;
 keel.position.x+=depart*4.031+depart*depart*25.44;
 keel.rotation.set(.0366*Math.cos(a*1.231),f.bearing-.723*lift+.044*Math.sin(a*.481),.029*Math.sin(a*1.371)+.156*Math.sin(lift*Math.PI),'YXZ');
 float.rotation.x=.052*Math.sin(a*1.531);
 f.fin[0].rotation.x=.264-.326*Math.sin(a*1.581);
 f.fin[1].rotation.x=-f.fin[0].rotation.x;
 f.tail.rotation.y=.479*Math.sin(a*1.762+.359);
 f.tail.rotation.z=.132*Math.sin(a*1.142);
 f.flag.rotation.y=.366*Math.sin(a*2.41)+.158*Math.sin(a*7.61);
 f.flag.rotation.z=.067*Math.sin(a*3.46);
 // The mooring retracts into the reel before the boat ascends.
 hawser.visible=depart<.18;
 if(hawser.visible){
    const p=hawser.position.copy(pier.position);
    p.y+=3.091+CREW_GANTRY_LIFT;
    p.x+=Math.sin(pier.rotation.y)*1.08;p.z+=Math.cos(pier.rotation.y)*1.08;
    const v=f.end.set(.514,1.24,-1.451).applyQuaternion(keel.quaternion).add(keel.position).sub(p);
    hawser.scale.y=v.length()*(1-ss(0,.18,depart));
    hawser.quaternion.setFromUnitVectors(f.up,v.normalize());
 }
}
let beachFerry=null;
function drawPassengerFerry(t,live){
 if(!live||!isAdventure()){
    if(beachFerry)beachFerry.group.visible=false;
    return;
 }
 if(!beachFerry)beachFerry=crewMoor(crewFerryKit(scene,s=>model(s,{double:true,crease:.129})),passengerBell);
 beachFerry.group.visible=true;
 crewFerryLife(beachFerry,t);
}
function crewCityFerry(v,q){
 if(!v.marigold)v.marigold=crewMoor(crewFerryKit(v.sc,(s,name)=>crewTownMesh(v,s,name)),CREW_LANDING,true);
 const f=v.marigold;
 f.group.visible=Math.hypot(crewLead(q).x,crewLead(q).z-248)<267;
 if(f.group.visible)crewFerryLife(f,q.clock*CREW_DT);
}
