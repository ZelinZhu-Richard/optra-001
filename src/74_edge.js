/* Two sides of the same sheet. The dark underside makes a clean edge
   against white surf. The bright side catches light against the eclipse.
   Positions are in the calling ink batch's own 3D coordinates. */
const edgePearl=[0x08264a,0x067b8c,0x52ffe6,0xfffdd2];
const edgeGold=[0x501733,0xe54c12,0xffb222,0xfffee1];
const edgeRose=[0x370e32,0xae223d,0xff6036,0xffca89];

function edgePlane(lines,x,y,z,scale){
 const dx=lines.eye.x-x,dy=lines.eye.y-y,dz=lines.eye.z-z;
 const run=Math.hypot(dx,dz),d=Math.hypot(run,dy)||1;
 const h=run?dx/run:0,k=run?dz/run:1,s=dy/d,c=run/d;
 // Across, up and toward the eye. Independent of projection and aspect.
 return (a,b,p=0)=>[
    x+(k*a+h*(c*p-s*b))*scale,
    y+(c*b+s*p)*scale,
    z+(k*(c*p-s*b)-h*a)*scale
 ];
}
// A blade cut leaves two tapered lips that open in opposite directions.
// The narrow spine is gone first, then the separated halves unravel.
function edgeSplit(lines,plane,angle,reach,age,col){
 const x=Math.cos(angle),y=Math.sin(angle);
 const a=ss(0,.24,age),b=ss(.016,.36,age),c=ss(.32,0,age);
 const dim=ss(.44,.121,age),r=reach*(.574+.426*a);
 const point=(l,w,z)=>plane(l*x-w*y,l*y+w*x,z);
 for(const i of [-1,1]){
    const start=r*i*(-.589+.98*b);
    let prev;
    for(let j=0;j<=14;j++){
       const t=j/14,u=lerp(start,r*i,t);
       const off=i*(.026+.19*b+.352*a*t*t);
       const p=point(u,off,(.19-t*.251)*i);
       const weight=Math.sin(t*Math.PI)*dim;
       if(prev){
          const w=prev.weight*.126,v=weight*.126;
          lines.line(...prev.p,...p,w,v,col[0],.96*dim);
          lines.line(...prev.p,...p,w*.73,v*.73,col[2],dim);
          lines.line(...prev.p,...p,w*.28,v*.28,col[3],dim);
       }
       prev={p,weight};
    }
 }
 if(c){
    lines.line(...point(-r,-.014,.01),...point(0,0,.01),0,.101*c,col[3],c);
    lines.line(...point(r,.014,.01),...point(0,0,.01),0,.101*c,col[3],c);
 }
}
function edgeBlow(a,x,y,z,age,scale,col=edgePearl,angle=.62,hard=true){
 if(age<0||age>=.554)return;
 const {lines,shine}=a;
 scale*=CALM?.73:1;
 const plane=edgePlane(lines,x,y,z,scale);
 const speed=ss(0,.318,age),fade=ss(.55,.098,age);
 const decay=ss(.291,0,age)*(CALM?.19:1);
 shine.dot(x,y,z,7.64*scale,col[2],decay*.94);
 shine.dot(x,y,z,2.341*scale,col[3],decay);
 if(!CALM&&age<.44)edgeSplit(lines,plane,angle,hard?3.24:2.293,age,col);
 if(hard&&!CALM&&age<.274){
    // An ellipse in a plane tilted through the actual point of contact.
    const r=.234+2.12*(1-(1-age/.274)**3),c=ss(.274,.052,age);
    for(let i=0;i<6;i++){
       let old;
       for(let j=0;j<=9;j++){
          const t=j/9,u=TAU*(i+t*.86)/6+angle+.236*speed;
          const s=Math.sin(u)*r,l=Math.cos(u)*r;
          const v=plane(l+.307*s,s*.882-l*.19,s*.448);
          if(old)lines.line(...old,...v,.045*c*(1-t+.112),.042*c*(1-t),i%3?col[2]:col[3],c);
          old=v;
       }
    }
 }
 const n=CALM?6:hard?23:12;
 for(let i=0;i<n;i++){
    const h=hash2(i,153),v=hash2(i,379);
    const p=angle+2.39996*i;
    const b=age*(CALM?.67:1),u=1-(1-sat(b*2.367))**3;
    const d=(.136+u*(.83+1.763*h))*(hard?1.123:.864);
    const zed=(v-.42)*u*.97;
    const point=(dist,offset)=>plane(dist*Math.cos(p)-offset*Math.sin(p),
       dist*Math.sin(p)+offset*Math.cos(p)-b*b*(3.63-h),zed);
    const wide=(.035+.038*v)*fade;
    const tip=point(d,0),foot=point(d-.135-.583*h*(1-speed),-.116*speed);
    const mid=point(d-.109,.014);
    lines.line(...foot,...mid,0,wide,col[0],.68*fade,fade);
    lines.line(...mid,...tip,wide,0,col[2],fade);
    lines.line(...foot,...mid,0,wide*.516,i%4?col[3]:col[1],fade);
 }
}
// A pair of hinged foil leaves meet at the guard, with a gap through the
// centre so the approaching hook, foot or blade remains visible.
function edgeGuard(a,x,y,z,scale,k,ready){
 const {lines,shine}=a;
 const c=ready?edgeGold:edgePearl;
 const point=edgePlane(lines,x,y,z,scale);
 const open=CALM?.47:ss(.14,.92,k);
 for(const d of [-1,1]){
    for(let i=0;i<3;i++){
       const u=i*.257;
       const p=point(d*(.31+u*.79),.17-u*1.38);
       const q=point(d*(1.553+.527*(1-open)-u*.76),1.04-u*2.197,.222);
       const r=point(d*(.782+u*.5),.152-u*1.374,.332);
       lines.line(...p,...q,.074,0,c[3],k);
       lines.line(...p,...r,.026,.128,c[1],k);
       lines.line(...r,...q,.128,0,c[2],k);
       lines.line(...p,...q,.024,0,c[3],k);
    }
    shine.dot(...point(d*.84,.09),scale*1.894,c[2],.598*k);
 }
}
// Signed recoil followed by smaller recovery. At the contact tick the
// paper has just bent. At the next tick the body follows the point.
function edgeFlex(t){
 return CALM||t<0||t>=.392?0:ss(-.028,.066,t)*ss(.235,.086,t)-.224*ss(.115,.235,t)*ss(.392,.235,t);
}
