/* The Tide Post. A station's local +x heads back to Mount Quire. Distances are
   in metres so paths, walkable surfaces, ornaments and the chart share a frame. */
const SEA_STOPS=[
 {id:'bell',name:'South Bell',x:21,z:346,r:56,h:14,span:1.06,brow:13,ink:0xb45227,aspect:0},
 {id:'glass',name:'Glasswake',x:354,z:-24,r:58,h:18,span:.91,brow:29,ink:0x197777,aspect:1},
 {id:'rook',name:'The Rookery',x:-352,z:18,r:48,h:56,span:1.09,brow:20,ink:0x524477,aspect:2},
 {id:'hush',name:'Hushlight',x:16,z:-373,r:61,h:26,span:1.10,brow:17,ink:0x315988,aspect:3}
];
const STRAITS=[
 // The little islands. Different stone, currents and tree lines round the compass.
 ['Pearl',155,330,27,10,10,0],['Two Sisters',282,313,27,37,14,0],['Younger Sister',328,255,16,24,8,0],
 ['Shearwater',333,161,26,9,14,1],['Sunglass',422,112,19,21,8,1],
 ['Fluted Cape',346,-164,41,19,28,1],['Chalk',311,-281,27,41,19,3],['Shell',166,-332,31,11,5,3],
 ['Blue Snag',-140,-338,37,22,23,3],['Snowline',-272,-332,28,45,23,3],
 ['Razor',-310,-251,17,28,5,2],['Swallow Sound',-342,-145,33,16,12,2],
 ['Lark',-294,-48,14,26,6,2],['Corbel',-290,102,16,16,11,2],['Low Nest',-344,162,26,12,6,2],
 ['Stray',-328,269,25,16,10,0],['Marten',-248,336,26,37,16,0],['Sable',-112,326,24,12,12,0],
 ['Pale Finch',-186,410,20,8,4,0],['Wick',170,418,23,15,8,1],
 ['Shellback',-452,-35,22,9,5,2],['Far Tin',-102,-450,24,13,13,3]
].map(([name,x,z,r,h,brow,aspect],i)=>({name,x,z,r,h,brow,aspect,span:[.89,1.03,1.12,.74][i%4]}));
const ISLES=[...SEA_STOPS,...STRAITS];
const seaStop=id=>SEA_STOPS.find(q=>q.id===id);
const homeward=(q,u,v)=>[q.x+u*q.cos-v*q.sin,q.z+u*q.sin+v*q.cos];
const seaFrame=(q,x,z)=>[(x-q.x)*q.cos+(z-q.z)*q.sin,(z-q.z)*q.cos-(x-q.x)*q.sin];
function acrossWater(x,z){
 let at=null,dist=Infinity;
 for(const q of ISLES){
   const d=(x-q.x)**2+(z-q.z)**2;
   if(d<dist){at=q;dist=d;}
 }
 return {at,range:Math.sqrt(dist)};
}
const coastPaper=[
 // sea bed, sand, dark stone, bright stone, turf, summit, trees
 [0x208c8c,0xeabf85,0x61556a,0xa1746a,0x9eab43,0xc5c451,0x91752d],
 [0x258785,0xf8d693,0x3c5169,0x648996,0x5d9076,0x8eb888,0x43836c],
 [0x275a71,0xc9b299,0x3d425e,0x736a84,0x55745c,0x87924e,0x324d5e],
 [0x417594,0xd9d6bf,0x435570,0x8599af,0x648e86,0xc6dcdb,0x285e71]
];
function seaTint(hex,k){
 return Math.min(255,Math.round((hex>>16)*k))<<16|
        Math.min(255,Math.round((hex>>8&255)*k))<<8|
        Math.min(255,Math.round((hex&255)*k));
}
function shapeIsle(q,index){
 const R=rng(8270+index*627),A=Math.atan2(-q.z,-q.x);
 q.cos=Math.cos(A);q.sin=Math.sin(A);
 const i=q.aspect,colors=coastPaper[i];
 const rock=q.id==='rook'||!q.id&&q.h>q.r*.75;
 const cut=q.id?48:22,phase=R()*TAU;
 const sector=Array.from({length:cut},(_,j)=>{
   const a=TAU*(j+(R()-.5)*.41)/cut,ca=Math.cos(a),sa=Math.sin(a);
   const entry=ss(.76,.974,ca);
   const prominence=Math.pow(sat(.49-.48*ca+.135*sa),1.6);
   const f=sinus(.93),g=sinus(1.5);
   function sinus(m){return Math.sin(a*3+phase*m)*.36+Math.cos(a*5-phase*m)*.38+Math.cos(a*8+phase*(m-1))*.26;}
   const radius=(.977+.164*f+.108*ca*sa+.083*(R()-.5));
   const tower=ss(.48,.93,Math.abs(g))*.56;
   const point=prominence*(.69+.54*g+tower+.22*R())*q.brow;
   return {ca,sa,entry,prominence,radius,point,fold:.44*g+.56*(R()-.5),saw:R()-.5};
 });
 // The mouth of the wind organ is cut into one sloping plane. Place its
 // three shore samples explicitly so the brass disc never curls up a cliff.
 if(q.id==='rook')for(const slice of sector)if(slice.ca>.81){
   slice.landing=ss(.844,.972,slice.ca);
   slice.radius=lerp(slice.radius,49.48/(slice.ca*q.r),slice.landing);
 }
 const sheet=q.sheet=new Sheet(false);
 const center=[q.x,q.h,q.z];
 // Only convex radii per ray. The top and sea-level rows are level.
 // This gives the art and the collision solver exactly the same stairs and beaches.
 const rows=rock?[
  [.215,1,0,0],[.30,.98,.42,1],[.43,.89,.93,1],[.466,.65,.60,1],[.50,.53,.44,1],
  [.62,.49,.32,1],[.663,.244,.20,0],[.712,.166,.105,0],[.84,.12,.086,0]
 ]:[
  [.24,1,0,0],[.33,.99,.36,1],[.454,.975,.94,1],[.525,.81,.98,1],[.55,.646,.89,1],
  [.70,.56,.71,1],[.74,.30,.34,1],[.83,.21,.13,1]
 ];
 // Bring one face of the island down to a gentle landing behind the surf.
 const sets=rows.map(([r,y,b,grain])=>sector.map(({ca,sa,entry,radius,point,fold,saw})=>{
   const radial=q.r*r*(1+(radius-1)*ss(.18,.7,r));
   const apron=ss(.24,.86,r)*Math.min(1,entry*(rock?.32:.92));
   const elevation=q.h*y+point*b+grain*fold*Math.min(2.91,q.h*.131)*(.37+b);
   let height=lerp(elevation,Math.max(1.7,q.h*(.925-r)*.74),apron);
   if(q.id&&q.id!=='rook'){
     const slope=lerp(q.h,1.21,sat((r-.24)/.667));
     height=lerp(height,slope,ss(.746,.950,ca));
   }
   const [x,z]=homeward(q,ca*radial,sa*radial*q.span);
   return [x,Math.max(y<.3?1.29:1.74,height),z];
 }));
 for(const [r,y] of [[.907,1.21],[1,0],[1.11,-1.62],[1.234,-6.8],[1.32,-13.5]]){
   sets.push(sector.map(({ca,sa,entry,radius,saw})=>{
     const u=r*radius*q.r,low=y===1.21?y+.39*saw:y;
     const [x,z]=homeward(q,ca*u,sa*u*q.span);
     return [x,low,z];
   }));
 }
 if(q.id==='rook')for(let k=0;k<sector.length;k++){
   const strip=sector[k].landing;if(!strip)continue;
   for(const i of [7,8,9]){
     const pt=sets[i][k],u=seaFrame(q,pt[0],pt[2])[0];
     pt[1]=lerp(pt[1],(49.48-u)*.206,strip);
   }
 }
 q.outline=sets.at(-4);
 q.bands=[sets.at(-2),sets.at(-3),q.outline,sets.at(-5),sets[5],sets[2]];
 q.extent=0;
 for(const [x,y,z] of sets.at(-1))q.extent=Math.max(q.extent,Math.hypot(x-q.x,z-q.z));
 function face(a,b,c,r,j,hide=0){
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],ex=c[0]-a[0],ey=c[1]-a[1],ez=c[2]-a[2];
   const up=dz*ex-dx*ez,ny=up/Math.hypot(dy*ez-dz*ey,up,dx*ey-dy*ex);
   if(!(up>.001))throw Error('Crossing ledge on '+q.name+' at '+r+' / '+j);
   const y=(a[1]+b[1]+c[1])/3;
   let band=y<-.26?0:y<1.86&&ny>.55?1:ny<.56?2:ny<.746?3:y>q.h*.785?5:4;
   if(band===5&&i===3&&y<24)band=4;
   const tint=band===2||band===3? .98+sector[j].fold*.24+(r%2===1?.054:-.042):1+.063*sector[j].saw;
   sheet.tri(a,b,c,seaTint(colors[band],tint),hide);
   addSolid(a,b,c,0,0,true);
 }
 for(let j=0;j<cut;j++){
   const k=(j+1)%cut;
   face(center,sets[0][k],sets[0][j],0,j,7);
   for(let r=1;r<sets.length;r++){
     const a=sets[r-1][j],b=sets[r-1][k],c=sets[r][k],d=sets[r][j];
     face(a,b,c,r,j,2);face(a,c,d,r,j,4);
   }
 }
}
ISLES.forEach(shapeIsle);

const seaTrees=[];
function onStrand(q,rand){
 const a=rand()*TAU,t=Math.sqrt(rand())*q.r;
 const u=t*Math.cos(a),v=q.span*t*Math.sin(a);
 const [x,z]=homeward(q,u,v);
 // Distant roots need both coordinates of the same face. Keep the
 // sheet lookup for the rare point inside the central square.
 if(Math.abs(x)>HALF||Math.abs(z)>HALF){
    const s=reefFace(x,z);
    return {x,z,u,v,t,y:reefHeight(s,x,z),ny:s<0?1:SNY[s]};
 }
 return {x,z,u,v,t,y:groundAt(x,z),ny:slopeAt(x,z)};
}
for(const [i,q] of ISLES.entries()){
 const rngCoast=rng(9404+64*i);
 const local=[],cap=q.id?28:q.h>q.r*1.2?5:6+(rngCoast()*11|0);
 for(let j=0;j<cap*23&&local.length<cap;j++){
    const {x,y,z,u,v,t,ny}=onStrand(q,rngCoast);
    if(y<1.38||ny<.837||t<q.r*(q.id?.324:.22))continue;
    if(q.id&&u>0&&Math.abs(v)<8.32)continue;
    if(q.name==='Pale Finch'&&x>q.x-1.8&&Math.abs((z-q.z)*.887-(x-q.x)*.462)<6.3)continue;
    if(local.some(([a,,b,h])=>(x-a)**2+(z-b)**2<(h*.38+1.06)**2))continue;
    const h=3.4+7.74*rngCoast()**2;
    const kind=[[1,5,5,2],[2,2,3,5],[0,0,0,1],[4,4,4,4]][q.aspect][rngCoast()*4|0];
    local.push([x,y-.25,z,h,rngCoast(),kind]);
 }
 seaTrees.push(...local);
}
