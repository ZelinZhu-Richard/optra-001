/* Pleat lies north of the reed towers in Starling Sound. Distances
   along a street are measured on the paper. Changing its pitch moves
   the district at its far end without stretching a single leaf. */
const CREW_PLEAT={x:-306,z:-270,y:4.35,hub:19.8,span:12.6,half:5.76,quay:17.4,
   pitch:Math.PI*.318,duration:157};
const CREW_PLEAT_WARDS=[
 {name:'The Kite Mill',title:'Up in the air',dx:0,dz:-1,ink:0x127974,trim:0x76f5cf,cloth:0xc3e5d2},
 {name:'Red Wharf',title:'The line cutters',dx:1,dz:0,ink:0xbd3928,trim:0xff9b53,cloth:0xffc2a3},
 {name:'Salt Garden',title:'Follow the lights',dx:0,dz:1,ink:0x355899,trim:0x87d8ff,cloth:0xbfdef6},
 {name:'The Gilt House',title:'A borrowed shadow',dx:-1,dz:0,ink:0xb76b19,trim:0xffdf85,cloth:0xffe1a8}
];
function crewPleatPoint(b,r,s=0,h=0){
 const p=CREW_PLEAT;
 return {x:p.x+b.dx*r-b.dz*s,z:p.z+b.dz*r+b.dx*s,y:p.y+h};
}
function crewPleatLocal(b,p){
 const x=p.x-CREW_PLEAT.x,z=p.z-CREW_PLEAT.z;
 return {r:x*b.dx+z*b.dz,s:z*b.dx-x*b.dz};
}
function crewPleatLand(f,b,r,s,y,w,h,opt={}){
 const p=crewPleatPoint(b,b.r+r,s,y);
 const skin=crewBlock(f,p.x,p.y,p.z,w,h,{yaw:b.yaw,kind:'quay',moving:true,...opt});
 skin.ward=b.i;b.blocks.push({skin,r,s,y});
 return skin;
}
function crewPleatRoof(f,b,skin,r,s,rise){
 const cut=skin.poly.map(([x,z])=>[(x*b.dx+z*b.dz)*1.154,(z*b.dx-x*b.dz)*1.157]);
 const depth=Math.max(...cut.map(v=>v[0]));
 skin.roof={rise,faces:[],depth};
 for(const dir of [-1,1]){
    const poly=[];
    for(let k=0;k<cut.length;k++){
       const a=cut[k],c=cut[(k+1)%cut.length];
       if(a[0]*dir>=0)poly.push(a);
       if(a[0]*c[0]<0)poly.push([0,lerp(a[1],c[1],a[0]/(a[0]-c[0]))]);
    }
    const face=crewSlab(f,skin.x,skin.y+rise,skin.z,poly,
       {yaw:b.yaw,kind:'tiles',moving:true,slopeX:-dir*rise/depth,deep:.318});
    skin.roof.faces.push({poly,dir});
    face.ward=b.i;b.blocks.push({skin:face,r,s,y:face.y-CREW_PLEAT.y});
 }
}
function crewPleatWard(f,b){
 const m=CREW_PLEAT.quay;
 b.base=crewPleatLand(f,b,0,0,0,2*m,2*m,{bevel:6.14});
 // The square in front is open to the street. Two steps and two
 // climbable roofs make a way to the high letter from either side.
 b.tower=crewPleatLand(f,b,9.45,0,[11.8,8.6,6.7,10.4][b.i],10.41,11.41,{bevel:1.741,kind:'house'});
 for(const d of [-1,1]){
    const middle=crewPleatLand(f,b,3.4,d*9.1,3.4+(d===1?1.6:0),9.67,5.638,{bevel:.956,kind:'house'});
    crewPleatLand(f,b,-4.4,d*10.6,1.621,6.16,6.45,{bevel:.452});
    // Market awnings are walkable even midway through a fold.
    crewPleatLand(f,b,-4.537,d*8.61,4.715,5.531,3.907,{kind:'canopy',deep:.16,slopeZ:d*.231});
    crewPleatRoof(f,b,middle,3.4,d*9.1,1.53);
    const ring={x:middle.x,z:middle.z,y:middle.y+middle.roof.rise+.141,type:'mast',id:f.beams.length};
    f.beams.push(ring);b.hooks.push({ring,skin:middle});
 }
 crewPleatRoof(f,b,b.tower,9.45,0,2.431);
 const top=b.tower.y+b.tower.roof.rise;
 const mast=crewPleatLand(f,b,12.438,0,top-CREW_PLEAT.y+[15.16,19.641,6.16,10.984][b.i],2.191,2.191,
    {kind:'steeple',bevel:.642,base:b.tower.y});
 b.mast=mast;
 // Account for the full sweep of the kites and the sails on a low
 // pass. On foot the mast itself is solid and the wind can pass by.
 mast.clearance=[11.884,11.71,8.17,7.12][b.i];
 b.tower.sky=top+[26.98,21,13,18.8][b.i];
 const ring={x:b.tower.x,z:b.tower.z,y:top+.138,type:'mast',id:f.beams.length};
 f.beams.push(ring);b.hooks.push({ring,skin:b.tower});
 b.stand=crewPleatPoint(b,b.r-4.37);
 b.lamp=crewPleatPoint(b,b.r-4.37,3.221);
}
function crewPleatField(f,folded=0){
 if(f.pleat)return f.pleat;
 const p=CREW_PLEAT;
 f.beams??=[];
 const quay=crewDisk(f,p.x,p.y,p.z,p.hub/Math.cos(Math.PI/8),{sides:8,kind:'quay'});
 const town=f.pleat={quay,wards:[]};
 for(let i=0;i<4;i++){
    const w=CREW_PLEAT_WARDS[i],yaw=Math.atan2(w.dz,w.dx);
    const b={...w,i,yaw,r:p.hub+4*p.span+p.quay,theta:0,open:0,goal:0,was:0,
       panels:[],blocks:[],hooks:[],move:null,shifting:false};
    town.wards.push(b);
    for(let j=0;j<4;j++){
       const at=crewPleatPoint(b,p.hub+(j+.5)*p.span);
       const s=crewBlock(f,at.x,at.y,at.z,p.span,2*p.half,{kind:'leaf',yaw,moving:true,deep:.431});
       s.hinge=j;s.ward=i;s.axialX=!!b.dx;
       b.panels.push(s);
    }
    crewPleatWard(f,b);
    if(folded&1<<i){
       b.goal=1;
       crewPleatPitch(f,b,1);
       crewPleatStill(b);
    }
 }
 return town;
}
function crewPleatPitch(f,b,t){
 const p=CREW_PLEAT;
 b.was=b.open;b.open=t;b.shifting=true;
 b.prev=b.r;b.theta=t*p.pitch;
 const h=p.span*Math.sin(b.theta),len=p.span*Math.cos(b.theta);
 b.r=p.hub+4*len+p.quay;
 const rise=h/len;
 for(const s of b.panels){
    const j=s.hinge,sign=j%2?-1:1;
    const r=p.hub+(j+.5)*len;
    // Only the projection changes. These four side normals are
    // invariant under scaling along this one local axis.
    crewIndexLayer(f,s,false);
    s.dx=p.x+b.dx*r-s.x;s.dy=p.y+h*.5-s.y;s.dz=p.z+b.dz*r-s.z;
    s.x+=s.dx;s.y+=s.dy;s.z+=s.dz;
    s.gx=b.dx*sign*rise;s.gz=b.dz*sign*rise;
    s.w=(b.dx?len*.5:p.half);s.h=(b.dz?len*.5:p.half);
    s.deep=.431*p.span/len;
    for(let n=0;n<4;n++){
       const u=n===1||n===2?len*.5:-len*.5,v=n<2?-p.half:p.half;
       const pt=s.poly[n];
       pt[0]=u*b.dx-v*b.dz;pt[1]=u*b.dz+v*b.dx;
    }
    for(let n=0;n<4;n++){
       const e=s.edges[n],a=s.poly[n],z=s.poly[(n+1)%4];
       e.ax=a[0];e.az=a[1];e.d=e.nx*e.ax+e.nz*e.az;
       e.ex=z[0]-e.ax;e.ez=z[1]-e.az;e.inv2=1/(e.ex*e.ex+e.ez*e.ez);
    }
    crewIndexLayer(f,s,true);
 }
 for(const {skin,r,s} of b.blocks){
    const x=p.x+b.dx*(b.r+r)-b.dz*s,z=p.z+b.dz*(b.r+r)+b.dx*s;
    crewShiftDeck(f,skin,x,skin.y,z);
 }
 for(const {ring,skin} of b.hooks){ring.x=skin.x;ring.z=skin.z;}
 for(const pt of [b.stand,b.lamp]){pt.x+=b.dx*(b.r-b.prev);pt.z+=b.dz*(b.r-b.prev);}
}
function crewPleatStill(b){
 b.was=b.open;b.shifting=false;b.prev=b.r;
 for(const s of b.panels)s.dx=s.dy=s.dz=0;
 for(const {skin:s} of b.blocks)s.dx=s.dy=s.dz=0;
}
function crewPleatPull(b,goal=1-b.goal){
 if(b.move||b.open===goal)return false;
 b.move={age:0,from:b.open};b.goal=goal;
 return true;
}
function crewPleatHingeStep(f,b){
 if(!b.move){if(b.shifting)crewPleatStill(b);return false;}
 const span=CREW_PLEAT.duration,t=Math.min(1,++b.move.age/span);
 const q=t*t*t*(10+t*(6*t-15));
 crewPleatPitch(f,b,lerp(b.move.from,b.goal,q));
 if(t===1)b.move=null;
 return true;
}
