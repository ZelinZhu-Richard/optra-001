/* A little brass book below the lamp. Its bookmark is the lift.
   The miniature uses Edda's cut sheets, including her blinking eyes. */
let roofBookmark=null;
function roofBrass(){
 const root=branch(scene),s=new Sheet(false).at(0,0,0);
 const gold=0xffbe2e,bright=0xffef98,navy=0x071c47;
 s.ring(36,2.276,-.313,2.23,.01,navy,roofMint)
    .ring(36,2.23,.013,2.149,.049,gold,bright)
    .ring(36,2.15,.048,1.902,.051,roofRed)
    .ring(36,1.903,.052,1.842,.053,gold)
    .disc(36,1.843,.05,navy);
 for(let i=0;i<24;i++){
    s.at(0,0,0,i*TAU/24);
    s.tri([-.116,.062,1.963],[.116,.062,1.963],[0,.064,2.117],i%3?gold:bright);
 }
 s.m=null;
 const cover=d=>{
    const a=(x,z,y=.077)=>[d*x,y,z];
    s.quad(a(0,1.08),a(1.319,.903),a(1.319,-.948),a(0,-1.107),roofMint);
    s.quad(a(0,.98,.084),a(1.22,.84,.084),a(1.22,-.885,.084),a(0,-1.013,.084),0xfff0be);
    for(let i=0;i<6;i++){
       const z=-.638+i*.217;
       s.box(d*.647,.09,z,.781+(i%3)*.059,.009,.058,i?navy:roofRed);
    }
 };
 for(const d of [-1,1])cover(d);
 s.box(0,.102,.16,.151,.013,2.36,roofRed);
 s.tri([-.079,.115,1.587],[0,.115,1.32],[.079,.115,1.587],gold);
 const coin=model(s,{crease:.068,extra:'glow+=c*.236;'},root);coin.castShadow=false;
 const whale=branch(root),flap=bindEdda(whale);
 return {root,whale,flap,lines:chaseInk(root,8,264),glow:chaseGlows(root,7,30)};
}
function roofMark(){
 const mount=onRoofs()&&passage.from==='lamp'&&passage.tick<roofMount;
 const free=!passage&&roofLight()&&(mode==='play'||mode==='photo'||mode==='end'||mode==='pause');
 if(!mount&&!free||horiz(P,roofLamp)>69){
    if(roofBookmark)roofBookmark.root.visible=false;
    return;
 }
 const point=roofMoor('lamp'),d=horiz(P,point);
 const v=roofBookmark??=roofBrass();
 const {root,whale,lines,glow}=v,t=CALM?0:clock;
 const angle=roofFace('lamp',point);
 root.visible=true;
 root.position.set(point.x,point.y+.036,point.z);
 root.rotation.set(.016,angle+Math.PI,.012,'YXZ');
 root.scale.setScalar(ss(69,53,d));
 const k=mount?ss(.132,0,passage.tick/roofMount):1;
 const near=ss(5.66,1.37,d),u=.716*t;
 whale.position.set(.337*Math.sin(u),2.684+.135*Math.sin(t*2.07),-near*1.665);
 whale.rotation.set(.077*Math.cos(u),1.261+.47*Math.sin(u),.109*Math.cos(2*u),'YXZ');
 whale.scale.setScalar(.0357*(1-.48*near)*k);
 v.flap(t);
 lines.clear();glow.clear();
 if(k>.01){
    // A forked silk bookmark winding up out of the binding.
    let prev;
    for(let i=0;i<=42;i++){
       const f=i/42,h=whale.position.y-.268;
       const r=.173+.386*Math.sin(Math.PI*f);
       const x=r*Math.sin(f*6.3+u)+f*whale.position.x;
       const y=.143+f*h,z=f*whale.position.z+r*Math.cos(f*6.3+u);
       if(prev){
          const a=k*(1-.893*near);
          lines.line(...prev,x,y,z,.162,.162,roofRed,a);
          lines.line(...prev,x,y,z,.121,.121,0xffbb0b,a);
          lines.line(...prev,x,y,z,.04,.04,0xfff5c6,a);
       }
       prev=[x,y,z];
    }
    for(let j=0;j<22;j++){
       const f=(j/22+t*.27)%1,a=j*2.387+f*3.46;
       const r=2.1-.557*f,b=k*Math.sin(f*Math.PI);
       const x=r*Math.cos(a),z=r*Math.sin(a),y=.2+f*1.91;
       lines.star(x,y,z,.174*b,.057*b,0xffed74,b,a);
       glow.dot(x,y,z,.919,roofGold,b*.78);
    }
    glow.dot(whale.position.x,whale.position.y-.23,whale.position.z,4.3,0xffbf3e,.53*k);
 }
 lines.finish();glow.finish();
}
