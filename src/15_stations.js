/* Real climbable structures in the Tide Post. A station's local +z points
   toward home. Keep the central path clear from the landing to the chime. */
const seaBrass=0xe39b38,seaGold=0xffce60,seaDark=0x38283a,seaRed=0xaf3027;
function postSite(q,x,z){
 const [px,pz]=homeward(q,z,-x);
 return {x:px,y:groundAt(px,pz),z:pz};
}
function siteFrame(s,q,x=0,y=0,z=0,turn=0){
 const [px,pz]=homeward(q,z,-x);
 return s.at(px,q.h+y,pz,q.yaw+turn);
}
// Rolled spar with a quadrilateral cross section, used for diagonal braces and rigging.
function spar(s,a,b,r,ink,shade=ink){
 const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2];
 const d=Math.hypot(u,v,w),len=Math.hypot(u,w);
 if(d<1e-5)return;
 const x=len?w/len:1,z=len?-u/len:0;
 const q=v*z/d,k=(w*x-u*z)/d,l=-v*x/d;
 const point=(p,i,j)=>[p[0]+r*(i*x+j*q),p[1]+j*r*k,p[2]+r*(i*z+j*l)];
 const f=p=>[point(p,-1,-1),point(p,-1,1),point(p,1,1),point(p,1,-1)];
 const A=f(a),B=f(b);
 for(let i=0;i<4;i++){const j=(i+1)%4;s.quad(A[i],A[j],B[j],B[i],i%2?ink:shade);}
 s.quad(...A,ink);s.quad(...B,shade);
}
function formHoop(s,n,r,y,d,h,ink,shade=ink){
 s.ring(n,r,y,r,y+h,ink,shade).ring(n,r-d,y,r-d,y+h,shade);
 for(let k=0;k<n;k++){
   const point=(i,R,H)=>[Math.cos(TAU*i/n)*R,H,Math.sin(TAU*i/n)*R];
   const lip=(i,H)=>[point(i,r,H),point(i,r-d,H)];
   const [a,b]=lip(k,y+h),[c,e]=lip(k+1,y+h);
   s.quad(a,b,e,c,ink);
   s.quad(...lip(k,y),...lip(k+1,y).reverse(),shade);
 }
}
function tileBellRoof(q,s){
 siteFrame(s,q,0,0,-1.65);
 // Upturned ends like the gunwales of a skiff. The top profile is solid.
 const points=[-9.25,-8.5,-6.5,-4.3,-2.15,0,2.15,4.3,6.5,8.5,9.25];
 const v=(x,t,side,off=0)=>[x,20.3+1.43*(x/9.25)**4-t*3.58+.67*t*t+off,side*(.05+t*(3.69+.43*(x/9.25)**2))];
 for(const r of [-1,1]){
   for(let k=1;k<points.length;k++){
     const a=points[k-1],b=points[k];
     s.solid=true;
     s.quad(v(a,0,r),v(b,0,r),v(b,1,r),v(a,1,r),0x573037);
     s.solid=false;
     for(let j=0;j<9;j++){
       const t=j/9,t1=(j+1)/9,col=j%3===1?0xd04e26:j%3===2?0xbf4023:0xca4422;
       s.quad(v(a,t,r,.09),v(b,t,r,.09),v(b,t1,r,.19),v(a,t1,r,.19),col);
       s.quad(v(a,t1,r,.19),v(b,t1,r,.19),v(b,t1,r,.072),v(a,t1,r,.072),0x852639);
     }
     spar(s,v(a,1,r,-.13),v(b,1,r,-.13),.22,seaRed,0x802839);
     spar(s,v(a,1.055,r,-.24),v(b,1.055,r,-.24),.083,seaGold,seaBrass);
     spar(s,v(a,0,r,.13),v(b,0,r,.13),.17,0x5d3942,seaBrass);
   }
   for(let i=-4;i<=4;i++)spar(s,v(i*2.11,0,r,-.12),v(i*2.11,1.05,r,-.12),.148,0x652c36,0x843720);
   for(const d of [-1,1]){
     spar(s,v(9.27*d,0,r,.14),v(9.27*d,1.04,r,.14),.142,seaBrass,0xad4d2d);
     const end=v(9.22*d,1.02,r,.14);
     spar(s,end,[end[0]+.64*d,end[1]+.83,end[2]+.32*r],.135,seaGold,seaBrass);
   }
 }
}
function buildBelfry(q){
 const s=q.tower;
 for(const r of [-1,1]){
   for(const d of [-1,1]){
     const x=5.3*r,z=-1.65+1.41*d;
     siteFrame(s,q,x,0,z);s.solid=true;
     s.box(0,.51,0,2.11,1.12,2.11,0x4f4050,0x99766a);
     s.box(0,9,0,1.19,16.1,1.19,seaRed);
     s.solid=false;
     for(const [y,w,h,c] of [[1.42,1.55,.78,seaDark],[1.91,1.41,.22,seaBrass],[2.17,1.39,.12,seaGold],
       [7.6,1.26,.28,0x772633],[8,1.29,.129,seaBrass],[12.14,1.33,.41,seaDark],[12.44,1.33,.13,seaBrass],[14.8,1.56,.78,0x6b2d32]]){
       s.box(0,y,0,w,h,w,c);
     }
     spar(s,[0,11.94,0],[2.7*r,17,.51*d],.27,0x792832,seaRed);
     spar(s,[0,12.32,0],[-3.48*r,16,0],.232,seaRed,0x8c3332);
     spar(s,[0,15,0],[2.87*r,17,1.62*d],.198,0xbf5f33,0x73343c);
   }
   siteFrame(s,q,5.3*r,0,-1.65);
   for(const t of [3.11,11.42,14.98])s.box(0,t,0,.56,.45,4.14,0x6e2c36,0xb64420);
   for(const z of [1.95,-1.95]){
     s.box(0,14.92,z,.84,1.02,.41,seaDark);s.box(0,14.92,z*1.12,.72,.84,.12,seaGold);
   }
 }
 siteFrame(s,q,0,0,-1.65);s.solid=true;
 s.box(0,16.18,0,16.7,1.29,4.36,0x7f2d32,0x9c4b2d);
 s.solid=false;
 for(const d of [-1,1]){
    s.box(0,16.84,2.27*d,17.8,.464,.69,seaDark);
    s.box(0,17.09,2.27*d,17.77,.103,.653,seaBrass);
    s.box(0,15.59,2.26*d,16.84,.181,.27,seaBrass);
    for(let k=-8;k<=8;k++)s.box(.88*k,16.16,d*2.33,.26,.277,.22,seaGold);
 }
 tileBellRoof(q,s);
 // The bell is hollow, like a rolled gilded page. A darker under-surface
 // and internal ringer keep it legible from the foot of the hill.
 const bell=q.chime=new Sheet(false);
 for(const [r,a,R,b,c,C] of [[.47,15.1,1.52,14.31,0x9c5323,seaBrass],[1.52,14.31,2.21,13.33,0xf6a636,0xe5801f],
   [2.21,13.33,2.52,8.14,0xe68522,0xffb737],[2.52,8.14,3.07,6.74,seaBrass,0xffae27],
   [3.07,6.74,3.47,6.51,0xcd6426,seaGold],[3.47,6.51,3.57,6.14,seaGold,seaBrass]]){
    bell.ring(16,r,a-15,R,b-15,c,C,.037);
 }
 bell.ring(16,3.57,-8.86,3.31,-8.78,0x692e20).ring(16,3.31,-8.78,1.9,-5.4,0x8c4523,0x743127);
 bell.disc(16,1.98,-5.4,0x552426,-1);
 for(const [r,h,t,c] of [[2.346,12.98,.163,0x974325],[2.47,12.49,.16,0xffda79],[2.63,8.123,.177,seaDark],
    [2.68,7.77,.184,seaGold],[3.18,6.77,.14,0x71382c]]){
    bell.ring(16,r,h-15,r,h+t-15,c,seaTint(c,.86));
 }
 bell.ring(6,.15,-5.7,.19,-10,0x762b24).ring(8,.34,-9.4,.665,-9.71,seaRed,0xa8492b);
 bell.ring(8,.665,-9.71,.21,-10.42,seaRed,0x782737);
 for(let j=0;j<16;j++){
    const a=j*TAU/16;
    const at=(d,y,r)=>[r*Math.cos(a+d),y-15,r*Math.sin(a+d)];
    bell.quad(at(0,11.94,2.37),at(.137,10.28,2.48),at(0,8.55,2.563),at(-.137,10.28,2.48),j%2?0x913324:0x662b31);
    bell.quad(at(0,11.44,2.49),at(.08,10.28,2.56),at(0,9.13,2.59),at(-.08,10.28,2.56),seaGold);
 }
 const hang=q.chimePivot=postSite(q,0,-1.65);hang.y=q.h+15;
 s.ring(10,.263,14.82,.29,15.87,0x612939);
 for(const u of [-1,1]){
   const x=u*4.74;
   spar(s,[x,16.18,1],[.2,14.96,0],.086,seaBrass,0xc06e39);
   spar(s,[x,16.18,-1],[.2,14.96,0],.086,seaBrass,0xc06e39);
 }
}
for(const q of SEA_STOPS){
 q.tower=new Sheet(false);
 q.yaw=Math.atan2(q.cos,q.sin);
 q.entry=postSite(q,0,7.48);
}
buildBelfry(seaStop('bell'));

function steppedSpire(s,n,levels){
 for(let j=1;j<levels.length;j++){
   const [a,t]=levels[j-1],[b,u,c,shade=c,fold=0]=levels[j];
   s.ring(n,a,t,b,u,c,shade,fold);
 }
}
function watchLantern(s,x,y,z,size){
 const p=(u,v,w)=>[x+u*size,y+v*size,z+w*size];
 const arc=(i,r,h)=>p(Math.sin(i*Math.PI/4)*r,h,Math.cos(i*Math.PI/4)*r);
 for(let j=0;j<8;j++){
   const band=(w,h,v,u,c)=>s.quad(arc(j,w,h),arc(j+1,w,h),arc(j+1,v,u),arc(j,v,u),c);
   band(.245,-.4,.35,-.32,seaDark);
   band(.35,-.32,.379,.25,j%2?0xffaf30:0xffdf72);
   band(.379,.25,.46,.32,seaBrass);
   band(.46,.32,.177,.63,seaDark);
   band(.177,.63,.051,.69,seaBrass);
   if(j%2===0)spar(s,arc(j,.371,-.33),arc(j,.408,.28),.025*size,seaDark);
 }
}
function hushTower(q){
 const s=q.tower;
 const blue=0x254168,bright=0x315570,clay=0xb63124,cream=0xf6e8c9,shade=0xe0c7a8;
 const frame=()=>siteFrame(s,q,0,0,-3.8);
 const width=h=>6.1-(h-3)*2.61/33;
 frame();s.solid=true;
 steppedSpire(s,12,[
  [7,-2.41],[6.84,.71,0x525872],[6.32,1.5,0x6e7981],[6.1,3,blue],
  [width(8),8,cream,shade],[width(13),13,clay,0xd45032],[width(21),21,cream,shade],
  [width(26),26,clay,0xd45032],[width(33),33,cream,shade],[width(36),36,blue,bright],
  [5.17,38.3,0x163650,blue],[5.27,38.86,seaBrass]]);s.disc(24,5.27,38.86,0x7e4a32);
 s.ring(12,3.02,38.86,3.02,46.89,blue).disc(24,3.02,46.89,clay);
 s.solid=false;
 // Three bands on the wall mark the high tide, the storm and the return.
 for(const h of [3.07,8,13,21,26,32.9]){
   const r=width(h);s.ring(12,r+.129,h-.11,r+.139,h+.12,h<4||h>32?seaBrass:0x97393a);
 }
 for(let j=0;j<12;j++){
   const a=j*TAU/12,sn=Math.sin(a),cs=Math.cos(a);
   const p=(r,h)=>[sn*r,h,cs*r];
   spar(s,p(width(33),32.4),p(5.32,38.11),.145,blue,seaDark);
   spar(s,p(5.05,38.86),p(5.05,40.31),.084,seaDark,seaBrass);
   const rim=(angle,h)=>[Math.sin(angle)*5.05,h,Math.cos(angle)*5.05];
   for(const y of [39.45,40.252])spar(s,rim(a,y),rim(a+TAU/12,y),.059,seaDark,seaBrass);
   const angle=q.yaw+a;
   for(const y of [5,10.81,16.845,23.1,29.827]){
     if((j+Math.round(y*.16))%3!==0)continue;
     const [x,yy,z]=s.T(p(width(y)+.05,y));
     s.at(x,yy,z,angle,.08);
     s.box(0,0,0,1.23,2.24,.3,blue,seaDark);
     s.box(0,.03,.149,.83,1.81,.18,0xffbb4c,seaGold);
     for(const h of [-.32,.32])s.box(0,h,.258,.85,.083,.05,seaDark);
     s.box(0,0,.258,.079,1.81,.05,seaDark);
     s.box(0,-1.05,.21,1.54,.24,.46,shade,cream);
     frame();
   }
   // The lantern room has narrow glazing bars and a distinct copper cap.
   const [x,y,z]=s.T(p(3.055,43.02));
   s.at(x,y,z,angle);
   s.box(0,0,.02,1.47,5.63,.169,0xffae35,seaGold);
   s.box(0,.1,.11,1.08,4.82,.064,0xffdc8e);
   s.box(.749,0,.16,.168,5.97,.34,blue);
   for(const h of [1.44,-1.44])s.box(0,h,.196,1.61,.112,.14,seaBrass);
   frame();
 }
 const tiers=[
   [3.4,38.9],[3.49,39.434,clay],[3.33,39.95,blue],[3.41,40.19,seaBrass],
   [3.441,40.36,seaGold],[3.29,40.5,seaBrass]];
 steppedSpire(s,12,tiers);
 steppedSpire(s,12,[
   [3.34,45.7],[3.52,46.038,blue],[3.73,46.357,clay],[4.22,46.85,seaBrass],
   [4.56,47.05,seaGold],[4.41,47.46,clay],[2.33,49.48,clay,0xc74923,.064],
   [1.41,50.61,0xe47e31],[.34,51.031,0x233453],[.235,51.39,seaBrass],[.12,56.47,blue]]);
 s.ring(6,.32,56.33,.168,56.86,seaGold).disc(12,.17,56.86,seaBrass);
 q.light=postSite(q,0,-3.8);q.light.y=q.h+43.02;
 // A windward doorway, above the wash. The shelf faces the start beach.
 siteFrame(s,q,0,0,2.58);
 s.solid=true;
 s.box(0,2.84,0,3.35,4.21,1.09,blue,bright);
 s.box(0,2.37,.555,2.527,3.31,.224,clay);
 s.solid=false;
 for(const i of [-1,1]){
   s.box(i*.53,2.43,.681,.88,2.74,.085,0x9d3029);
   s.box(i*.16,2.51,.76,.108,.61,.143,seaBrass);
   s.box(i*1.74,3.62,.22,.093,.114,1.77,blue);watchLantern(s,i*1.74,2.87,1.011,1.12);
   s.box(i*1.56,2.11,.46,.34,4.51,.49,blue,seaBrass);
   s.solid=true;
   s.quad([0,5.78,-1],[i*2.64,4.34,-1],[i*2.64,4.34,1.6],[0,5.78,1.6],clay);
   s.solid=false;
   spar(s,[0,5.77,1.61],[i*2.64,4.31,1.61],.113,seaGold);
 }
 s.solid=true;
 s.tri([0,5.71,1.52],[2.51,4.384,1.52],[-2.51,4.384,1.52],bright);
 s.box(0,4.27,.58,5.25,.25,2.26,blue);
 s.solid=true;
 for(let k=0;k<4;k++){
   const h=.169*(4-k);
   s.box(0,h*.5,.94+k*.4,3.72+.09*k,h,.4,0x665266,0xab866a);
 }
 s.solid=false;
}
hushTower(seaStop('hush'));

function instrumentRing(s,n,r,w,z,h,ink,edge,under){
 const pt=(a,l,t)=>[Math.sin(a)*l,Math.cos(a)*l,t];
 for(let j=0;j<n;j++){
   const a=j*TAU/n,b=(j+1)*TAU/n;
   const strip=(k,l,u,v,c)=>s.quad(pt(a,k,u),pt(b,k,u),pt(b,l,v),pt(a,l,v),c);
   strip(r,r-w,z+h,z+h,j%2?ink:seaTint(ink,.86));
   strip(r,r-w,z-h,z-h,under);
   strip(r,r,z-h,z+h,edge);strip(r-w,r-w,z-h,z+h,under);
 }
}
function seaCrystal(s,w,h,lean,color){
 const facet=[0x256791,0x67edd3,0xb5ffd8,0x398aaa,0x4ebece,0xf1fed1];
 const vertex=(i,r,y)=>{
   const a=i*TAU/6;
   return [r*Math.cos(a)+y*lean,y,r*Math.sin(a)];
 };
 for(let i=0;i<6;i++){
   const d=.693+.137*Math.cos(2.18*i),e=.693+.137*Math.cos(2.18*((i+1)%6));
   const a=vertex(i,w*.7,-h*.2),b=vertex(i+1,w*.7,-h*.2),c=vertex(i+1,w,h*e),f=vertex(i,w,h*d);
   s.quad(a,b,c,f,i%2?color:facet[i]);
   s.tri(f,c,[lean*h+.17*w,h,-.07*w],facet[(i+1)%6]);
 }
}
function glassLens(q){
 const s=q.tower,deep=0x133b53,teal=0x1c767d,green=0x4fdcbb,light=0xafffee;
 const center=-6.43;
 // Tall supports on either side hold the gimbals off the ground.
 for(const k of [1,-1]){
   const p=postSite(q,k*12.2,center);
   siteFrame(s,q,k*12.2,0,center);
   s.solid=true;
   steppedSpire(s,6,[[2.7,p.y-q.h-3.61],[2.69,1.067,deep],[2.46,1.49,seaBrass],[1.92,2.65,teal],[1.48,13.5,deep,teal],[1.72,14.96,seaBrass],[1.31,16.04,teal]]);
   s.disc(12,1.31,16.04,deep);
   s.solid=false;
   for(let i=0;i<5;i++)s.ring(6,1.98-.087*i,3.36+2.21*i,2.05-.087*i,3.58+2.21*i,seaBrass,0xb97429);
   s.ring(6,1.43,16.04,1.07,16.47,seaGold,seaBrass);
   seaCrystal(siteFrame(s,q,k*12.2,16.55,center),.97,4.47,.053*k,green);
   for(const n of [1,-1]){
     const a=siteFrame(s,q,k*12.2,0,center);
     spar(a,[0,13.9,0],[k*2.75,2.22,n*3.3],.268,deep,seaBrass);
     spar(a,[k*2.75,2.22,n*3.3],[k*3.43,-3.62,n*3.9],.316,deep,teal);
     s.box(k*2.74,1.32,n*3.31,1.04,1.79,.97,deep,seaGold);
   }
   siteFrame(s,q,k*11.23,14.17,center);
   s.box(0,0,0,2.84,.81,1.47,seaBrass,seaGold);
   s.box(k*.55,0,1.64,1.61,1.64,.78,seaBrass);s.box(k*.55,0,2.06,1.19,1.19,.29,green);
 }
 const wheel=q.instrument=new Sheet(false);
 instrumentRing(wheel,56,10.9,.73,0,.54,seaBrass,deep,teal);
 instrumentRing(wheel,56,10.76,.129,.58,.058,seaGold,seaDark,deep);
 instrumentRing(wheel,48,8.82,.34,0,.20,teal,seaBrass,deep);
 instrumentRing(wheel,48,6.93,.19,0,.14,green,teal,seaBrass);
 const spot=(a,d,z)=>[Math.sin(a)*d,Math.cos(a)*d,z];
 for(let j=0;j<56;j++){
   const a=j*TAU/56,m=j%7===0;
   if(j%2===0){
     const tip=spot(a,j%7===0?12.56:11.39,0);
     wheel.tri(spot(a-.046,10.69,.29),tip,spot(a+.046,10.69,.29),j%7===0?seaGold:teal);
   }
   spar(wheel,spot(a,10.02,.69),spot(a,m?8.56:j%2?9.7:9.43,.27),m?.112:.056,m?seaBrass:seaGold);
   if(m){
     const ring=spot(a,10.17,.1),tip=spot(a,6.17,0);
     const left=spot(a+.119,8.59,0),right=spot(a-.119,8.59,0);
     wheel.tri(ring,left,tip,teal).tri(ring,tip,right,green);
     if(j%2===0){
       spar(wheel,spot(a,6.92,-.15),spot(a,1.7,-.15),.107,deep,seaBrass);
       const point=spot(a,4.26,.211);
       wheel.tri(spot(a-.27,2.49,.12),point,spot(a+.27,2.49,.12),seaGold);
     }
   }
 }
 instrumentRing(wheel,16,2.79,.38,.27,.57,seaBrass,teal,deep);
 q.optic=postSite(q,0,center);q.optic.y=q.h+14.17;
 const crystal=q.iris=new Sheet(false);
 for(let i=0;i<12;i++){
   const a=i*TAU/12,b=(i+1)*TAU/12;
   const c=[light,green,0x6bc4ff,0x7dfceb,teal,0x5498af][i%6];
   crystal.tri(spot(a,2.57,.27),spot(b,2.57,.27),[0,0,2.71],c);
   crystal.tri(spot(a,2.57,.27),spot(b,2.57,.27),[0,0,-2.11],seaTint(c,.82));
 }
 // Fans of uncut glass, still growing from the cliff.
 const R=rng(1778);
 for(let i=0;i<16;i++){
   const x=(i%2?1:-1)*(19.5+13*R()),z=R()*31-19;
   const {y}=postSite(q,x,z);
   const h=4.28+R()**2*12.45;
   for(let j=-1;j<2;j++){
     const xx=x+1.69*j,zz=z+j*.88;
     const root=postSite(q,xx,zz);
     if(root.y<2.3)continue;
     siteFrame(s,q,xx,root.y-q.h-.4,zz,.87*j+R());
     const k=j?.37+.48*R():1;
     s.solid=true;
     seaCrystal(s,k*1.84,h*k,j*.42+.206*(R()-.5),j?0x199793:0x3bb7cb);
     s.solid=false;
   }
 }
}
glassLens(seaStop('glass'));

function latticeNest(q){
 const s=q.tower;
 const cedar=0x674045,coal=0x283148,shade=0x21384b,band=0x69bbc7,plum=0x743857;
 const stage=-3.1;
 siteFrame(s,q,0,0,stage);
 // Four splayed feet form a lantern tower. The air between them is open.
 const n=4,spoke=(j,d,h)=>[Math.sin((j+.5)*TAU/n)*d,h,Math.cos((j+.5)*TAU/n)*d];
 for(let j=0;j<n;j++){
   const a=spoke(j,6.4,-.707),b=spoke(j,3.381,13.67);
   s.solid=true;
   spar(s,a,b,.51,cedar,coal);
   s.box(a[0],.571,a[2],1.86,1.34,1.86,shade,band);
   s.solid=false;
   const left=spoke(j,4.486,8.58),right=spoke(j+1,4.486,8.58);
   spar(s,left,right,.17,seaDark,cedar);
   spar(s,left,spoke(j+1,3.381,13.67),.136,cedar,plum);
   spar(s,left,spoke(j-1,3.381,13.67),.136,coal,cedar);
   for(const h of [1.5,2,5.45,8.4,8.88,12.27]){
     const [x,y,z]=spoke(j,6.4-(h+.707)*.21,h);
     s.box(x,y,z,1.29,.188,1.29,h===1.5||h===8.4?band:seaBrass);
   }
   watchLantern(s,right[0],right[1]-1.167,right[2],1.44);
 }
 s.solid=true;
 steppedSpire(s,8,[[3.4,12.69],[5.7,13.85,coal,plum],[5.93,14.23,seaBrass],[5.81,14.497,coal]]);
 s.disc(16,5.81,14.497,cedar);
 s.solid=false;
 for(let i=0;i<30;i++){
   const a=i*TAU/30;
   spar(s,[Math.cos(a)*4.38,13.442,Math.sin(a)*4.38],[Math.cos(a)*5.87,14.65,Math.sin(a)*5.87],.092,seaBrass);
 }
 // The original folded rook. Its two long outer wings pivot independently.
 const body=q.rook=new Sheet(false);
 const tail=[0,1.67,-9],breast=[0,1.5,3.56],crest=[0,6.4,2.91],peak=[0,5.84,6.23];
 q.flightWings=[];
 for(const d of [-1,1]){
   const hip=[2.66*d,2.47,-.84],shoulder=[2.8*d,4.42,.92],brow=[1.38*d,5.31,3.64],a=[0,4.99,1.82];
   body.tri(tail,breast,hip,coal).tri(tail,hip,shoulder,0x334464).tri(tail,shoulder,a,0x2b6074);
   body.tri(breast,hip,shoulder,0x376174).tri(a,shoulder,brow,coal).tri(breast,shoulder,brow,0x29394a);
   body.tri(brow,crest,a,0x45466a).tri(brow,crest,peak,0xcba35d).tri(brow,breast,peak,0xe07a26);
   body.tri([d*1.41,5.33,3.66],[d*1.35,5.7,3.62],[d*.94,5.52,4.71],0xffda78);
   body.tri(brow,crest,[d*2.1,7.62,.62],0x21657a);
   for(let j=0;j<3;j++)body.tri([d*1.05,1.611,-4.1],[d*(j+.38),1.52,-9+j*.58],[d*(j+1.55),1.3,-8+j*.68],j%2?band:coal);
   for(let j=-1;j<=1;j++){
      const a=[d*1.46,2.09,.45];
      spar(body,a,[d*1.39, .32,.85],.225,seaBrass,plum);
      spar(body,[d*1.39,.32,.85],[d*(1.39+j*.63),.07,1.82-.2*Math.abs(j)],.111,seaGold);
   }
   const wing=new Sheet(false);
   const joint=[1.374*d,2.18,-.37],base=[0,0,0],wrist=[9.7*d,5.38,-.79],elbow=[6.41*d,.491,-1.33];
   wing.tri(base,wrist,elbow,0x25436a).tri([0,-1.46,-1.74],base,elbow,coal);
   for(let j=0;j<7;j++){
      const n=j/7,m=(j+1)/7;
      const feather=t=>[d*(7.13+13.17*(1-t)**.74),1.2+13.1*(1-t)**1.31,-6.72+4.89*(1-t)**1.7];
      const tip=feather(n),next=feather(m);
      const mid=[lerp(tip[0],next[0],.52)-d*.721,lerp(tip[1],next[1],.52)-.906,lerp(tip[2],next[2],.57)-.87];
      const root=[d*(9.41-n*4.84),5.18-n*4.97,-.88-n*.49];
      wing.tri(root,tip,mid,[0x182e42,0x233859,0x205778][j%3]).tri(root,mid,next,j%2?0x426f87:0x2b4e6e);
      wing.tri(root,tip,elbow,0x20445d);
      const front=(a,t)=>a.map((u,k)=>lerp(root[k],u,t)+(k===2?.086:0));
      wing.quad(front(tip,.573),front(tip,.728),front(mid,.717),front(mid,.53),j%2?0x5cc8c6:seaBrass);
   }
   wing.tri(wrist,elbow,[d*17,9.2,-2.3],0x236581);
   spar(wing,base,wrist,.171,seaGold,seaBrass);
   spar(wing,wrist,[d*19.34,13.98,-2.16],.116,seaBrass,seaGold);
   q.flightWings.push({wing,joint,d});
 }
 const roost=q.roost=postSite(q,0,stage);roost.y=q.h+14.5;
 // Basalt pinnacles tilting away from the wind break up the sheer side faces.
 const R=rng(5234);
 for(let k=0;k<38;k++){
   const a=TAU*(k+R()*.52)/38,x=Math.sin(a),z=Math.cos(a);
   if(z>.3&&Math.abs(x)<.37)continue;
   const d=q.r*(.553+R()*.452),root=postSite(q,x*d,z*d);
   if(root.y<-.9||root.y>37)continue;
   const h=4+R()**2*21.1,r=2.4+R()*3.64;
   s.at(root.x,root.y-2.44,root.z,q.yaw+a,.043*R(),.046);
   s.solid=true;
   steppedSpire(s,5,[
    [r,-5],[r,.8,coal,0x413c51],[r*.89,h*.573,0x373854,0x43435c],
    [r*.861,h*.67,0x645669,0x584759],[r*.77,h*.919,0x434861,coal],
    [r*.61,h*.98,0x657c60],[r*.56,h,0x86995b]]);
   s.disc(10,r*.56,h,0x88a253);
   s.solid=false;
 }
}
latticeNest(seaStop('rook'));
