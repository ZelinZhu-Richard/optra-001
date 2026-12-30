/* A Match for the Sky. Each folded vane has the same shaft and tip as
   the swallow it becomes. The wing is attached to the actual shoulder.
   When the glider takes the weight, the birds leave in shoulder order. */
const matchVanes=[
 // root across/up, tip across/up, width, depth layer
 [.31,.032,1.07,-.608,.352,0],[.36,.133,1.438,-.587,.427,0],
 [.49,.224,1.876,-.481,.481,0],[.61,.326,2.357,-.218,.564,0],
 [.772,.476,2.852,.119,.591,0],[.86,.53,3.243,.579,.603,0],
 [1.01,.646,3.508,1.076,.617,0],[1.114,.74,3.616,1.647,.628,0],
 [1.02,.742,3.537,2.155,.591,0],[.94,.692,3.182,2.635,.532,0],
 [.19,.044,.952,-.312,.412,1],[.26,.25,1.487,-.099,.515,1],
 [.44,.378,1.985,.227,.567,1],[.49,.469,2.385,.622,.599,1],
 [.661,.572,2.531,1.081,.537,1],[.657,.616,2.472,1.48,.483,1],
 [.755,.641,2.111,1.789,.457,1],
 [.14,.097,1.138,.24,.386,2],[.22,.13,1.566,.633,.564,2],
 [.224,.132,1.699,1.117,.463,2],[.334,.174,1.486,1.474,.348,2]
];
function matchVanePaper(i){
 const s=new Sheet(false).at(0,0,0);
 const [foot,shade,ink,tip,bar]=[
    [0xff5c17,0xea4414,0xffae24,0xffed91,0xfff9e3],
    [0xb02211,0xc6261a,0xf34f14,0xff9227,0xffdc5e],
    [0xff8b17,0xeb490f,0xffbd24,0xfffaad,0xffffe8]
 ][i];
 // A stepped edge, a raised fold down the middle and a pale chevron
 // across the distal part of each feather. Both faces are real paper.
 const root=[0,0,.038],mid=[.424,0,.172],ridge=[.681,0,.161],crest=[.743,0,.15],end=[1,0,.061];
 for(const d of [-1,1]){
    const hip=[.32,d*.467,.028],back=[.517,d*.496,.036];
    const edge=[.662,d*.417,.016],lip=[.749,d*.306,.016];
    const nick=[.711,d*.249,.032],pennant=[.823,d*.272,.039];
    s.tri(root,hip,mid,d>0?foot:shade).tri(hip,back,mid,d>0?ink:foot)
     .tri(back,ridge,mid,d>0?ink:shade).tri(back,edge,ridge,d>0?tip:ink)
     .tri(edge,lip,ridge,bar).tri(ridge,lip,crest,bar)
     .tri(crest,lip,nick,ink).tri(crest,nick,pennant,d>0?tip:foot)
     .tri(pennant,end,crest,d>0?bar:tip);
 }
 return s;
}
function matchWingArt(){
 const root=branch(scene),n=matchVanes.length*2;
 const material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false});
 const layers=[0,1,2].map(i=>{
    const max=2*matchVanes.filter(a=>a[5]===i).length;
    const mesh=new THREE.InstancedMesh(sheetGeo(matchVanePaper(i)),material,max);
    mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    root.add(mesh);return mesh;
 });
 const flock=kindredFlight(root,1,n,otherPaper(2));
 return {root,layers,flock,stroke:chaseInk(root,13,458),halos:chaseGlows(root,14,94)};
}

function matchWingShape(vane,d,aspect,grow,jump,sail){
 const [a,b,x,y,w,layer]=vane;
 const phone=ss(1.13,.414,aspect);
 const slim=(1-.437*phone)*clamp((aspect-.073)/.39,.604,1);
 const field=.877+.123*ss(.48,1.251,aspect);
 // The wrist opens before the outer primaries. A downstroke follows
 // the jump. Pitching back makes room for the spars as the letter opens.
 const u=ss(.013+.109*x,.764+.062*x,grow);
 const drive=ss(.056,.496,jump-.039*x);
 const angle=(1-u)*.699+.107*Math.sin(Math.PI*ss(0,.268,jump))-.572*drive;
 const c=Math.cos(angle),s=Math.sin(angle);
 const lay=ss(.008+.01*x,.151+.02*x,sail);
 const joint=(x,y,z)=>{
    const span=x-.205;
    return crewV(d*(.205+slim*(c*span-s*y)),
       field*(s*span+c*y)-.512*lay,
       z-.088*x*x-.52*phone*x-.074*layer-.37*drive*span-.271*lay);
 };
 const root=joint(a,b,layer*.197+.026*x);
 const tip=joint(x,y,.143*layer+.131*Math.sin(2.29*x+.204)+.122*y);
 return {root,tip,layer,k:u,width:w*(1-.239*phone)};
}
function matchFlightPath(vane,d,i,aspect,grow,jump,sail){
 const m=matchWingShape(vane,d,aspect,grow,jump,sail);
 const f=hash2(118+i,d+21),z=hash2(620-i,47+d);
 const u=ss(.011+i*.008,.416+i*.008,sail);
 // A whole row peels off at the same speed. Giving each tip its
 // own departure speed lets the outside birds run through the coverts.
 const t=Math.max(0,sail-.008-vane[5]*.064);
 const retreat=ss(1.885+.37*f,1.063+.161*z,t);
 const detach=ss(.05,.89,u);
 const release=ss(.14,.716,u);
 const tip=m.tip;
 const band=vane[5],rank=(i-[0,10,17][band]+.5)/[10,7,4][band];
 const dir=band*1.411+rank*2.19+t*1.096;
 const flight=crewV(
    d*(4.532+(2-band)*1.776+2.97*Math.sin(2.93*rank-.658)+1.218*Math.sin(dir)),
    1.024+10.84*rank+.693*Math.cos(dir)+.21*z,
    -4.156-(2-band)*2.979-4.606*rank-0.16*f
 );
 const carry=ss(.286,1.794,t);
 flight.x+=d*carry*(3.414*Math.sin(dir+1.218)+1.41*f-.58);
 flight.y+=(2.13+3.375*rank)*carry;flight.z-=carry*(16.412+4.661*rank+1.016*f);
 const p=tip.clone().lerp(flight,ss(.072,1.117,t));
 p.z-=.64*u;p.y+=.511*u+.617*Math.sin(u*Math.PI);
 const yaw=-d*lerp(1.224,.087+Math.cos(dir)*.45,ss(.036,1.19,t));
 const flap=.881*Math.sin(t*(11.6+3.918*z)-.723+i*.655);
 const scale=ss(.02,.414,u)*retreat*lerp(.022,.24+.095*z,ss(.164,1.16,t));
 return {...m,p,yaw,flap,scale,pitch:lerp(.642,.189,ss(.38,1.263,t)),roll:.544*d*Math.sin(dir),
    shaft:lerp(0,.988,detach),paper:1-release,glow:Math.sin(Math.PI*u)};
}

function matchStamp(v,m,i){
 const {root,tip,p,layer,shaft,paper,glow,flap,pitch,yaw,roll,scale}=m;
 const a=v.stroke,h=v.halos;
 // Feather roots sit behind the shoulder. Skinny edges taper before a
 // player can walk the camera into the paper or round to a side view.
 const edge=ss(.381,1.681,Math.abs(a.eye.z));
 const k=m.k*edge;
 if(k*paper>.003){
    const base=root.clone().lerp(tip,shaft);
    const along=tip.clone().sub(base).multiplyScalar(k);
    const span=crewV(-along.y,along.x,0).normalize();
    const depth=crewV().crossVectors(along,span).normalize();
    const size=m.width*k*paper;
    const mesh=v.layers[layer];
    M4.makeBasis(along,span.multiplyScalar(size),depth.multiplyScalar(size)).setPosition(base);
    mesh.setMatrixAt(mesh.count++,M4);
    const end=along.add(base);
    const light=ss(.219,.878,k)*(.5+.494*glow);
    h.dot(...end,1.526*size,layer===0?0xffbe24:0xff6621,light);
    if(i%3===1||glow>.231)a.star(...end,.044*size,.467*size,0xffffc9,light,4.101*i+glow);
 }
 const visibility=ss(1.122,2.853,a.eye.distanceTo(p));
 if(glow>0){
    h.dot(...p,1.043,0xffb81e,glow*.582*visibility);
    a.line(...tip,...p,.017,.012,0xffee90,glow*.68*visibility);
 }
 const radius=scale*visibility;
 if(radius>.0001){
    const {flock,flap:beat}=v.flock,j=flock.count++;
    Q4.setFromEuler(E3.set(pitch,yaw,roll,'YXZ'));
    setInst(flock,j,p.x,p.y,p.z,Q4,radius);
    beat.setX(j,flap);
    if(i%3!==1){
       const b=crewV(0,.023,3.016*radius).applyQuaternion(Q4).add(p);
       a.line(...p,...b,.073*radius,.005,0xffd554,.858,0);
    }
 }
}

function matchWingFrame(v,pose,aspect,at,yaw){
 const {grow,jump,sail}=pose;
 v.root.visible=true;
 v.root.position.copy(at);v.root.rotation.y=yaw;v.root.updateMatrixWorld(true);
 for(const l of v.layers)l.count=0;
 const {flock,flap}=v.flock;flock.count=0;
 v.stroke.clear();v.halos.clear();
 for(let i=0;i<matchVanes.length;i++){
    const vane=matchVanes[i];
    for(const d of [-1,1])matchStamp(v,matchFlightPath(vane,d,i,aspect,grow,jump,sail),i);
 }
 for(const l of v.layers){
    l.visible=!!l.count;
    if(l.count)l.instanceMatrix.needsUpdate=true;
 }
 flock.visible=!!flock.count;
 if(flock.count)flock.instanceMatrix.needsUpdate=flap.needsUpdate=true;
 v.stroke.finish();v.halos.finish();
}

let matchWings=null,matchFan=null;
function matchLight(v,source){
 if(v.site!==GRATE||source!=='case'||mode!=='play'||CALM||!firstUpdraft())return;
 matchWings={book:journal,at:clock,leap:null,open:null,release:null};
}
function matchFanTime(a,t,p,held){
 if(p.state==='ground'&&a.leap!==null){
    a.leap=a.open=null;
    a.release=a.at;
 }
 if(held)a.grasp=t;
 else if(a.release===null)a.release=a.grasp??a.at;
 if(a.leap===null&&p.state==='air'&&p.vy>.1)a.leap=t-Math.min(.127,p.airT);
 if(a.open===null&&p.state==='glide'){
    a.open=t-Math.min(.127,p.airT);
    if(a.leap===null)a.leap=a.open-.186;
 }
 const jump=a.leap===null?-.192:t-a.leap;
 const charge=a.leap??t,stop=Math.min(a.release??charge,charge);
 const hold=sat((stop-a.at-.087)/.607)*ss(.364,0,charge-stop);
 // Leave a whole stroke for the fastest possible manual double tap.
 // Fold from the wrist once, even if the second tap came in the buffer.
 const sail=a.open===null?0:Math.max(0,Math.min(t-a.open,jump-.285));
 const spread=lerp(hold,1,sat(jump/.366));
 return {grow:spread*(a.open!==null?1:ss(1.078,.723,jump)),jump,sail};
}
function matchWingDraw(){
 if(matchFan)matchFan.root.visible=false;
 const a=matchWings;
 if(!a)return;
 if(journal!==a.book||CALM||!currents[0].heat||clock<a.at-.001||
    mode==='title'||P.fade||P.burning||!isAdventure()||trip.trial>=0||trip.sling||
    a.open===null&&horiz(P,GRATE)>9||
    a.open!==null&&(clock-a.open>2.434||P.state!=='glide')){
    matchWings=null;return;
 }
 if(mode!=='play'&&mode!=='photo')return;
 const pose=matchFanTime(a,clock,P,!!matchHand);
 if(pose.grow<.041||!TK.root.visible)return;
 const origin=TK.body.localToWorld(crewV(0,.434,-.167));
 const v=matchFan||(matchFan=matchWingArt());
 matchWingFrame(v,pose,camera.aspect,origin,P.yaw);
}
