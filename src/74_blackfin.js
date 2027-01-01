/* The ink eel follows the same bearing on both sea runs. Keep the head
   behind the spark in world space, with its body still rooted in the spray. */
function finPursuit(q,p,bird,aspect){
 const t=q.t,d=q.side,slim=1-ss(.494,1.298,aspect);
 const breach=ss(21.414,23.74,t),swim=ss(22.746,25.991,t);
 const lunge=ss(24.417,27.933,t);
 const snap=q.save?ss(.002,.228,q.saveAge):0;
 const twitch=ss(26.084,27.374,t);
 const y=-14.65+breach*31.445-swim*3.75;
 const offset=d*(1-.66*slim)*(-26.18+swim*24.88);
 const away=56.66-swim*18.32;
 const out=sparkPoint(p,offset,0,away);
 const pos=crewV(out.x,y+Math.cos(t*2.867)*1.23,out.z);
 const fx=bird.x-p.x,fz=bird.z-p.z;
 const come=(16.164+5.247*slim-3.411*twitch)/Math.hypot(fx,fz);
 const end=crewV(bird.x+fx*come,bird.y+1.816-.731*twitch,bird.z+fz*come);
 pos.lerp(end,lunge);
 // Show the mask in profile as it breaches. The lower jaw comes
 // around to frame the spark only when the player can strike.
 const show=CALM?0:ss(21.718,23.178,t)*ss(27.943,27.143,t);
 const circle=ss(24.284,27.361,t);
 if(show){
    const head=pos.clone().applyMatrix4(camera.matrixWorldInverse);
    const sky=ss(23.327,24.391,t);
    head.z*=1-sky*(.287-.187*circle);
    const half=-head.z*Math.tan(camera.fov*DEG/2);
    head.x=-d*(.614-.312*circle)*half*Math.min(1.732,aspect);
    head.y=lerp(head.y,(.466+.09*slim-.172*circle)*half,sky);
    pos.lerp(head.applyMatrix4(camera.matrixWorld),show);
 }
 const right=crewV(-p.fz,0,p.fx);
 pos.addScaledVector(right,-d*6.93*snap);
 pos.y+=.472*Math.cos(t*5.667)+snap*6.784;
 const eye=crewV(bird.x,bird.y,bird.z);
 eye.addScaledVector(right,d*(.481+2.444*slim)*lunge);
 eye.y+=17.43*(1-breach)-5.79*ss(22.418,23.428,t)*(1-swim);
 eye.y+=.261*lunge+snap*14.53;
 const roll=d*(.76*(1-breach)+.432*(1-swim)-.212*Math.cos(t*2.742)+snap*.86);
 const size=(2.94+.157*swim+.327*show)*(1-.158*slim);
 const open=ss(24.133,27.017,t);
 const gape=(.09+open*.869+.03*Math.sin(t*14.552))*(1-.981*ss(0,.094,q.saveAge));
 return {pos,eye,roll,size,gape,flare:breach*(1-snap),sweep:d*(.556+.602*Math.sin(1.66*t)),sink:1.361-.39*swim,snap};
}
function finMount(r,s,t){
 const {mesh}=r;
 mesh.visible=true;mesh.scale.setScalar(s.size);mesh.position.copy(s.pos);
 mesh.lookAt(s.eye);mesh.rotateZ(s.roll);
 finBend(r,t,s.gape,s.flare,s.sweep,s.sink,s.snap);
 mesh.updateMatrixWorld(true);
}
function sparkBlackfin(q,a,p){
 const on=q.t>21.343&&(!q.save||q.saveAge<.237);
 if(!on){if(a.eel)a.eelRig.visible=false;return;}
 if(!a.eel){
    a.eelRig=branch(a.root);a.eel=finShadow?.eel||finRig();
    a.surf={lines:chaseInk(a.eelRig,10,442),shine:chaseGlows(a.eelRig,11,72)};
 }
 const s=finPursuit(q,p,roundFilm.bird.position,camera.aspect);
 if(a.eel.mesh.parent!==a.eelRig)a.eelRig.add(a.eel.mesh);
 a.eelRig.visible=true;finMount(a.eel,s,q.t);
 a.surf.lines.clear();a.surf.shine.clear();
 finBreakers(a.surf,a.eel,q.t);
 a.surf.lines.finish();a.surf.shine.finish();
}

/* The aperture is a fixed silver target. The gold rim meets it at the
   opening of the perfect-catch window, even when time starts to stretch. */
function finAperture(t){
 return .0001+ss(23.47,24.512,t)*(.651-.469*ss(24.611,sparkStrike,t));
}
function finClock(q,m){
 const t=q.t,window=sparkWindow(q),silver=window===2;
 if(!m.cue)m.cue=chaseInk(m.root,18,308);
 const c=m.cue;
 c.clear();
 const lit=q.save?0:ss(24.91,25.749,t);
 if(lit>0){
    const z=.86,r=4.76*finAperture(sparkStrike-.22)/m.root.scale.x,k=ss(26.34,sparkStrike-.22,t);
    const white=silver?0xf4ffff:0xb1dfea;
    const w=r*(silver?.061:.024);
    const at=(a,f)=>[Math.cos(a)*r*f,Math.sin(a)*r*f,z];
    c.circle(0,0,z,r,1.943*w,0x181d39,lit*.9,0,TAU,64);
    c.circle(0,0,z,r,w,white,lit,0,TAU,64);
    for(let i=0;i<4;i++){
       const a=i*Math.PI/2;
       if(k>0)c.circle(0,0,z,1.146*r,r*.041,0x7ffbff,lit,a-.721*k,a+.721*k,16);
       const u=1.527-.338*k;
       for(const d of [-1,1]){
          const b=at(a+d*.102,u+.143),p=at(a,u);
          c.line(...p,...b,r*.07,r*.022,0x11253e,lit);
          c.line(...p,...b,r*.044,r*.011,white,lit);
       }
       if(silver)c.star(...at(a,1.139),r*.079,r*.429,0xebffff,lit,a);
    }
 }
 c.finish();
}
function finSurface(r,out,axis=null){
 const next=crewV();
 if(axis)axis.set(0,1,0);
 for(let i=0;i<=finRibs;i++){
    next.setFromMatrixPosition(r.j['rib'+i].matrixWorld);
    if(i>0&&out.y>0&&next.y<=0){
       if(axis)axis.subVectors(out,next).normalize();
       const u=out.y/(out.y-next.y);
       out.lerp(next,u);
       return lerp(finWidth(i-1),finWidth(i),u)*r.mesh.scale.x;
    }
    out.copy(next);
    if(!i&&out.y<=0)return 2.5*ss(-5,0,out.y);
 }
 return 0;
}
function finBreakers(v,r,t,atSea=null){
 const c=v.lines,w=v.shine;
 // Keep the crossing in world space before the chase camera turns it
 // into local coordinates. Seeking a film replaces it in a single pose.
 const ring=r.waterline??={center:crewV(),axis:crewV()};
 const radius=ring.radius=finSurface(r,ring.center,ring.axis);
 ring.time=t;
 ring.surge=atSea?atSea.surge:ss(22.021,22.568,t)*ss(24.356,22.424,t)+.69*ss(24.412,26.693,t);
 if(radius<.05)return;
 const b=ring.center.clone();
 const over=(atSea?1:ss(21.69,22.451,t)*(CALM?ss(26.312,24.046,t):1))*Math.min(1,radius*.8);
 if(over<.002)return;
 const wash=ring.surge;
 const tint=0x8bd4ff,white=0xfffae4,ink=atSea?.island?0x2095af:0x11162b;
 if(atSea&&!atSea.island){
    b.y=waveAt(b.x,b.z,t+17,.5,.5,8)+.276;
    v.sea.worldToLocal(b);
 }else b.y=waveAt(b.x,b.z,clock,SKY.u,SKY.rain,8)+.276;
 for(let j=0;j<4;j++){
    let a;
    for(let i=0;i<=54;i++){
       const angle=i*TAU/54+t*(j%2?.652:-.69),u=angle+j;
       const amp=(1+.084*Math.cos(u*9+t*7)+.138*Math.sin(6*angle+t*3.33));
       const d=amp*radius*(1+.478*j);
       const x=b.x+d*Math.sin(angle),z=b.z+d*Math.cos(angle);
       const y=b.y+.314*amp+.46*wash*Math.sin(u*12);
       const h=radius*[.54,.14,.086,.046][j]*amp;
       if(a&&(!j||Math.cos(i*1.433+j)>.2-.467*(4-j))){
          c.line(a.x,a.y,a.z,x,y,z,a.h,h,!j?ink:j%2?white:tint,over*(j<2?.57:.422));
       }
       a={x,y,z,h};
    }
 }
 for(let i=0;i<71;i++){
    const f=hash2(i,281),u=(t*.947+hash2(i,372))%1,a=i*2.4+t*.573;
    const h=(.904+f*3.698)*(1+1.563*wash)*Math.sin(u*Math.PI);
    const d=radius*(.711+.34*f)+u*(3.551+6.289*f);
    const c1=Math.sin(a),s1=Math.cos(a);
    const x=b.x+c1*d,y=b.y+h,z=b.z+s1*d;
    const k=ss(0,.117,u)*ss(.988,.712,u)*over;
    if(i%5===0){
       w.dot(x,y,z,2.717,tint,k*.47);
       c.star(x,y,z,.087,.438,white,k,t+i);
    }
    const span=(.314+wash*.748)*k;
    const w0=(.021+.207*f)*k;
    c.line(x,y,z,x-c1*span,y+span*(3.527*u-2.29),z-s1*span,w0*.18,w0,i%4?white:ink,k);
 }
}

/* The shadow over the high post is the same animal the player meets
   above the Sound. The letters themselves still belong to The Dispatch. */
let finShadow=null;
function finShut(){if(finShadow)finShadow.root.visible=false;}
function finShore(v){
 if(CALM||v<.094){finShut();return;}
 if(!finShadow){
    const root=branch(scene);
    finShadow={root,eel:finRig(),lines:chaseInk(root,5,425),shine:chaseGlows(root,6,58)};
 }
 const {root,eel,lines:c,shine:l}=finShadow;
 if(eel.mesh.parent!==root)root.add(eel.mesh);
 root.visible=true;
 const t=v*2.27,slim=1-ss(.53,1.193,camera.aspect);
 const point=f=>{
    const h=.324+f;
    const x=22.11-h*42.12+18.68*(1-ss(.05,.634,f));
    return crewV(x,LAMP.y+4.46+9.38*slim+2.32*Math.sin(4.719*f-1.376),LAMP.z-13.65+3.116*Math.cos(6.716*f));
 };
 const pos=point(v),eye=point(v+.088);
 eye.z+=3.59-.841*slim;
 const roll=.642-1.574*ss(.211,.786,v);
 const undulate=.196+.313*Math.cos(v*TAU+2.11);
 finMount(eel,{pos,eye,roll,size:2.044,gape:.12+.412*ss(.14,.526,v),flare:.746,
    sweep:.287+undulate,sink:.18+.347*Math.sin(6.7*v),snap:0},t+2.83);
 c.clear();l.clear();
 const gust=ss(.021,.26,v)*ss(1,.753,v);
 for(let j=0;j<6;j++){
    const w=j%2?1:-1;
    let prev;
    for(let i=0;i<=37;i++){
       const u=i/37,at=v-.385*u,q=point(at);
       const k=gust*Math.sin(u*Math.PI),wave=t*4.264+u*6.04+j*1.72;
       q.x+=u*24;
       q.y+=w*(1.66+j*.623)*Math.sin(wave);
       q.z+=Math.cos(wave)*5.62;
       const width=.333*k*(1+.162*Math.cos(wave*7.52));
       if(prev){
          c.line(prev.x,prev.y,prev.z,q.x,q.y,q.z,width,width*.841,j%3?finBlack:finRed,.913*k);
          if(i%5===1&&j%2){
             c.star(q.x,q.y,q.z,.068,.542,k>.454?finAmber:finRed,k,j+t);
             l.dot(q.x,q.y,q.z,3.218,finRed,k);
          }
       }
       prev=q;
    }
 }
 c.finish();l.finish();
}
