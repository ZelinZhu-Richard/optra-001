/* Marble swims in long waves along a three-dimensional spline. The
   fins are folded fans, the scales are short plates laid over each other.
   Position.z measures distance from the lips, in physical metres. */
const marbleProfile=[
 [0,2.631,1.95,-2.43],[1.83,5.69,4.55,-1.748],[6,8.62,7.42,-.723],
 [12,9.66,9.89,.12],[19,10.12,11.82,.1],[26,10.36,12.38,0],
 [34,9.644,12.17,0],[41,8.732,11.16,.164],[48,7.082,9.676,.32],
 [55,5.29,7.557,.366],[61,3.591,5.081,.206],[68,2.62,3.699,0],
 [74,2.111,3.13,-.24],[78,1.83,3.423,-.163]
];
const carpShell=0xfff1cc,carpGold=pearlPaint(0xffb32e,.612);
const carpBlood=0xd63319,carpRose=0xff5730,carpInk=0x123154;
const carpGleam=pearlPaint(0xffefa6,.86),carpSky=pearlPaint(0x368baf,.495);
function carpRibs(s,a,extra=0){
 const v=marbleProfile;
 let j=1;
 while(j<v.length-1&&v[j][0]<s)j++;
 const q=v[j-1],r=v[j];
 const f=sat((s-q[0])/(r[0]-q[0]));
 const x=lerp(q[1],r[1],f),y=lerp(q[2],r[2],f);
 const h=lerp(q[3],r[3],f);
 return [(x+extra)*Math.sin(a),h+(y+extra)*Math.cos(a),s];
}
function carpPatch(z,a){
 const around=Math.abs(a);
 if(around>2.016)return z<20?0xffd387:0xffe5bf;
 if(z<14)return .23*z+5*around<5.39?carpRose:carpShell;
 const w=z*.241+Math.sin(a*3.892)*1.651;
 const n=Math.sin(w)+.522*Math.sin(z*.151+a*3.33)+.198*Math.sin(w*2.93);
 if(n>.66)return n>1.08?carpBlood:carpRose;
 if(n<-.942)return n<-1.385?carpInk:0x1c5370;
 return around<.41?0xffcd61:carpShell;
}
function carpetScale(s){
 const n=20,st=TAU/n;
 for(let j=1;j<marbleProfile.length;j++){
    const z=marbleProfile[j-1][0],t=marbleProfile[j][0];
    for(let i=-n/2;i<n/2;i++){
       const a=i*st,b=a+st;
       const paint=carpPatch((z+t)*.5,a+.5*st);
       s.quad(carpRibs(z,a),carpRibs(z,b),carpRibs(t,b),carpRibs(t,a),paint);
    }
 }
 // Along the flank the gold edges catch a travelling shaft of light.
 for(let j=0;j<14;j++){
    const z=16+j*3.88;
    for(let i=-6;i<=6;i++){
       const a=i*st+(j%2?.157:0);
       const p=carpRibs(z,a,.145),l=carpRibs(z+2,a-.172,.17),r=carpRibs(z+2,a+.172,.17);
       const k=carpRibs(z+5.32,a,.33),m=carpRibs(z+4.84,a,.339);
       const paint=carpPatch(z,a);
       s.quad(p,l,m,r,paint);
       const band=i%3===0||j%3===0?carpGold:0xeea75a;
       s.tri(l,k,m,band).tri(m,k,r,band);
    }
 }
 for(let j=0;j<18;j++){
    const a=j*TAU/18,b=(j+1)*TAU/18;
    const lip=r=>[2.863*Math.sin(r),-2.416+1.472*Math.cos(r),-.392];
    s.tri([0,-2.412,.712],lip(a),lip(b),carpInk);
    s.quad(lip(a),lip(b),carpRibs(.713,b,.238),carpRibs(.713,a,.238),j<6||j>=12?carpGold:carpRose);
 }
 for(const d of [-1,1]){
    const socket=carpRibs(8,d*1.311,-.035);
    const eye=(x,y,z=0)=>[socket[0]+d*(x*.382+z),socket[1]+y,socket[2]+x];
    for(let j=0;j<24;j++){
       const point=(k,r,h)=>eye(Math.cos(k*TAU/24)*r,Math.sin(k*TAU/24)*r,h);
       const ring=(u,v,w,g,fill)=>s.quad(point(j,u,w),point(j,v,g),point(j+1,v,g),point(j+1,u,w),fill);
       ring(2.29,2.06,.271,.51,carpInk);
       ring(2.065,1.662,.517,.791,carpGold);
       ring(1.666,1.186,.8,.973,carpSky);
       s.tri(eye(0,0,1.313),point(j,1.2,.971),point(j+1,1.2,.971),carpInk);
    }
    s.tri(eye(-.905,.748,1.44),eye(-.16,.903,1.44),eye(-.652,.054,1.413),carpGleam);
    for(let i=0;i<13;i++){
       const gill=(v,q)=>carpRibs(12.78+2.12*Math.sin(v*.271)+q,d*(.48+.156*v),.19);
       s.quad(gill(i,0),gill(i,.705),gill(i+1,.705),gill(i+1,0),i<6?carpGold:carpInk);
    }
    // Two whiskers fold under the chin and along the gill.
    const edge=(u,h)=>[d*(3.38+13.7*Math.sqrt(u)),-3.29-5.5*Math.sin(u*3.71)+h,24*u];
    for(let j=0;j<15;j++){
       const a=j/15,b=(j+1)/15;
       s.quad(edge(a,0),edge(a,.38-.27*a),edge(b,.38-.27*b),edge(b,0),carpGleam);
    }
 }
}

function marbleFins(g){
 // Fold each fan along the rays. Only ribs span the whole membrane.
 const fan=(n,base,tip,warm=false)=>{
    const point=(j,q)=>{
       const t=j/n,b=base(t),p=tip(t);
       const u=q+(j%2?.031:0)*Math.sin(Math.PI*q);
       return [lerp(b[0],p[0],u),lerp(b[1],p[1],u)+.768*(j%2)*u,lerp(b[2],p[2],u)];
    };
    for(let j=0;j<n;j++){
       const band=(a,b,ink)=>g.quad(point(j,a),point(j+1,a),point(j+1,b),point(j,b),ink);
       band(0,.325,j%2?carpRose:carpBlood);
       band(.325,.801,j%2?carpShell:warm?0xffdc6a:0x82c5d6);
       band(.801,.875,j%2?carpRose:carpBlood);
       band(.875,.947,j%2?carpInk:carpSky);
       band(.947,1,carpGleam);
    }
 };
 for(const e of [-1,1]){
    fan(14,t=>[e*(9.77-.22*t),-1.34-5.57*t,16.7+7.61*t],
        t=>[e*(34.63-15.11*t),2.78-14.8*t,37.03+17.34*Math.sin(t*1.748)]);
    fan(10,t=>[e*(7.56-1.78*t),-4.21-2.7*t,44.94+3.64*t],
        t=>[e*(18.78-10.811*t),-7.78-9.149*t,63.01+6.04*Math.sin(t*2)],true);
    fan(12,t=>[1.686*Math.sin(t*Math.PI),e*(2.01+.44*t),73.33+4.12*t],
        t=>[(1.3+t)*Math.sin(t*3.34),e*(2.26+16.15*t),89.98+20.69*t*t],true);
 }
 fan(16,t=>carpRibs(21+38*t,0,-.13),t=>[1.452*Math.sin(4*t),23.7-14.4*t,35.67+34*t],true);
}
function marbleLive(stage){
 const body=new Sheet(false);
 carpetScale(body);marbleFins(body);
 const joint=Array.from({length:finJoints},()=>new THREE.Matrix4());
 const mat=endlessMat(stage,{flat:true,
    detail:`uniform mat4 goldfish[${finJoints}];`,
    motion:`
       float z=clamp(position.z/${finSpacing.toFixed(2)},0.,${(finJoints-1.001).toFixed(3)});
       int i=int(floor(z));
       mat4 bone=goldfish[i]*(1.-fract(z))+goldfish[i+1]*fract(z);
       float ray=sign(position.x)*max(0.,abs(position.x)-10.);
       local.y+=.33*abs(ray)*sin(fNow*2.24-position.z*.106-.057*abs(ray));
       local.z=position.z<0.?position.z:0.;
       local=bone*local;
    `,
    colour:`vCard=position;vFace=bone[1].xyz;vWest=bone[0].xyz;`,
    effect:`
       float sheen=pow(max(0.,1.-abs(dot(dir,norm))),3.);
       vec3 brush=mix(col,vec3(1.,.334,.089)*(.88+.33*slope),step(vPaint.b*.4+.347,vPaint.r-vPaint.g));
       col=mix(col,brush,.45);
       col+=vec3(.326,.422,.366)*sheen;
       col+=vec3(.046,.046,.075)*vPaint.rgb;
       vec3 gold=mix(vec3(1.,.561,.108),vec3(1.21,1.05,.631),vPaint.g);
       col=mix(col,gold*(.884+.43*sheen),fReply*clamp(1.2*vPaint.r,.04,.82));
    `
 });
 mat.uniforms={...stage.u,goldfish:{value:joint}};
 const mesh=turnMesh(stage,body,mat);
 const bones=[];
 const right=new THREE.Vector3(),up=new THREE.Vector3(),tail=new THREE.Vector3(),p=new THREE.Vector3();
 function swim(q,t,angle){
    const pool=stage.u.fPool.value;
    pool.w=0;
    const flight=q.both===6&&angle.reply>0;
    mesh.visible=(flight||q.s>1287&&q.s<2565)&&(angle.paper??1)===1;
    if(!mesh.visible)return;
    const scale=flight?replySize(angle.reply):1;
    if(flight)replySpine(angle.reply,bones);
    else marbleSpine(q.s,t,bones);
    // Measure the moving intersection with the ocean on the reverse.
    // During the breach the tail is still out of sight below the surface.
    if(!flight&&(q.s<1490||q.s>2440)){
       const aft=q.s>2440;
       const f=sat(aft?(q.s-2486)/68:(q.s-1320)/99);
       const bright=ss(0,.22,f)*(1-ss(.71,1,f));
       let j=0;
       for(let k=1;k<finJoints;k++){
          if(Math.abs(bones[k].hLocal-TURN_SKIN)<Math.abs(bones[j].hLocal-TURN_SKIN))j=k;
       }
       const a=bones[j];
       pool.set(a.xLocal,ribbonS(a.s),f,bright);
    }
    for(let i=0;i<bones.length;i++){
       const a=bones[Math.max(0,i-1)],b=bones[Math.min(i+1,bones.length-1)];
       tail.subVectors(b,a).normalize();
       right.crossVectors(up.copy(bones[i].sky),tail).normalize();
       up.crossVectors(tail,right).normalize();
       joint[i].makeBasis(right.multiplyScalar(scale),up.multiplyScalar(scale),tail.multiplyScalar(scale))
          .setPosition(p.copy(bones[i]));
    }
 }
 return {swim,mesh,bones};
}
