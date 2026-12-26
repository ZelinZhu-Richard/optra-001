/* The distant and near layers share all major folds. Width and rotation
   vary per specimen. Each grove keeps its own palette across saves. */
const treePalette=[
 // trunk, bark in light, crown shadow, underleaf, deep leaf, leaf, tip, new growth
 [0x3c2530,0x985545,0x133738,0x1e4940,0x256247,0x368354,0x759c4b,0xcec460],
 [0x753832,0xc8784d,0x6d2f30,0xaa3d1d,0xd65b1d,0xf19727,0xf8c53b,0xffdf73],
 [0x412c34,0x975343,0x143346,0x174744,0x20685b,0x418761,0x6f9951,0xb4b751],
 [0x482631,0x9c5140,0x71323b,0x9d3f4b,0xd66254,0xf28867,0xffb783,0xffdbb6],
 [0x332532,0x856059,0x13334a,0x254451,0x32656c,0x5c8b87,0xa8c2b0,0xffefcf],
 [0x533128,0xb1774a,0x333d2b,0x53622f,0x809236,0xabc341,0xe0c83b,0xffdf69]
];
function groveSpecies([x,y,z,h,shade],id){
 const local=vnoise(x*.032,z*.032)*.44+hash2(id,35)*.56;
 if(y>89||y>64&&shade>.62)return 4;
 if(y>51)return local>.37?0:2;
 const inland=Math.hypot(x,z),nearValley=x>43&&z<16&&z>-160;
 if(nearValley&&local>.38)return 3;
 if(x<-68&&z>-51&&local>.38)return shade>.86?3:1;
 if(x>72&&z>39&&local>.36)return shade>.6?1:3;
 if(inland>162)return shade>.67?5:2;
 if(z>92&&h<8.2)return local>.59?1:5;
 return shade>.88?1:local>.68?5:shade>.46?0:2;
}
// A winding tapered roll of card with a real cut cross section.
function treeRoll(s,start,end,root,tip,c1,c2,n=4){
 const [x,y,z]=start,X=end[0]-x,Y=end[1]-y,Z=end[2]-z;
 const inv=1/(Math.hypot(X,Y,Z)||1),d=Math.hypot(X,Z);
 const ax=d?Z/d:1,az=d?-X/d:0,bx=Y*az*inv,by=(Z*ax-X*az)*inv,bz=-Y*ax*inv;
 const pair=i=>{
    const a=TAU*i/n,c=Math.cos(a),q=Math.sin(a),u=ax*c+bx*q,v=by*q,w=az*c+bz*q;
    return [[x+u*root,y+v*root,z+w*root],[end[0]+u*tip,end[1]+v*tip,end[2]+w*tip]];
 };
 let [a,b]=pair(0);
 for(let i=1;i<=n;i++){
   const [p,q]=pair(i);s.quad(a,b,q,p,i===1||i===n?c1:c2);a=p;b=q;
 }
}
function sprig(s,q,a,l,w,h,c,c2,twist=0){
 const [x,y,z]=q,dx=Math.cos(a),dz=Math.sin(a),m=l*.53;
 const tip=[x+dx*l,y+h,z+dz*l],rib=[x+dx*m,y+h*.52+w*.46,z+dz*m];
 const left=[rib[0]-w*dz,rib[1]-w*(.52-twist),rib[2]+w*dx];
 const right=[rib[0]+w*dz,rib[1]-w*(.52+twist),rib[2]-w*dx];
 s.quad(q,left,tip,rib,c).quad(q,rib,tip,right,c2);
}
function cedarTree(coarse,detail,k){
 const C=treePalette[k],R=rng(430+k*173),snow=k===4;
 treeRoll(coarse,[0,-.13,0],[.018,.88,.016],.031,.009,C[0],C[1],5);
 for(let j=0;j<6;j++){
    const a=j*TAU/6,r=.07+R()*.069;
    const to=[Math.cos(a)*r,-.112,Math.sin(a)*r];
    treeRoll(detail,[0,.125+R()*.045,0],to,.032,.004,C[0],C[1],3);
 }
 for(let j=0;j<5;j++){
   const n=9-j,y=.165+j*(.119+.006*j);
   const twist=j*1.64+R()*.64,spread=(.236-j*.031)*(snow?.89:1);
   const ax=.018*j/5,az=.016*j/5;
   const head=[ax,y+.28-j*.011,az];
   const notch=(i,rise=.036)=>{
     const a=twist+TAU*i/n,l=spread*.44;
     return [ax+Math.cos(a)*l,y+rise,az+Math.sin(a)*l];
   };
   for(let i=0;i<n;i++){
     const a=twist+TAU*(i+.5)/n,r=spread*(.84+R()*.29);
     const dx=Math.cos(a),dz=Math.sin(a);
     const tip=[ax+dx*r,y+R()*.044-.022,az+dz*r];
     const fold=[ax+dx*r*.57,y+.082+R()*.039,az+dz*r*.57];
     const p=notch(i),q=notch(i+1);
     const top=Math.min(7,4+(j>1?1:0)+(j>=4?1:0)+(R()>.67?1:0));
     const light=snow&&j>2?7:top;
     coarse.tri(p,head,fold,C[top-1]).tri(p,fold,tip,C[top-2]);
     coarse.tri(fold,head,q,C[light]).tri(fold,q,tip,C[top-1]);
     const under=[ax,y+.014,az];
     detail.tri(under,p,tip,C[2]).tri(under,tip,q,C[3]);
     // Little overlapping book leaves run along each branch.
     for(const side of [-1,1]){
       const from=[ax+dx*r*.36,y+.104,az+dz*r*.36];
       const tilt=a+side*(.44+R()*.31);
       const l=r*(.6+R()*.14);
       sprig(detail,from,tilt,l,r*.115,-.073+R()*.026,C[top-1],C[light],side*.24);
     }
     if(j<4&&R()>.35){
       const u=[ax+dx*r*.62,y+.081,az+dz*r*.62];
       sprig(detail,u,a-.18,r*.48,r*.125,-.073,C[light],C[light-1]);
     }
   }
 }
 // Crown spear closes the vertical seam at the top.
 for(let i=0;i<5;i++){
    const a=i*TAU/5,b=(i+1)*TAU/5;
    coarse.tri([.018+Math.cos(a)*.063,.765,.016+Math.sin(a)*.063],[.026,1.018,.019],[.018+Math.cos(b)*.063,.765,.016+Math.sin(b)*.063],C[snow?7:i%2?5:6]);
 }
}
function broadleafTree(coarse,detail,k){
 const C=treePalette[k],R=rng(k*751+87);
 const maritime=k===2,willow=k===3,lean=maritime?.164:willow?-.052:.051;
 const joint=[lean*.44,.357,.025],end=[lean,.79,-.01],base=[0,-.115,0];
 treeRoll(coarse,base,joint,.034,.023,C[0],C[1],5);
 treeRoll(coarse,joint,end,.023,.008,C[0],C[1]);
 for(let j=0;j<5;j++){
   const a=j*TAU/5,l=.08+R()*.063;
   const to=[Math.cos(a)*l,-.157,Math.sin(a)*l];
   treeRoll(detail,[lean*.26,.126,.014],to,.029,.006,C[0],C[1],3);
 }
 // Each crown is a shallow pleated rosette with a shadow on its underside.
 const bud=(cx,y,cz,r,h,j)=>{
   const n=maritime?7:6;
   const a0=R()*TAU,p=[cx+r*.07,y+h,cz-r*.14],low=[cx,y-h*.68,cz];
   const rim=[];
   for(let i=0;i<n;i++){
     const a=i*TAU/n+a0,f=(.84+.28*R())*r;
     rim.push([cx+Math.cos(a)*f,y+h*(R()-.52)*.43,cz+Math.sin(a)*f*.95]);
   }
   for(let i=0;i<n;i++){
     const a=(i+.5)*TAU/n+a0,rad=r*(.58+.29*R());
     const crease=[cx+Math.cos(a)*rad,y+.42*h,cz+Math.sin(a)*rad];
     const u=rim[i],v=rim[(i+1)%n];
     const c=clamp((j>4?6:j>1?5:4)+Math.floor(R()*3)-1,4,7);
     coarse.tri(u,p,crease,C[c]).tri(crease,p,v,C[c-1]).tri(u,crease,v,C[c-2]);
     coarse.tri(low,u,v,C[R()>.6?3:2]);
     // Narrow tips overhang the crown. Petals hang under the eastern trees.
     const span=maritime?.67:.58;
     const src=[cx+Math.cos(a)*r*.50,y+h*.33,cz+Math.sin(a)*r*.50];
     const L=c===4&&R()>.47?6:c;
     sprig(detail,src,a,span*r,r*.225,h*(R()*.43-.72),C[L],C[L-1],R()*.25-.2);
     if(i%2===0)sprig(detail,[p[0],p[1]-h*.24,p[2]],a+.25,.82*r,.196*r,h*(R()*.28-.61),C[c],C[Math.min(7,c+1)]);
     if(willow||k===5&&R()>.52){
        const tail=[u[0]+.022,u[1]-.094-R()*.065,u[2]+.012];
        detail.tri([u[0]-.013,u[1]+.012,u[2]-.012],tail,[u[0]+.013,u[1],u[2]+.012],C[c-1]);
        sprig(detail,[u[0]+.01,u[1]-.056,u[2]+.005],a,.027,.013,-.063,C[c],C[c-1]);
     }
   }
 };
 for(let j=0;j<6;j++){
   const top=j===5,h=.427+j*.071;
   const a=j*2.4+.52*k,l=top?0:.143+R()*.064-j*.013;
   const x=lean*h*1.22+Math.cos(a)*l,z=Math.sin(a)*l;
   const h1=(maritime?.91:1)*h;
   const rootY=h1-.159,A=rootY<joint[1]?base:joint,B=rootY<joint[1]?joint:end;
   const from=A.map((v,i)=>lerp(v,B[i],(rootY-A[1])/(B[1]-A[1]))),to=[x,h1,z];
   if(!top){
     treeRoll(coarse,from,to,.018,.01,C[0],C[1],3);
     const elbow=from.map((v,k)=>lerp(v,to[k],.65));
     const b=[x+Math.cos(a+.79)*.063,h1+.033,z+Math.sin(a+.79)*.065];
     treeRoll(detail,elbow,b,.011,.006,C[0],C[1],3);
   }
   bud(x,h1+.023,z,(top?.229:.175+R()*.054)*(maritime?1.1:1),maritime?.079:top?.158:.102+.024*R(),j);
 }
}
function treeSheets(k){
 const profile=new Sheet(false),tips=new Sheet(false);
 if(k===0||k===4)cedarTree(profile,tips,k);else broadleafTree(profile,tips,k);
 return {profile,tips};
}

const localGust={};
function moveFolioLeaf(b,dt,t,eddy=null){
 const wind=airAt(b.x,b.y,b.z,localGust);
 const swirl=Math.sin(t*3.3+b.phase),speed=wind.y*.62-b.sink-SKY.rain*1.32;
 b.age+=dt;
 // A leaf slips sideways as it falls. It can settle, then lift again
 // beneath a boot or above a newly lit grate.
 const dx=b.x-P.x,dz=b.z-P.z,q=dx*dx+dz*dz;
 const wake=P.speed>1.8&&q<2.25&&Math.abs(P.y-b.y)<1.2?sat(1-q/2.25):0;
 const lift=wind.y>2||wake>.06||!!eddy&&eddy[1]>.12;
 if(!b.rest||lift){
   b.rest=false;
   const curling=swirl*b.sink;
   b.vx=damp(b.vx,wind.x*.53-wind.z*curling*.17,1.72,dt);
   b.vz=damp(b.vz,wind.z*.53+wind.x*curling*.17,1.72,dt);
   b.vy=damp(b.vy,speed+.38*swirl,3.46,dt);
   if(eddy){
     const lag=1-Math.exp(-dt*9.83);
     b.vx+=eddy[0]*lag;b.vy+=eddy[1]*lag;b.vz+=eddy[2]*lag;
     b.yaw+=dt*(eddy[0]+eddy[2])*1.73;
   }
   if(wake){
     b.vy+=dt*wake*8.5;
     b.vx+=dt*wake*(dx*6+P.vx*.52);
     b.vz+=dt*wake*(dz*6+P.vz*.52);
   }
   b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;
   const floor=Math.max(groundAt(b.x,b.z),waterAt(b.x,b.z))+.032;
   if(b.y<floor){b.y=floor;b.vy=0;if(!lift)b.rest=true;}
   b.yaw+=dt*(b.spin+swirl);
 }
 b.roll=damp(b.roll,b.rest?0:swirl*1.18,6,dt);
 b.pitch=damp(b.pitch,b.rest?0:.47*Math.cos(4*t+b.phase),9,dt);
 return b.age<b.life&&Math.abs(b.x)<HALF&&Math.abs(b.z)<HALF;
}
