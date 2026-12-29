/* The counterweight lowers the roof into its eaves. A giant book
   opens on each lintel. The timbers, pages, and the rolling contact
   planes use the same fifteen footprints in the whale's frame. */
const roofBooks=libraryPlan.map(([x,z,w,h,y,ink],id)=>({
 id,x,z,y:y+h+.539,r:w*.5+.311,d:w*.5+.359,ink
}));
roofBooks.push({id:roofDesk,x:libraryDeck[0],y:libraryDeck[1]+.039,z:libraryDeck[2],r:3.82,d:3.82});
const roofFirst=14,roofCatchTicks=114;
function roofTarget(p){
 return p.letters[p.stamp]??roofDesk;
}
function roofRunner(){
 const {x,y,z}=roofBooks[roofFirst];
 return {x,y,z,vx:0,vy:0,vz:0,heading:0,on:roofFirst,last:roofFirst,
    step:0,beat:0,coyote:0,buffer:0,used:false,press:0,gather:0,hop:null,catch:null};
}
function roofInside(a,x,z,pad=0){
 if(a.id===roofDesk)return (x-a.x)**2+(z-a.z)**2<=(a.r+pad)**2;
 return Math.abs(x-a.x)<=a.r+pad&&Math.abs(z-a.z)<=a.d+pad;
}
// The ribbon can reach an adjacent binding. Choose the next book
// toward the current page. Free jumps can cut across those corners.
function roofLink(p){
 const w=p.runner,goal=roofTarget(p),dest=roofBooks[goal];
 if(w.on<0||w.on===goal)return;
 let best=Infinity,next=null;
 for(const a of roofBooks){
    if(a.id===w.on)continue;
    const r=Math.hypot(w.x-a.x,w.z-a.z);
    if(r>11.41||a.y-w.y>6.71)continue;
    const score=Math.hypot(a.x-dest.x,a.z-dest.z)+.114*r;
    if(score<best){best=score;next=a;}
 }
 return next;
}
function roofLandOn(p,a,how,emit){
 const w=p.runner;
 w.y=a.y;w.on=w.last=a.id;w.vy=0;
 w.used=false;w.coyote=w.beat=0;w.gather=24;
 const newly=!(p.lit&(1<<a.id));
 if(a.id!==roofDesk)p.lit|=1<<a.id;
 if(a.id===roofTarget(p)){
    if(a.id===roofDesk){emit('compass',p);return;}
    const gold=how==='jump';
    if(gold)p.marks|=1<<p.stamp;
    p.stamp++;
    p.last={age:0,id:a.id,gold,stamp:p.stamp};
    emit('read',p);
 }else if(newly&&a.id!==roofDesk)emit('window',p);
}
function roofSwing(p,a){
 const w=p.runner,d=Math.hypot(a.x-w.x,a.z-w.z);
 // Lift vertically off the edge before the line takes the weight.
 // A nearby tower can run right to that edge. Use the highest book
 // on the segment to bound the pull, including either end of the run.
 let peak=Math.max(a.y,w.y)+2.871;
 for(let i=1;i<32;i++){
    const u=i/32,x=lerp(w.x,a.x,u),z=lerp(w.z,a.z,u);
    for(const b of roofBooks){
       if(b===a||b.id===w.on||!roofInside(b,x,z,.53))continue;
       peak=Math.max(peak,b.y+1.437);
    }
 }
 const arc=peak-Math.min(a.y,w.y);
 const span=Math.round(62+5.7*d+3.1*arc);
 w.hop={id:a.id,tick:0,span,x:w.x,y:w.y,z:w.z,peak,from:w.on};
 w.on=-1;w.buffer=w.vx=w.vy=w.vz=w.beat=w.coyote=0;
 w.heading=Math.atan2(a.x-w.x,a.z-w.z);
}
function roofSwingAt(h,k,out={}){
 const a=roofBooks[h.id];
 const t=ss(.213,.787,k),arc=Math.sin(Math.PI*ss(0,.417,Math.min(k,1-k))*.5);
 out.x=lerp(h.x,a.x,t);out.z=lerp(h.z,a.z,t);
 out.y=lerp(lerp(h.y,a.y,t),h.peak,arc)+1.046*4*k*(1-k);
 return out;
}
function roofSwingStep(p,emit){
 const w=p.runner,h=w.hop,a=roofBooks[h.id],k=++h.tick/h.span;
 roofSwingAt(h,k,w);
 if(k<1)return;
 w.hop=null;w.heading=0;
 roofLandOn(p,a,'ribbon',emit);
}
function roofRescue(p,emit){
 const w=p.runner,c=w.catch,a=roofBooks[w.last];
 const k=++c.tick/roofCatchTicks,t=ss(.084,.982,k);
 w.x=lerp(c.x,a.x,t);w.z=lerp(c.z,a.z,t);
 w.y=lerp(c.y,a.y,t)+4.311*Math.sin(Math.PI*k);
 if(k<1)return;
 w.catch=null;w.heading=0;
 roofLandOn(p,a,'catch',emit);
}
function roofJump(p,beat,emit){
 const w=p.runner;
 w.buffer=w.coyote=0;w.on=-1;
 if(beat){w.vy=Math.max(w.vy,0)*.39+12.272;w.used=true;w.beat=96;}
 else w.vy=10.573;
 w.press=12;
 emit(beat?'beat':'jump',p);
}
// Resolve one axis at a time so that running into the side of a
// turret leaves the other axis free. The top edge is forgiving when
// the boots are within a few centimetres of clearing it.
function roofSlide(w,axis,velocity){
 const delta=w[velocity]*STEP;
 if(!delta)return;
 const old=w[axis];
 w[axis]+=delta;
 for(const a of roofBooks){
    if(w.y>=a.y-.024||a.id===roofDesk||a.id===w.on||!roofInside(a,w.x,w.z,.228))continue;
    const reach=(axis==='x'?a.r:a.d)+.228;
    if(Math.abs(old-a[axis])<reach-.00001)continue;
    w[axis]=a[axis]-Math.sign(delta)*(reach+.00001);
    w[velocity]=0;return;
 }
}
// Process a reflected input in the local moving frame. Only the player
// accelerates here. The world velocity of the carrier isn't a running speed.
function roofStepLocal(p,x,y,jump,grab,emit=()=>{}){
 const w=p.runner;
 if(w.catch)return roofRescue(p,emit);
 if(w.hop)return roofSwingStep(p,emit);
 for(const key of ['coyote','beat','buffer','press','gather'])if(w[key])w[key]--;
 if(grab&&w.on>=0){
    if(w.on===roofDesk&&p.stamp===3){
       p.leaving=true;p.depart=p.tick;emit('dive',p);return;
    }
    const a=roofLink(p);
    if(a){roofSwing(p,a);emit('hook',p);return;}
 }
 if(jump||grab)w.buffer=17;
 if(w.buffer>0&&!w.press){
    if(w.on>=0||w.coyote>0)roofJump(p,false,emit);
    else if(!w.used)roofJump(p,true,emit);
 }
 const d=Math.hypot(x,y),gain=7.72/Math.max(1,d);
 const friction=w.on>=0?d>.02?16.74:23.077:d>.02?11.73:9.15;
 w.vx=damp(w.vx,-x*gain,friction,STEP);
 w.vz=damp(w.vz,y*gain,friction,STEP);
 if(d>.103)w.heading+=angDiff(Math.atan2(-x,y),w.heading)*(1-Math.exp(-STEP*18.5));
 const was=w.on,h=w.y;
 roofSlide(w,'x','vx');roofSlide(w,'z','vz');
 if(w.on>=0){
    w.step+=Math.hypot(w.vx,w.vz)*STEP;
    if(roofInside(roofBooks[w.on],w.x,w.z,.112))return;
    w.on=-1;w.coyote=15;
 }
 w.vy-=24.48*STEP;w.y+=w.vy*STEP;
 let landed=null;
 for(const a of roofBooks){
    if(!roofInside(a,w.x,w.z,.111)||a.id===was)continue;
    if(h>=a.y-.024&&w.y<=a.y&&w.vy<=0){
       if(!landed||a.y>landed.y)landed=a;
    }
 }
 if(landed){
    roofLandOn(p,landed,'jump',emit);return;
 }
 if(w.y<Math.max(9.93,roofBooks[w.last].y-6.63)||Math.abs(w.x)>12.25||w.z>30.82||w.z< -24.8){
    w.catch={tick:0,x:w.x,y:w.y,z:w.z};
    w.on=-1;w.buffer=w.vx=w.vy=w.vz=w.beat=w.coyote=0;
    p.falls++;emit('catch',p);
 }
}
