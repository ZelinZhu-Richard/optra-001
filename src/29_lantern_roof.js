/* The eaves, centre roof and flexible joints belong to a single
   indexed surface. U increases towards the dragon, V to its right.
   The same triangles support feet and receive the red and gold tiles. */
const trainRows=[0,2.25,6,10,13.75];
const trainRise=[-.31,.11,.32,.32,.11];
const trainRibs=[-5.24,-2.81,2.81,5.24];
const trainWide=trainRibs[3],trainRowCount=lineCars*trainRows.length+1;
function lineBed(){
 const run=lineSkeleton(),verts=[],faces=[];
 for(let i=0;i<trainRowCount;i++){
    const k=i%trainRows.length,j=Math.floor(i/trainRows.length);
    for(let l=0;l<4;l++){
       const u=j*lineLength+trainRows[k],v=trainRibs[l],z=verts.length;
       verts.push({u,v,h:trainRise[k]-(l===0||l===3?.73:0),x:0,y:0,z:0});
       if(!i||!l)continue;
       faces.push(z-5,z-4,z-1,z,z-1,z-4);
    }
 }
 run.verts=verts;run.faces=new Uint16Array(faces);
 return run;
}
function lineDeck(run,s){
 linePose(run,s);
 const pts=run.verts,q=run.joints;
 for(let i=0;i<trainRowCount;i++){
    const left=Math.floor(i/trainRows.length),t=trainRows[i%trainRows.length]/lineLength;
    const a=q[left],b=q[left+1]||a;
    const x=lerp(a.x,b.x,t),y=lerp(a.y,b.y,t),z=lerp(a.z,b.z,t);
    const nx=lerp(a.nx,b.nx,t),ny=lerp(a.ny,b.ny,t),nz=lerp(a.nz,b.nz,t);
    const rx=lerp(a.rx,b.rx,t),ry=lerp(a.ry,b.ry,t),rz=lerp(a.rz,b.rz,t);
    for(let k=i*4;k<i*4+4;k++){
       const p=pts[k];
       p.x=x+p.v*rx+p.h*nx;p.y=y+p.v*ry+p.h*ny;p.z=z+p.v*rz+p.h*nz;
    }
 }
 return run;
}
function lineNormal(a,b,c,out){
 const tx=b.x-a.x,ty=b.y-a.y,tz=b.z-a.z;
 const rx=c.x-a.x,ry=c.y-a.y,rz=c.z-a.z;
 const nx=ry*tz-rz*ty,ny=rz*tx-rx*tz,nz=rx*ty-ry*tx;
 const j=1/Math.hypot(nx,ny,nz);
 out.nx=nx*j;out.ny=ny*j;out.nz=nz*j;
 const side=b.u>a.u?1:-1,f=side/Math.hypot(tx,ty,tz);
 out.ax=tx*f;out.ay=ty*f;out.az=tz*f;
 out.rx=out.ay*out.nz-out.az*out.ny;
 out.ry=out.az*out.nx-out.ax*out.nz;
 out.rz=out.ax*out.ny-out.ay*out.nx;
 out.yaw=Math.atan2(-out.ax,-out.az);
}
// Sampling a material point works through changes of pitch and bank.
// footY is vertical in world space. Heights in the meshes are normal.
function lineSpot(run,u,v=0,footY=0,out={}){
 u=clamp(u,0,dragonSpan);v=clamp(v,-trainWide,trainWide);
 const car=Math.min(lineCars-1,Math.floor(u/lineLength));
 const s=u-car*lineLength;
 let lane=v<trainRibs[1]?0:v<trainRibs[2]?1:2,k=0;
 while(k+1<trainRows.length&&s>trainRows[k+1])k++;
 const id=(car*trainRows.length+k)*4+lane,p=run.verts;
 let a=p[id],b=p[id+4],c=p[id+1];
 let f=(u-a.u)/(b.u-a.u),g=(v-a.v)/(c.v-a.v);
 if(f+g>1){
    a=p[id+5];b=p[id+1];c=p[id+4];f=1-f;g=1-g;
 }
 out.x=a.x+(b.x-a.x)*f+(c.x-a.x)*g;
 out.y=a.y+(b.y-a.y)*f+(c.y-a.y)*g+footY;
 out.z=a.z+(b.z-a.z)*f+(c.z-a.z)*g;
 out.u=u;out.v=v;out.car=car;
 lineNormal(a,b,c,out);
 return out;
}
// Invert the actual projected triangles. Search the neighbouring
// bays at the seams. The higher gallery wins on a crossing of the route.
function lineFloor(run,x,y,z,band=1,out={}){
 const p=run.verts,faces=run.faces,stride=trainRows.length*18;
 let have=false;
 for(let car=0;car<lineCars;car++){
    const m=run.cars[car],x0=x-m.x,z0=z-m.z;
    if(Math.abs(x0)>11||Math.abs(z0)>11||Math.abs(y-m.y)>6+band)continue;
    for(let j=car*stride;j<(car+1)*stride;j+=3){
       // Face winding is R then U. Work in U then R for the inverse.
       const a=p[faces[j]],b=p[faces[j+2]],c=p[faces[j+1]];
       const dx=x-a.x,dz=z-a.z,tx=b.x-a.x,tz=b.z-a.z,rx=c.x-a.x,rz=c.z-a.z;
       const k=1/(tx*rz-tz*rx);
       const f=(dx*rz-dz*rx)*k;
       if(f< -1e-8||f>1.00000001)continue;
       const g=(dz*tx-dx*tz)*k;
       if(g< -1e-8||f+g>1.00000001)continue;
       const top=a.y+(b.y-a.y)*f+(c.y-a.y)*g;
       if(Math.abs(y-top)>band||have&&out.y>=top)continue;
       have=true;out.x=x;out.y=top;out.z=z;
       out.u=a.u+f*(b.u-a.u);out.v=a.v+g*(c.v-a.v);out.car=car;
       lineNormal(a,b,c,out);
    }
 }
 return have?out:null;
}
function lineHeading(run,u){
 const i=clamp(u/lineLength,0,lineCars),j=Math.min(i|0,lineCars-1);
 const a=run.joints[j],b=run.joints[j+1];
 return a.yaw+angDiff(b.yaw,a.yaw)*(i-j);
}
