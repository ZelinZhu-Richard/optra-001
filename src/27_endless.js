/* The Endless Letter. Coordinates in metres. s follows the middle of the
   ribbon. x and h are the right and the raised direction in the local frame.
   At s+TURN_SPAN the pilot sees the far side. The physical point is unchanged
   if both x and h also change sign. Two turns close the path. */
const TURN_SPAN=1344,TURN_LENGTH=TURN_SPAN*2,TURN_K=TAU/TURN_SPAN;
const TURN_R=1/TURN_K,TURN_RATE=TURN_K*.5;
const TURN_X=.68,TURN_H=.532,TURN_Z=1.176,TURN_EDGE=240*TURN_X;
const TURN_SKIN=1.12;
const rectoS=z=>TURN_SPAN*.5-z*TURN_Z;
const ribbonS=s=>s-Math.floor(s/TURN_SPAN)*TURN_SPAN;
const ribbonFace=s=>Math.floor(s/TURN_SPAN)&1;
function curlFrame(s,out={}){
 const theta=TURN_K*s-Math.PI;
 out.s=s;out.a=Math.cos(theta);out.b=Math.sin(theta);
 out.c=Math.cos(.5*theta);out.d=Math.sin(.5*theta);
 return out;
}
function intoCurl(f,x,h,out={}){
 const radius=TURN_R-x*f.d-h*f.c;
 out.x=x*f.c-h*f.d;
 out.y=-radius*f.a;
 out.z=-radius*f.b;
 return out;
}
function turnWorld(s,x,h,out={}){
 return intoCurl(curlFrame(s),x,h,out);
}
function fromCurl(p,reference=0,out={}){
 // Choose the chart closest to the pilot, including across the join.
 const phase=(Math.atan2(-p.z,-p.y)+Math.PI)/TURN_K;
 const s=phase+Math.round((reference-phase)/TURN_SPAN)*TURN_SPAN;
 const r=TURN_R-Math.hypot(p.y,p.z),f=curlFrame(s);
 out.s=s;out.x=p.x*f.c+r*f.d;out.h=r*f.c-p.x*f.d;
 return out;
}
function curlAxis(f,x,h,forward,out={}){
 const rise=x*f.d+h*f.c;
 out.x=x*f.c-h*f.d;
 out.y=rise*f.a+forward*f.b;
 out.z=rise*f.b-forward*f.a;
 return out;
}
function twistVelocity(f,x,h,ds,dx,dh,out={}){
 const forward=ds*(1-(x*f.d+h*f.c)*TURN_K);
 return curlAxis(f,dx-ds*h*TURN_RATE,dh+ds*x*TURN_RATE,forward,out);
}
// Velocity along the centreline is not airspeed. The inner lanes really
// are shorter and steering across the page consumes part of the airspeed.
// Solve |dWorld/dt|² = speed² for positive ds/dt at the midpoint.
function turnAdvance(f,x,h,sx,sh,vx,vh,speed){
 const a=1-(x*f.d+h*f.c)*TURN_K;
 const b=sx-h*TURN_RATE,c=sh+x*TURN_RATE;
 const A=a*a+b*b+c*c,B=b*vx+c*vh,C=vx*vx+vh*vh-speed*speed;
 return (Math.sqrt(Math.max(0,B*B-A*C))-B)/A;
}
function turnGround(s,x){
 const z=(TURN_SPAN*.5-ribbonS(s))/TURN_Z;
 if(Math.abs(z)>518||Math.abs(x)>TURN_EDGE)return TURN_SKIN;
 const sign=ribbonFace(s)?-1:1;
 const u=x*sign/TURN_X;
 const h=Math.max(0,groundAt(u,z),waterAt(u,z));
 return sign*h*TURN_H+TURN_SKIN;
}
function turnIslandPoint(s,x,h,out={}){
 const side=ribbonFace(s)?-1:1;
 out.z=(TURN_SPAN*.5-ribbonS(s))/TURN_Z;
 out.x=x*side/TURN_X;
 out.y=(h-TURN_SKIN)*side/TURN_H;
 return out;
}
function turnWater(s){
 const f=s-Math.floor(s/TURN_LENGTH)*TURN_LENGTH;
 return ss(TURN_SPAN-91,TURN_SPAN+85,f)*(1-ss(TURN_LENGTH-192,TURN_LENGTH-24,f));
}
function turnVellum(x,y,z,other=false,out={}){
 const s=rectoS(z)+(other?TURN_SPAN:0);
 return turnWorld(s,x*TURN_X,y*TURN_H+TURN_SKIN,out);
}

// Periodic cubic through the eye of each strait. Both sides share the
// same plan in mirror writing. The dive deliberately takes a different
// profile, through the hollow left behind by Quire.
const runOfPaper=[
 [0,0,39,39],[122,-26,43,32],[248,7,56,38],[352,38,41,41],[456,19,37,38],
 [547,-22,54,42],[612,-26,78,37],[684,-7,102,25],[728,0,109,16],
 [779,9,102,27],[856,46,70,42],[940,39,44,43],[1040,0,56,39],
 [1137,-37,47,37],[1250,-24,37,35]
];
function quireKnot(j,back){
 const n=runOfPaper.length;
 const k=Math.floor(j/n),v=runOfPaper[j-k*n],flip=back^(k&1);
 return [v[0]+k*TURN_SPAN,flip?-v[1]:v[1],v[2+flip]];
}
const quirePolys=(()=>{
 const out=[];
 for(let k=0;k<2;k++){
    for(let i=0;i<runOfPaper.length;i++){
       const p=quireKnot(i-1,k),a=quireKnot(i,k),b=quireKnot(i+1,k),q=quireKnot(i+2,k);
       const ds=b[0]-a[0];
       const fit=j=>{
          const u=(b[j]-p[j])*ds/(b[0]-p[0]),v=(q[j]-a[j])*ds/(q[0]-a[0]),span=b[j]-a[j];
          return [a[j],u,3*span-2*u-v,-2*span+u+v];
       };
       out.push({s:a[0]+k*TURN_SPAN,next:b[0]+k*TURN_SPAN,len:ds,x:fit(1),h:fit(2)});
    }
 }
 return out;
})();
function turnCourse(s,out={}){
 const v=s-Math.floor(s/TURN_LENGTH)*TURN_LENGTH;
 let i=(v*quirePolys.length/TURN_LENGTH)|0;
 if(i>=quirePolys.length)i=0;
 while(i>0&&v<quirePolys[i].s)i--;
 while(i+1<quirePolys.length&&v>=quirePolys[i].next)i++;
 const k=quirePolys[i],t=(v-k.s)/k.len,{x,h}=k;
 out.x=x[0]+t*(x[1]+t*(x[2]+t*x[3]));
 out.h=h[0]+t*(h[1]+t*(h[2]+t*h[3]));
 out.sx=(x[1]+t*(2*x[2]+3*t*x[3]))/k.len;
 out.sh=(h[1]+t*(2*h[2]+3*t*h[3]))/k.len;
 out.s=s;return out;
}
