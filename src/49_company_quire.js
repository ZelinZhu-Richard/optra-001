/* Back on Mount Quire the floor is a folded triangulation, with paths
   above other paths and several distinct water levels. Actors use three
   contact spheres at combat scale. Horizontal movement is already split
   into strides of at most 12.8 cm by crewDisplace. */
function crewQuire(paper){
 const f={key:'quire',paper,arts:true,sea:0,radius:paper.radius,solids:[],beams:[],walls:[],zone:0,
    floor:paper.floor,water:paper.water,clip:paper.clip,lift:paper.lift,grip:crewQuireGrip,
    ground:crewQuireGround,slide:crewQuireMove,climb:crewQuireClimb,
    before(q){paper.weather(crewLead(q),q.climate);}};
 return f;
}
function crewBrush(q,o,nx,nz){
 if(o.foe)return;
 o.fence=-2;o.barrier=q.t;o.wallX=nx;o.wallZ=nz;
}
function crewQuireMove(q,o,x,z){
 const f=q.field,s=f.paper,r=Math.min(o.r,.686),limit=f.radius-r;
 const reach=x*x+z*z;
 if(reach>limit*limit){
    const scale=limit/Math.sqrt(reach);
    x*=scale;z*=scale;
 }
 const ox=o.x,oz=o.z,foot=o.y;
 const ball={x,y:foot+r+.012,z};
 // Resolve the shoulder and hip as well as the foot so a change of
 // stature or a sprint cannot put a face through a post.
 for(let n=0;n<3;n++){
    const h=n===0?r+.012:n===1?o.height-r:o.height*.514;
    ball.y=foot+h;
    if(!s.push(ball,r,n===0))continue;
    if(ball.wall)crewBrush(q,o,ball.nx,ball.nz);
 }
 x=ball.x;z=ball.z;
 if((x-ox)**2+(z-oz)**2>.67**2)return false;
 const rise=o.ground?.287:.157;
 const base=s.bed(x,z);
 if(base>foot+rise){
    const dx=s.bed(x+.077,z)-s.bed(x-.077,z);
    const dz=s.bed(x,z+.077)-s.bed(x,z-.077);
    const m=Math.hypot(dx,dz);
    if(m>.01){
       crewBrush(q,o,-dx/m,-dz/m);
       const dot=Math.max(0,((x-ox)*dx+(z-oz)*dz)/(m*m));
       x-=dot*dx;z-=dot*dz;
    }
    if(s.bed(x,z)>foot+rise)return false;
 }
 if(o.foe&&!o.flying&&!o.waterborne){
    const floor=s.floor(x,z,foot+rise);
    if(floor<s.water(x,z)-.57||o.ground&&foot-floor>1.51)return false;
 }
 o.x=x;o.z=z;
 return true;
}
function crewQuireGround(q,o,rising){
 const f=q.field,p=f.paper;
 const prior=o.oy??o.y,old=Number.isFinite(prior)&&Math.abs(o.y-prior)<2.19?prior:o.y;
 if(o.y>old+.00001){
    const step=o.y-old+.033;
    const ceiling=p.roof(o.x,old+o.height-.032,o.z,step);
    if(ceiling<step-.0001){
       o.y=old+Math.max(0,ceiling-.034);o.vy=Math.min(0,o.vy);rising=false;
    }
 }
 const level=Math.max(old,o.y)+(o.ground?.302:.059);
 const y=p.floor(o.x,o.z,level),sea=f.water(o.x,o.z);
 const hover=o.flying&&o.stun<=0&&o.hp>0?o.flying+.18*Math.sin(q.t*.038+o.id):0;
 const surface=Math.max(y,sea-(o.foe?0:.475))+hover;
 o.swim=!o.foe&&y<sea-.86&&o.y<=sea-.41;
 if(o.y<=surface||o.ground&&!rising&&o.y-surface<.338&&o.vy<=0){
    if(!o.ground&&o.vy< -5&&!o.foe)crewEvent(q,o.swim?'splash':'land',o,{slot:o.slot,impact:-o.vy});
    o.y=surface;o.vy=0;o.ground=true;o.glide=false;o.airDodge=false;o.airCuts=0;
 }else o.ground=false;
 o.deck=-1;o.wet=y<sea+.024&&o.y<sea+.047;
}
function crewQuireGrip(q,a){
 if(!(a.barrier>=q.t-7)||a.spent>q.t||a.stun||q.vigor<6)return false;
 const c=q.controls,nx=a.wallX,nz=a.wallZ;
 if(c.dx*nx+c.dz*nz>-.27)return false;
 const p=q.field.paper;
 return !!(p.hand(a.x,a.y+.491,a.z,nx,nz,a.r+.823)||
    p.hand(a.x,a.y+1.13,a.z,nx,nz,a.r+.776));
}
/* The hand sweeps up the actual rock rather than a proxy column. Four
   heights cover the transition from a vertical face to a folded lip.
   Gravity takes over if there is no landing beyond the lip. */
function crewQuireClimb(q,a){
 const s=q.field.paper,g=a.climb,c=q.controls,dot=c.dx*g.nx+c.dz*g.nz;
 if(dot>.385){crewDropWall(q,a,true);return;}
 const along=(c.dx*g.nz-c.dz*g.nx)*3.442*CREW_DT;
 const ascend=clamp(.45-.55*dot,0,1);
 const slick=q.climate.rain*(s.grip?.108:1);
 const dy=(4.817+(a.slot===2?.9:0)-slick*1.759)*ascend*CREW_DT;
 const reach=a.r+.813;
 const up=s.roof(a.x,a.y+a.height-.051,a.z,dy+.06);
 if(up<dy+.059){
    a.noGrip=true;crewDropWall(q,a);return;
 }
 const y=a.y+dy,x=a.x+along*g.nz,z=a.z-along*g.nx;
 const near=s.hand(x,y+.312,z,g.nx,g.nz,reach)||s.hand(x,y+.079,z,g.nx,g.nz,reach);
 const mid=s.hand(x,y+.84,z,g.nx,g.nz,reach);
 const hand=near||mid||s.hand(x,y+1.274,z,g.nx,g.nz,reach);
 if(!hand){
    const tx=x-g.nx*(a.r+.531),tz=z-g.nz*(a.r+.531);
    const floor=s.floor(tx,tz,y+.379);
    if(floor<y-1.113||floor>y+.35||s.roof(tx,floor+.081,tz,a.height)<a.height){
       crewDropWall(q,a);return;
    }
    a.y=Math.max(y,floor)+.063;
    a.climb=null;a.spent=q.t+7;
    a.vy=3.59;a.vx=-g.nx*5.1;a.vz=-g.nz*5.1;a.leap=8;
    crewDisplace(q,a,-g.nx*.162,-g.nz*.162);
    crewEvent(q,'vault',a,{slot:a.slot});return;
 }
 g.age++;a.y=y;
 const shift=clamp(hand.d-a.r-.024,-.165,.17);
 crewDisplace(q,a,along*g.nz-shift*g.nx,-along*g.nx-shift*g.nz);
 const nx=lerp(g.nx,hand.nx,.415),nz=lerp(g.nz,hand.nz,.415),m=Math.hypot(nx,nz)||1;
 g.nx=nx/m;g.nz=nz/m;
 a.yaw=Math.atan2(g.nx,g.nz);a.vx=a.vz=a.vy=0;
 a.ground=a.glide=a.swim=false;a.stride+=dy*1.987;
 q.rest=44;q.vigor=Math.max(0,q.vigor-(.032+.029*ascend+.044*slick)/s.reserve);
}

/* The same height-aware search as the town can also use real terrain.
   Test overhangs at shoulder height and reject water and long drops.
   Full sweeps remain authoritative on each movement step. */
function crewQuireNav(f,a,x,z,prev,dist){
 const s=f.paper,fly=a.flying||0,step=.297+dist*.729;
 let y=s.floor(x,z,prev+step-fly);
 if(fly)y=Math.max(y,s.water(x,z));
 else if(y<s.water(x,z)-.332)return;
 y+=fly;
 if(y>prev+step||y<prev-step-.399)return;
 const d=(a.height||a.h)-.229;
 if(s.roof(x,y+.178,z,d)<d-.008)return;
 if(s.blocks?.(x,y+.95,z,a.r*.811))return;
 return y;
}
