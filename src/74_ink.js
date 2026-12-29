
/* Warnings use the simulation's angles, footprints and clocks. Pale brass
   means a mark is still being written. Vermilion means the hit is live.
   Shape, hatching and a shrinking gap carry the cue without relying on hue. */
function makeInkLayer(){
 const canvas=document.createElement('canvas'),width=TOUCHY?512:768;
 canvas.width=canvas.height=width;
 const paint=canvas.getContext('2d'),map=new THREE.CanvasTexture(canvas);
 map.colorSpace=THREE.SRGBColorSpace;map.minFilter=THREE.LinearFilter;map.generateMipmaps=false;
 const mat=new THREE.MeshBasicMaterial({map,transparent:true,fog:false,depthWrite:false});
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(35,35),mat);
 mesh.rotation.x=-Math.PI/2;mesh.position.y=.044;mesh.renderOrder=3;
 mesh.visible=false;court.root.add(mesh);
 return {mesh,paint,map,width,at:-1};
}
const inkLayer=makeInkLayer();
function forecastInk(d,t){
 const {p,b,shots,seals}=d,{mesh,paint:c,map,width}=inkLayer;
 const wind=b.state==='wind',strike=b.state==='strike',m=INK_MOVES[b.move];
 const target=b.state==='stagger'||b.state==='change';
 const live=wind||strike||seals.length||shots.length||target||p.action==='mend'||p.reward>0
   ||d.events.some(e=>['gale','perfect','roll','sealbreak','stagger','turn','free'].includes(e.type)&&t-e.t<1.21);
 mesh.visible=!!live;
 if(!live){inkLayer.at=-1;return;}
 // When hit-stop freezes the clock, never hold a vanished threat
 // on the floor. A new mark can land one tick after the last drawing.
 if(t>=inkLayer.at&&t-inkLayer.at<.013&&inkLayer.next===d.next&&
    inkLayer.shots===shots.length&&inkLayer.seals===seals.length)return;
 inkLayer.at=t;inkLayer.next=d.next;
 inkLayer.shots=shots.length;inkLayer.seals=seals.length;
 const red='#db301c',gold='#ffcd60',pearl='#fff7c8',deep='#65122d',ink='#2d173c';
 const a0=-b.angle-Math.PI/2;
 const progress=sat(b.age/b.duration),fixed=b.duration-b.age<=Math.min(.53,b.duration*.5);
 c.save();c.clearRect(0,0,width,width);
 c.translate(width/2,width/2);c.scale(width/35,width/35);
 c.beginPath();c.arc(0,0,17.36,0,TAU);c.clip();
 c.lineJoin='round';c.lineCap='round';
 const line=(h,w,alpha=1)=>{
   c.globalAlpha=alpha;c.strokeStyle=h;c.lineWidth=w;c.stroke();c.globalAlpha=1;
 };
 const fill=(h,opacity=1)=>{c.globalAlpha=opacity;c.fillStyle=h;c.fill();c.globalAlpha=1;};
 const ring=(x,z,r,col,w,alpha=1)=>{
   if(r<=0||w<=0)return;
   c.beginPath();c.arc(x,z,r,0,TAU);line(col,w,alpha);
 };
 const stamp=(x,z,r,alpha=1,k=d.card.seal)=>{
   c.save();c.globalAlpha=alpha;c.translate(x,z);paintDie(c,k,r,pearl);c.restore();
 };
 const point=(x,z,r,a,sz,h,opacity)=>{
   c.save();c.translate(x,z);c.rotate(a);
   c.beginPath();c.moveTo(r,0);c.lineTo(r+sz*.91,sz*.51);c.lineTo(r+sz*.62,0);c.lineTo(r+sz*.91,-sz*.51);c.closePath();
   fill(h,opacity);c.restore();
 };
 const area=(x,z,r,up,hot=false,arc=Math.PI)=>{
   const circle=arc>=Math.PI-.01;
   const make=rad=>{
     c.beginPath();if(!circle)c.moveTo(x,z);c.arc(x,z,rad,a0-arc,a0+arc);c.closePath();
   };
   const color=hot?ink:deep,pct=ss(0,1,up);
   make(r);fill(hot?red:color,hot?.77:.32);line(color,.246,.81);line(fixed||hot?pearl:gold,.092);
   make(Math.max(.001,r*pct));fill(hot?color:red,hot?.62:.36+.396*pct);
   line(hot?gold:pearl,.104,.831);
   const edges=Math.round(arc*3.1);
   for(let j=0;j<edges;j++)point(x,z,r-.74,a0+arc*((2*j+1)/edges-1),.568,pearl,.83);
   if(circle)stamp(x,z,Math.min(r*.5,1.481),.68);
 };
 // Local +x is the line of attack. Fore and aft caps reflect a rush's
 // moving centre. A ray of ink has straight ends and lingers in place.
 const stripe=(x,z,angle,reach,w,up,hot=false,kind='beam')=>{
    const rush=kind==='rush',fan=kind==='fan',edge=hot?pearl:fixed?pearl:gold;
    c.save();c.translate(x,z);c.rotate(-angle-Math.PI/2);
    const trace=length=>{
       c.beginPath();c.moveTo(0,-w);c.lineTo(length,-w);
       if(rush)c.arc(length,0,w,-Math.PI/2,Math.PI/2);
       else c.lineTo(length,w);
       c.lineTo(0,w);
       if(rush)c.arc(0,0,w,Math.PI/2,Math.PI*1.5);
       c.closePath();
    };
    trace(reach);
    fill(hot?red:fan?'#dd5b15':deep,hot?.9:fan?.28:.43);
    line(deep,fan?.16:.266,.93);line(edge,fan?.069:.106);
    const front=reach*ss(0,1,up);
    trace(front);fill(hot?ink:fan?'#e68112':red,hot?.83:fan?.38:.51+.23*up);
    if(fan){c.beginPath();c.moveTo(0,0);c.lineTo(reach,0);line(gold,.15);c.restore();return;}
    for(let u=1.8;u<reach-.3;u+=w>1.3?2.3:1.837){
       const next=Math.min(reach-.1,u+.85);
       c.beginPath();c.moveTo(u,-w*.67);c.lineTo(next,0);c.lineTo(u,w*.67);
       line(pearl,.192,u<front?.86:.48);
    }
    if(!rush&&hot){c.beginPath();c.moveTo(0,0);c.lineTo(reach,0);line('#ff9119',w*.24,.91);line(pearl,w*.103,.94);}
    c.restore();
 };
 if(wind||strike){
   const up=strike?1:progress;
   switch(m.shape){
    case 'arc':
    case 'circle':
     if(!strike||b.age<.236)area(b.x,b.z,m.reach,up,strike,m.angle);
     break;
    case 'rush':{
      const remain=Math.max(.01,b.reach-Math.hypot(b.x-b.fromX,b.z-b.fromZ));
      stripe(b.x,b.z,b.angle,remain,m.width,up,strike,'rush');break;
    }
    case 'fan':
     if(wind)for(const a of rayAngles(m,b.angle))stripe(b.x,b.z,a,ringLength(b.x,b.z,a),.58,up,false,'fan');
     break;
    case 'beam':
    case 'spokes':
     for(const a of (m.shape==='beam'?[b.angle]:rayAngles(m,b.angle)))stripe(b.x,b.z,a,ringLength(b.x,b.z,a,17.73),m.width,up,strike);
     break;
    case 'drops':
     if(wind)for(const q of markDrops(d))area(q.x,q.z,m.radius,up);
     break;
    case 'wave':
     if(wind){
       for(let j=0;j<m.waves;j++){
         const r=2.04+6.57*up+j*1.09;
         ring(b.x,b.z,r,deep,.473,.48);ring(b.x,b.z,r,gold,.14,.8);
         ring(b.x,b.z,6.311-4.37*up+j*.85,red,.48,.76);
       }
       for(let j=0;j<16;j++)point(b.x,b.z,3.81+3.58*up,j*TAU/16,.786,deep,.9);
     }
   }
 }
 for(const q of shots){
   ring(q.x,q.z,.731,deep,.264,.92);ring(q.x,q.z,.716,gold,.117,.93);
 }
 for(const q of seals){
   if(q.kind==='wave'){
     if(q.age<0){
       ring(q.x,q.z,1.21+4.32*(-q.age),red,.38,.87);
       ring(q.x,q.z,1.21+4.32*(-q.age),gold,.141);
       continue;
     }
     const k=q.hit?.24:1;
     ring(q.x,q.z,q.r,ink,1.32,k*.91);ring(q.x,q.z,q.r,red,1.047,k);
     ring(q.x,q.z,q.r+.489,gold,.149,k);ring(q.x,q.z,q.r-.526,pearl,.114,k);
   }else if(q.age<.254){
     area(q.x,q.z,q.r,sat(1+q.age*.24),q.age>=0);
   }else ring(q.x,q.z,q.r,deep,.34,sat((.52-q.age)*3.76));
 }
 if(target){
    const r=d.card.radius+1,open=b.state==='stagger';
    const col=open?'#21665d':ink;
    ring(b.x,b.z,r,col,.48,.822);ring(b.x,b.z,r,pearl,.186);
    for(let i=0;i<8;i++)point(b.x,b.z,r+.414,TAU*i/8+progress*2.64,1.231,col,.864);
 }
 for(const e of d.events){
    const age=t-e.t;
    if(age<0||age>1.2)continue;
    const r=e.type==='gale'?12:e.type==='turn'||e.type==='free'?19:e.type==='sealbreak'?7.6:3;
    if(e.type==='roll'){
      ring(e.x,e.z,age*3.74,pearl,.15,sat(1-age*2.79));
    }else if(['gale','perfect','turn','free','sealbreak'].includes(e.type)){
      const v=sat(age/(e.type==='perfect'?.54:.868)),rr=(1-(1-v)**2)*r;
      const cyan=e.type==='gale'||e.type==='perfect';
      ring(e.x,e.z,rr,cyan?'#146b82':'#df5718',.54,1-v);
      ring(e.x,e.z,rr+.07,cyan?'#a7ffef':gold,.321,1-v);
      ring(e.x,e.z,rr+.34,pearl,.131,1-v);
    }
 }
 if(p.reward>0||p.action==='mend'){
    const color=p.action==='mend'?'#18835f':deep;
    ring(p.x,p.z,.921,color,.224,.9);ring(p.x,p.z,.92,pearl,.093,.91);
    if(p.action==='mend'){
       const phase=sat(p.age/SWORD_MOVES.mend.wind),a=-p.yaw-Math.PI*.5;
       c.beginPath();c.arc(p.x,p.z,.921,a,a+TAU*phase);
       line('#004939',.297,.96);line('#8dffb3',.16);
       for(let j=0;j<8;j++)point(p.x,p.z,1.103,j*TAU/8+a,.303,j/8<phase?'#00654e':pearl,.95);
    }else for(let j=0;j<3;j++)point(p.x,p.z,1.19,j*TAU/3+t*2,.473,color,.79);
 }
 c.restore();map.needsUpdate=true;
}

