/* The camera and the brass winches turn about the same fixed point
   as the rider. Local X always runs left to right on the screen. */
function nacreFrame(r,g){
 CAM.bearing=null;
 const tall=ss(1.42,.533,camera.aspect),a=nacreAngle(g),age=g.age;
 const body=nacreLocal(g),rise=g.state==='rise',free=g.state==='free';
 const h=free?ss(254,1047,age):0;
 let x=-1.547+.469*body.x,y=10.183+1.93*tall+.497*body.y,z=41.376+13.4*tall;
 let tx=.372+body.x*.31,ty=4.412+.301*body.y,tz=6.347;
 let roll=0,fov=51.9+16.312*tall;
 // Aim between rider and clasp. Leave the lower strip for the timing cue.
 if(!free){
    ty-=4.517-1.43*tall;
    if(!rise&&g.state==='back'){
       const bend=edgeFlex(g.age/120);
       roll-=.038*bend;fov-=bend*(g.bright?4.26:3.136);
    }
 }
 if(!CALM&&rise&&age<374){
    // Cut behind Mora before her raised wing passes the eye lens.
    if(age<182){
       const u=age/182;
       x=lerp(4.21,9.82,u);y=lerp(2.063,3.716,u);z=13.811+3.133*tall+u*1.31;
       tx=4.891;ty=2.138+u*.439;tz=3.917;roll=.041-u*.061;fov-=9.7;
    }else{
       const u=ss(182,374,age);
       x-=14.531*(1-u);y+=6.428*(1-u);z+=6.671*(1-u);
       ty+=1.538*(1-u);roll=.053*(1-u);
    }
 }else if(!CALM&&g.state==='sever'){
    const v=moraFlourish(age/221);
    const q=nacreLocal(g,nacreLock(g));
    x+=v*q.x*1.83;y+=v*(q.y-7.2);z-=v*6;
    tx+=q.x*v*.941;ty+=v*(q.y-4.412);
    fov-=v*13.4;roll=-v*q.x*.014;
 }else if(free){
    const wave=CALM?0:ss(83,585,age)*ss(1072,713,age);
    x+=wave*17.8;y-=wave*9.7;z-=wave*11.1;
    tx+=4.7*h;ty+=h*9.1;tz-=h*4.272;
    roll=-.064*wave;fov+=8*h;
 }else if(!CALM&&g.stun){
    const recoil=g.stun/71;
    roll=.038*recoil*Math.sin(age*.271);
    fov+=recoil*3.126;
 }
 const eye=nacrePoint(a,x,y,z),aim=nacrePoint(a,tx,ty,tz);
 camera.position.set(eye.x,eye.y,eye.z);camera.lookAt(aim.x,aim.y,aim.z);
 if(roll)camera.rotateZ(roll);
 CAM.dist=distanceTo(P,eye);CAM.yaw=a;CAM.pitch=-.224;
 CAM.tx=aim.x;CAM.ty=aim.y;CAM.tz=aim.z;
 if(Math.abs(fov-camera.fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}
}

function nacreDance(d,t,g,wild){
 const {animal,face,eyes,arms,mat}=d;
 const motion=CALM?.22:1,wave=Math.sin(t*1.171);
 const rise=wild?1:g.state==='free'?ss(254,1047,g.age):0;
 const relax=wild?1:g.state==='free'?ss(37,355,g.age):0;
 const kick=g.state==='sever'||g.state==='free'?moraFlourish(g.age/171)*motion:0;
 animal.position.set(4.5*rise+wild*3.8*Math.sin(t*.37),.718*wave+25.34*rise+kick*1.361,-17.53*rise);
 animal.rotation.set(-.033*wave*motion,-.149*relax+.137*rise,.147*rise+.021*Math.cos(t*1.236)*motion);
 face.rotation.set(.064*Math.cos(t*2.1)*motion,-.45-.16*relax-.17*Math.sin(t*.93)*motion,
    -.11+relax*.614+.113*motion*Math.sin(t*1.67));
 const blink=ss(.136,0,Math.abs((t+.234)%4.721-2.167));
 for(const eye of eyes)eye.scale.y=1-.95*blink;
 for(const {limb,a} of arms){
    const c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<limb.length;i++){
       const v=i/10,b=t*2.66+a*.673-5.21*v;
       const y=i===0?-.784*s:-.074*s+.152*motion*Math.sin(b);
       const z=i===0?.619*c-.25:-.16+.083*c+.172*motion*Math.cos(b*.973)+v*v*.46*c;
       limb[i].rotation.set(.062*Math.sin(b)*motion,y,z*(1-.218*relax));
    }
 }
 mat.userData.u.uFx.value.set(0,0,relax*.46+kick*.62,CALM?0:t*.411);
}

// Foreshorten a chain by alternating the plane of every link.
function nacreChain(lines,p,q,links,sag,scale=1,hot=false,alpha=1){
 const c=nacreInk,x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2];
 const d=Math.hypot(x,y)||1;
 for(let j=0;j<links;j++){
    const width=(j%2?.322:.122)*scale;
    const at=(u,w=0)=>{
       const t=(u+j)/links;
       return [p[0]+t*x-w*width*y/d,p[1]+t*y-sag*t*(1-t)*4+w*width*x/d,p[2]+t*z];
    };
    const a=at(-.107),b=at(.43,1),e=at(1.103),f=at(.621,-1);
    const k=.124*scale;
    for(const [l,m] of [[a,b],[b,e],[e,f],[f,a]])lines.line(...l,...m,k,k*.837,hot?c.berry:c.abyss,alpha);
    lines.line(...a,...b,k*.47,k*.435,hot?c.milk:c.amber,alpha*.817);
    lines.line(...b,...e,k*.417,k*.51,hot?c.apricot:c.copper,alpha*.84);
 }
}

function nacreIron(d,g,part,active){
 const {lines,shine}=d,c=nacreInk;
 const mesh=d.locks[part];
 const open=g.state==='open',bad=active&&g.state==='fight';
 const cut=active&&(g.state==='free'||g.state==='sever');
 const fall=cut?sat(g.age/147):0;
 const t=g.tick/120;
 const {x,y,z}=nacreLocal(g,nacreLock(g,g.tick,part));
 const dir=part===0?-1:1,high=part===1;
 const slip=ss(.193,.971,fall),down=fall*fall;
 const point=[x+dir*8.38*slip,y+3*fall-19*down,z+2.944*fall];
 const age=(47-g.flash)/120;
 const spring=active&&g.good&&g.flash?edgeFlex(age):0;
 point[2]-=spring*1.231;
 mesh.position.set(...point);
 mesh.rotation.set(.074*Math.sin(t)+fall*3.4+spring*.82,dir*(.147+fall*1.617),part+(CALM?0:t*.294)+fall*2.956);
 mesh.scale.setScalar(1-slip*.999);
 mesh.material.userData.u.uFx.value.z=active?(open?.218:.076):0;
 const end=[dir*(high?19:27),high?47:-23,-10];
 nacreChain(lines,point,end,32,high?.951:4.312,1.276,false,1-slip);
 if(g.flash&&g.good)edgeBlow(d,x,y,z+.547,age,cut?2.52:1.521,edgeGold,dir*.737,cut);
 if(cut){
    const k=ss(151,28,g.age);
    const n=CALM?7:39;
    for(let i=0;i<n;i++){
       const a=i*2.381,b=(1.8+i%5)*fall;
       const u=x+Math.cos(a)*b*2.316,v=y+Math.sin(a)*b*1.78+fall*5-11*down;
       lines.star(u,v,z+b,.17*k,.658*k,i%2?c.gold:c.ice,k,a+fall,3);
    }
    lines.circle(x,y,z,1.12+7.1*fall,k*.093,c.gold,k);
    shine.dot(x,y,z,14.2,c.ice,k);return;
 }
 const col=!active?c.copper:open?c.pearl:bad?c.red:c.gold;
 const r=active?1.23:1;
 shine.dot(x,y,z+.61,active?4.2:2.671,col,active?.963:.78);
 lines.circle(x,y,z+.477,.729,.077,col,1,0,TAU,18);
 if(!active)return;
 const lamp=g.bright?c.salt:col;
 lines.star(x,y,z+.49,.236*r,.628*r,open?c.ice:c.milk,1,0,2);
 const a=CALM?0:t*1.027;
 for(let j=0;j<4;j++){
    const b=a+j*TAU*.25;
    lines.circle(x,y,z+.563,2.019,.067,lamp,1,b,b+.877,10);
    const rad=u=>[x+u*Math.cos(b),y+u*Math.sin(b),z+.563];
    lines.line(...rad(2.157),...rad(2.477),.024,.206,lamp,1);
 }
 if(open){
    // Each tooth costs one point. The outer arc is the exposed time.
    for(let i=0;i<g.lock;i++){
       const u=x+(i-(g.lock-1)*.5)*.596;
       lines.star(u,y+2.851,z+.65,.182,.28,c.milk,1,Math.PI/4,2);
    }
    lines.circle(x,y,z+.572,2.647,.097,c.milk,.984,Math.PI*.5,Math.PI*.5+TAU*sat(1-g.age/nacreOpening));
    if(g.flash)shine.dot(x,y,z+.877,9.39,g.good?c.ice:c.red,g.flash/47);
 }
}

function nacreRedLine(d,g){
 const {lines,shine,hook}=d,c=nacreInk;
 const {move,left,soon,hit}=nacreAttack(g);
 const back=g.state==='back',caught=!!g.guard&&!nacreSafe(g,'hook');
 if(g.state!=='fight'&&!back)return;
 const v=back?1-g.age/73:sat(1-left/hit),alpha=back?1:ss(-74,0,left);
 const q=nacreLocal(g,nacreLock(g));
 if(move==='hook'){
    // Range is measured to the centre of the rider's orbit. The hook
    // commits to that point so a lateral dodge is also an honest out.
    const u=back?v:Math.pow(v,1.684);
    const x=q.x*(1-u),y=q.y*(1-u)+Math.sin(u*Math.PI)*(back?4:1.17);
    const z=lerp(q.z+1.36,22,u)+Math.max(0,-left)*.197;
    const col=back||caught?c.ice:c.red;
    hook.visible=alpha>.02;
    hook.position.set(x,y,z);
    hook.rotation.set(Math.atan2(q.y,16),Math.atan2(-q.x,16)+(back?Math.PI:0),u*3.126,'YXZ');
    hook.scale.setScalar(alpha*(.382+ss(0,.319,u)*.471));
    hook.material.userData.u.uFx.value.z=back?.411:.086;
    shine.dot(x,y,z,5.714,col,alpha);
    if(u>.037)nacreChain(lines,[q.x,q.y,q.z],[x,y,z],Math.ceil(17*u),u*.7,.713,back,alpha);
    if(back){
       edgeBlow(d,0,.352,22.623,g.age/120,1.712,g.bright?edgeGold:edgePearl,.718);
       return;
    }
    if(caught&&left>0)edgeGuard(d,0,.171,22.973,1.46,ss(58,41,g.guard),left<19);
    const radius=lerp(5.461,.832,v);
    const cue=caught?c.pearl:soon?c.milk:c.red;
    for(let i=0;i<4;i++){
       const a=i*TAU/4+(CALM?0:v*2.817);
       lines.circle(0,0,21.91,radius,.116,cue,alpha*.873,a,a+1.193,9);
    }
    if(soon||caught){
       lines.circle(0,0,22.03,3.713,.042,cue,.94);
       shine.dot(0,0,22.1,8.61,cue,.341);
    }
 }else{
    const horizontal=move==='low'||move==='high';
    const sign=move==='left'||move==='high'?-1:1;
    const bound=sign*(horizontal?2.69:2.92);
    const z=22-left*(left>0?.086:.18),bright=nacreSafe(g,move);
    const at=(i,j,h=z)=>horizontal?[i,bound+j*sign,h]:[bound+j*sign,i,h];
    const n=horizontal?16:12;
    // The blade's gold leading edge lies on the actual unsafe boundary.
    // Point the chevrons away from the teeth and into the clear lane.
    nacreChain(lines,at(-n,-1.04),at(n,-1.04),27,0,1.2,true,alpha);
    lines.line(...at(-n,0),...at(n,0),.116,.116,c.amber,alpha*.96);
    lines.line(...at(-n,-3.69),...at(n,-3.69),3.69,3.69,c.red,alpha*.192);
    for(let i=-n+1;i<n;i+=2){
       const A=at(i,-1.37),B=at(i+.12,-.09);
       lines.line(...A,...B,.623,.042,c.coral,alpha);
       lines.line(...A,...B,.111,.02,c.milk,alpha*.91);
    }
    if(left>0)for(let j=0;j<2;j++){
       const h=2.147+1.134*j;
       const tip=at(0,h,19.78);
       for(const s of [-1,1])lines.line(...at(s*1.142,h-.637,19.78),...tip,.111,.217,bright?c.pearl:c.milk,.873);
       shine.dot(...tip,3.122,c.jade,.86);
    }
 }
}
function nacreSpray(d,g){
 const {lines,shine}=d,c=nacreInk,age=g.age;
 const n=CALM?14:63;
 for(let i=0;i<n;i++){
    const u=(age/582+i*.619)%1,b=i*2.399;
    const k=Math.sin(Math.PI*u)*ss(11,163,age)*ss(1138,881,age);
    const x=Math.cos(b)*(11+u*21),z=Math.sin(b)*19;
    const y=u*45-4;
    const col=i%2?c.ice:c.gold;
    lines.star(x,y,z,.137*k,.621*k,col,k,b+u,3);
    shine.dot(x,y,z,5.957*k,col,.424*k);
 }
}
function drawNacre(sky){
 const game=nacreFight(),visit=nacreOpen(),near=distanceTo(P,nacreSite)<163;
 if(sky.nacre)sky.nacre.root.visible=false;
 if(!moraEarned()||!game&&!visit&&!near)return;
 const d=sky.nacre??=nacreModel(sky.root);
 const book=nacreLog(),wild=!visit&&!game&&book?.wins&&!book.cuts?1:0;
 const angle=Math.atan2(P.x-nacreSite.x,P.z-nacreSite.z);
 const t=game?game.tick/120:clock;
 const g=game||{part:book?.cuts||0,angle:(visit?angle:wild?t*.051:.871)+t*.193,tick:t*120,state:'asleep'};
 d.root.visible=true;d.root.rotation.y=nacreAngle(g);
 d.hook.visible=false;d.lines.clear();d.shine.clear();
 nacreDance(d,t,g,wild);
 for(let i=0;i<3;i++){
    const on=!wild&&i>=g.part;
    d.locks[i].visible=on;
    if(on)nacreIron(d,g,i,i===g.part);
 }
 if(game){
    nacreRedLine(d,g);
    if(g.aim)solarWake(g.aim,true);
    if(g.shot)solarWake(g.shot);
    if(g.state==='free')nacreSpray(d,g);
    if(g.ring&&g.state==='back'){
       const k=g.ring/78;
       d.lines.circle(0,0,21.071,3.413+7.31*(1-k),.203*k,nacreInk.pearl,k);
    }
 }else if(visit){
    const k=CALM?.5:t%2/2;
    d.lines.circle(0,8,6.121,11.44+k*11.81,.322,nacreInk.gold,1-k);
    d.shine.dot(0,11,6.61,19.9,nacreInk.amber,.678);
 }
 d.lines.finish();d.shine.finish();
}

function nacreWake(lines,shine,tip,r,power,d){
 const c=nacreInk,s=Math.sin(P.yaw),b=Math.cos(P.yaw),t=(r.tick-r.beat)/120;
 for(const sign of [-1,1]){
    const col=sign===1?c.ice:c.gold;
    let last;
    for(let j=0;j<=32;j++){
       const u=j/32,v=u*.594;
       const phi=u*TAU*1.37-t*8.61;
       const side=d*(power*sign*1.24*Math.sin(phi)*u-r.turn*v*v*1.13);
       const y=tip.y-P.vy*v+sign*Math.cos(phi)*2.3*u;
       const a=[tip.x-P.vx*v+b*side,y,tip.z-P.vz*v-s*side];
       const k=power*(1-u),w=(sign===1?.272:.146)*k;
       if(last)lines.line(...last,...a,w,w,col,.846*k);
       if(j%6===0){
          shine.dot(...a,6*k,col,k);
          lines.star(...a,k*.157,k*.712,c.milk,k,phi,3);
       }
       last=a;
    }
 }
}
