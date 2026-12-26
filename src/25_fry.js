/* Shoals of foil. The inner ear feels the same pressure as the bells.
   Each animal responds to its own neighbourhood, the nearest wall and
   the wake along the keel. These shoals are inhabitants, never colliders.
   Keep them outside q so an old save needn't contain thousands of fins. */
const fryHomes=[
 [-6,-13,172,0,74,13],[-6,-16,129,1,86,9],[27,-22,97,2,48,17],
 [-93,-18,79,1,62,20],[-146,-23,32,0,75,21],[103,-19,89,1,53,16],
 [126,-24,-19,2,72,17],[-44,-20,-123,0,64,12],[52,-13,-117,2,69,23],
 [3,-55,-39,2,96,20],[-9,-87,-43,1,91,18],[-112,-18,-53,1,56,26],
 [49,-9,149,0,73,14]
];
function spawnFry(d){
 const r=rng(182636+d.q.seed),hit={};
 const shoals=fryHomes.map(([x,y,z,ink,n,radius],i)=>{
    const phase=i*3.14+.245,dir=i%2?-1:1;
    const fish=[];
    for(let j=0;j<n;j++){
       const a=TAU*r(),l=radius*.38*Math.sqrt(r());
       const f=brassBody({x:x+Math.cos(a)*l,y:y+(r()-.5)*4.6,z:z+Math.sin(a)*l});
       Object.assign(f,{vx:3*dir,vy:r()-.5,vz:.64-r(),mark:r()*TAU,size:.51+r()*.624,
          ax:0,ay:0,az:0,hear:0,turn:0});
       bumpStone(d.map,f,.39,.2,hit);
       f.x0=f.x;f.y0=f.y;f.z0=f.z;
       fish.push(f);
    }
    return {x,y,z,radius,ink,fish,phase,dir};
 });
 d.fry={shoals,hit,ahead:{x:0,y:0,z:0},last:d.q.tick};
}
function gatherFry(group){
 const school=group.fish;
 for(let i=0;i<school.length;i++){
    const a=school[i];
    for(let j=0;j<i;j++){
       const b=school[j];
       const x=b.x-a.x;
       if(Math.abs(x)>3.4)continue;
       const z=b.z-a.z,y=b.y-a.y;
       const d=x*x+y*y+z*z;
       if(d>11.56)continue;
       const pack=1-d*.086505;
       const radius=(a.size+b.size)*.75;
       const k=pack*(.249-1.831*Math.max(0,radius*radius-d)/(d+.094));
       const speed=pack*.133;
       const fx=x*k+(b.vx-a.vx)*speed,fy=y*k+(b.vy-a.vy)*speed,fz=z*k+(b.vz-a.vz)*speed;
       a.ax+=fx;b.ax-=fx;
       a.ay+=fy;b.ay-=fy;
       a.az+=fz;b.az-=fz;
    }
 }
}
function swimFry(d,t=d.q.tick/120){
 const {q,map,sound,fry}=d,{p}=q,{ahead,hit}=fry;
 const dt=1/30;
 fry.last=q.tick;
 for(const g of fry.shoals){
    // A travelling centre is sufficient to keep each neighbourhood in
    // its own district. The animals choose which side of a pier to take.
    const a=t*g.dir*3.42/g.radius+g.phase;
    const x=g.x+Math.sin(a)*g.radius;
    const y=g.y+Math.sin(a*1.87)*3.27;
    const z=g.z+Math.cos(a)*g.radius*.596;
    const svx=Math.cos(a)*g.dir*3.31,svz=-Math.sin(a)*g.dir*1.94;
    gatherFry(g);
    for(const f of g.fish){
       f.x0=f.x;f.y0=f.y;f.z0=f.z;
       const v=x-f.x,w=y-f.y,u=z-f.z;
       const k=.23/(1+.000721*(v*v+u*u+w*w));
       f.ax+=v*k+svx*.92;
       f.ay+=w*k*2.05+Math.cos(f.mark+t*.86+a)*.66;
       f.az+=u*k+svz*.92;
       f.hear*=.949;
       if(sound.frame>=0){
          const amplitude=Math.abs(pressureAt(sound,f));
          f.hear=Math.max(f.hear,Math.min(1,amplitude*19));
          if(f.hear>.19){
             const b=sound.source;
             const i=f.x-b.x,j=f.y-b.y,l=f.z-b.z;
             const push=f.hear*14.38/Math.sqrt(1+i*i+j*j+l*l);
             f.ax+=i*push;f.ay+=j*push;f.az+=l*push;
          }
       }
       const i=f.x-p.x-p.vx*.23,j=f.y-p.y-p.vy*.23,l=f.z-p.z-p.vz*.23;
       const near=i*i+j*j+l*l;
       if(near<121){
          const push=68*(1-near/121)/(1.53+near);
          f.ax+=i*push;f.ay+=j*push;f.az+=l*push;
       }
       ahead.x=f.x+f.vx*.307;ahead.y=f.y+f.vy*.307;ahead.z=f.z+f.vz*.307;
       nearestStone(map,ahead,2.8,hit);
       if(hit.d<2.8){
          const push=Math.min(37,(2.8-hit.d)**2*4.42);
          f.ax+=hit.x*push;f.ay+=hit.y*push;f.az+=hit.z*push;
       }
       f.vx+=dt*(clamp(f.ax,-39,39)-f.vx*.76);
       f.vy+=dt*(clamp(f.ay,-39,39)-f.vy*1.336);
       f.vz+=dt*(clamp(f.az,-39,39)-f.vz*.76);
       const v2=f.vx*f.vx+f.vy*f.vy+f.vz*f.vz;
       const max=4.41+f.size+.96*Math.cos(f.mark)+f.hear*3+Math.max(0,2.97-near*.047);
       if(v2>max*max){
          const down=max/Math.sqrt(v2);
          f.vx*=down;f.vy*=down;f.vz*=down;
       }
       f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;
       if(hit.d<2.8)bumpStone(map,f,.374,.31,hit);
       f.ax=f.ay=f.az=0;
    }
 }
}
