/* Ground plans are painted in metres. Thick strokes fall inside each
   tell. In the streets, subdivide them and sample the actual floor. */
function crewPrintAt(fx,x,z,raise=.038){
 const f=fx.ground;
 return crewV(x,Math.max(f.sea,f.floor(x,z))+raise,z);
}
function crewPolar(o,angle,r,h=0){
 return crewV(o.x-r*Math.sin(angle),o.y+h,o.z-r*Math.cos(angle));
}
function crewDeckAt(fx,o,turn,r,h=.036){
 return crewPrintAt(fx,o.x-Math.sin(turn)*r,o.z-Math.cos(turn)*r,h);
}
function crewMarkArc(fx,batch,o,from,to,h,alpha,dir=0,half=Math.PI,height=.037,segments=0,kind=0){
 if(alpha<.004||to<=from||to<=0||half<=0)return;
 from=Math.max(0,from);
 const n=segments||Math.ceil((20+Math.min(64,to*5))*half/Math.PI)+2;
 const m=fx.flat?1:Math.min(12,Math.ceil((to-from)/1.19));
 for(let k=0;k<m;k++){
    const u=lerp(from,to,k/m),v=lerp(from,to,(k+1)/m);
    let x=crewDeckAt(fx,o,dir-half,u,height),y=crewDeckAt(fx,o,dir-half,v,height);
    for(let i=1;i<=n;i++){
       const t=dir+half*(2*i/n-1);
       const next=u?crewDeckAt(fx,o,t,u,height):x,edge=crewDeckAt(fx,o,t,v,height);
       if(!u&&!kind)batch.face(x,y,edge,h,alpha);
       else batch.band(x,y,edge,next,h,alpha,kind,alpha,(i-1)/n,i/n);
       x=next;y=edge;
    }
 }
}
function crewArc3D(batch,o,from,to,h,alpha,dir=0,half=Math.PI,height=0,segments=44,pitch=0,kind=0){
 if(alpha<.004||to<=0||half<=0)return;
 const p=(a,r)=>crewV(o.x-r*Math.sin(a),o.y+height+r*pitch*Math.sin(a-dir),o.z-r*Math.cos(a));
 let x=p(dir-half,from),y=p(dir-half,to);
 for(let i=1;i<=segments;i++){
    const t=dir+half*(2*i/segments-1),v=p(t,to),u=p(t,from);
    batch.band(x,y,v,u,h,alpha,kind,alpha,(i-1)/segments,i/segments);
    x=u;y=v;
 }
}
function crewDeckStrip(fx,batch,o,dir,left,right,near,far,h,alpha,kind=0,height=.041){
 if(alpha<.004||near>=far||left>=right)return;
 const c=Math.cos(dir),s=Math.sin(dir);
 const at=(x,z)=>crewPrintAt(fx,o.x+c*x-s*z,o.z-s*x-c*z,height);
 const n=fx.flat?1:Math.ceil((far-near)/1.14);
 let x=at(left,near),y=at(right,near);
 for(let i=1;i<=n;i++){
    const z=lerp(near,far,i/n),a=at(left,z),b=at(right,z);
    batch.band(x,y,b,a,h,alpha,kind,alpha,(i-1)/n,i/n);
    x=a;y=b;
 }
}
function crewWarning(fx,q,o){
 const p=o.plan;
 if(!p||o.hp<=0||o.asleep||o.phase==='change')return;
 const a=p.age-p.wind,t=sat(p.age/p.wind),go=a>=0;
 const {paint,add}=fx;
 const r=p.reach,b=p.width,d=p.dir,form=p.form;
 const live=p.locked||go,flash=ss(-21,0,a),beat=.5+.5*Math.sin(t*TAU*2);
 const weak=form==='support',dim=go&&p.spent?.39:1;
 const base=weak?0x067d72:0xc91d32,bright=weak?0x66ffd1:go?0xff6834:0xff242b;
 const cream=weak?0xdffff1:live?0xffdf9b:0xff5b43;
 const fill=dim*(.115+.046*beat+.109*flash+.034*t);
 const rim=dim*(.56+beat*.146+flash*.29),u=go?1:t*t;
 const dot=crewV(o.x,o.y+.79*o.height,o.z);
 if(live&&!go){
    add.card(dot,.433+.379*flash,.442+.296*flash,bright,.41+flash*.51);
    add.card(dot,.663+.395*flash,.082+.179*flash,cream,.791,5);
 }
 const line=(o,yaw,x0,x1,w,alpha=1,front=true)=>{
    const p1=x0+(x1-x0)*u;
    const thick=Math.min(.09,w*.32);
    const ink=fill*alpha;
    crewDeckStrip(fx,paint,o,yaw,-w,w,x0,x1,base,ink*1.15);
    crewDeckStrip(fx,paint,o,yaw,-w,w,x0,p1,bright,ink*.52);
    for(const side of [-1,1]){
       const offset=(w-thick*.5)*side;
       crewDeckStrip(fx,add,o,yaw,offset-thick*.5,offset+thick*.5,x0,x1,bright,rim*alpha);
    }
    if(front)crewDeckStrip(fx,add,o,yaw,-w,w,p1-.101,p1+.029,cream,rim);
    if(w>.38){
       const c=Math.cos(yaw),s=Math.sin(yaw);
       const at=(x,z)=>crewPrintAt(fx,o.x+c*x-s*z,o.z-s*x-c*z,.061);
       const step=Math.max(2.24,(x1-x0)/7);
       for(let f=x0+((q.t*.028)%step);f<x1-.35;f+=step){
          const top=at(0,f+.31);
          for(const k of [-1,1])add.dash(at(k*w*.352,f),top,.039,cream,.29*rim,rim,3);
       }
    }
 };
 const disc=(mid,half=Math.PI)=>{
    const t2=u*r;
    crewMarkArc(fx,paint,mid,0,r,base,fill*1.16,d,half);
    crewMarkArc(fx,paint,mid,0,t2,bright,fill*.56,d,half);
    crewMarkArc(fx,add,mid,t2-.062,t2,cream,rim*.742,d,half,.056);
    crewMarkArc(fx,add,mid,r-.115,r,bright,rim,d,half,.053);
    if(half<Math.PI){
       for(const k of [-1,1]){
          const turn=d+half*k;
          crewDeckStrip(fx,add,mid,turn,-.041,.041,0,r,bright,rim);
       }
    }
    if(r>3.2)for(let j=-5;j<=5;j++){
       const bearing=d+half*j/6;
       const a=crewDeckAt(fx,mid,bearing,r-.21),b=crewDeckAt(fx,mid,bearing,r-.451);
       add.dash(a,b,.044,cream,rim*.886,rim*.38,3,.23);
    }
 };
 if(form==='fan')disc(p,p.half);
 if(form==='disc'||weak)disc(p);
 if(form==='line'){
    const progress=go&&p.dash?ss(0,p.hit-1,a)*p.dash:0;
    line(p,d,progress-.5,go?progress+r-(p.dash||0):r,b);
 }
 if(form==='pool'){
    const c=Math.cos(d),s=Math.sin(d);
    for(const j of p.extra?[-1,0,1]:[0]){
       const x=j*r*2.36;
       const pos=crewPrintAt(fx,p.mark.x+c*x,p.mark.z-s*x);
       disc(pos);
       const drop=1-ss(-38,3,a),high=pos.clone().addScaledVector(crewUp,.44+drop*8);
       add.dash(pos,high,.037+flash*.073,bright,rim*.89,.23);
       for(let i=0;i<4;i++)add.card(crewPolar(high,1.57*i+q.t*.057,.283*drop),.12,.52,cream,rim,1);
    }
 }
 if(form==='spokes'){
    for(let i=0;i<p.rays;i++)line(p,crewSpokeAt(p)+i*TAU/p.rays,0,r,b);
    if(!go)crewMarkArc(fx,add,p,r-.088,r,bright,rim*.627,d,Math.PI);
 }
 if(form==='arrows'){
    const origin=crewV(p.x,p.y+o.height*.58,p.z).addScaledVector(crewV(-Math.sin(d),0,-Math.cos(d)),Math.min(o.r+.28,.83));
    const yaw=crewYaw(origin,p.mark);
    for(let i=0;i<p.shots;i++){
       const angle=yaw+(i-(p.shots-1)*.5)*(p.angle||0);
       line(origin,angle,0,r,b,.671,false);
       const end=crewPolar(origin,angle,Math.min(r,crewGap(origin,p.mark)));
       end.y=p.aimY;
       add.dash(origin,end,.018,bright,rim*.8,.067);
    }
 }
 if(form==='wave'){
    const edge=crewRingAt(p);
    if(!go){
       const s=r*ss(.21,1,t);
       crewMarkArc(fx,add,p,r-.087,r,bright,rim*.614);
       crewMarkArc(fx,add,p,s-.144,s,bright,rim*.641);
       crewMarkArc(fx,paint,p,0,2.96,base,fill);
       crewMarkArc(fx,add,p,2.74*u,2.74*u+.129,cream,rim);
    }else{
       crewMarkArc(fx,paint,p,edge-b,edge+b,base,fill*1.52);
       crewMarkArc(fx,add,p,edge-b,edge+b,bright,rim*.84,0,Math.PI,.083,72,3);
       crewMarkArc(fx,add,p,edge-.053,edge+.053,cream,rim*.925,0,Math.PI,.106,72);
       for(let i=0;i<23;i++){
          const g=crewDeckAt(fx,p,i*TAU/23+q.t*.004,edge);
          add.card(g,.122,.348,bright,rim,1);
       }
    }
 }
 if(!go)return;
 const progress=sat(a/p.hit),w=ss(1,.5,progress);
 if(form==='fan'){
    const mid=crewPrintAt(fx,p.x,p.z,o.height*(p.low?.157:.472));
    const alpha=p.half*Math.min(.79,progress*2.21);
    const theta=d+p.sign*((progress*2-1)*p.half-alpha);
    crewArc3D(add,mid,r*.37,r,bright,w*.756,theta,alpha,0,36,.087,4);
 }
 if(form==='disc'||form==='pool'){
    const mid=form==='pool'?p.mark:p;
    crewArc3D(add,mid,r-.29,r,bright,w,0,Math.PI,.017+.46*progress,64,0,3);
 }
}
