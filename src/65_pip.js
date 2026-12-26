/* Pip. At an arm's length you can see the tucked flight feathers, the
   two sides of a paper cap, the wax-red bib and the brass eyes. The feet
   are the local origin so a hand, a post and a moving bag can all be seats. */
function littleSwift(){
 const root=new THREE.Group(),chest=new THREE.Group(),head=new THREE.Group();
 root.add(chest);chest.add(head);scene.add(root);root.visible=false;
 const back=0x193c55,dark=0x142138,blue=0x28677b,sky=0x5dc5ba,cream=0xffefd0,
       paper=0xfff9df,gold=0xffb62b,ochre=0xc2731e,red=0xd83621;
 const body=new Sheet(false).at(0,0,0),face=new Sheet(false).at(0,0,0);
 const wings=[];
 function skin(parts,owner){
    const mesh=model(parts,{crease:.266,extra:'glow+=c*.126;'},owner);
    mesh.castShadow=false;return mesh;
 }
 function pleat(s,profile,n=10){
    const pt=([x,y,w,h],i)=>[x,y+h*Math.cos(TAU*i/n),w*Math.sin(TAU*i/n)];
    for(let j=1;j<profile.length;j++){
       const a=profile[j-1],b=profile[j];
       for(let i=0;i<n;i++){
          const d=Math.min(i,n-1-i),shade=d<2?b[4]:d===2?b[5]:b[6];
          s.quad(pt(a,i),pt(b,i),pt(b,i+1),pt(a,i+1),shade);
       }
    }
 }
 pleat(body,[
    [-.197,.128,.006,.01],[-.085,.112,.061,.052,back,blue,cream],
    [-.012,.105,.082,.076,back,cream,cream],[.056,.102,.066,.067,back,paper,paper],
    [.104,.12,.042,.038,blue,red,cream],[.118,.132,.003,.003,blue,red,red]
 ]);
 pleat(face,[
    [-.089,.005,.004,.006],[-.053,.011,.06,.056,back,back,blue],
    [.013,.009,.078,.078,back,back,cream],[.062,0,.05,.054,blue,paper,cream],
    [.084,-.007,.005,.004,blue,cream,red]
 ],12);
 for(const s of [-1,1]){
    // Knit the collar into a narrow V below the beak.
    body.tri([.052,.145,.071*s],[.112,.147,.055*s],[.072,.059,0],red);
    body.tri([.063,.105,.065*s],[.104,.108,.047*s],[.073,.059,0],0xaa2219);
    body.plate([-.071,.132,.032*s],[-.312,.167,.114*s],[-.169,.104,.01*s],.005,back,dark);
    body.tri([-.165,.137,.051*s],[-.312,.168,.114*s],[-.265,.158,.081*s],cream);
    body.tri([-.092,.156,.026*s],[-.241,.149,.075*s],[-.157,.131,.069*s],blue);
    body.box(-.013,.032,s*.032,.011,.064,.012,ochre);
    body.box(.009,.007,s*.032,.064,.012,.011,ochre);
    body.tri([-.029,.009,s*.027],[.028,.009,s*.01],[.009,.019,s*.035],gold);
    face.tri([.044,.032,s*.044],[.087,-.009,0],[.15,-.022,0],gold);
    face.tri([.045,-.033,s*.042],[.15,-.022,0],[.044,.032,s*.044],ochre);
    face.tri([.15,-.022,0],[.044,.032,s*.044],[.056,.024,0],gold);
    // A broad crescent on each cheek and a pale stripe over each eye.
    face.tri([-.051,-.002,s*.062],[.03,-.009,s*.079],[.044,-.029,s*.06],cream);
    face.tri([-.025,.049,s*.058],[.04,.038,s*.061],[.018,.056,s*.056],sky);
    const eye=(z,r,y,col)=>{
       const pt=a=>[.026+r*Math.cos(a),y+r*Math.sin(a),s*z];
       for(let i=0;i<12;i++)face.tri(pt(i*TAU/12),pt((i+1)*TAU/12),[.026,y,s*(z+.0012)],col);
    };
    eye(.074,.021,.013,gold);eye(.076,.0163,.013,0x071b2c);eye(.078,.005,.02,paper);
    face.tri([-.044,.067,0],[-.124,.081,s*.035],[-.022,.041,s*.058],back);
    const leaf=new Sheet(false).at(0,0,0);
    const a=[.038,.008,0],b=[.046,.033,.147*s],c=[-.136,.014,.37*s],d=[-.092,-.008,.055*s];
    const elbow=[-.027,.007,.174*s],tip=[-.16,.019,.316*s];
    leaf.plate(a,b,c,.005,blue,back);
    leaf.plate(a,c,d,.006,back,dark);
    leaf.tri([.03,.028,.113*s],[.019,.034,.177*s],[-.046,.013,.163*s],sky);
    leaf.tri([.016,.034,.187*s],[-.026,.032,.232*s],[-.081,.015,.178*s],cream);
    leaf.tri(elbow,c,tip,back);
    leaf.tri([-.06,.019,.174*s],tip,[-.164,.014,.256*s],blue);
    leaf.tri(d,[-.144,.015,.208*s],elbow,dark);
    leaf.tri([-.054,.015,.112*s],[-.129,.018,.237*s],[-.071,.012,.189*s],gold);
    const wing=skin(leaf,chest);wing.position.set(.034,.136,.056*s);wings.push({wing,s});
 }
 skin(body,chest);skin(face,head);
 const right=new THREE.Vector3(),up=new THREE.Vector3(),front=new THREE.Vector3(),basis=new THREE.Matrix4();
 function pose(point,direction,normal,scale,beat,fold,look=0,lean=0){
    root.visible=true;root.position.copy(point);root.scale.setScalar(scale);
    front.copy(direction).normalize();
    right.crossVectors(front,normal).normalize();
    up.crossVectors(right,front);
    root.quaternion.setFromRotationMatrix(basis.makeBasis(front,up,right));
    chest.rotation.x=lean;chest.rotation.z=.044*Math.sin(beat*.51);
    head.position.set(.064,.163+.006*Math.cos(.38*beat),0);
    head.rotation.set(.148*look,.56*look,.078+.074*Math.sin(.651*beat));
    for(const {wing,s} of wings){
       const spread=lerp(.14+.898*Math.sin(beat),-.077,fold);
       wing.rotation.set(-s*spread,-s*(.06+1.194*fold),.057+.174*fold,'YXZ');
    }
 }
 return {root,pose};
}
let pipFriend=null;
function getPip(){return pipFriend||(pipFriend=littleSwift());}

function pipChirp(strength=1){
 if(!AC||muted||AC.state!=='running')return;
 tone(1830,2863,.094,.019*strength,'sine',0,.158);
 tone(2310,1667,.133,.015*strength,'sine',.088,.11);
 noise(.098,.014*strength,'bandpass',2144,3011,3.85,.02);
}
const pipPatrol=(()=>{
 const dest=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),dir=new THREE.Vector3(),seat=new THREE.Vector3();
 const pos=new THREE.Vector3(),old=new THREE.Vector3(),fwd=new THREE.Vector3(0,0,-1);
 const course={x:0,y:0,z:0};
 let perch=0,was=false,signal='',notice=0,rest=0,age=0;
 const light=gleam(0xffc55f,1.93,.59);light.visible=false;
 function visit(dt){
    const b=paperBird.flight;
    light.visible=false;
    if(!canBringPip()||!['photo','play'].includes(mode)||P.fade>.11||passage||
       isHeronZone()||trip.focus==='road'||!TK.root.visible||b){
       was=false;rest=perch=age=0;signal='';return;
    }
    const pet=getPip(),local=pipLetter(signal),glide=P.state==='glide',sailing=isSailing();
    const idle=!local&&P.state==='ground'&&P.speed<.24&&!P.burning&&!P.match&&!P.carry&&!P.tumble&&!P.stun;
    const now=clock;
    age+=dt;notice-=dt;
    rest=idle?rest+dt:0;
    if(local&&signal!==local.id&&notice<=0&&mode==='play'){
       notice=7;
       pipChirp(.77);
       if(!sayT&&!noteT)say('Pip has found a trail of ink.',2.25);
    }
    const target=idle&&(CALM||rest>1.93);
    const next=target?1:0;
    perch=was?damp(perch,next,target?4.1:9.3,dt):next;
    const sway=CALM?0:Math.sin(now*2.348)*.156+.076*Math.sin(now*4.68);
    const s=Math.sin(P.yaw),c=Math.cos(P.yaw);
    const reach=glide?2.92:sailing?1.96:1.267;
    const far=glide?1.92:sailing?1.74:1.04;
    if(local){
       if(signal!==local.id||age>=.081||!was){
          pipLead(local,course);age=0;
       }
       dest.set(course.x,Math.max(course.y-.041,waterAt(course.x,course.z)+.57),course.z);
       dest.y+=sway;
       dir.set(local.x-P.x,clamp(local.y-P.y,-.4,.4),local.z-P.z);
    }else{
       dest.set(P.x-c*reach-s*far,P.y+(glide?2.11:sailing?1.86:2.026)+sway,P.z+s*reach-c*far);
       dir.set(-s,.031,-c);
       if(!glide&&!sailing&&perch<.99){
          const dx=dest.x-P.x,dy=dest.y-P.y-1.31,dz=dest.z-P.z,d=Math.hypot(dx,dy,dz);
          const f=rayHit(P.x,P.y+1.31,P.z,dx/d,dy/d,dz/d,d+.45);
          if(f<d+.44){
             const k=sat((f-.43)/d);
             dest.set(P.x+dx*k,P.y+1.31+dy*k+(1-k)*.89,P.z+dz*k);
          }
       }
    }
    signal=local?.id||'';
    if(perch>.001){
       TK.j.bag.localToWorld(seat.set(-.166,.176,.105));
       dest.lerp(seat,perch);dest.y+=.4*Math.sin(Math.PI*perch);
       const glance=P.yaw-.83;
       dir.lerp(old.set(-Math.sin(glance),.053,-Math.cos(glance)),perch);
    }
    if(dir.lengthSq()<.0001)dir.set(-s,0,-c);
    dir.normalize();
    old.copy(pos);
    if(!was||pos.distanceToSquared(dest)>169){
       pos.copy(dest);fwd.copy(dir);
    }else{
       const blend=1-Math.exp(-dt*(glide||sailing?11.76:7.94));
       pos.lerp(dest,Math.max(blend,ss(.77,1,perch)));
       if(!glide&&!sailing&&perch<.99){
          const floor=Math.max(waterAt(pos.x,pos.z),groundAt(pos.x,pos.z));
          if(floor<dest.y+.64)pos.y=Math.max(pos.y,floor+.27);
       }
       old.subVectors(pos,old);
       if(old.lengthSq()>.00014&&perch<.7){
          old.y=clamp(old.y,-.075,.075);
          dir.lerp(old.normalize(),.72);
       }
       fwd.lerp(dir,1-Math.exp(-dt*7.91));
       if(Math.abs(fwd.x)+Math.abs(fwd.z)<.001)fwd.x=.014;
    }
    const roll=CALM?0:clamp((fwd.x*dir.z-fwd.z*dir.x)*1.53,-.59,.59);
    const beat=CALM?.753:now*(glide?7.5:14.62);
    const look=CALM?0:perch*(.67*Math.sin(now*2.633)+.25);
    pet.pose(pos,fwd,up,lerp(local?1.344:1.123,.973,perch),beat,perch,look,roll);
    if(local){
       light.visible=true;light.position.copy(pos);light.position.y+=.134;
       light.material.opacity=CALM?.41:.437+sway;
    }
    was=true;
 }
 return {visit,get letter(){return signal;},get seated(){return perch;}};
})();
