/* The keeper's round. Everything on the stage belongs to the little
   wind-up book. None of these clocks or poses belongs to a live run. */
const toyGold=0xf6a722,toyFoil=0xffd46c,toyInk=0x15233d,toyCream=0xffebbf,toyRed=0xdc3121;
function toyPart(v,host,make,x=0,y=0,z=0){
 const s=new CrewClay();
 make(s);
 const m=folioSculpt(v,s,host,false);m.position.set(x,y,z);return m;
}
function toyDisk(s,x,y,z,r,d,col,n=32){
 s.rod([x,y,z-d*.5],[x,y,z+d*.5],r,r,col,n);
}
function toyPinion(v,host,x,y,z,r,teeth,crank=false){
 return toyPart(v,host,s=>{
    s.gilt(.75);
    s.hoop([0,0,0],[0,0,1],r*.848,.097*r,0xdd842b,teeth*2,6);
    for(let j=0;j<teeth;j++){
       s.at(0,0,0,0,0,j*TAU/teeth);
       s.box(0,r*.915,0,r*2.52/teeth,r*.183,r*.21,toyGold);
       if(j%(teeth/4)===0)s.box(0,r*.422,0,r*.16,r*.881,.045,toyFoil);
    }
    s.at(0,0,0);toyDisk(s,0,0,0,.274*r,.123,0xe5a843,14);
    toyDisk(s,0,0,.067,.115*r,.032,0x9b331d,8);
    if(crank){
       s.rod([0,0,.104],[0,.784*r,.104],r*.152,r*.097,toyGold,7);
       toyDisk(s,0,.782*r,.209,.088,.239,0xc47214,10);
       s.gilt(.137).jewel(0,.78*r,.327,.134,.134,.198,toyRed,10,5);
       s.gilt(.817);toyDisk(s,0,.78*r,.515,.058,.027,toyFoil,9);
    }
 },x,y,z);
}
function toyBinding(v){
 const {board}=v;
 const tint=v.colors[4];
 const block=toyPart(v,board,s=>{
    for(const d of [-1,1]){
       const y=d<0?-.715:-.079;
       s.gilt(.127).box(0,y,0,6.663,.112,3.47,tint);
       s.gilt(.719).box(0,y-.047*d,0,6.627,.037,3.48,toyGold);
       for(const j of [-1,1]){
          s.box(3.147*j,y,0,.238,.116,3.509,0xb75c19);
          for(const t of [-1,1])s.box(3.135*j,y,t*1.601,.377,.124,.313,toyFoil);
       }
    }
    s.gilt(0).box(0,-.399,0,6.443,.535,3.272,0xd29c61);
    for(let i=0;i<14;i++)s.box(0,-.629+i*.034,0,6.47+.041*Math.sin(i*90),.029,3.306+.046*Math.cos(i*7),
        [0xf9d78e,0xfce4ad,0xefba6f,0xfbf2c8][i%4]);
    s.box(0,-.386,1.657,6.224,.517,.087,toyInk);
    for(const u of [-1,1]){
       s.gilt(.664).box(0,-.386+u*.21,1.721,6.18,.036,.041,toyGold);
       for(let j=0;j<42;j++){
          const x=(j-20.5)*.139;
          s.box(x,-.386+u*.149,1.713,.012,j%4?.045:.083,.022,0xba7d34);
       }
       s.box(u*2.928,-.388,1.705,.103,.497,.043,0xae611e);
       toyDisk(s,u*2.929,-.378,1.744,.046,.067,toyFoil,10);
    }
    // Inlaid mile markers turn into lights as real letters arrive.
    for(let j=0;j<6;j++){
       const x=(j-2.5)*.485;
       const own=j===v.i;
       s.gilt(.676);
       toyDisk(s,x,-.383,1.733,own?.23:.152,.077,toyGold,18);
       toyDisk(s,x,-.383,1.782,own?.202:.134,.041,own?toyRed:v.lit[j]?0xc8641d:tint,16);
       s.at(x,-.381,1.806,0,Math.PI*.5);
       stampWax(s,MAIL[j].seal,own?.159:.108,0,v.lit[j]||own?0xffe594:0xad9974);
       s.at(0,0,0);
    }
    s.gilt(.481);
    for(const a of [-1,1])for(const k of [-1,1]){
       s.jewel(2.911*a,-.78,1.384*k,.143,.202,.154,0xaf5b26);
    }
 },0,0,0);
 v.gears=[toyPinion(v,board,-2.297,-.365,1.816,.348,20),toyPinion(v,board,-1.794,-.365,1.823,.201,12),
    toyPinion(v,board,1.951,-.369,1.816,.218,12),toyPinion(v,board,2.481,-.358,1.839,.354,20,true)];
 return block;
}
function toyHorizon(v){
 const {board,i}=v,[sky,sun,far,near,pine,night]=v.colors;
 const root=branch(board,0,-.026,-1.636);
 const hill=toyPart(v,root,s=>{
    // Layered semicircle of printed stock cut into a scalloped sunrise.
    s.gilt(.758);
    const sx=[-.482,-.263,.65,-1.27,-.16,-.912][i],sy=i===3?2.42:2.52;
    const r=i===3?.911:.857;
    toyDisk(s,sx,sy,-.18,r+.064,.038,toyGold,64);
    s.gilt(.147).wash(1.342);
    toyDisk(s,sx,sy,-.124,r,.074,sun,64);
    s.gilt(.759).hoop([sx,sy,-.055],[0,0,1],r+.129,.016,toyFoil,64,4);
    s.hoop([sx,sy,-.045],[0,0,1],r+.156,.008,toyGold,64,4);
    for(let j=0;j<68;j++){
       s.at(sx,sy,-.144,0,0,j*TAU/68);
       const L=j%4===0?.297:.118;
       s.tri([-.018,r+.018,0],[.019,r+.018,0],[0,r+L,0],j%2?toyGold:toyFoil);
    }
    s.reset();
    const k=1+(i%3)*.17;
    for(let j=0;j<12;j++){
       const x=j*.572-3.14,u=j===0||j===11?.409:.861;
       const h=(j%4===0?1.82:1.31)+.51*Math.sin(1.874*j+k)+.33*Math.cos(2.93*j+k);
       s.at(x,.018,-.184+.066*(j%4),0,0);
       const peak=[-.017,h,0],spine=[.148,h*.671,.18],a=[-u,0,.152],b=[u,0,.181];
       s.tri(a,spine,peak,far);s.tri(spine,peak,b,near);s.tri(a,spine,b,pine);
       if(h>1.62){
          s.tri([peak[0],h,.011],[-u*.34,.695*h,.067],[.125,.759*h,.152],toyCream);
          s.tri([peak[0],h,.011],[.125,.759*h,.152],[u*.38,.63*h,.108],sun);
       }
    }
    // Leaves turn on two wings at the left and right.
    for(let d of [-1,1])for(let j=0;j<9;j++){
       const x=d*(3.06-j*.316);
       s.at(x,0,.327+.114*Math.cos(j*9),.4*j);
       folioTree(s,.73+(8-j)*.122+.381*Math.sin(j*2.62+i),j%3?pine:near);
    }
    s.reset();
    for(let d of [-1,1]){
       const x=d*3.07,h=d<0?2.81:2.59;
       s.gilt(.761).rod([x,0,.12],[x,h,.12],.038,.017,toyGold);
       s.jewel(x,h,.12,.089,.137,.084,toyFoil,6,3);
       s.box(x-d*.138,h-.373,.152,.26,.623,.052,i===1?pine:toyRed);
       s.box(x-d*.138,h-.09,.176,.268,.04,.043,toyFoil);
       s.at(x-d*.132,h-.361,.183,0,Math.PI*.5);
       stampWax(s,MAIL[i].seal,.131,0,0xffe182);s.reset();
    }
 });
 v.horizon=root;
 return hill;
}
