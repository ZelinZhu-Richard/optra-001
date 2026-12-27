/* The keeper sent 999 little cranes to light the last one home.
   Three streams orbit the big bird. Each follows a migrating curve
   with room to turn, brake and match its nearest neighbours. Their
   coordinates are relative to the moving bird but independent of bank.
   The masses move at 30 Hz. No neighbour sees a half-updated velocity. */
const CREW_ALBA_BIRDS=999;
function crewAlbaCloud(){
 const rnd=rng(946794);
 const birds=[];
 for(let i=0;i<CREW_ALBA_BIRDS;i++){
    const band=Math.floor(i/333),rank=i%333;
    const u=(rank+rnd())/333;
    const lane=.76+2.47*rnd()**2;
    birds.push({x:0,y:0,z:0,ox:0,oy:0,oz:0,vx:0,vy:0,vz:0,
       dx:0,dy:0,dz:0,ex:0,ey:0,ez:0,px:0,py:0,pz:0,
       i,band,rank,u,phase:TAU*rnd(),shade:rnd(),size:.432+.64*rnd()**2,
       f:5.4+2.798*rnd(),a:lane*(rnd()*2-1),b:lane*(rnd()*2-1),c:lane*(rnd()*2-1)});
 }
 return {birds,bins:new Int16Array(64*32*64),next:new Int16Array(birds.length),t:null,near:0};
}
function crewAlbaGuide(o,t,f){
 const d=o.band===1?-1:1;
 const main=TAU*o.u+(o.band*2.65)-t*(o.band===2?.184:.163);
 const a=main+.057*Math.sin(main*6+1.26*t+o.band)+.064*Math.sin(3*main-.57*t);
 const co=Math.cos(a),si=Math.sin(a);
 const ripple=Math.sin(3*main+1.344*t+o.band);
 const noise=o.phase+t*.787;
 const scale=1.6+.586*ripple;
 let x,y,z;
 if(o.band<2){
    const gap=8*Math.sin(2*a-.586*t);
    x=d*(67+19*co+gap+4.16*ripple);
    z=84*si+21*co-4;
    y=4+16.9*Math.sin(2*a+t*.384+o.band*2.17)+6.9*ripple;
    y+=ss(59,38,Math.abs(x))*ss(34,15,Math.abs(z))*31;
 }else{
    x=84*si;
    y=13.7+17.45*Math.sin(a*2+.587*t)+5.64*ripple;
    z=-73+25*co-8*si*co;
 }
 f.x=x+scale*o.a+.692*Math.sin(noise);
 f.y=y+scale*o.b+1.3*Math.cos(noise)+.28*Math.sin(o.phase+o.f*t);
 f.z=z+scale*o.c+.6*Math.cos(noise*.823);
}
function crewAlbaCloudStep(g,frame,start=false){
 const {birds,next,bins}=g,t=frame/30,dt=1/30;
 const at=g.at||(g.at={});
 g.near=0;g.t=frame;
 // Bin zero is valid. List nodes are one-based so the table only
 // needs clearing at the cells touched by the flock.
 for(const o of birds){
    if(start){
       crewAlbaGuide(o,t-dt,at);o.px=at.x;o.py=at.y;o.pz=at.z;
    }
    crewAlbaGuide(o,t,at);
    const tx=(at.x-o.px)*30,ty=(at.y-o.py)*30,tz=(at.z-o.pz)*30;
    if(start){
       o.x=o.ox=o.px;o.y=o.oy=o.py;o.z=o.oz=o.pz;
       o.vx=tx;o.vy=ty;o.vz=tz;
    }
    o.dx=(tx-o.vx)*3.039+(o.px-o.x)*5.522;
    o.dy=(ty-o.vy)*3.039+(o.py-o.y)*5.522;
    o.dz=(tz-o.vz)*3.039+(o.pz-o.z)*5.522;
    o.px=at.x;o.py=at.y;o.pz=at.z;
    o.ex=Math.floor(o.x*.2);o.ey=Math.floor(o.y*.2);o.ez=Math.floor(o.z*.2);
    const k=(o.ex&63)|((o.ey&31)<<6)|((o.ez&63)<<11);
    next[o.i]=bins[k];bins[k]=o.i+1;
 }
 for(const o of birds){
    let vx=0,vy=0,vz=0,x=0,y=0,z=0,n=0;
    for(let iz=o.ez-1;iz<=o.ez+1;iz++)for(let iy=o.ey-1;iy<=o.ey+1;iy++){
       const index=((iz&63)<<11)|((iy&31)<<6);
       for(let ix=o.ex-1;ix<=o.ex+1;ix++){
          for(let j=bins[index|(ix&63)]-1;j>=0;j=next[j]-1){
             if(j===o.i)continue;
             const b=birds[j],rx=b.x-o.x,ry=b.y-o.y,rz=b.z-o.z;
             const d=rx*rx+ry*ry+rz*rz;
             if(d>25)continue;
             if(d<3.61){
                const k=(3.61-d)*3.832/(.052+d);
                x-=rx*k;y-=ry*k;z-=rz*k;
             }
             const w=1-d*.04;
             vx+=w*(b.vx-o.vx);vy+=w*(b.vy-o.vy);vz+=w*(b.vz-o.vz);n+=w;
             g.near++;
          }
       }
    }
    const m=1.754/Math.max(1,n);
    o.dx+=vx*m+x;o.dy+=vy*m+y;o.dz+=vz*m+z;
 }
 for(const o of birds){
    bins[(o.ex&63)|((o.ey&31)<<6)|((o.ez&63)<<11)]=0;
    o.ox=o.x;o.oy=o.y;o.oz=o.z;
    o.vx+=o.dx*dt;o.vy+=o.dy*dt;o.vz+=o.dz*dt;
    o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;
 }
}
function crewAlbaCloudSeek(g,step){
 const k=Math.floor(step*.25);
 if(g.t===null||k<g.t||k-g.t>6)crewAlbaCloudStep(g,k,true);
 while(g.t<k)crewAlbaCloudStep(g,g.t+1);
 return step*.25-k;
}
