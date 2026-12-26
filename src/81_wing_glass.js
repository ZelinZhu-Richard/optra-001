/* Wind Table. Freeze a photograph, duplicate the mechanics and let the
   courier touch either side of the sheet. The world never advances here. */
const wingGlass={
 active:false,study:null,cam:null,dir:1,load:false,x:.78,z:.24,touch:false,
 held:false,hot:false,focus:0,ink:null,aspect:0,
 fingers:new Map(),ray:new THREE.Raycaster(),screen:new THREE.Vector2()
};
function wingAvailable(){
 return P.state==='glide'&&letter.open>.88&&letter.sheet.initialized&&!airborneShoal&&!passage;
}
function loseWingGrip(){
 const g=wingGlass;
 g.held=g.hot=false;g.fingers.clear();
 g.study?.jets.clear();
}
function setWingEye(){
 const g=wingGlass,b=$('wingEye');
 const seen=mode==='photo'&&wingAvailable();
 b.hidden=!seen;
 $('windTable').hidden=!seen||!g.active;
 if(!seen)return;
 b.querySelector('span').textContent=g.active?'Photo':'Wind table';
 b.querySelector('kbd').textContent=padUI?'LT':'T';
 b.setAttribute('aria-pressed',String(g.active));
 if(!g.active)return;
 for(const [name,on] of [['airUp',g.dir===1],['airDown',g.dir===-1],['airWet',g.study.wet],['airLoad',g.load]]){
    $(name).setAttribute('aria-pressed',String(on));
 }
}
function closeWindStudy(){
 const g=wingGlass;
 if(!g.active)return;
 g.active=false;g.study=null;
 soundLeaf(null,0);
 if(g.cam)Object.assign(CAM,g.cam);
 g.cam=null;loseWingGrip();
 renderer.domElement.style.cursor='';
 letter.mesh.material.userData.u.uPressureMap.value=0;
 if(g.ink)g.ink.mesh.visible=false;
 clearHands();setWingEye();
}
function windDistance(){
 const w=camera.aspect;
 return Math.max(4.35,4.71/Math.max(.28,w),innerHeight<481?6.16:4.95);
}
function toggleWingEye(){
 const g=wingGlass;
 if(mode!=='photo'||!wingAvailable())return;
 if(g.active)closeWindStudy();
 else{
    g.active=true;g.cam={...CAM};
    g.dir=1;g.load=false;g.focus=0;g.aspect=camera.aspect;g.hot=false;
    g.study=newWindStudy(letter.sheet);g.touch=touchHints();
    g.x=.78;g.z=.24;g.held=false;
    clearHands();setWingEye();
    const d=windDistance();
    // Pick a clear view before orbiting. A wall immediately behind
    // the courier must not start the study from inside the rock.
    let best=-1,chosen=P.yaw+.243;
    for(const shift of [.243,-.82,.91,1.74,-1.79,3.14]){
       const yaw=P.yaw+shift;
       const room=rayHit(P.x,P.y+1.62,P.z,.765*Math.sin(yaw),.644,.765*Math.cos(yaw),d+.3);
       if(room>best){best=room;chosen=yaw;}
       if(best>d+.1)break;
    }
    Object.assign(CAM,{yaw:chosen,pitch:-.7,want:d,dist:d,fov:49});
 }
 canvas.focus({preventScroll:true});
}
function wingChoice(code){
 const g=wingGlass;
 if(!g.active)return;
 if(code==='airReset'){
    loseWingGrip();g.study=newWindStudy(letter.sheet);
    g.focus=0;
 }else if(code==='airUp'||code==='airDown')g.dir=code==='airUp'?1:-1;
 else if(code==='airLoad')g.load=!g.load;
 else if(code==='airWet')studyRain(g.study);
 setWingEye();canvas.focus({preventScroll:true});
}
$('wingEye').onclick=toggleWingEye;
for(const id of ['airUp','airDown','airWet','airLoad','airReset'])$(id).onclick=()=>wingChoice(id);
function studyKey(e){
 if(mode!=='photo'||!wingAvailable())return false;
 if(e.code==='KeyT'){
    if(!e.repeat)toggleWingEye();
 }else if(!wingGlass.active)return false;
 else if(e.code==='Space'){
    if(e.target.tagName==='BUTTON')return false;
    wingGlass.held=true;wingGlass.touch=false;
 }else if(e.code==='Escape'){
    if(!e.repeat)toggleWingEye();
 }else{
    const choice={Digit1:'airUp',Digit2:'airDown',Digit3:'airWet',Digit4:'airLoad',KeyR:'airReset'}[e.code];
    if(!choice)return false;
    if(!e.repeat)wingChoice(choice);
 }
 e.preventDefault();return true;
}
function wingPad(f){
 if(!wingAvailable())return false;
 if(f.tap&PAD.lt){toggleWingEye();return true;}
 if(!wingGlass.active)return false;
 if(f.tap&(PAD.b|PAD.menu)){closeWindStudy();return true;}
 if(f.tap&PAD.rs){exitPhoto();return true;}
 if(f.tap&PAD.x)wingChoice(wingGlass.dir>0?'airDown':'airUp');
 if(f.tap&PAD.y)wingChoice('airWet');
 if(f.tap&PAD.rb)wingChoice('airLoad');
 if(f.tap&PAD.lb)wingChoice('airReset');
 if(f.tap&PAD.a)savePhoto();
 return true;
}
function wingTouch(e,press){
 const g=wingGlass;
 if(!g.active||mode!=='photo')return;
 const isFinger=e.pointerType==='touch',id=e.pointerId;
 const hit=g.fingers.has(id);
 if(!press&&!hit&&(isFinger||e.buttons))return;
 const rect=renderer.domElement.getBoundingClientRect();
 g.screen.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);
 g.ray.setFromCamera(g.screen,camera);
 const point=g.ray.intersectObject(letter.mesh,false)[0];
 if(point?.uv){
    g.x=point.uv.x*2-1;g.z=1-point.uv.y*2;g.hot=true;g.touch=isFinger;
    if(press){
       canvas.focus({preventScroll:true});
       g.fingers.set(id,e.button===2||e.shiftKey?-g.dir:g.dir);
       try{canvas.setPointerCapture(id);}catch{}
       dragging=null;
    }
    if(g.fingers.has(id)){
       pushWind(g.study,id,g.x,g.z,g.fingers.get(id));
       g.focus=2;
    }
 }else{
    g.hot=false;
    if(hit)pushWind(g.study,id,0,0,0);
 }
 canvas.style.cursor=g.hot?'crosshair':dragging?'grabbing':'grab';
 if(g.fingers.has(id)){
    e.stopImmediatePropagation();e.preventDefault();
 }
}
{
 const glass=renderer.domElement;
 glass.addEventListener('pointerdown',e=>wingTouch(e,true),true);
 glass.addEventListener('pointermove',e=>wingTouch(e,false),true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])glass.addEventListener(type,e=>{
    const g=wingGlass;
    if(!g.active||!g.fingers.delete(e.pointerId))return;
    pushWind(g.study,e.pointerId,0,0,0);
 },true);
 addEventListener('blur',loseWingGrip);
 addEventListener('keyup',e=>{if(e.code==='Space')wingGlass.held=false;});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)loseWingGrip();});
}

function examineWing(dt){
 const g=wingGlass,s=g.study,f=controller.frame;
 if(g.aspect!==camera.aspect){
    g.aspect=camera.aspect;CAM.want=CAM.dist=windDistance();
 }
 const dx=+down.has('r')-down.has('l')+f.x;
 const dz=+down.has('b')-down.has('f')-f.y;
 if(dx||dz){
    g.hot=false;g.touch=false;
    g.x=clamp(g.x+dx*dt*1.38,-1,1);
    g.z=clamp(g.z+dz*dt*1.94,-1,1);
 }
 if(g.held||f.held&PAD.rt){
    pushWind(s,'keys',g.x,g.z,g.dir);
    g.focus=2;
 }else pushWind(s,'keys',0,0,0);
 g.focus=Math.max(0,g.focus-dt);
 advanceStudy(s,dt);
 soundLeaf(s.sheet,s.active?1.51:.54);
 const readout=n=>{
    const cm=Math.round(n*100);
    return (cm>0?'+':'')+cm+' cm';
 };
 setText('portTip',readout(s.tip[0]));setText('starTip',readout(s.tip[1]));
 const narrow=innerWidth<557;
 let text=padUI?'Left stick to aim · RT to blow · X reverses · Y rain · RB load · LB reset':
    g.touch||narrow?'Hold the wing to bend it. Drag the sky to orbit.':
    'Hold the wing to bend it. Drag the sky to orbit. Or use WASD + Space.';
 if(g.load)text=narrow?'Gold lifts · Blue presses':'Gold lifts the page. Blue presses it down. White marks the four cords.';
 else if(g.focus>0)text='Largest bend   '+Math.round(s.peak*100)+' cm   ·   Your flight is paused';
 else if(s.active&&s.wet)text='Wet paper sags. Tap Rain again to dry it.';
 else if(s.active&&!padUI&&!g.touch&&!narrow)text='1 Lift   ·   2 Press   ·   3 Rain   ·   4 Load   ·   R Reset';
 setText('studyHelp',text);
 const x=P.x,y=P.y+1.623,z=P.z;
 const cp=Math.cos(CAM.pitch);
 const a=Math.sin(CAM.yaw)*cp,b=-Math.sin(CAM.pitch),c=Math.cos(CAM.yaw)*cp;
 const room=rayHit(x,y,z,a,b,c,CAM.want+.32);
 const distance=Math.max(1.28,Math.min(CAM.want,room-.29));
 CAM.dist=damp(CAM.dist,distance,CAM.dist>distance?26:6,dt);
 const xx=x+a*CAM.dist,zz=z+c*CAM.dist;
 camera.position.set(xx,Math.max(y+b*CAM.dist,groundAt(xx,zz)+.18,.18),zz);
 camera.lookAt(x,y,z);
 camera.fov=49;camera.updateProjectionMatrix();
 letter.mesh.material.userData.u.uPressureMap.value=+g.load;
}


function wingPen(){
 const ink=chaseInk(letter.grp,9,1240),idx=new Uint16Array(leafCount);
 for(let i=0;i<letter.table.length;i++)idx[letter.table[i]/3]=i*3;
 const a=new THREE.Vector3(),b=new THREE.Vector3(),m=new THREE.Vector3(),n=new THREE.Vector3();
 const paper=letter.mesh.geometry.attributes.position.array;
 // Sample the actual two triangles of each printed cell. Type on the
 // lower face must stay in the same position when the camera goes below.
 function point(out,u,v,h){
    const x=clamp(u,0,leafNX),z=clamp(v,0,leafNZ);
    const i=Math.min(leafNX-1,Math.floor(x)),j=Math.min(leafNZ-1,Math.floor(z)),k=i+leafCols*j;
    const r=x-i,s=z-j;
    if(r+s<1){
       out.fromArray(paper,idx[k]).multiplyScalar(1-r-s)
          .addScaledVector(m.fromArray(paper,idx[k+1]),r)
          .addScaledVector(n.fromArray(paper,idx[k+leafCols]),s);
    }else{
       out.fromArray(paper,idx[k+leafCols+1]).multiplyScalar(r+s-1)
          .addScaledVector(m.fromArray(paper,idx[k+1]),1-s)
          .addScaledVector(n.fromArray(paper,idx[k+leafCols]),1-r);
    }
    out.y+=h;
 }
 const mark=(size,color,alpha,k=size,fade=alpha)=>{
    ink.line(a.x,a.y,a.z,b.x,b.y,b.z,size,k,color,alpha,fade);
 };
 function halo(x,z,r,dy,color,size,alpha,segments=28){
    for(let i=0;i<=segments;i++){
       const angle=TAU*i/segments;
       point(b,x+Math.cos(angle)*r,z+Math.sin(angle)*r*.94,dy);
       if(i)mark(size,color,alpha);
       a.copy(b);
    }
 }
 function brush(x,z,dir,pressed,t,h){
    const u=(1+x)*6,w=(1+z)*4;
    const color=dir>0?0xffbd39:0x5be6ff;
    const reach=1.02;
    halo(u,w,reach,h,0x172e4d,.022,.8);
    halo(u,w,reach,h*1.08,color,.011,.996);
    halo(u,w,.281,h,0xfff9dc,.023,1,16);
    if(!pressed)return;
    // A helix is a cue for the finger, separate from the load overlay.
    for(let i=0;i<3;i++){
       const angle=TAU*i/3;
       for(let j=0;j<=16;j++){
          const k=j/16,height=k*.83,line=angle+k*2.15-t*3.8;
          const r=.2+.92*k;
          point(b,u+Math.cos(line)*r,w+Math.sin(line)*r,h+height*dir);
          if(j)mark(.017*(1-k)+.004,color,1-k);
          a.copy(b);
       }
    }
 }
 function draw(g){
    ink.clear();
    const h=ink.eye.y>.13?.017:-.017;
    const s=g.study,c=s.sheet;
    if(g.load){
       for(let i=0;i<=12;i++)for(let j=0;j<=8;j++){
          point(a,i,j,h);
          if(j<8){point(b,i,j+1,h);mark(.0048,0xfff5cb,.312);}
          if(i<12){point(b,i+1,j,h);mark(.0048,0xfff5cb,.312);}
       }
       for(let i=0;i<9;i++){
          const x=(i%3)*6,z=Math.floor(i/3)*4,k=(x+z*leafCols)*3;
          const dx=c.air[k],dy=c.air[k+1],dz=c.air[k+2],r=Math.hypot(dx,dy,dz);
          if(r<.28)continue;
          const scale=Math.min(.067,1.48/r);
          point(a,x,z,h);
          const color=dy>1?0xffc255:dy<-.7?0x80edff:0xfffadd;
          b.copy(a);b.x+=dx*scale;b.y+=dy*scale;b.z+=dz*scale;
          mark(.0145,color,.82,.006,.64);
          a.lerp(b,.78);mark(.047,color,.94,.002);
       }
       for(const i of [2,10])for(const j of [1,7]){
          halo(i,j,.194,h*1.21,0xffffff,.019,1,16);
          halo(i,j,.062,h*1.45,0xffebc4,.02,.96,10);
       }
    }
    if(!s.jets.size&&!g.touch)brush(g.x,g.z,g.dir,false,0,h*1.42);
    for(const hand of s.jets.values())brush(hand.x,hand.z,hand.power,true,CALM?0:s.time,h*1.42);
    ink.finish();
 }
 return {draw,mesh:ink.mesh};
}
function drawWingStudy(){
 if(!wingGlass.ink)wingGlass.ink=wingPen();
 wingGlass.ink.draw(wingGlass);
}
