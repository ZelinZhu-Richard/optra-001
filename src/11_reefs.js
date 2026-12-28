/* Extending the coast without making the whole ocean run the fire simulation.
   Each occupied square holds the local solid faces and a subset for soundings.
   All terrain faces have positive y normals and meet edge to edge. */
const TIDE_LIMIT=562,SEA_CELL=5;
const reefCells=new Map();
// Moving sheets keep their own small broad phase. A sounding still measures
// the sea bed, so a boat can pass underneath a wing.
let movingShoal=null,airborneShoal=false;
const reefKey=(i,j)=>i*512+j;
function indexReef(s,xmin,xmax,zmin,zmax,bed){
 for(let j=Math.floor(zmin/SEA_CELL);j<=Math.floor(zmax/SEA_CELL);j++){
   for(let i=Math.floor(xmin/SEA_CELL);i<=Math.floor(xmax/SEA_CELL);i++){
     const k=reefKey(i,j);
     let bin=reefCells.get(k);
     if(!bin){bin={floor:[],faces:[]};reefCells.set(k,bin);}
     bin.faces.push(s);
     if(bed)bin.floor.push(s);
   }
 }
}
function gatherReef(x,y,z,r){
 const ax=Math.floor((x-r)/SEA_CELL),bx=Math.floor((x+r)/SEA_CELL);
 const az=Math.floor((z-r)/SEA_CELL),bz=Math.floor((z+r)/SEA_CELL);
 for(let j=az;j<=bz;j++)for(let i=ax;i<=bx;i++){
   const bin=reefCells.get(reefKey(i,j));
   if(!bin)continue;
   for(const s of bin.faces){
     if(nCand>=4090)return;
     if(groupOn[SG[s]]&&!(skipOneWay&&SFlag[s])&&SLO[s]<=y+r&&SHI[s]>=y-r)cand[nCand++]=-1-s;
   }
 }
}
function reefFace(x,z,bin=reefCells.get(reefKey(Math.floor(x/SEA_CELL),Math.floor(z/SEA_CELL)))){
 if(!bin)return -1;
 for(const s of bin.floor){
   const k=s*9,ax=SX[k],az=SX[k+2],bx=SX[k+3],bz=SX[k+5],cx=SX[k+6],cz=SX[k+8];
   if((bx-ax)*(z-az)-(bz-az)*(x-ax)>1e-6)continue;
   if((cx-bx)*(z-bz)-(cz-bz)*(x-bx)>1e-6)continue;
   if((ax-cx)*(z-cz)-(az-cz)*(x-cx)<=1e-6)return s;
 }
 return -1;
}
function reefBed(x,z,bin){
 return reefHeight(reefFace(x,z,bin),x,z);
}
function reefHeight(s,x,z){
 if(s<0)return -13.5;
 const k=s*9;
 return SX[k+1]-(SNX[s]*(x-SX[k])+SNZ[s]*(z-SX[k+2]))/SNY[s];
}
