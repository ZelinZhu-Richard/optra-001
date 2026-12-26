/* The same bobbin that lifts lost passengers catches the courier's
   wrist. Transfer to the moving letter as it opens. Parametrizing
   the embroidery by distance keeps the stitches evenly spaced while
   it pays out, even on a resumed journey. */
function vermTassel(parent){
 const root=new THREE.Group(),hand=new THREE.Vector3(),leaf=new THREE.Vector3();
 const ink=chaseInk(root,25,768),sparks=chaseGlows(root,26,220);
 const end={},next={},prev={},mark={};
 parent.add(root);
 let time,x,y,z,dx,dy,dz,rx,rz,arc,span,form;
 function sample(s,out){
    const b=Math.sin(Math.PI*s),run=span*s;
    const wave=1.437*b*Math.sin(.185*run+time*3.81)*form;
    out.x=x+dx*s+rx*wave;
    out.z=z+dz*s+rz*wave;
    out.y=y+dy*s+b*(arc+.391*Math.cos(.372*run-time*4.57)*form);
    return out;
 }
 function stitch(p,q,w,h,c,a){
    ink.line(p.x,p.y,p.z,q.x,q.y,q.z,w,h,c,a);
 }
 return (bed,a)=>{
    root.visible=!!a&&a.tick<771;
    if(!root.visible)return;
    time=a.tick*STEP;
    ink.clear();sparks.clear();
    const blue=0x33d6d6,cream=0xfff6ab,red=0xea2414,gold=0xffac18;
    const hook=ss(0,42,a.tick),loose=ss(687,770,a.tick);
    const start=1-hook*(1-loose);
    TK.j.eR.localToWorld(hand.set(0,-.262,0));
    if(letter.open>.01){
       letter.grp.localToWorld(leaf.set(.712,.149,.09));
       hand.lerp(leaf,ss(.096,.994,letter.open));
    }
    x=hand.x;y=hand.y;z=hand.z;
    lineSpot(bed,4.71,4.966,.38,end);
    dx=end.x-x;dy=end.y-y;dz=end.z-z;
    span=Math.hypot(dx,dy,dz);
    const length=Math.max(.01,Math.hypot(dx,dz));
    rx=dz/length;rz=-dx/length;
    arc=Math.min(8.81,span*.162);
    form=ss(0,39,span);
    const n=Math.max(24,Math.ceil(span*(1-start)*.98));
    sample(start,prev);
    const bloom=ss(0,28,a.tick)*(1-ss(719,769,a.tick))*(.25+.75*form);
    sparks.dot(prev.x,prev.y,prev.z,3.41,red,.81*bloom);
    sparks.dot(prev.x,prev.y,prev.z,1.382,cream,bloom);
    let prevW=0;
    for(let i=0;i<=n;i++){
       const s=lerp(start,1,i/n);
       const h=span*s,spin=h*.883-time*4.161;
       sample(s,next);
       const w=.058+.078*ss(1.34,11,h)+.026*Math.cos(spin);
       if(i){
          stitch(prev,next,prevW*1.32,w*1.32,gold,.93);
          stitch(prev,next,prevW,w,red,.98);
          stitch(prev,next,prevW*.236,w*.236,cream,.892);
       }
       if(!(i%3))sparks.dot(next.x,next.y,next.z,.75+w*10,gold,.203*bloom);
       Object.assign(prev,next);prevW=w;
    }
    // Brass tassels run toward the train. Each leaves twin tails that
    // twist in the air and shrink to the knot before touching the hook.
    const pitch=Math.max(1/17,2.41/Math.max(9,span));
    for(let i=0;i<17;i++){
       const s=((time*6.14+i)%17)*pitch;
       if(s<start||s>1)continue;
       sample(s,mark);
       const k=ss(start,start+.124,s)*ss(1,.863,s)*bloom;
       const size=Math.min(.36,.147+.006*span)*k;
       sparks.dot(mark.x,mark.y,mark.z,1.73+form*.798,cream,.531*k);
       for(const sign of [-1,1]){
          const t=time*5.27-i*1.763;
          const a=Math.sin(t)*size,b=Math.cos(t)*size;
          sample(Math.max(start,s-1.68/Math.max(span,.01)),next);
          next.x+=rx*a*sign;next.y+=b*sign;next.z+=rz*a*sign;
          stitch(mark,next,size*.37,0,sign>0?cream:blue,.914*k);
       }
    }
    ink.finish();sparks.finish();
 };
}
