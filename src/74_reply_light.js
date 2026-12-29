/* A visible downbeat. The two calls come from real joints, so the
   lights can cross in either direction without a screen-space marker. */
function replyTrail(j,t,k,p){
 const m=Math.sin(t*Math.PI);
 p.copy(j.a).lerp(j.b,t);
 const curl=6.42*t-j.time*8.287;
 p.y+=m*j.size*(.647+.171*k*Math.cos(curl));
 p.x+=m*j.size*k*.234*Math.sin(curl);
 p.z+=m*j.size*(.339+.237*k*Math.cos(curl));
}
function replyPointLight(j,s,r,f,colour,time){
 const {ink,shine,p,size}=j;
 replyTrail(j,s,0,p);
 const {x,y,z}=p,w=size*r;
 if(!f)return;
 ink.star(x,y,z,w*.156,w*.921,0x193344,.51*f,.071);
 ink.star(x,y,z+.011,w*.095,w*.903,colour,f,.071);
 ink.star(x,y,z+.019,w*.113,w*.512,0xfffff6,f,time,3);
 shine.dot(x,y,z,w*2.37,colour,.84*f);
}
function replyLights(a,q,v,lens){
 const j=a.partners;if(!j?.root.visible)return;
 const {ink,shine,thread,p,prev}=j;
 thread.visible=false;
 if(!v||CALM)return;
 const r=j.pair[+v.blue];
 if(!r?.mesh.visible)return;
 const early=ss(12.686,13.071,q.t);
 const active=early*(v.paired?ss(1.113,.049,v.age):ss(replyLast,replyLast-.101,q.t));
 const high=v.paired?ss(17.83,18.662,q.t)*ss(20.732,19.681,q.t):0;
 if(!active&&!high)return;
 thread.visible=true;
 thread.position.copy(r.mesh.position);
 thread.quaternion.copy(lens.quaternion);
 ink.clear();shine.clear();
 const hue=v.blue?0x63f8ff:0xffb62e;
 const cream=0xffffcc,ice=0xe1ffff;
 if(active){
    j.time=q.t;
    replyCheek(r,v.side,-v.side,j.a);
    thread.worldToLocal(j.a);
    thread.worldToLocal(j.b.copy(a.ribbons[+v.blue].tip));
    const size=j.size=clamp(j.a.distanceTo(j.b)*.236,.301,1.386);
    const arrival=ss(replyAsk,replySilver-.394,q.t);
    const silver=v.window===2;
    const t=v.paired?ss(.022,.674,v.age):0;
    const spread=(1-arrival)*.494+.266*ss(replySilver+.394,replyLast,q.t);
    const glow=v.gold?ice:hue;
    for(let k=-1;k<=1;k++){
       const f=active*(k?.65:.91);
       const w=size*(k?.011:.019)*(silver?1.48:1);
       replyTrail(j,0,k,prev);
       for(let i=1;i<=32;i++){
          const s=i/32;
          replyTrail(j,s,k,p);
          const b=Math.sin(s*Math.PI)*.42+.58;
          ink.line(prev.x,prev.y,prev.z,p.x,p.y,p.z,w*b,w*b,k?hue:silver?ice:cream,f*b);
          prev.copy(p);
       }
    }
    if(v.paired){
       for(const d of [-1,1])replyPointLight(j,.5+d*.5*t,.621+.32*t,active,glow,q.t*d*3);
       const flash=ss(0,.103,v.age)*ss(.741,.177,v.age);
       replyTrail(j,.5,0,p);
       for(let i=0;i<9;i++){
          const angle=i*TAU/9+.34+v.age;
          const step=size*t*(1.36+.42*Math.sin(7.13*i));
          const x=p.x+step*Math.cos(angle),y=p.y+step*Math.sin(angle),z=p.z-.72*t;
          const power=flash*size;
          ink.star(x,y,z,.028*power,.18*power,i%2?ice:glow,flash,angle);
          shine.dot(x,y,z,.63*power,hue,.57*flash);
       }
    }else{
       const xp=.481+.188*arrival;
       replyPointLight(j,.5+spread,xp,active,silver?ice:0xffe458,q.t*4);
       if(!silver)replyPointLight(j,.5-spread,xp,active,hue,-q.t*4);
       if(silver){
          const s=q.t-replySilver;
          replyTrail(j,.5,0,p);
          const ring=size*(.376+ss(-.41,.41,s)*.602);
          const fade=ss(.411,.114,s);
          ink.circle(p.x,p.y,p.z,ring,.03*size,0x123c56,.86*fade,0,TAU,36);
          ink.circle(p.x,p.y,p.z+.01,ring,.02*size,ice,fade,0,TAU,36);
          shine.dot(p.x,p.y,p.z,1.46*size,0x92ffff,.358);
       }
    }
 }
 if(high){
    thread.worldToLocal(replyTail(r,v.side,p));
    ink.star(p.x,p.y,p.z,.171*high,1.47*high,cream,high,q.t);
    shine.dot(p.x,p.y,p.z,3.723,hue,.94*high);
 }
 ink.finish();shine.finish();
}
