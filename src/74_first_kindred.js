/* Two schools of folded swallows race the courier to the first fork.
   The blue and red flights part before Tuck chooses a side. Nothing on
   the island or in the recording has to remember a bird. */
function kindredBird(blue){
 const s=new Sheet(false).at(0,0,0);
 const back=blue?0x112344:0x651727,base=blue?0x164885:0xc02714;
 const breast=blue?0x0ac9e3:0xff6713,lip=blue?0x9cffff:0xffcb49;
 const gold=0xffbf36,face=0xfff7d6;
 const beak=[0,.085,-.824],fore=[0,.217,-.41],nape=[0,.178,-.168];
 const rump=[0,.007,.49],under=[0,-.164,-.139];
 for(const d of [-1,1]){
    const point=(x,y,z)=>[d*x,y,z];
    const jaw=point(.138,.017,-.391),elbow=point(.183,0,.139);
    s.tri(beak,jaw,fore,gold).tri(fore,jaw,nape,back);
    s.tri(nape,jaw,elbow,breast).tri(elbow,nape,rump,base);
    s.tri(jaw,under,elbow,face).tri(under,elbow,rump,lip);
    s.tri(jaw,under,beak,back);
    const fork=point(.279,.113,1.116);
    s.tri(elbow,rump,fork,back).tri(rump,fork,[0,.022,.657],breast);
    // A long primary with an ivory bar and a serrated trailing edge.
    const shoulder=point(.139,.097,-.198),knuckle=point(.674,.141,-.156);
    const tip=point(1.438,.084,.394),fold=point(.748,.036,.196);
    const wrist=point(.913,.098,-.061);
    s.tri(shoulder,knuckle,elbow,lip).tri(elbow,knuckle,fold,breast);
    s.tri(knuckle,wrist,fold,face).tri(fold,wrist,tip,base);
    s.tri(fold,tip,point(.978,.107,.346),back);
    s.tri(elbow,fold,point(.727,.026,.453),base);
    s.tri(elbow,point(.553,.039,.326),point(.346,.031,.474),back);
 }
 return s;
}
const kindredSize=24;
function kindredFlight(root,side,count=kindredSize,sheet=kindredBird(side<0)){
 const geo=sheetGeo(sheet);
 const flap=new THREE.InstancedBufferAttribute(new Float32Array(count),1);
 geo.setAttribute('flap',flap);
 const mat=new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,
    vertexShader:`attribute float flap;
       varying vec3 ink;
       void main(){
          vec3 p=position;
          float wing=step(p.z,.5)*step(.18,abs(p.x));
          float a=flap*wing*(.94+.14*abs(p.x));
          float span=max(abs(p.x)-.18,0.);
          p.y+=span*sin(a);
          p.x+=sign(p.x)*span*(cos(a)-1.);
          ink=color*(.961-.266*sin(a));
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
       }`,
    fragmentShader:`varying vec3 ink;
       void main(){
          gl_FragColor=vec4(ink,1.);
          #include <colorspace_fragment>
       }`});
 const flock=new THREE.InstancedMesh(geo,mat,count);
 root.add(flock);flock.frustumCulled=false;
 flock.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 return {flock,flap,side};
}
function kindredBuild(parent){
 const root=branch(parent);
 return {root,wings:[-1,1].map(d=>kindredFlight(root,d)),lines:chaseInk(root,3,217),glow:chaseGlows(root,4,4)};
}

/* Each pair overtakes at a different distance from the observer.
   Measure that lead on the flight path, so a dive or a turn never
   dislocates the two lines from the actual centres of the hoops. */
function kindredPost(q,d,i,t=q.t){
 const u=i/(kindredSize-1),chief=i===0;
 const away=q.side&&q.side!==d;
 const h=hash2(89+d,i),v=hash2(71,i);
 const r=chief?0:.62+.44*v;
 const enter=ss(.417,1.736,t-q.opened-u*1.163);
 const mix=ss(1.4,3.867,t-q.opened);
 const column=ss(3.824,5.863,t);
 const fly=ss(6.58,7.63,t);
 const fan=ss(9.334,11.33,t);
 const twine=TAU*(.269*i+.176*t)+.844*d;
 // Enter across the wind rather than through the letter. Even a
 // late automatic opening leaves the nearest pair a full wing ahead.
 const s=t+(.13+.416*u+.148*r*h)*(.83+.17*enter)+.293*fly+.387*fan;
 const launch=ss(4.38,5.89,s),fork=ss(5.744,7.8,s);
 const narrow=1-.683*ss(4.571,5.69,s)*ss(6.345,5.719,s)-.668*ss(7.017,8.133,s)*ss(9.232,8.44,s);
 const sweep=(.89+.436*r)*Math.sin(t*2.361+i*.179);
 // Birds ahead of the split must never anticipate the pilot.
 const bend=ss(sparkParting+.09,10.41,t);
 const first=lerp(q.x+d*(3.735+6.683*(1-enter)+u*5.463),d*(2.931+u*.585),launch);
 const second=d*(5.979+1.084*column)+q.x*.038;
 const cross=lerp(lerp(first,second,fork),away?d*16.7:-7.146,bend);
 const warm=ss(6.094,7.233,t)*ss(8.97,8.181,t);
 const follow=warm*ss(.47,4.242,d*(q.x+.111*q.vx));
 const lean=follow*ss(8.635,7.18,t);
 // A perfect crossing sends the winning birds into a travelling roll.
 const roll=q.side===d&&q.marks[1]===2?ss(8.629+.597*u,9.814+.597*u,t):0;
 const turn=roll*TAU,arc=2.139*r*(1-u*.441);
 const x=cross+d*(Math.sin(turn)*arc+sweep+r*Math.sin(twine)*narrow*(1.57+.886*u)-lean*.516);
 const y=(1-Math.cos(turn))*arc+1.31+.83*Math.cos(2.932*t+.068*i)+narrow*r*Math.cos(twine)*(1.391+2.77*u)+
    2.737*ss(2,3.64,s)*ss(5.251,3.53,s)-.617*lean+fan*(5.877+u*8.614);
 const at=sparkPoint(sparkBasis(s,d),x,y,0);
 const fade=ss(.016,.584,enter)*ss(away?9.936:11.927,away?8.803:10.562,t);
 const size=(chief?1.021+.216*follow:.446+.396*h)*fade*(.741+.259*mix);
 return {...at,size,follow,flap:.181+.849*Math.sin(s*11.47+h*3+.116*i),bank:d*(turn+.581*Math.cos(t*1.81+.229*i)+.25*fork-.34*fly)};
}
function kindredPose(v,q,b){
 const {flock,flap,side:d}=b;
 const t=q.t;
 for(let i=0;i<kindredSize;i++){
    const p=kindredPost(q,d,i),front=kindredPost(q,d,i,t+.053);
    const x=front.x-p.x,z=front.z-p.z;
    const yaw=Math.atan2(-x,-z),pitch=Math.atan2(front.y-p.y,Math.hypot(x,z));
    const r=Q4.setFromEuler(E3.set(pitch,yaw,p.bank,'YXZ'));
    const scale=Math.max(p.size,.00001);
    setInst(flock,i,p.x,p.y,p.z,r,scale);
    flap.setX(i,p.flap);
    if(i||p.size<.002)continue;
    const shade=d<0?0x17467c:0xb42814,col=d<0?0x65ffff:0xffc023;
    v.glow.dot(p.x,p.y,p.z,4.6*scale,col,.33+.421*p.follow);
    let a=p,last=scale;
    for(let j=1;j<=25;j++){
       const u=j/25,k=scale*(1-u)**1.13;
       const c=kindredPost(q,d,i,t-u*.226);
       if(c.size<.002)break;
       v.lines.line(a.x,a.y,a.z,c.x,c.y,c.z,last*.112,k*.112,shade,.45*(1-u));
       v.lines.line(a.x,a.y,a.z,c.x,c.y,c.z,last*.069,k*.069,col,.88*(1-u));
       v.lines.line(a.x,a.y,a.z,c.x,c.y,c.z,last*.032,k*.032,0xfffce6,.921*(1-u));
       last=k;a=c;
    }
 }
 flock.instanceMatrix.needsUpdate=flap.needsUpdate=true;
}
function kindredDraw(q,a){
 if(a.kindred)a.kindred.root.visible=false;
 if(CALM||!q.open||q.t-q.opened<.41||q.t>11.93)return;
 const v=a.kindred??=kindredBuild(a.root);
 v.root.visible=true;
 v.lines.clear();v.glow.clear();
 for(const wing of v.wings)kindredPose(v,q,wing);
 v.lines.finish();v.glow.finish();
}
