/* Thirty people live in ten small neighbourhoods. At any moment a
   walker is standing at a node or partway along one edge. No saved
   world coordinates, angles or routes are trusted as destinations. */
const villagers=[
 ['Kit','Ivo','Mira'],['Wren','Ludo','Tansy'],['Ona','Moss','Sol'],
 ['Lark','Della','Perrin'],['Oren','Jun','Linden'],['Bram','Eve','Arlo'],
 ['Dell','Pru','Fern'],['Isla','Tobin','Mai'],['Bo','Nessa','Poe'],['Ari','Ruth','Cal']
];
const wardrobe=[
 [0x7c5146,0xfab060,0x754026,0x226782],[0x364350,0x985538,0x211b25,0xb4472b],
 [0x9b5340,0xffceaa,0x47242d,0x277567],[0x36334d,0xe9a766,0x29223b,0x5e4881],
 [0x722e37,0xab6644,0x472523,0xa16e22],[0x293a36,0xffc597,0xf1e0be,0x366448],
 [0x4d3241,0x8f533d,0x302439,0xae3655],[0x343143,0xed9e67,0x8a3924,0x32649c],
 [0x633942,0xeebb93,0x251b29,0x523e85]
];
const commonWares=['satchel','fish','tea','bell','flowers','loaf','spool','map','stars'];
// Other districts have their own dyes. Ivo's fish, Wren's three bells
// and Sol's scope must be unique, even if you search far from their towns.
const villageDyes=[
 0xc15440,0x335488,0x276149,0x9b3e38,0x5e4684,0x1b7f87,0x964329,
 0x33668a,0xa94058,0x814797,0xab531f,0x256154,0x416f8b,0x788331,
 0xb1393a,0x713d55,0x188794,0x70487d,0x2c4c72,0x843b5a,0x9f632e
];
const townsfolk=villagers.flatMap((names,r)=>names.map((name,j)=>{
 const id=3*r+j,look=id<9?id:(id*5+Math.floor(id/4))%9;
 const ink=wardrobe[look].slice();
 if(id>=9){
    const accents=wardrobe[(id*7+Math.floor(id/3))%wardrobe.length];
    ink[0]=accents[0];ink[1]=accents[1];ink[2]=wardrobe[(id*5+1)%9][2];ink[3]=villageDyes[id-9];
 }
 const ware=id<9?commonWares[look]:({1:'gull',3:'lantern',8:'compass'})[look]||commonWares[look];
 return {id,r,j,name,look,ware,ink,size:.84+.2*hash2(id,547)};
}));
const village={all:[],groups:[],awake:false,shift:0};
function closeVillages(){
 village.all.length=village.groups.length=0;village.awake=false;village.shift=0;
}
function readWalkers(a){
 if(!Array.isArray(a)||a.length!==townsfolk.length)return null;
 const index=(n,k)=>Number.isSafeInteger(n)&&n>=0&&n<=k?n:-1;
 const limited=(n,max)=>Number.isFinite(n)?clamp(n,0,max):0;
 const last=(2*laneSpan+1)**2-1;
 return a.map(v=>!Array.isArray(v)?null:[
    index(v[0],last),index(v[1],last),limited(v[2],1),limited(v[3],30),
    Math.max(0,index(v[4],60000)),limited(v[5],TAU),limited(v[6],TAU),
    Math.max(0,index(v[7],2)),index(v[8],last),limited(v[9],1),
    Array.isArray(v[10])?v[10].slice(0,80).map(i=>index(i,last)):[]
 ]);
}
function walkerRecord(){
 if(!village.awake)return null;
 return village.all.map(p=>[p.at.id,p.next?.to.id??-1,p.next?p.walked/p.next.d:0,
    p.rest,p.visits,(p.yaw%TAU+TAU)%TAU,p.foot,p.mood,p.goal?.id??-1,p.umbrella,
    p.course.map(e=>e.to.id)]);
}
function nextVisit(p){
 const j=p.who.j,k=p.visits%6;
 return p.place.ports[[[1,5,2,3,4,0],[4,3,0,2,5,1],[3,1,4,0,5,2]][j][k]];
}
function locateWalker(p){
 const a=p.at,b=p.next?.to||a,u=p.next?clamp(p.walked/p.next.d,0,1):0;
 p.x=lerp(a.x,b.x,u);p.z=lerp(a.z,b.z,u);p.y=groundAt(p.x,p.z);
}
function startVillage(who,saved){
 const place=streetAt(who.r),at=place.ports[who.j];
 const p={who,place,at,next:null,course:[],walked:0,goal:null,visits:0,arrivals:0,
    rest:who.id===0?5.8:hash2(who.id,83)*3.2,pace:1.23+hash2(who.id,44)*.64,
    x:at.x,y:at.y,z:at.z,yaw:0,foot:0,mood:0,umbrella:0,jam:0,notice:0,active:0,retreat:0,greeting:0};
 const grid=place.grid;
 if(saved&&grid.get(saved[0])?.main){
    p.at=grid.get(saved[0]);
    const e=p.at.links.find(v=>v.to.id===saved[1]);
    if(e){p.next=e;p.walked=e.d*saved[2];}
    p.rest=saved[3];p.visits=saved[4];p.yaw=saved[5];p.foot=saved[6];p.mood=saved[7];
    const goal=grid.get(saved[8]);
    if(goal?.main)p.goal=goal;
    p.umbrella=saved[9];
    let last=e?.to||p.at;
    for(const i of saved[10]){
       const b=last.links.find(v=>v.to.id===i);
       if(!b)break;
       p.course.push(b);last=b.to;
    }
    if(last!==p.goal)p.course.length=0;
    locateWalker(p);
 }
 p.ox=p.x;p.oy=p.y;p.oz=p.z;p.oldFoot=p.foot;p.oldYaw=p.yaw;p.oldRoof=p.umbrella;
 return p;
}
function openVillages(saved=null){
 if(village.awake)return;
 const list=readWalkers(saved);
 for(const w of wards)village.groups.push([]);
 for(const who of townsfolk){
    const p=startVillage(who,list?.[who.id]);
    village.groups[who.r].push(p);
 }
 for(const g of village.groups){
    // Individually valid records can still claim the same crossing.
    // Repair only this neighbourhood, then rebuild the ID-ordered list.
    if(list&&g.some(p=>g.some(q=>p!==q&&p.at===q.at)||
        p.next&&!hasPassage(p.at,p.next.to,g,p))){
       for(let i=0;i<g.length;i++)g[i]=startVillage(g[i].who);
    }
    village.all.push(...g);
 }
 village.awake=true;
}
// Reserve intersections until the end of an edge. Diagonals that cross
// have the same midpoint even though they share neither endpoint.
function hasPassage(a,b,others,self){
 for(const q of others){
    if(q===self)continue;
    const c=q.at,d=q.next?.to;
    if(b===c||b===d||d&&a.i+b.i===c.i+d.i&&a.j+b.j===c.j+d.j)return false;
 }
 return true;
}
function shadeSpot(p,peers,alarm){
 let best=null,low=Infinity;
 const home=p.place.ports[p.who.j];
 for(const n of p.place.nodes){
    if(n===p.at&&alarm||dangerAt(n.cell))continue;
    let cost=(p.x-n.x)**2+(p.z-n.z)**2;
    if(alarm)cost+=6*n.links.length**-1;
    else cost+=n.roof?0:475+.7*((n.x-home.x)**2+(n.z-home.z)**2);
    if(cost>=low)continue;
    for(const q of peers)if(q!==p&&(q.goal===n||q.at===n||q.next?.to===n))cost+=500;
    if(cost<low){low=cost;best=n;}
 }
 return best||home;
}
function watchResident(p,peers,dt){
 p.ox=p.x;p.oy=p.y;p.oz=p.z;p.oldFoot=p.foot;p.oldYaw=p.yaw;p.oldRoof=p.umbrella;
 const rain=SKY.rain>.16,cell=cellOf(p.x,p.z);
 const current=dangerAt(cell),alarm=current>0;
 p.retreat=Math.max(0,p.retreat-dt);
 if(alarm)p.retreat=1.51;
 const mood=p.retreat>0?2:rain?1:0;
 p.umbrella=damp(p.umbrella,rain&&!under(p.x,p.y+1.84,p.z)?1:0,5,dt);
 if(p.mood!==mood){
    p.mood=mood;p.goal=null;p.course.length=0;p.rest=p.jam=0;
 }
 // If the grass just ahead catches fire, reverse along the same segment.
 // No path change can move a walker sideways through a wall.
 const hit=p.next&&laneDanger(p.next)===2;
 if(hit&&cellAlarm(p.next.to.cell)&&!cellAlarm(p.at.cell)){
    const old=p.at,e=p.next;
    p.at=e.to;p.next=p.at.links.find(q=>q.to===old);
    p.walked=p.next.d-p.walked;p.goal=null;p.course.length=0;
 }
 const here=(p.x-P.x)**2+(p.y-P.y)**2+(p.z-P.z)**2;
 const nearby=here<10.37&&P.state==='ground'&&P.speed<3.65&&!P.fade&&!P.burning&&P.match<=0;
 if(here>19)p.greeting=0;
 if(nearby)p.greeting+=dt;
 const hello=nearby&&p.greeting<5.2&&mood===0;
 p.notice=damp(p.notice,hello?1:0,6,dt);
 const face=(d,speed=6.7)=>{p.yaw+=angDiff(d,p.yaw)*(1-Math.exp(-dt*speed));};
 const stop=()=>{p.active=damp(p.active,0,11,dt);};
 if(hello&&!alarm){
    face(Math.atan2(P.x-p.x,P.z-p.z));
    stop();return;
 }
 if(p.rest>0&&!alarm){
    p.rest=Math.max(0,p.rest-dt);
    if(here<48)face(Math.atan2(P.x-p.x,P.z-p.z),2.4);
    stop();return;
 }
 if(!p.next){
    if(!p.goal){
       p.goal=mood?shadeSpot(p,peers,mood===2):nextVisit(p);
       p.course.length=0;
    }
    if(p.at===p.goal){
       if(!mood){p.arrivals++;p.visits=(p.visits+1)%60000;}
       p.goal=null;p.rest=mood?6:2.4+hash2(p.who.id,p.visits)*3.65;
       stop();return;
    }
    if(!p.course.length)p.course=walkRoute(p.at,p.goal,peers,p);
    const e=p.course[0];
    if(!e||cellAlarm(e.to.cell)&&!cellAlarm(p.at.cell)||!hasPassage(p.at,e.to,peers,p)){
       p.jam+=dt;
       if(p.jam>.43)p.course.length=0;
       if(!e||p.jam>2.5){
          if(!mood)p.visits=(p.visits+1)%60000;
          p.goal=null;p.course.length=0;p.jam=0;p.rest=alarm?.31:.62;
       }
       stop();return;
    }
    p.jam=0;p.walked=0;p.next=p.course.shift();
 }
 const e=p.next;
 const target=e.to;
 const vx=target.x-p.at.x,vz=target.z-p.at.z;
 face(Math.atan2(vx,vz),9.5);
 const speed=p.pace*(mood===2?2.12:mood===1?1.34:1);
 const stride=Math.min(e.d-p.walked,speed*dt);
 p.walked+=stride;p.foot=(p.foot+stride*4.37)%TAU;
 p.active=damp(p.active,1,11,dt);
 if(p.walked>=e.d-1e-8){p.at=target;p.next=null;p.walked=0;}
 locateWalker(p);
}
function stepVillages(dt){
 if(!village.awake||!isAdventure()||passage||airborneShoal)return;
 village.shift=(village.shift+1)%3;
 for(const peers of village.groups)for(let i=0;i<peers.length;i++)watchResident(peers[(village.shift+i)%3],peers,dt);
}
