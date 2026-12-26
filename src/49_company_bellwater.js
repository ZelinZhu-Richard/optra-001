/* The first mailboat moors in the south. Distances north follow -Z.
   Each island has a dry spine, a roof route, and access from the water.
   The address is by the bell, the centre of the square stays clear. */
const CREW_QUARTERS=[
 {name:'First Ferry',x:0,z:224,y:32,w:56,d:48,cut:13,bell:[-6,3],ink:0xdb593b,
    line:'There was a town in the envelope.'},
 {name:'Tidemark Market',x:0,z:108,y:7.18,w:72,d:68,cut:14,bell:[6.7,23.5],ink:0xffad38,
    line:'They sell matches by the pair. One for now, one to keep dry.'},
 {name:'Cinder Ward',x:-139,z:91,y:16,w:85,d:78,cut:16,bell:[29,6.8],ink:0xf26436,
    line:'Fires still burn in the ovens. A winter’s post glows in the ash.'},
 {name:'The Ink Gardens',x:138,z:91,y:6.24,w:90,d:85,cut:15,bell:[-29,6.8],ink:0xaa8aff,
    line:'The water here remembers the shape of a pen.'},
 {name:'The Kiteworks',x:-139,z:-78,y:33,w:85,d:82,cut:19,bell:[30,-6.8],ink:0x51dbad,
    line:'Someone high above is running with a string.'},
 {name:'Brass Basin',x:138,z:-78,y:11.4,w:88,d:82,cut:14,bell:[-30,-6.8],ink:0xefb44c,
    line:'At low tide, sailors walk out to mend their boats.'},
 {name:'Four Corners',x:0,z:-8,y:15.32,w:78,d:76,cut:17,bell:[-6.8,26],ink:0x47bcb2,
    line:'Four streets. A postbox in the middle. All the old names have been cut away.'},
 {name:'The Grand Press',x:0,z:-178,y:42,w:96,d:88,cut:17,bell:[7.8,35],ink:0xfd6646,
    line:'Its teeth are big enough to bite a ship in half.'}
];
const CREW_WAYS=[[0,1,8.4],[1,6,11.7],[6,7,10.8],[1,2,8],[1,3,8],[6,4,8.8],[6,5,9.5],[2,4,7.84],[3,5,10]];
const crewTownPt=(n,x=0,z=0,dy=0)=>{
 const p=CREW_QUARTERS[n];return {x:p.x+x,y:p.y+dy,z:p.z+z};
};
function crewTownID(x,z){
 let id=0,score=Infinity;
 for(const [i,t] of CREW_QUARTERS.entries()){
    const s=(t.x-x)**2+(t.z-z)**2;
    if(s<score){id=i;score=s;}
 }
 return id;
}
function crewTownBases(f){
 for(const [id,t] of CREW_QUARTERS.entries()){
    f.zone=id;
    const {x,y,z,w,d,cut}=t;
    crewBlock(f,x,y,z,w,d,{bevel:cut,kind:'plaza',tag:t.name});
    const [u,v]=t.bell;
    const p=crewTownPt(id,u,v);
    const post={kind:'bell',town:id,id,name:t.name,r:3.69,...p};
    f.stops.push(post);f.pins.push(post);
    crewDisk(f,p.x,p.y+.133,p.z,2.047,{kind:'seal',deep:.283,sides:16});
    // The foot of a landing always aligns with the middle of an edge.
    // Horseshoe promenades leave openings on the through streets.
    if(id!==0&&id!==7){
       const r=w*.5;
       for(const s of [-1,1])for(const i of [-1,1]){
          const breadth=8.27,depth=12.45;
          const a=x+(r-3.5)*s,b=z+i*(d*.5-cut-5.1);
          crewBlock(f,a,y+3.086,b,breadth,depth,{kind:'gallery',bevel:1.51,deep:.461});
          for(const k of [-1,1])crewDisk(f,a-s*2.91,y+2.967,b+k*4.76,.566,{kind:'column',base:y-.08,sides:8});
       }
    }
 }
}
function crewTownWays(f){
 for(const [id,[a,b,w]] of CREW_WAYS.entries()){
    f.zone=b;
    const start=CREW_QUARTERS[a],end=CREW_QUARTERS[b];
    const east=Math.abs(end.x-start.x)>Math.abs(end.z-start.z);
    const step=Math.sign(east?end.x-start.x:end.z-start.z);
    const port=(n,t,dir)=>crewTownPt(n,east?t.w*.5*dir:0,east?0:t.d*.5*dir);
    const p=port(a,start,step),q=port(b,end,-step);
    const len=crewGap(p,q);
    const slope=Math.abs(p.y-q.y)/len;
    const way=crewSpan(f,p,q,w,{deep:1.1,kind:'viaduct',extraLength:.064,tag:start.name+' – '+end.name});
    way.road=id;
    const road={a,b,p,q,id,way,w,len,slope,piers:[]};f.roads.push(road);
    const n=Math.max(3,Math.floor(len/17.61+.5));
    road.divisions=n;
    for(let k=1;k<n;k++){
       const t=k/n,x=lerp(p.x,q.x,t),y=lerp(p.y,q.y,t),z=lerp(p.z,q.z,t);
       const r=1.238+(k%2?.293:0);
       for(const side of [-1,1]){
          const px=x+(q.z-p.z)/len*(w*.5-1.271)*side;
          const pz=z-(q.x-p.x)/len*(w*.5-1.271)*side;
          road.piers.push(crewDisk(f,px,y-.837,pz,r,{kind:'pier',sides:8,step:true}));
       }
    }
    // Jets are offset so the ordinary walking line never forces a launch.
    const height=lerp(p.y,q.y,.53);
    for(const d of [-1,1])crewChimney(f,lerp(p.x,q.x,.53)+(q.z-p.z)/len*(w*.5+6.82)*d,
       lerp(p.z,q.z,.53)-(q.x-p.x)/len*(w*.5+6.82)*d,Math.max(27,height+18),4.411,'river');
 }
}
function crewChimney(f,x,z,top,r=4.51,type='vent',y=-2){
 const p={x,y,z,top,r,type,id:f.gusts.length,town:f.zone};
 f.gusts.push(p);
 return p;
}
function crewUpwind(f,x,y,z,t){
 let up=0;
 for(const c of f.gusts){
    if(y>c.top||y<c.y-1.42||Math.abs(c.x-x)>c.r||Math.abs(c.z-z)>c.r)continue;
    const d=Math.hypot(c.x-x,c.z-z);
    const edge=ss(c.r,.39*c.r,d),fade=ss(c.top,c.top-5,y);
    up=Math.max(up,edge*fade*(c.type==='river'?12.41:15.24)*(.947+.053*Math.sin(t*.018+c.id)));
 }
 return up;
}
