/* A single envelope for the boards, silk, spire, wings, circling cards
   and balloons. Nothing reframes abruptly when a new scene springs up
   at mid-turn. Only the camera moves. The shadows stay put. */
function folioCamera(v,s,w,h,slot,calm){
 const c=v.cam,f=FOLIO_DEPTH*.5,aspect=w/h;
 const angle=.183+s.yaw+(calm?0:.043*Math.sin(.326*s.time)-.14*(1-s.open));
 const pitch=.597+(s.look?0:.173*ss(.92,.462,aspect))+s.tilt+(calm?0:.081*(1-s.open));
 const cs=Math.cos(angle),sn=Math.sin(angle),up=Math.sin(pitch),out=Math.cos(pitch);
 const rays=[];
 for(const a of [-1,1])for(const b of [-1,1]){
    rays.push([5.658*a,-.782,3.676*b],[5.426*a,.07,f*b],
       [4.69*a,2.57,2.79*b],[2.27*a,4.056,1.914*b],[.82*a,4.56,.75*b],
       [3.596*a,3.774,2.226*b]);
    if(b<0)rays.push([a<0?-4.078:4.32,a<0?3.54:3.884,-2.972]);
 }
 const room=slot.width/w,band=slot.height/h,top=slot.y/h;
 const focus=.831,focal=1/(2*Math.tan(16.5*DEG));
 let far=0;
 for(const p of rays){
   const toward=sn*p[0]+cs*p[2],above=p[1]-focus;
   p[0]=cs*p[0]-sn*p[2];p[1]=out*above-up*toward;p[2]=out*toward+up*above;
   far=Math.max(far,Math.abs(p[0])*focal/(aspect*room*.5)+p[2]);
 }
 // A projection with independent top and bottom extents permits a
 // taller lighthouse without cutting off the front of the binding.
 for(const a of rays)for(const b of rays){
    if(a[1]<=0||b[1]>=0)continue;
    // Solve f * (ya/(d-za) - yb/(d-zb)) = band. The larger
    // root is the distance on the camera side of both corners.
    const k=focal/band,h=(a[2]+b[2]+k*(a[1]-b[1]))*.5;
    const p=a[2]*b[2]+k*(a[1]*b[2]-b[1]*a[2]);
    far=Math.max(far,h+Math.sqrt(Math.max(0,h*h-p)));
 }
 const bounds=distance=>{
    let lower=0,higher=0;
    for(const r of rays){
       const p=focal*r[1]/(distance-r[2]);
       lower=Math.min(lower,p);higher=Math.max(higher,p);
    }
    return {lower,higher};
 };
 const {lower,higher}=bounds(far);
 const close=Math.max(8.136,far*(1-.652*s.magnify));
 const dis=close*(calm?1:1+.047*(1-ss(0,.845,s.open)));
 const mid=lerp(top+band*.5+(higher+lower)*.5,top+band*.542,s.magnify);
 const y=focus+.576*s.magnify;
 c.position.set(sn*out*dis,y+up*dis,cs*out*dis);c.lookAt(0,y,0);
 c.setViewOffset(w,h,0,(.5-mid)*h,w,h);
 c.updateMatrixWorld();
}
function folioAssembly(v,page){
 if(v.mount)folioFree(v.mount,v.stock);
 const m=v.mount=new THREE.Group();
 v.board.add(m);v.play=[];v.lifts=[];v.current=page;
 switch(page){
    case 0:folioQuire(v);break;
    case 1:folioBellwater(v);break;
    case 2:folioOctavo(v);break;
    case 3:folioTrain(v);break;
    case 4:folioTide(v);break;
    case 5:folioStrip(v);break;
    case 6:folioNeedle(v);break;
    case 7:folioSound(v);break;
    case 8:folioPleat(v);break;
 }
}
// A crease raises each layer from its actual hinge. Small pieces at
// the edge spring up after the big central fold has cleared them.
function folioLayer(v,x=0,y=0,z=0,phase=.15,fold=0,parent=v.mount){
 const node=new THREE.Group();node.position.set(x,y,z);
 parent.add(node);v.lifts.push({node,y,phase,fold});return node;
}
function folioLift(v,t,high,calm){
 v.mount.visible=high>.011;
 if(!v.mount.visible)return;
 for(const {node,y,phase,fold} of v.lifts){
    const rise=ss(phase,.951,high),pop=calm?0:.055*Math.sin(Math.PI*ss(.599,1,high));
    node.scale.y=Math.max(.006,rise+pop);
    node.position.y=.038+(y-.038)*rise;
    node.rotation.x=fold*(1-rise);
 }
 for(const f of v.play)f(t,high);
}
function folioStage(small=false){
 const v={small,sc:new THREE.Scene(),cam:new THREE.PerspectiveCamera(33,1,.136,180),
    board:new THREE.Group(),prints:new Map(),current:-1,stock:folioStock()};
 v.sc.background=new THREE.Color(0x091021);v.sc.add(v.board);
 folioBinding(v);folioLight(v);folioDesk(v);
 return v;
}
function folioDraw(v,s,frame,w,h,slot,calm){
 const t=s.time,high=frame.high;
 folioCamera(v,s,w,h,slot,calm);
 if(v.current!==s.page)folioAssembly(v,s.page);
 folioTurnSheet(v,s,frame);folioLift(v,t,high,calm);
 v.dust.rotation.y=t*.052;v.dust.position.y=.329*Math.sin(t*.847);
 v.dust.material.opacity=.477+.251*Math.sin(t*1.499);
 renderer.render(v.sc,v.cam);
}
