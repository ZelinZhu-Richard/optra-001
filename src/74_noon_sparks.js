/* Collect all floor ink, streaks and glints into three streamed draws.
   After a hit only the contact point and its simulation age survive.
   Every paper fleck is reconstructed from that pair. */
let noonInk=null;
function noonUnroll(){
 return {g:foxPrint(noonCoast,32768),f:chaseInk(scene,5,2656),l:chaseGlows(scene,6,177)};
}
function noonDarts(g,f,l,n){
 const a=noonPaint;
 for(const q of n.flying){
    const rainbow=q.kind==='rain',fired=q.kind==='white',taught=q.kind==='return';
    const hue=taught?a.cyan:rainbow?a.star:fired?a.beam:0x38ddff;
    const r=taught?.237:fired?.163:rainbow?.106:.096;
    const {x,y,z}=q;
    const m=q.trail.length;
    if(m){
       const line=(u,b)=>{
          if(u===0){b.x=x;b.y=y;b.z=z;}
          else [b.x,b.y,b.z]=q.trail[clamp(Math.round((1-u)*m),0,m-1)];
       };
       f.trail(line,m,r*2.179,hue,.413);
       f.trail(line,m,r,hue,1);
       f.trail(line,m,r*.41,a.peak,1);
    }
    g.spark(q,r*3.15,hue,1,q.age*13);
    g.spark(q,r*2.37,a.peak,1,q.age*13+1.571);
    l.dot(x,y,z,r*31.6,hue,.794);
 }
 for(const p of n.flecks){
    const k=p.age,hot=p.kind==='white'||p.kind==='return',t=sat(k/(hot?.724:.413));
    const hue=hot?a.beam:a.cyan,size=hot?1:.623;
    l.dot(p.x,p.y,p.z,size*(7.6+t*11.6),hue,.85*(1-t));
    const s=hot?19:8;
    for(let i=0;i<s;i++){
       const o=i*TAU/s+.57,v=hash2(i,13);
       const d=(.33+v*.74)*(1-(1-t)**3)*6.31*size;
       const x=p.x+d*Math.sin(o),y=p.y+d*Math.cos(o)-t*t*3.241,z=p.z-6.3*k*hash2(i,32);
       g.spark({x,y,z},size*(1-t)*(.42+v*.19),i%3?hue:a.peak,1-t,o+3.156*k);
       f.line(x,y,z,p.x+(x-p.x)*.61,p.y+(y-p.y)*.61,p.z+(z-p.z)*.61,.076*(1-t),0,hue,.947,0);
    }
 }
}
function noonDodgeArt(g,f,l,n){
 const a=noonPaint,t=n.time;
 const d=n.dash;
 if(d){
    const k=d.t/.57,power=ss(.972,.36,k);
    const hue=d.returned?a.beam:a.cyan;
    for(let i=0;i<8;i++){
       const phase=i*TAU/8+t*3.4;
       const wave=Math.sin(phase);
       const draw=(u,v)=>{
          const h=1-u,span=(.21+.891*h);
          v.x=lerp(P.x,d.x,u)+d.dz*wave*span;
          v.z=lerp(P.z,d.z,u)-d.dx*wave*span;
          v.y=lerp(P.y,d.y,u)+.884+Math.cos(phase+u*.96)*span*.82;
       };
       f.trail(draw,7,i%2?.063:.039,i%3?hue:a.peak,.943*power);
    }
    for(let i=0;i<21;i++){
       const r=hash2(i,2),u=sat(hash2(i,21)*.96+k*.14);
       const x=lerp(P.x,d.x,u)+d.dz*(r-.5)*2,z=lerp(P.z,d.z,u)-d.dx*(r-.5)*2;
       g.spark({x,y:lerp(P.y,d.y,u)+hash2(i,9)*1.816,z},(.053+.168*r)*power,i%2?hue:a.peak,power,t*5+i);
    }
    if(d.returned)l.dot(P.x,P.y+1,P.z,6.14,hue,.53*power);
 }
 const tail=n.shower;
 if(tail){
    const k=ss(0,.357,tail)*ss(1.289,1.133,tail);
    for(let j=0;j<9;j++){
       const u=j*TAU/9+t*1.448,yaw=noonDirection(n);
       const x=P.x+Math.cos(u)*3.4,z=P.z+Math.sin(u)*3.4;
       const y=P.y+(.432+Math.sin(u-yaw)*.45)*1.851;
       const p={x,y,z};
       g.spark(p,.348*k,a.beam,.886*k,t+.52*j);
       g.spark(p,.279*k,a.peak,.95*k,t+.52*j+1.57);
       f.line(x,y,z,x,y+2.473,z,.102*k,.013,a.beam,.82*k,.062*k);
       l.dot(x,y,z,2.547,a.beam,.741*k);
    }
 }
}
function noonBowLight(g,f,l,n){
 if(!hourBow?.mesh.visible||!noonActive(n))return;
 const {j}=hourBow,a=noonPaint;
 const ready=noonDraw(n)==='white',t=n.time,r=sat(n.bow/.684),k=Math.max(r,ss(0,.21,n.kick));
 const hue=ready?a.peak:noonCrown(n)?a.star:a.cyan;
 const p=j.grip.position;
 if(k>0){
    const v=j.shaft.localToWorld(crewV(0,0,-1.11));
    const tip=n.bow>0?v:p;
    const halo=ready?.346:.181;
    g.spark(tip,k*halo,hue,.97,t*4);
    g.spark(tip,k*halo,hue,.94,t*4+1.57);
    l.dot(tip.x,tip.y,tip.z,ready?3.34:1.97,hue,(ready?.942:.72)*k);
    for(const d of [-1,1]){
       const h=j['tip'+d].getWorldPosition(crewV());
       l.dot(h.x,h.y,h.z,1.487,hue,.584*k);
       f.line(h.x,h.y,h.z,p.x,p.y,p.z,.02,.014,hue,.77*k,.082*k);
    }
 }
 if(r>.21){
    for(let j=0;j<13;j++){
       const u=(t*1.698+j/13)%1,radius=(1-u)*1.42*r,w=j*3.447+t*1.294;
       const x=p.x+radius*Math.sin(w),y=p.y+Math.cos(w)*radius,z=p.z+radius*Math.sin(j*1.974);
       g.spark({x,y,z},.053*r,hue,u,w);
    }
 }
}
function noonFx(n,b){
 if(!n&&!noonInk)return;
 const {g,f,l}=noonInk??=noonUnroll();
 g.clear();f.clear();l.clear();
 if(n){
    if(n.scene==='won'){coastFoam(f,n);noonHomeInk(n,b,g,f,l);}
    if(n.scene==='entry'&&n.age<2.4)bottleWake(n,g,l);
    noonSurf(g,f,l,n,b);noonSunSign(g,f,l,n,b);
    noonFloor(g,f,l,n);
    noonDarts(g,f,l,n);
    noonHandsOfLight(f,l,n,b);
    noonDodgeArt(g,f,l,n);
    noonBowLight(g,f,l,n);
    if(mode==='noonEcho')hourStudyInk(g,f,l);
 }
 g.finish();f.finish();l.finish();
}

/* Two hands close around the moving clasp, reaching it on the very tick
   the bow enters white. Releasing the string leaves the centre clear for
   the flight and the impact. The target remains the real brass joint. */
function noonHandsOfLight(f,l,n,b){
 if(!noonActive(n))return;
 const a={lines:f,shine:l};
 if(n.bow>0){
    const [lo,hi]=noonRule(n).white;
    const hold=n.bow>=lo,bright=hold&&n.bow<=hi;
    const k=ss(.012,.126,n.bow);
    const width=bright?1:hold?.52:.74;
    const p=noonClasp(n,b),ring=edgePlane(f,p.x,p.y,p.z,1);
    const sun=bright?0xfffcd5:hold?0xef7b47:0xfece67;
    const radius=2.09+(CALM?0:1.168*ss(lo,0,n.bow));
    const start=hold?ss(lo,hi,n.bow):ss(0,lo,n.bow);
    for(const d of [-1,1]){
       const notch=(v,r)=>ring(d*r*Math.sin(v*Math.PI),r*Math.cos(v*Math.PI),.162);
       for(let j=0;j<32;j++){
          const mid=(j+.5)/32;
          const c=hold?mid>=start:mid<=start;
          if(!c)continue;
          const o=notch(j/32,radius),q=notch((j+1)/32,radius);
          f.line(...o,...q,.134,.134,0x5c2230,.907*k);
          f.line(...o,...q,.099*width,.099*width,sun,k);
       }
       if(!hold||bright){
          f.line(...notch(start,radius+.663),...notch(start,radius-.373),.062,.237,sun,k);
          const tip=notch(start,radius);
          l.dot(...tip,1.826,sun,k*.79);
       }
       for(let i=1;i<6;i++){
          const u=i/6;
          f.line(...notch(u,radius+.176),...notch(u,radius+.376),.077,.089,sun,k);
       }
    }
 }
 if(n.slow>0&&n.dash?.returned){
    const m=n.dash;
    edgeBlow(a,m.x,m.y+1.064,m.z,.393-n.slow,1.184,edgePearl,-.623);
 }
 // Let the ordinary shower read as a stream. Only a single well-timed
 // arrow or a strike sent back tears the gilding off the dial.
 for(const h of n.flecks){
    if(h.kind!=='return'&&h.kind!=='white')continue;
    const ret=h.kind==='return';
    edgeBlow(a,h.x,h.y,h.z,h.age,ret?2.26:1.611,ret?edgePearl:edgeGold,ret?-.712:.612,ret);
 }
}
