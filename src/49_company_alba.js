/* One More Circle
   Alba's two wings are cut from a single sheet. Across the span the
   coordinates are metres of paper, irrespective of bank or wingbeat.
   Each narrow panel rotates around a crease parallel to the bird's
   spine. A point belonging to two panels has ONE position on the seam.
   The flight model, triangle mesh, feet and camera share these frames. */
const CREW_ALBA_LAP=80*CREW_HZ;
const CREW_ALBA_WIDTH=42;
// Station from the keel, front edge, trailing edge.
const CREW_ALBA_STATIONS=[
 [0,-9.41,10.27],[3.74,-8.17,8.23],[7.89,-8.58,7.49],
 [12.92,-9.88,7.87],[17.65,-10.03,8.36],[22.34,-9.27,8.42],
 [26.83,-7.66,8.17],[31.62,-5.47,8.91],[36.67,-2.39,9.71],
 [40.11,1.76,10.02],[42,7.41,10.14]
];
const CREW_ALBA_HALF=CREW_ALBA_STATIONS.length-1;
const CREW_ALBA_CUT=CREW_ALBA_STATIONS.slice(1).reverse().map(([x,l,r])=>[-x,l,r]).concat(CREW_ALBA_STATIONS);
function crewAlbaFrame(){
 const edge=()=>({x:0,y:0,z:0,u:0,h:0});
 return {row:CREW_ALBA_CUT.map(edge),bounds:CREW_ALBA_CUT.slice(1).map(()=>({})),x:0,y:0,z:0,yaw:0,
    right:edge(),up:edge(),aft:edge(),min:0,max:0};
}
// The sitting crane stands on the north-east shore. At step zero
// the two birds cross over that very address.
function crewAlbaRoute(p,step){
 const t=((step%CREW_ALBA_LAP)+CREW_ALBA_LAP)%CREW_ALBA_LAP;
 const a=t*TAU/CREW_ALBA_LAP-.87;
 const c=Math.cos(a),s=Math.sin(a),b=a*2-.63;
 const y=98-23*s+11*Math.cos(b)-5.87*Math.cos(3*a+.27);
 const dy=-23*c-22*Math.sin(b)+17.61*Math.sin(3*a+.27);
 const x=162*c+3.4*Math.sin(b),z=168*s-5;
 const dx=-162*s+6.8*Math.cos(b),dz=168*c;
 const yaw=Math.atan2(-dx,-dz);
 const lift=TAU*20*t/CREW_ALBA_LAP;
 // Air under a wing changes before it reaches the last primary.
 // The torso moves in opposition to the translating mass of the tips.
 const phase=lift+.216*Math.sin(a*4)+.085*Math.sin(2*lift);
 const amp=.776+.17*Math.cos(3*a+1)+.069*Math.sin(a*9);
 const bank=-.119-.088*Math.cos(4*a-.5)+.041*Math.sin(3*a+.7);
 const pitch=Math.atan2(dy,Math.hypot(dx,dz))*.468+.031*Math.sin(phase-.88);
 p.step=t;
 p.x=x;p.y=y-1.091*amp*Math.sin(phase-.228);p.z=z;
 p.yaw=yaw;p.bank=bank;p.pitch=pitch;p.beat=phase;p.strength=amp;
 p.speed=Math.hypot(dx,dz,dy)*TAU*CREW_HZ/CREW_ALBA_LAP;
 return p;
}
// Unbanked right, dorsal and aft axes. The handedness is the same as
// that of the couriers, whose nose points down the local negative z axis.
function crewAlbaPose(p,step,storm=0){
 crewAlbaRoute(p,step);
 const {x,y,z,yaw,beat,row}=p;
 const bank=p.bank+.176*storm*Math.sin(beat*.5-.099);
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(p.pitch),sp=Math.sin(p.pitch);
 const n=p.up,r=p.right,b=p.aft;
 r.x=cy;r.y=0;r.z=-sy;
 b.x=sy*cp;b.y=-sp;b.z=cy*cp;
 n.x=sy*sp;n.y=cp;n.z=cy*sp;
 const h=CREW_ALBA_HALF;
 const hub=row[h];
 hub.x=x;hub.y=y;hub.z=z;hub.u=0;hub.h=0;
 p.min=y;p.max=y;
 const span=p.strength*(1+.313*Math.abs(storm));
 for(const hand of [-1,1]){
    let u=0,lift=0;
    for(let k=1;k<=h;k++){
       const [d,front,back]=CREW_ALBA_STATIONS[k],ds=d-CREW_ALBA_STATIONS[k-1][0];
       const v=(d-3.74)/(CREW_ALBA_WIDTH-3.74);
       const flex=ss(0,.413,v);
       const near=beat-.23-.41*v+.105*hand;
       const out=beat-1.235*v-.27-.15*hand;
       const sweep=.344*Math.sin(near)+.236*Math.sin(out)+.042*Math.sin(2*out);
       const tip=.208*ss(.56,.969,v);
       const bend=flex*(sweep*span+tip)+.026-.102*ss(.51,.97,v);
       const a=bank+hand*(k===1?-.093:bend);
       u+=hand*Math.cos(a)*ds;lift+=hand*Math.sin(a)*ds;
       const o=row[h+k*hand];o.u=u;o.h=lift;
       o.x=x+u*cy+lift*n.x;o.y=y+lift*cp;o.z=z-u*sy+lift*n.z;
       p.min=Math.min(p.min,o.y+b.y*front,o.y+b.y*back);
       p.max=Math.max(p.max,o.y+b.y*back,o.y+b.y*front);
    }
 }
 // Mark the ends of each crease once for the ray broad phase.
 for(let i=0;i<row.length;i++){
    const u=row[i],front=CREW_ALBA_CUT[i][1],back=CREW_ALBA_CUT[i][2];
    u.fx=u.x+b.x*front;u.fy=u.y+b.y*front;u.fz=u.z+b.z*front;
    u.bx=u.x+b.x*back;u.by=u.y+b.y*back;u.bz=u.z+b.z*back;
    if(i){
       const a=row[i-1],box=p.bounds[i-1];
       box.x0=Math.min(a.fx,a.bx,u.fx,u.bx);box.x1=Math.max(a.fx,a.bx,u.fx,u.bx);
       box.y0=Math.min(a.fy,a.by,u.fy,u.by);box.y1=Math.max(a.fy,a.by,u.fy,u.by);
       box.z0=Math.min(a.fz,a.bz,u.fz,u.bz);box.z1=Math.max(a.fz,a.bz,u.fz,u.bz);
    }
 }
 p.min=Math.min(p.min,y-10.27*Math.abs(sp));p.max=Math.max(p.max,y+10.27*Math.abs(sp));
 return p;
}
function crewAlbaGap(x,z,i,u){
 const a=CREW_ALBA_CUT[i],b=CREW_ALBA_CUT[i+1];
 return Math.min(x+CREW_ALBA_WIDTH,CREW_ALBA_WIDTH-x,z-lerp(a[1],b[1],u),lerp(a[2],b[2],u)-z);
}
// Binary search in either paper or projected metres. Allow a tangent
// continuation at the outer edge for a sword, a foot, or a lip of ink.
function crewAlbaPanel(rows,u,key){
 let lo=0,hi=rows.length-1;
 while(hi-lo>1){
    const m=(hi+lo)>>1;
    if(u<rows[m][key])hi=m;else lo=m;
 }
 return lo;
}
function crewAlbaPoint(p,x,z,above=0,out={}){
 const i=crewAlbaPanel(CREW_ALBA_CUT,x,0),a=p.row[i],b=p.row[i+1];
 const u=(x-CREW_ALBA_CUT[i][0])/(CREW_ALBA_CUT[i+1][0]-CREW_ALBA_CUT[i][0]);
 out.x=lerp(a.x,b.x,u)+p.aft.x*z;
 out.y=lerp(a.y,b.y,u)+p.aft.y*z+above;
 out.z=lerp(a.z,b.z,u)+p.aft.z*z;
 return out;
}
// Inverse at fixed WORLD x,z. All crease lines have equal projection
// on the right axis. No closest-triangle approximation is needed,
// even on a bank. The result includes its signed distance to an edge.
function crewAlbaUnder(p,x,z,out={}){
 const row=p.row,dx=x-p.x,dz=z-p.z;
 const rx=dx*p.right.x+dz*p.right.z,rz=dz*p.right.x-dx*p.right.z;
 const i=crewAlbaPanel(row,rx,'u'),a=row[i],b=row[i+1];
 const u=(rx-a.u)/(b.u-a.u),h=lerp(a.h,b.h,u);
 const across=lerp(CREW_ALBA_CUT[i][0],CREW_ALBA_CUT[i+1][0],u);
 const along=(rz+h*p.aft.y)/p.up.y;
 out.x=across;out.z=along;out.i=i;
 out.y=p.y+h*p.up.y+along*p.aft.y;
 out.edge=crewAlbaGap(across,along,i,u);
 return out;
}
function crewAlbaNormal(p,i,out={}){
 const a=p.row[i],b=p.row[i+1],len=CREW_ALBA_CUT[i+1][0]-CREW_ALBA_CUT[i][0];
 const v=(b.h-a.h)/len,u=(b.u-a.u)/len;
 out.x=p.up.x*u-p.right.x*v;
 out.y=p.up.y*u;
 out.z=p.up.z*u-p.right.z*v;
 return out;
}
