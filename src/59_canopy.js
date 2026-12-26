/* Tuck's letter has a material grid independent of the triangle soup used
   by the ink, reflection and shadow passes. Coordinates are in metres in
   the bridle frame. +Z is the trailing edge. Each corner measures the
   same wind the courier flies through. Cloth never writes to that field. */
const leafNX=12,leafNZ=8,leafWidth=3.3,leafChord=2.35,leafDt=1/120;
const leafCols=leafNX+1,leafCount=leafCols*(leafNZ+1);
function makeCanopy(){
 const xyz=()=>new Float64Array(leafCount*3);
 const links=[],free=new Float64Array(leafCount),area=new Float64Array(leafCount);
 const q=xyz(),target=xyz(),air=xyz(),v=xyz(),p=xyz(),uv=xyz();
 const probes=Array.from({length:9},()=>({x:0,y:0,z:0,hot:0,lift:0,fire:0}));
 const load=new Float64Array(leafCount),flow=new Float64Array(27);
 const span=leafWidth/leafNX,chord=leafChord/leafNZ;
 function link(a,b,length,bias){
    // A pinned vertex has no inverse mass. If both ends are pinned the
    // imposed shape owns that distance for the duration of this frame.
    const sum=free[a]+free[b];
    if(sum)links.push(a*3,b*3,length,bias*free[a]/sum,bias*free[b]/sum);
 }
 for(let j=0,n=0;j<=leafNZ;j++)for(let i=0;i<=leafNX;i++,n++){
    const u=i/6-1,w=j/4-1;
    free[n]=(i===2||i===10)&&(j===1||j===7)?0:1;
    area[n]=(i&&i<leafNX?1:.5)*(j&&j<leafNZ?1:.5);
    uv[n*3]=u;uv[n*3+1]=w;uv[n*3+2]=Math.abs(u);
 }
 for(let j=0,n=0;j<=leafNZ;j++)for(let i=0;i<=leafNX;i++,n++){
    if(i)link(n,n-1,span,.996);
    if(j)link(n,n-leafCols,chord,.985);
    if(i&&j){
       const diagonal=Math.hypot(span,chord);
       link(n,n-leafCols-1,diagonal,.44);
       link(n-1,n-leafCols,diagonal,.44);
    }
    if(i>1)link(n,n-2,span*2,.114);
    if(j>1)link(n,n-2*leafCols,chord*2,.18);
 }
 return {q,target,air,v,p,uv,area,load,free,flow,links:new Float64Array(links),probes,
   initialized:false,remainder:0,phase:0,flutter:0,wet:0,soak:0,turn:0,airspeed:0,
   lift:0,draft:0,gust:0,slip:0,cross:0,angle:0};
}
function leafTable(base){
 const match=new Uint16Array(base.length/3);
 for(let i=0;i<base.length;i+=3){
    const x=Math.round(leafNX*(base[i]/leafWidth+.5));
    const z=Math.round(leafNZ*(base[i+2]/leafChord+.5));
    match[i/3]=(z*leafCols+x)*3;
 }
 return match;
}
// A three-by-three stencil, evaluated once per presentation frame. Restore
// lift earned from a stroke, launch or gust at the centre. The difference
// between each pair of outer taps measures real shear around the wing.
function readCanopy(c,m,p,wind,calm){
 const {probes,flow,air,q}=c;
 for(let j=0,n=0;j<3;j++)for(let i=0;i<3;i++,n++){
    const k=3*(j*4*leafCols+i*6),s=probes[n];
    const x=c.initialized?q[k]:(i-1)*leafWidth/2;
    const y=c.initialized?q[k+1]:0,z=c.initialized?q[k+2]:(j-1)*leafChord/2;
    wind(m[12]+x*m[0]+y*m[4]+z*m[8],m[13]+x*m[1]+y*m[5]+z*m[9],
         m[14]+x*m[2]+y*m[6]+z*m[10],s);
 }
 const middle=probes[4],base=p.air;
 c.airspeed=Math.min(52,Math.hypot(base.x-p.vx,base.y-p.vy,base.z-p.vz));
 c.lift=ss(.43,12.6,base.y);
 c.wet=sat(p.wet);
 c.flutter=calm?.16:1;
 c.draft=clamp(probes[5].y-probes[3].y,-16,16);
 c.gust=clamp(base.y-p.vy,-16,16);
 for(let n=0,k=0;n<9;n++,k+=3){
    const s=probes[n];
    const x=base.x-p.vx+s.x-middle.x,y=base.y-p.vy+s.y-middle.y,z=base.z-p.vz+s.z-middle.z;
    flow[k]=clamp(m[0]*x+m[1]*y+m[2]*z,-32,32);
    flow[k+1]=clamp(m[4]*x+m[5]*y+m[6]*z,-28,28);
    flow[k+2]=clamp(m[8]*x+m[9]*y+m[10]*z,-47,47);
 }
 c.cross=flow[12];
 for(let j=0,k=0;j<=leafNZ;j++){
    const row=j<4?0:9,t=j/4-row/9;
    for(let i=0;i<=leafNX;i++){
       const col=i<6?0:3,u=i/6-col/3;
       for(let a=col+row;a<col+row+3;a++)
          air[k++]=lerp(lerp(flow[a],flow[a+3],u),lerp(flow[a+9],flow[a+12],u),t);
    }
 }
}
// A curved, unstretched sheet with a short lip on the leading edge. The
// seams of the accordion keep a slight set even when the paper is taut.
function shapeCanopy(c){
 const t=c.target,wet=c.soak;
 const angle=c.angle,width=leafWidth*.5/angle;
 const crown=.328+.284*c.lift-.084*wet;
 for(let i=0;i<=leafNX;i++){
    const r=i/6-1,half=angle*r,x=width*Math.sin(half);
    const y=crown+width*(Math.cos(half)-1)+(i%3===0?(i%6===0?.018:-.018):0);
    for(let j=0,k=i*3;j<=leafNZ;j++,k+=3*leafCols){
       const z=j/4-1;
       t[k]=x;
       t[k+1]=y+.09-.129*z*z-.042*z+.033*c.slip*r*z;
       t[k+2]=leafChord*.496*z;
    }
 }
}
function resetCanopy(c){
 c.angle=.523+.461*c.lift+.23*c.wet;
 c.soak=c.wet;c.slip=clamp(c.cross/11,-1,1);c.remainder=c.phase=0;
 shapeCanopy(c);c.q.set(c.target);c.v.fill(0);c.load.fill(0);c.initialized=true;
}

function flexCanopy(c){
 const {free,p,q,v,air,uv,area,links,target,load}=c,h=leafDt;
 c.soak=damp(c.soak,c.wet,4.5,h);
 c.slip=damp(c.slip,clamp(c.cross/11,-1,1),9.2,h);
 c.angle=damp(c.angle,.523+.461*c.lift+.23*c.soak,12,h);
 shapeCanopy(c);
 const wet=c.soak,damping=.934-.027*wet,flutter=c.flutter;
 const frequency=10.41+Math.min(13,c.airspeed*.575);
 c.phase=(c.phase+frequency*h)%(Math.PI*250);
 const swell=c.phase,slip=c.slip;
 for(let j=0,k=0,n=0;j<=leafNZ;j++)for(let i=0;i<=leafNX;i++,n++,k+=3){
    // Central differences through neighbours in the old sheet. Take
    // chord × span so the undeformed face normal points upwards.
    const l=i?k-3:k,r=i<leafNX?k+3:k,f=j?k-3*leafCols:k,b=j<leafNZ?k+3*leafCols:k;
    const ax=q[r]-q[l],ay=q[r+1]-q[l+1],az=q[r+2]-q[l+2];
    const bx=q[b]-q[f],by=q[b+1]-q[f+1],bz=q[b+2]-q[f+2];
    let x=by*az-bz*ay,y=bz*ax-bx*az,z=bx*ay-by*ax;
    const inv=1/Math.sqrt(x*x+y*y+z*z+1e-12);
    x*=inv;y*=inv;z*=inv;
    const u=uv[k],w=uv[k+1],edge=uv[k+2],flap=(w+1)*.5;
    const relative=(air[k]-v[k])*x+(air[k+1]-v[k+1])*y+(air[k+2]-v[k+2])*z;
    const pressure=clamp(relative*Math.abs(relative)*.492,-38,57)*area[n];
    load[n]=pressure;
    if(!free[n]){p[k]=target[k];p[k+1]=target[k+1];p[k+2]=target[k+2];continue;}
    // The strong centre fold braces the gap over the hat. A return force
    // remembers the camber of dry paper after a gust. Turbulence reaches
    // the loose trailing corners later than the narrow folded nose.
    const stiffness=147-53*flap+315*(1-edge)*(1-edge);
    const wave=Math.sin(swell-4.81*w+slip*3*u+.84*u)*.67+Math.sin(swell*.632-2.31*w-1.77*u)*.33;
    const breeze=flutter*(3.8+.37*c.airspeed)*(1-.57*wet)*flap*(.39+1.87*edge*edge)*wave;
    const push=pressure*(1-.31*wet)+breeze;
    const side=slip*(4.1+13.8*flap);
    const d=h*h;
    p[k]=q[k]+v[k]*h*damping+((target[k]-q[k])*stiffness+push*x+side)*d;
    p[k+1]=q[k+1]+v[k+1]*h*damping+((target[k+1]-q[k+1])*stiffness+push*y-1.7-5.1*wet+slip*u*12.5)*d;
    p[k+2]=q[k+2]+v[k+2]*h*damping+((target[k+2]-q[k+2])*stiffness+push*z+.177*air[k+2])*d;
 }
 // Alternate forward and backward Gauss-Seidel sweeps to avoid twisting
 // toward one edge. Project seams, shear diagonals and two-panel bends.
 for(let pass=0;pass<6;pass++){
    const d=pass%2?-5:5;
    for(let k=d<0?links.length-5:0;k>=0&&k<links.length;k+=d){
       const a=links[k],b=links[k+1];
       const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2];
       const delta=1-links[k+2]/Math.sqrt(x*x+y*y+z*z+1e-14);
       const u=delta*links[k+3],w=delta*links[k+4];
       p[a]+=x*u;p[a+1]+=y*u;p[a+2]+=z*u;
       p[b]-=x*w;p[b+1]-=y*w;p[b+2]-=z*w;
    }
 }
 for(let k=0;k<q.length;k++){
    v[k]=clamp((p[k]-q[k])/h,-8.73,8.73);
    q[k]=p[k];
 }
}
function advanceCanopy(c,dt){
 if(!c.initialized||dt>.15||dt<0){resetCanopy(c);return;}
 c.remainder+=dt;
 while(c.remainder>=leafDt-1e-10){
    c.remainder-=leafDt;
    flexCanopy(c);
 }
}
function pressLeaf(c,table,out,open,beat,swoop){
 const {q,uv}=c,bend=1-open;
 // Four concertina panels share their seam vertices. The last fold opens
 // across the chord. Feed the same vertices to ink, bridles and shadows.
 for(let i=0,n=0;i<out.length;i+=3,n++){
    const k=table[n],u=uv[k+2],w=uv[k+1],feather=ss(.32,1,u);
    const fold=swoop*ss(.4,1,u),ridge=.312*(1-Math.cos(2*Math.PI*u));
    out[i]=q[k]*lerp(.104,1,open)*(1-.348*fold-.194*feather*beat*beat);
    out[i+1]=q[k+1]*lerp(.48,1,open)+bend*(ridge+.14*(1-Math.abs(w)))+.704*fold+1.174*beat*feather;
    out[i+2]=q[k+2]*lerp(.34,1,open);
 }
}

// One microphone per trailing corner. Read the local paper speed and
// mean load, so blowing into one fold moves the rustle to that side.
function leafVoice(c,side,out){
 let energy=0,press=0;
 for(let j=4;j<=leafNZ;j++)for(let i=0;i<4;i++){
    const n=j*leafCols+(side<0?i:leafNX-i);
    const v=c.v[3*n+1];
    energy+=v*v;
    press+=Math.abs(c.load[n]);
 }
 const flutter=ss(.016,1.53,Math.sqrt(energy/20));
 const stress=ss(1.24,37,press/20);
 const speed=ss(2.5,27,c.airspeed);
 const flex=sat(.66*flutter+.32*stress+.22*speed);
 out.gain=(.0036+.034*flex+.012*flutter)*(1-.44*c.soak);
 out.hz=clamp((594+934*flutter+1237*stress+938*speed)*(1-.39*c.soak),334,3877);
 return out;
}
