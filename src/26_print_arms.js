/* Twenty-two telescoping brass links. The resting pose is integrated
   from curvature along the arm. When a stamp comes down the folded
   joints straighten in both directions towards the frozen point in
   world space. The drawing and the contact audit use this same solve. */
const PRESS_LINKS=22;
function blankPressArm(){
 return Array.from({length:PRESS_LINKS+1},()=>({x:0,y:0,z:0}));
}
function imprintPoint(m,out={}){
 out.x=NAUTILUS_HOME.x+m.r*Math.sin(m.a);
 out.y=pressUp+m.y;
 out.z=NAUTILUS_HOME.z+m.r*Math.cos(m.a);return out;
}
function advanceInk(b,m=b.stamp){
 if(!m)return 0;
 return ss(m.at+(m.hit-m.at)*.52,m.hit,b.t)*(1-ss(m.hit+13,m.hit+104,b.t));
}
function printPose(points,i,t,face,size=1,b=null){
 const a=i>>1,side=i&1?1:-1;
 const wave=a*1.66+2.035*t+side*.547;
 const attack=b?.stamp?.arm===i?advanceInk(b):0;
 const cos=Math.cos(face),sin=Math.sin(face);
 const drift=b?bodyRise(b.t,b.phase):Math.sin(t*1.14)*.94;
 const h=pressUp+drift;
 const fixed=points[0],tip=points[PRESS_LINKS];
 const rootX=(.693+.513*(3-a))*side*size;
 const rootZ=(3.29-.277*a)*size;
 const fx=fixed.x=NAUTILUS_HOME.x+rootX*cos+rootZ*sin;
 const fy=fixed.y=h-(4.64+.392*a)*size;
 const fz=fixed.z=NAUTILUS_HOME.z-rootX*sin+rootZ*cos;
 const start=[-.241,.142,-.29,-1.073][a];
 const up=[1.575,.174,-.899,-.914][a];
 const curl=[-2.54,2.14,-1.82,2.73][a];
 const rest=[1.246,1.156,.886,.755][a];
 const r=size*(rest+.027*Math.cos(wave*.53));
 for(let j=1;j<=PRESS_LINKS;j++){
    const u=j/PRESS_LINKS;
    const pt=points[j],prev=points[j-1];
    const elbow=ss(.07,.46,u);
    const sweep=lerp(start,up,elbow)+curl*ss(.56,1.063,u)+.416*Math.sin(wave+u*7.11);
    const yaw=.427*Math.cos(wave*.68+u*5.37)+(.463-a*.246);
    const x=r*side*Math.cos(sweep)*Math.cos(yaw),z=r*Math.sin(yaw);
    pt.x=prev.x+cos*x+sin*z;
    pt.z=prev.z+cos*z-sin*x;
    pt.y=prev.y+r*Math.sin(sweep)*Math.cos(yaw);
 }
 if(!attack)return r;
 const target=imprintPoint(b.stamp);
 const tx=lerp(tip.x,target.x,attack),ty=lerp(tip.y,target.y,attack),tz=lerp(tip.z,target.z,attack);
 const length=Math.sqrt((fx-tx)**2+(fy-ty)**2+(fz-tz)**2);
 // Keep a small bend at full extension. The brass inner sections
 // slide out before the tip reaches the edge of the chamber.
 const link=Math.max(r,length*1.105/PRESS_LINKS);
 const match=(v,u)=>{
    const x=v.x-u.x,y=v.y-u.y,z=v.z-u.z;
    const dr=link/Math.sqrt(Math.max(1e-12,x*x+y*y+z*z));
    v.x=u.x+x*dr;v.y=u.y+y*dr;v.z=u.z+z*dr;
 };
 for(let pass=0;pass<124;pass++){
    tip.x=tx;tip.y=ty;tip.z=tz;
    for(let j=PRESS_LINKS-1;j>=0;j--)match(points[j],points[j+1]);
    fixed.x=fx;fixed.y=fy;fixed.z=fz;
    for(let j=1;j<=PRESS_LINKS;j++)match(points[j],points[j-1]);
    if((tx-tip.x)**2+(ty-tip.y)**2+(tz-tip.z)**2<.000001)break;
 }
 return link;
}
