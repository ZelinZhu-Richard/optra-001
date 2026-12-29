/* Read an extremum from the drawn paper, including a freed blue
   feather. A cast shadow and the translucent sprites have no bones.
   All heights are measured on the current, translated court. */
function groundInk(art,node,floor){
 art.y=Infinity;
 const visit=o=>{
    if(!o.visible)return;
    // The red silk and flare pools are transient transparent brushes.
    // Unused brush vertices can still belong to an earlier frame.
    if(o.isMesh&&!o.material.transparent){
       const m=o.matrixWorld.elements,p=o.geometry.attributes.position.array;
       const a=m[1],b=m[5],c=m[9],d=m[13]-floor;
       let low=art.y,point=-1;
       for(let i=0;i<p.length;i+=3){
          const y=a*p[i]+b*p[i+1]+c*p[i+2]+d;
          if(y<low){low=y;point=i;}
       }
       if(point>=0){
          const x=p[point],y=p[point+1],z=p[point+2];
          art.y=low;
          art.x=m[0]*x+m[4]*y+m[8]*z+m[12];
          art.z=m[2]*x+m[6]*y+m[10]*z+m[14];
       }
    }
    for(const child of o.children)visit(child);
 };
 visit(node);
 return art.y;
}
// Along the hip's local z axis the height of a turning point is
// constant + A cos(turn) + B sin(turn). Plant the corner of the
// black toe on the rising branch, with a second pass if it changes.
function groundFoot(hit,knee,hip,floor,s){
 let total=0;
 for(let n=0;n<2;n++){
    const h=groundInk(hit,knee,floor);
    if(!Number.isFinite(h)||Math.abs(h)<.00001||n&&h>0)break;
    const m=hip.matrixWorld.elements;
    const x=hit.x-m[12],y=h+floor-m[13],z=hit.z-m[14];
    const a=m[8],b=m[9],c=m[10],k=b*(a*x+b*y+c*z);
    const cosine=y-k,sine=s*(c*x-a*z);
    if(sine<=.004)break;
    const cos=(floor-m[13]-k)/Math.hypot(cosine,sine);
    const angle=Math.atan2(sine,cosine)-Math.acos(clamp(cos,-1,1));
    const turn=clamp(angle,-.458-total,.458-total);
    total+=turn;
    hip.rotation.z+=turn*s;
    hip.updateWorldMatrix(false,true);
 }
}
// Move both hinges together. Weight by penetration, so crossing
// the vertical on a powerful downstroke never flips the wrist.
function groundWings(h,point,floor){
 for(const {arm,wing,d} of h.feathers){
    for(let i=0;i<3;i++){
       const depth=.063-groundInk(point,arm,floor);
       if(depth<.0001)break;
       arm.rotation.z+=d*depth*.151;
       wing.rotation.z+=d*depth*.069;
       arm.updateWorldMatrix(false,true);
    }
 }
}
function groundClaws(h,point,floor,entry,freed){
 for(const {arm,elbow,s} of h.arms){
    for(let i=0;i<2;i++){
       const depth=.06-groundInk(point,arm,floor);
       if(depth<.0001)break;
       arm.rotation.z+=s*depth*.17;
       elbow.rotation.x+=depth*.2;
       arm.updateWorldMatrix(false,true);
    }
 }
 // Six legs alternate in tripods. The foot plants at the lowest
 // point of its angled black tip. Let the landing release in flight.
 const hold=ss(.536,.015,entry+freed);
 for(const {hip,knee,s} of h.legs){
    const rise=sat((hip.position.y-h.body.position.y)/.18);
    const contact=floor+.15*rise*rise;
    const old=groundInk(point,knee,contact);
    groundFoot(point,knee,hip,contact+Math.max(0,old)*(1-hold),s);
 }
}
function groundVertebrae(h,point,floor){
 const chain=h.spine,n=chain.length;
 const levels=h.rise??=new Float64Array(n);
 // Distribute compression toward both neighbours. Correct the root
 // as well when the first joint would pull away from the skull.
 for(let i=0;i<n;i++)levels[i]=Math.max(0,.061-groundInk(point,chain[i],floor));
 for(let i=n-2;i>=0;i--)levels[i]=Math.max(levels[i],levels[i+1]-.183);
 for(let i=1;i<n;i++)levels[i]=Math.max(levels[i],levels[i-1]-.183);
 const base=levels[0];
 h.body.position.y+=base;
 for(let j=0;j<n;j++)chain[j].position.y+=levels[j]-base;
 h.body.updateWorldMatrix(false,true);
}
function settleGuardian(d,entry=0,freed=0){
 const h=guardians[d.index];
 const point=h.lowTip??={x:0,y:0,z:0};
 h.root.updateWorldMatrix(true,true);
 const floor=h.root.matrixWorld.elements[13]+.031;
 if(!d.index)groundWings(h,point,floor);
 else if(d.index===1)groundClaws(h,point,floor,entry,freed);
 else groundVertebrae(h,point,floor);
 const gap=groundInk(point,h.body,floor);
 if(gap<0){
    h.body.position.y-=gap;
    h.body.updateWorldMatrix(false,true);
 }
}
