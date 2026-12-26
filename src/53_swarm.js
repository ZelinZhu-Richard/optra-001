/* A second heron, drawn in moving paper birds. A swift has two positions.
   Its station belongs to the choreography. Its body tries to reach that
   station while steering around neighbours. Leaders and gameplay use
   the fixed-step simulation. A slow renderer never changes a catch. */
const swiftFamily=144,swiftTotal=3*swiftFamily;

// Pick stations on every panel. Rows fan open with the width of each page.
// The first flock draws the spine, the other two draw a wing each.
function plumageStation(family,index){
 const o=paperBird.byName;
 const panes=family===0?[o.pier,o.heel,o.fan,o.breast,o.ruff,o.throat,o.crown,o.bill]:
    family===1?[o.port1,o.port2,o.port3]:[o.starboard1,o.starboard2,o.starboard3];
 const select=family===0?[[4,3],[5,3],[5,4],[8,5],[5,4],[6,3],[4,3],[7,1]]:
    [[10,6],[12,5],[8,3]];
 let at=index;
 for(let i=0;i<panes.length;i++){
    const p=panes[i],rows=select[i][0],columns=select[i][1];
    if(at>=rows*columns){at-=rows*columns;continue;}
    const col=at%columns,row=Math.floor(at/columns);
    const t=(row+.47+(col%2?-.173:.09))/rows;
    const side=columns>1?((col/(columns-1))-.5)*1.92:0;
    const v=t*p.sweep+side*lerp(p.b0,p.b1,t);
    return {page:p,u:t*p.span,v,outer:Math.abs(side)>.9||!p.side&&p===o.bill};
 }
 throw new Error('Missing a station on the heron');
}
function companionOrigin(b,out={}){
 const t=b.answer,co=Math.cos(b.heading),si=Math.sin(b.heading);
 const u=22+39*ss(9.2,16.7,t),v=148-16*ss(6.1,13.9,t);
 out.x=b.x+u*co-v*si;
 out.z=b.z+u*si+v*co;
 out.y=b.y+37+9.1*Math.sin(t*.758);
 return out;
}
function makeSwarm(){
 const list=[],bank=new Int16Array(4096);
 const random=rng(94152);
 for(let i=0;i<swiftTotal;i++){
   const family=Math.floor(i/swiftFamily),n=i%swiftFamily;
   const row=Math.floor(n/6),col=n%6;
   const scale=.83+random()*.36;
   list.push({
     family,n,row,col,slot:plumageStation(family,n),phase:TAU*random(),factor:random(),bias:random()*2-1,
     delay:.25+row*.039+col*.053+random()*.08,scale,size:scale,
     x:0,y:0,z:0,vx:0,vy:0,vz:0,ax:0,ay:0,az:0,
     gx:0,gy:0,gz:0,tx:0,ty:0,tz:0,ix:0,iy:0,iz:0,next:-1,
     dx:1,dy:0,dz:0,bank:0,glow:0
   });
 }
 const station={},centre={};
 let current=null,stamp=-1,oldMask=0;
 let showTwin=0,scatter=0,turns=0,tests=0;
 // Populate the same hash table each frame. Full cell coordinates
 // disambiguate collisions. Each pair interacts at most once.
 const hash=(x,y,z)=>(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))&4095;
 function repel(){
    bank.fill(-1);turns=tests=0;
    const r=lerp(5.9,3.24,showTwin),r2=r*r;
    for(let i=0;i<list.length;i++){
       const a=list[i];a.ax=a.ay=a.az=0;
       const x=a.ix=Math.floor(a.x/7),y=a.iy=Math.floor(a.y/7),z=a.iz=Math.floor(a.z/7);
       for(let j=x-1;j<=x+1;j++)for(let k=y-1;k<=y+1;k++)for(let l=z-1;l<=z+1;l++){
          for(let m=bank[hash(j,k,l)];m>=0;m=list[m].next){
             const b=list[m];
             if(j!==b.ix||k!==b.iy||l!==b.iz)continue;
             tests++;
             const dx=a.x-b.x,dy=a.y-b.y,dz=a.z-b.z,d2=dx*dx+dy*dy+dz*dz;
             if(d2>=r2)continue;
             turns++;
             const d=Math.sqrt(Math.max(.00001,d2)),push=155*(1-d/r)/d;
             const xForce=dx*push+(b.vx-a.vx)*.317;
             const yForce=dy*push+(b.vy-a.vy)*.317;
             const zForce=dz*push+(b.vz-a.vz)*.317;
             a.ax+=xForce;a.ay+=yForce;a.az+=zForce;
             b.ax-=xForce;b.ay-=yForce;b.az-=zForce;
          }
       }
       const id=hash(x,y,z);a.next=bank[id];bank[id]=i;
    }
 }
 function stations(b){
    const co=Math.cos(b.heading),si=Math.sin(b.heading),t=b.answer;
    const lean=clamp(b.roll,-.33,.33),up=clamp(b.pitch,-.24,.24);
    showTwin=t?ss(4.84,8.46,t)*(1-ss(14.02,17.53,t)):0;
    scatter=t?ss(.51,4.03,t)*(1-ss(5.09,8.57,t)):0;
    if(showTwin)companionOrigin(b,centre);
    for(const a of list){
       const {family:f,n,row,col,phase,bias,slot}=a;
       const leader=b.leads[f],called=swiftWon(leader.flock);
       const age=b.age,wait=age-b.meet[f]-a.delay;
       const join=called?ss(0,1.89,wait):0;
       const ripple=age*1.43+phase;
       const weave=Math.sin(ripple),flutter=Math.cos(ripple*.71+phase);
       const size=2.33*a.scale;
       let x=0,y=0,z=0;
       if(join<1){
          // Loose double spiral around the carrier. Its pitch changes
          // slowly, so a bank reveals the opening down the middle.
          const theta=age*.571+n*.329+(n%2)*Math.PI+f*1.56;
          const r=13.5+5.87*Math.sin(2.16*theta+age*.88)+7*a.factor;
          const h=-18+36*n/swiftFamily;
          x=leader.x+r*Math.cos(theta)+weave*2.6;
          y=leader.y+h+6*Math.sin(theta+age*.51)+bias*3.73;
          z=leader.z+r*Math.sin(theta)+flutter*2.86;
       }
       if(join>0){
          // Two long wakes and a forked flight over the tail. In a turn
          // the outer birds stretch and the inner rank bunches together.
          const side=f===1?-1:f===2?1:n%2?1:-1;
          const stream=row/23,angle=2.46*age-stream*6.57+col*1.04;
          const beat=Math.cos(b.cycle-1.58-stream*1.94);
          let forward=f===0?7-87*stream:43-116*stream;
          let across=f===0?26+35*stream:81+15*stream-7.7*Math.sin(stream*4.11);
          forward+=5.52*weave+10*Math.cos(angle*.53);
          across+=6.91*Math.cos(angle)+4.93*bias+2.91*weave;
          across*=side;
          let high=(f===0?31:12)+7.2*Math.sin(angle)+flutter*4.5;
          high+=up*forward-lean*across*.63+beat*(f===0?4.2:13);
          if(scatter){
             const h=t-.44*stream,arc=1.61*h+phase*.34+TAU*n/swiftFamily+f*2.094;
             const radius=54+63*stream;
             const k=scatter*ss(.14+stream*.447,2.938+stream,t);
             forward=lerp(forward,27+radius*Math.cos(arc)*.74,k);
             across=lerp(across,46+radius*Math.sin(arc),k);
             high=lerp(high,64+21*Math.cos(arc+.76)+bias*21,k);
          }
          x=lerp(x,b.x+co*forward-si*across,join);
          y=lerp(y,b.y+high,join);
          z=lerp(z,b.z+si*forward+co*across,join);
          if(showTwin){
             // The moving shape is sampled from the fourteen articulated
             // surfaces. Every bird flies to a point on one of the folds.
             sheetSpot(slot.page,slot.u,0,slot.v,station);
             const unit=.951;
             const k=ss(0,1,clamp(showTwin*1.22-.22*stream,0,1));
             x=lerp(x,centre.x+(station.x-b.x)*unit,k);
             y=lerp(y,centre.y+(station.y-b.y)*unit+.75*weave,k);
             z=lerp(z,centre.z+(station.z-b.z)*unit,k);
          }
       }
       a.size=size*(1+(called?-.079:.199)+showTwin*(slot.outer?.367:.145));
       a.glow=called?Math.max(.66*ss(-.3,.18,wait)*(1-ss(.18,1.65,wait)),showTwin*(.67+.22*weave)):0;
       a.tx=x;a.ty=Math.max(y,skyFloor(x,z)-64);a.tz=z;
    }
 }
 function move(b,dt,cut){
    const keep=1-Math.exp(-dt*lerp(7.57,14,showTwin));
    const steer=1-Math.exp(-dt*6.91);
    for(const a of list){
       if(cut){
          a.x=a.gx=a.tx;a.y=a.gy=a.ty;a.z=a.gz=a.tz;
          const target=b.leads[a.family],follow=swiftWon(target.flock);
          a.vx=follow?b.ax*b.speed:target.vx;
          a.vy=follow?b.ay*b.speed:target.vy;
          a.vz=follow?b.az*b.speed:target.vz;
          const d=1/Math.sqrt(a.vx*a.vx+a.vy*a.vy+a.vz*a.vz+.0001);
          a.dx=a.vx*d;a.dy=a.vy*d;a.dz=a.vz*d;a.bank=0;continue;
       }
       const spring=lerp(3.35,6.62,showTwin);
       const vx=(a.tx-a.gx)/dt+(a.gx-a.x)*spring;
       const vy=(a.ty-a.gy)/dt+(a.gy-a.y)*spring;
       const vz=(a.tz-a.gz)/dt+(a.gz-a.z)*spring;
       const ceiling=lerp(101,142,showTwin);
       const scale=ceiling/Math.sqrt(Math.max(ceiling*ceiling,vx*vx+vy*vy+vz*vz));
       a.gx=a.tx;a.gy=a.ty;a.gz=a.tz;
       a.vx=lerp(a.vx,vx*scale,keep)+a.ax*dt;
       a.vy=lerp(a.vy,vy*scale,keep)+a.ay*dt;
       a.vz=lerp(a.vz,vz*scale,keep)+a.az*dt;
       a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;
       const speed=Math.sqrt(a.vx*a.vx+a.vy*a.vy+a.vz*a.vz);
       if(speed>.36){
          const x=a.vx/speed,y=a.vy/speed,z=a.vz/speed;
          a.bank=lerp(a.bank,clamp((a.dx*z-a.dz*x)*1.88,-.93,.93),steer);
          a.dx=lerp(a.dx,x,steer);a.dy=lerp(a.dy,y,steer);a.dz=lerp(a.dz,z,steer);
       }
    }
 }
 function update(b){
    if(!b){current=null;stamp=-1;return;}
    if(current===b&&stamp===b.age&&oldMask===returnPost.mask)return;
    const delta=b.age-stamp;
    const cut=current!==b||delta<.0001||delta>.158;
    if(!cut)repel();
    stations(b);move(b,cut?0:delta,cut);
    current=b;stamp=b.age;oldMask=returnPost.mask;
 }
 return {list,update,get checks(){return tests;},get pairs(){return turns;},get twin(){return showTwin;}};
}
