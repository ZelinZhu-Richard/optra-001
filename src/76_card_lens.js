/* The camera is a function of the sheet and the playhead. It can go
   backwards and cut to a new time without waiting for a spring to settle. */
function cardShot(a){
 const {id}=a.act,t=a.tick*STEP,aspect=camera.aspect;
 const narrow=1-ss(.41,1.25,aspect);
 const motion=CALM?0:1;
 let fov,roll=0,aim,eye;
 if(id==='hill'){
    // Stay on the pilot's side of the wing until the last seal is
    // safely behind. Pull round to see the train above the harbour.
    const fly=ss(1.12,2.09,t),rise=ss(1.527,6.06,t);
    const roof=ss(0,1,a.score?.rail||0);
    const flight=a.score?.lastCar?(a.tick-a.score.lastCar)/120:0;
    const release=ss(0,3.319,flight)*motion;
    const take=a.score?.lastCar?1-roof:0;
    const turn=ss(12.54,16.99,t)*motion*(1-roof)*ss(7,19,P.y-groundAt(P.x,P.z));
    const end=ss(14.74,18.42,t)*ss(.26,.975,turn);
    const bend=ss(5.84,8.22,t)-ss(8.54,10.82,t);
    const back=ss(9.77,11.72,t)-ss(11.91,13.83,t);
    let yaw=lerp(motion*(-.274*bend+.214*back)+2.586*turn+.279*end,(a.score?.deck||0)+motion*(.298+.853*ss(13.54,18.774,t)),roof);
    let tilt=lerp(-.118+.267*rise+.121*ss(6.27,11.84,t)-.509*ss(.01,.48,turn)+.096*turn-.131*end,.16+.181*ss(12.21,17.87,t),roof);
    const near=ss(.001,.496,turn);
    let radius=(6.72+2.109*fly+.717*rise-4.913*near+2.247*end+roof*(6.23*ss(12.55,18.64,t)-1.91))*(1+.552*narrow);
    if(take){
       const departure=(a.score?.deck||0)+motion*(.298+.853*ss(13.54,18.774,t));
       const swivel=lerp(departure,-1.586,ss(0,3.694,flight));
       yaw=lerp(departure,swivel,take*motion);
       tilt=lerp(.16+.181*ss(12.21,17.87,t),.367+.269*release,take);
       radius=lerp(7.636+6.23*ss(12.55,18.64,t),8.8+18.147*release,take)*(1+.48*narrow);
    }
    const side=2.346*end*(1-narrow)*(1-take);
    const x=Math.sin(yaw),z=Math.cos(yaw);
    aim={x:P.x+z*side,y:P.y+1.48+.491*fly-.495*near+.442*end-release*4.937,z:P.z-x*side};
    const dx=x*Math.cos(tilt),dy=Math.sin(tilt),dz=z*Math.cos(tilt);
    const size=Math.max(1.49,rayHit(aim.x,aim.y,aim.z,dx,dy,dz,radius+.281)-.281);
    eye={x:aim.x+dx*size,y:aim.y+dy*size,z:aim.z+dz*size};
    eye.y=Math.max(.68,groundAt(eye.x,eye.z)+.36,eye.y);
    roll=.035*Math.sin(turn*Math.PI)-.028*bend*motion+.036*back*motion;
    fov=58+6.78*narrow-4.194*rise-7.46*near+1.157*end+11.927*release;
 }else if(id==='wing'){
    const b=paperBird.flight,side=-Math.sin(b.heading),along=Math.cos(b.heading);
    const near=ss(3.07,8.12,t)*(1-ss(9.14,12.75,t))*motion;
    const opening=(1-ss(0,4.82,t))*motion,out=ss(10.15,14,t)*motion;
    const yaw=birdYaw(b)-.73*opening+.39*near+.48*out;
    const lead=11+5*near,lateral=46*near;
    const radius=(149-34*near+18*opening+24*out)*clamp(1.18/aspect,1,2.53);
    const tilt=.47+.18*opening-.19*near+.12*out;
    aim={x:b.x+along*lead+side*lateral,y:b.y+6,z:b.z-side*lead+along*lateral};
    eye={x:aim.x+Math.sin(yaw)*radius*Math.cos(tilt),
         y:aim.y+Math.sin(tilt)*radius,z:aim.z+Math.cos(yaw)*radius*Math.cos(tilt)};
    roll=-b.roll*.14*motion;fov=56+3*out+6*narrow;
 }else if(id==='swallow'){
    // One long crane shot. Ease out of the thermal, cross to the far
    // side of the wing and finish over the route drawn on the envelope.
    const rise=1-ss(.19,3.88,t),swing=ss(2.43,6.41,t);
    const pass=ss(6.61,10.87,t),turn=ss(11.25,14.6,t),end=ss(14.33,17,t);
    const course=.52;
    const yaw=course+motion*(1.63*rise-.37+.47*swing-.92*pass+1.42*turn-.29*end);
    const tilt=.224+motion*(-.341*rise+.293*ss(2,4.93,t)-.346*ss(5.36,7.6,t)
       -.114*pass+.168*turn+.47*end);
    const lift=swoopPose();
    const radius=(7.88+motion*(-2.83*rise+1.75*swing+.91*pass-2.31*turn-2.28*end+.73*lift))*(1+.63*narrow);
    const lead=1.18+motion*(1.46*swing-1.77*pass-.85*end);
    aim={x:P.x-Math.sin(course)*lead,y:P.y+1.34+motion*(.48*pass+.32*end),z:P.z-Math.cos(course)*lead};
    const x=Math.sin(yaw)*Math.cos(tilt),y=Math.sin(tilt),z=Math.cos(yaw)*Math.cos(tilt);
    const d=Math.max(1.95,rayHit(aim.x,aim.y,aim.z,x,y,z,radius+.25)-.25);
    eye={x:aim.x+x*d,y:aim.y+y*d,z:aim.z+z*d};
    eye.y=Math.max(.68,groundAt(eye.x,eye.z)+.44,eye.y);
    fov=61+7*narrow+motion*(4.9*swing+2.64*lift-7.89*turn-3.72*end);
    roll=motion*(.061*rise-.031*swing+.069*pass-.066*turn+.028*end);
 }else if(id==='silk'){
    const launch=ss(.41,3.52,t),over=ss(3.38,6.41,t),arc=ss(6.61,8.85,t);
    const coast=ss(8.17,12.81,t),zoom=ss(1.4,7.38,t)*(1-ss(7.29,11.43,t));
    const course=-.58-.55*ss(3.3,5.67,t);
    const yaw=course+motion*(.36*(1-launch)-.39*launch+.76*over-.52*arc+1.34*coast)*(1-.57*narrow);
    const rise=ss(1.9,13,P.y-a.score.base);
    const frame=ss(1.69,2.99,t)*(1-ss(7.91,9.57,t));
    const tilt=-.318*(1-rise)+rise*(-.002-.142*zoom+.35*arc-.21*coast-.16*frame);
    const radius=(6.31+rise*3.5+frame*4.17+motion*(zoom*2.88+coast*3.92))*(1+.57*narrow);
    const lead=1.13+rise*(1.61-.87*coast);
    const height=2.18+rise*(1.13+zoom*1.18-2.06*arc);
    aim={x:P.x-Math.sin(course)*lead,y:P.y+height,z:P.z-Math.cos(course)*lead};
    const x=Math.sin(yaw)*Math.cos(tilt),y=Math.sin(tilt),z=Math.cos(yaw)*Math.cos(tilt);
    const d=Math.max(1.72,rayHit(aim.x,aim.y,aim.z,x,y,z,radius+.33)-.33);
    eye={x:aim.x+x*d,y:aim.y+y*d,z:aim.z+z*d};
    eye.y=Math.max(.68,groundAt(eye.x,eye.z)+.53,eye.y);
    fov=69+6*narrow+6.68*zoom-9*arc;
    roll=motion*(.047*launch-.09*over+.063*arc-.02*coast);
 }else{
    const sea=id==='sea',high=ss(2,33,P.y-a.score.base),inAir=sea?ss(.6,5.6,P.y):high;
    const open=sea?ss(.1,3.7,t):ss(0,5.5,t);
    const start=(1-open)*motion;
    const yaw=sea?skiff.course+start*1.49-.165*motion*(1-start)+.47*ss(10,14,t)*motion:
       -3.11+.91*start+(.29+1.46*high)*motion*ss(5,12,t);
    const radius=(sea?9.86+.68*inAir-2.42*start:5.55+3.3*open+5.43*high)*(1+.59*narrow);
    const tilt=sea?.22+.19*inAir-.115*start:.32+.16*open-.364*ss(1.05,13.06,P.y-a.score.base)+.042*high-.23*start;
    const course=sea?skiff.course:-3.11;
    const focus=sea?1.4-.43*start:1.44+high*.76;
    const lead=sea?1.41:1.38*(1-high);
    aim={x:P.x-Math.sin(course)*lead,y:P.y+focus,z:P.z-Math.cos(course)*lead};
    const x=Math.sin(yaw)*Math.cos(tilt),y=Math.sin(tilt),z=Math.cos(yaw)*Math.cos(tilt);
    const hit=rayHit(aim.x,aim.y,aim.z,x,y,z,radius+.36);
    const d=Math.max(1.63,hit-.36);
    eye={x:aim.x+x*d,y:aim.y+y*d,z:aim.z+z*d};
    eye.y=Math.max(.6,groundAt(eye.x,eye.z)+.42,eye.y);
    fov=(sea?58-5*start+3*inAir:55+3*high-8*start)+6*narrow;
    roll=sea?-skiff.heel*.15*motion:0;
 }
 camera.position.set(eye.x,eye.y,eye.z);camera.lookAt(aim.x,aim.y,aim.z);camera.rotateZ(roll);
 camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 CAM.tx=aim.x;CAM.ty=aim.y;CAM.tz=aim.z;
 CAM.yaw=Math.atan2(eye.x-aim.x,eye.z-aim.z);
 CAM.dist=Math.hypot(eye.x-aim.x,eye.z-aim.z,eye.y-aim.y);
}
function postcardLight(a){
 if(a.act.id==='hill')return;
 const t=a.tick*STEP;
 const sea=a.act.id==='sea',wing=a.act.id==='wing',silk=a.act.id==='silk',swallow=a.act.id==='swallow';
 const glow=swallow?.57:silk?.54:sea?.61:wing?.67:.35+.29*ss(5,14,t);
 U.uSky0.value.lerp(tmpA.setHex(0xffdfa0),glow);
 U.uSky1.value.lerp(tmpA.setHex(wing?0xffa581:sea?0xffbb88:0xffad75),glow*.65);
 U.uSky2.value.lerp(tmpA.setHex(0x377fa4),.59);
 scene.fog.color.copy(U.uSky0.value).lerp(U.uSky1.value,.21);
 U.uSun.value.copy(swallow?tmpSaffron.set(-.71,.27,-.591):silk?tmpSaffron.set(.89,.36,-.51):wing?tmpSaffron.set(.36,.24,-.92):sea?tmpSaffron.set(.63,.24,-.79):tmpSaffron.set(.14,.56,.88)).normalize();
 hemi.intensity=Math.max(1.24,hemi.intensity);
 sun.intensity=Math.max(.846,sun.intensity);
 if(sea)scene.fog.far=Math.max(scene.fog.far,492);
}
// Project the simulated path, wing and water surface into the same lens.
// This ink lives on a separate sheet so it never obscures an exported photo.
const cardPen=(()=>{
 const cv=document.getElementById('cardInk'),g=cv.getContext('2d'),vec=new THREE.Vector3();
 const flow=new Float32Array(6*32),heldArc=new Float64Array(31*3),freeArc=heldArc.slice();
 let width=0,height=0,dpr=0,dirty=false;
 function dot(x,y,z){
    vec.set(x,y,z).project(camera);
    if(vec.z>1||vec.z< -1||!Number.isFinite(vec.x+vec.y))return null;
    return [(vec.x+1)*width*.5,(1-vec.y)*height*.5];
 }
 function rule(points,color,weight,dash=[]){
    g.beginPath();let live=false;
    for(const q of points){
       if(q){if(live)g.lineTo(q[0],q[1]);else g.moveTo(q[0],q[1]);}
       live=!!q;
    }
    g.lineWidth=weight;g.strokeStyle=color;g.setLineDash(dash);g.stroke();g.setLineDash([]);
 }
 function ring(q,size,color,solid=false){
    if(!q)return;
    g.beginPath();g.arc(q[0],q[1],size,0,TAU);
    if(solid){g.fillStyle=color;g.fill();}
    else{g.lineWidth=1.65;g.strokeStyle=color;g.stroke();}
 }
 function point(p){return dot(p.x,p.y,p.z);}
 function seals(){
    const q=trip.classRun;
    if(!q?.gates||q.end)return;
    const rest=q.gates.slice(q.next);
    const marks=rest.map(k=>dot(k.x,k.y+1.234,k.z));
    const at=dot(P.x,P.y+1.234,P.z);
    const route=[at,...marks];
    rule(route,'#192b46bd',3,[4,5]);
    rule(route,'#ffe493',1.4,[4,5]);
    for(const mark of marks){
       ring(mark,7,'#ad301c');
       ring(mark,5,'#fff6bd');
    }
    // A one-second tangent to the present ground velocity.
    const end=dot(P.x+P.vx,P.y+1.234+P.vy,P.z+P.vz);
    rule([at,end],'#15253ac9',4);rule([at,end],'#81ffff',2);
    ring(end,4,'#b9ffff',true);
 }
 function echo(a){
    const v=a.ghost;
    if(!v||a.tick<v.start||a.tick>v.end+125)return;
    const tail=Math.max(v.start,a.tick-165),head=Math.min(v.end,a.tick+315),path=[];
    const sample=i=>dot(v.path[i*3],v.path[i*3+1]+(a.index===0?1:.26),v.path[i*3+2]);
    for(let i=tail;i<=head;i+=5)path.push(sample(i));
    rule(path,'#102b4088',3.7,[2,7]);rule(path,'#9fffee',2.25,[2,7]);
    const q=sample(Math.min(v.end,a.tick));
    ring(q,7,'#18364588',true);ring(q,6,'#a6ffed');ring(q,2.5,'#eeffe2',true);
 }
 function feathers(){
    const b=paperBird.flight,k=b.leads[0],v={};
    let closest=null,d=Infinity;
    for(const p of paperBird.pages){
       if(!p.side)continue;
       const pts=p.local.map(q=>point(sheetSpot(p,...q)));
       pts.push(pts[0]);
       rule(pts,k.page===p?'#ffcf45':'#fff7e3a3',k.page===p?2.5:1.12);
       const wind=swiftDistance(p,k,v);
       if(wind<d){d=wind;closest=point(sheetSpot(p,v.nearU,0,v.nearV));}
    }
    if(returnPost.mask&1)return;
    const q=point(k),ink=d<=wingCall*wingCall?'#ffd455':'#fff3cc';
    rule([closest,q],'#34222899',3.4,[4,5]);rule([closest,q],ink,1.7,[4,5]);
    ring(closest,4,ink,true);ring(q,12,ink);ring(q,3,ink,true);
 }
 function lift(t){
    for(let j=0;j<16;j++){
       const d=j*2.4,r=1.95+(j%4)*.93,x=P.x+Math.cos(d)*r,z=P.z+Math.sin(d)*r;
       const y=Math.max(P.y-9.7+1.28*(j%5),groundAt(x,z)+.46+(j%4));
       const n=brushWind(flow,0,x,y,z,0,29,.078);
       const curve=[];let hot=0;
       for(let i=0;i<n;i++){
          curve.push(dot(flow[i*6],flow[i*6+1],flow[i*6+2]));hot=Math.max(hot,flow[i*6+4]);
       }
       const amber=hot>.81;
       rule(curve,amber?'#ffd558cb':'#f9ffff9e',amber?1.88:1.19);
       const u=(t*.62+j*.343)%1;
       ring(curve[Math.floor(u*29)],2.24,amber?'#ffdf65':'#ffffea',true);
    }
 }
 function waves(){
    const c=Math.cos(skiff.course),s=Math.sin(skiff.course);
    for(let i=-1;i<=14;i++){
       const line=[],u=i*1.38;
       let y=0;
       for(let k=-7;k<=7;k++){
          const x=P.x-s*u+c*k,z=P.z-c*u-s*k;
          const sea=seaLevel(x,z);
          line.push(dot(x,sea+.049,z));if(k===0)y=sea;
       }
       const top=y>.171;
       rule(line,top?'#ffda70e8':'#c1fbff94',top?2.4:1);
    }
    const q=dot(P.x,P.y+.18,P.z),w=dot(P.x,seaLevel(P.x,P.z)+.06,P.z);
    rule([q,w],'#fff2ae',1.7,[2,4]);ring(w,5,'#ffe19d');
 }
 function threads(){
    const f=silkTarget(),q=lineRide;
    if(f){
       const p=point(eyeAt(f));
       ring(p,14,'#11284092');ring(p,12,'#ffe29b');ring(p,2.81,'#fff1c5',true);
    }
    if(q.id<0)return;
    const end=point(eyeAt(skyfish[q.id]));
    ring(end,7,'#723823bf');ring(end,5,'#fffde9');
    const [n,m]=silkForecast(heldArc,freeArc);
    const draw=(path,size,ink,dash)=>{
       if(size<6)return;
       const points=[];
       for(let j=0;j<size;j+=3)points.push(dot(path[j],path[j+1],path[j+2]));
       rule(points,'#103449b2',4,dash);rule(points,ink,2.28,dash);
       const q=points.at(-1);
       ring(q,5.6,'#132e4bbb',true);ring(q,4.4,ink);
    };
    draw(heldArc,n,'#f6feff',[3,5]);
    draw(freeArc,m,'#ffce55',[]);
 }
 function tips(){
    if(P.state!=='glide')return;
    const q=trip.swoop,c=letter.sheet,mat=letter.grp.matrixWorld.elements;
    const gold=q?.armed&&q.depth<=swoopLow;
    const color=gold?'#ffce55':q?.armed?'#66feba':'#fff3cf';
    const foot=dot(P.x,groundAt(P.x,P.z)+.06,P.z);
    if(foot){
       const line=[dot(P.x,P.y-.06,P.z),foot];
       rule(line,'#0b2d4680',3.8,[5,5]);rule(line,color,1.88,[5,5]);
       ring(foot,5,color);
    }
    // Same nine samples as the paper solver. Each arrow points in the
    // direction of the local relative air, on the correct side of a bank.
    for(let i=0;i<9;i++){
       const n=(i%3*6+Math.floor(i/3)*4*leafCols)*3;
       const dx=c.flow[i*3],dy=c.flow[i*3+1],dz=c.flow[i*3+2];
       const sample=(t,h=0)=>{
          const x=c.q[n]+t*dx+h,y=c.q[n+1]+t*dy,z=c.q[n+2]+t*dz;
          return dot(mat[12]+x*mat[0]+y*mat[4]+z*mat[8],
             mat[13]+x*mat[1]+y*mat[5]+z*mat[9],
             mat[14]+x*mat[2]+y*mat[6]+z*mat[10]);
       };
       const line=[sample(-.034),sample(.037),sample(.022,-.087),sample(.037),sample(.022,.087)];
       rule(line,'#0b2d46be',3.77);
       rule(line,dy>0?'#9fffea':'#ffcc68',1.52);
       ring(line[0],2.7,'#fff8da',true);
    }
 }
 function drawCardInk(a,glass){
    if(!glass&&!a.ghost&&!dirty)return;
    const scale=Math.min(2,devicePixelRatio||1);
    if(width!==innerWidth||height!==innerHeight||dpr!==scale){
       width=innerWidth;height=innerHeight;dpr=scale;
       cv.width=Math.round(width*dpr);cv.height=Math.round(height*dpr);
       g.setTransform(dpr,0,0,dpr,0,0);
    }
    g.clearRect(0,0,width,height);
    dirty=!!(glass||a.ghost);
    if(!dirty)return;
    g.lineJoin=g.lineCap='round';
    if(glass){
       if(a.index===0)feathers();
       else if(a.index===1)lift(CALM?0:a.tick*STEP);
       else if(a.index===3)threads();
       else if(a.act.id==='swallow')tips();
       else if(a.act.id==='hill')seals();
       else waves();
    }
    echo(a);
 }
 return drawCardInk;
})();
