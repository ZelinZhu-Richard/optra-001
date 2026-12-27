/* The print master is a sitting with the original skinned actors.
   Bake once when their costumes change. Opening a party in ordinary
   play never blocks on a GPU readback or four image encodes. */
/* The card backs share one strip. WebGL counts its rows from the
   bottom. Canvas starts at the top. Copy one face without a second
   trip to the graphics process. */
function crewReadFace(bytes,rgba,side,columns,column){
 const n=side*4;
 for(let y=0;y<side;y++){
    const j=((side-y-1)*columns+column)*n;
    rgba.set(bytes.subarray(j,j+n),y*n);
 }
}
function crewPortraitSheet(side=192,visitor=false){
 const columns=CREW_ROSTER.length+Number(visitor),width=side*columns;
 const vp=new THREE.Vector4(),scis=new THREE.Vector4(),color=new THREE.Color();
 const old=renderer.getRenderTarget(),enabled=renderer.getScissorTest(),alpha=renderer.getClearAlpha();
 renderer.getClearColor(color);renderer.getViewport(vp);renderer.getScissor(scis);
 const target=new THREE.WebGLRenderTarget(width,side,{depthBuffer:true,
    samples:renderer.capabilities.isWebGL2?4:0});
 target.texture.colorSpace=THREE.SRGBColorSpace;
 const bytes=new Uint8Array(width*side*4);
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-.5,.5,.5,-.5,.01,12);
 const sun=new THREE.DirectionalLight(0xffe4b9,2.584);
 sun.position.set(-3.4,4.86,3.67);scene.add(sun,new THREE.HemisphereLight(0xfff4e1,0xe8bdaf,2.196));
 const sky=new THREE.DirectionalLight(0xffd796,2.891);sky.position.set(2,3,-3);scene.add(sky);
 const sheet=document.createElement('canvas');sheet.width=width;sheet.height=side;
 const ctx=sheet.getContext('2d',{willReadFrequently:true}),frame=ctx.createImageData(side,side);
 const rigs=[];
 try{
    const q=crewNew({pos:{z:0,yaw:Math.PI-.379}});
    target.scissorTest=true;
    renderer.setClearColor(0,0);
    if(visitor)crewKeeper(q);
    for(const a of q.people||q.roster){
       const i=a.role;
       const rig=crewRig(i);rigs.push(rig);a.fade=1;
       scene.add(rig.mesh);crewPose(rig,a,.91,{relax:1});
       rig.mesh.updateMatrixWorld(true);
       const focus=rig.j.head.getWorldPosition(crewV());
       focus.y+=[.06,.049,.076,.046,.078,.071,.09,.056,.076][i];
       const diag=[.813,.811,.781,.946,.878,.813,.899,.884,.842][i];
       camera.position.set(0,focus.y+.067,3.78);
       camera.lookAt(focus);
       camera.zoom=1/diag;camera.updateProjectionMatrix();
       target.viewport.set(i*side,0,side,side);
       target.scissor.copy(target.viewport);
       renderer.setRenderTarget(target);
       renderer.render(scene,camera);
       rig.mesh.removeFromParent();
    }
    renderer.readRenderTargetPixels(target,0,0,width,side,bytes);
    for(let i=0;i<columns;i++){
       crewReadFace(bytes,frame.data,side,columns,i);
       ctx.putImageData(frame,i*side,0);
    }
 }finally{
    for(const rig of rigs)crewDropRig(rig);
    renderer.setRenderTarget(old);
    renderer.setViewport(vp);renderer.setScissor(scis);renderer.setScissorTest(enabled);
    renderer.setClearColor(color,alpha);target.dispose();
 }
 return sheet;
}
function crewViewSet(v,at,eye,aspect,field=43,dx=0,dy=0){
 const camera=v.cam;
 camera.position.copy(eye);camera.lookAt(at);camera.aspect=aspect;camera.fov=field;
 const w=1000*aspect;
 if(dx||dy)camera.setViewOffset(w,1000,-dx*w,-dy*1000,w,1000);
 else if(camera.view?.enabled)camera.clearViewOffset();
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 v.eye.cut=0;v.eye.converge=at.distanceTo(eye);
}
function crewLobbyParty(d,v,aspect){
 const q=d.cover;
 const t=d.age,portrait=d.vertical,wardrobe=d.part==='wardrobe',info=d.part==='info';
 const lead=wardrobe?d.card%4:d.book.front;
 const mask=d.part==='practice'?d.trialHand:d.book.hand;
 for(let i=0;i<4;i++){
    if(q.heroes[i].role!==(wardrobe&&i===lead?d.card:crewActorRole(mask,i)))crewFlipHand(q,i);
    q.reserve[i].fade=0;
 }
 q.clock=t*120;q.front=lead;
 if(v.bell)v.bell.position.x=-22.62;
 const sway=CALM?0:Math.sin(t*.299)*.102;
 const light=ss(.5,2.47,t);
 const entries=[[.389,.711,-.119],[-1.528,.05,.414],[1.42,.168,-.337],[-.578,-.65,.186]];
 const lineup=[lead,...[0,1,2,3].filter(i=>i!==lead)];
 const last=lineup.indexOf(3);
 if(last>0&&last!==3)[lineup[last],lineup[3]]=[lineup[3],lineup[last]];
 for(const [n,i] of lineup.entries()){
    const a=q.heroes[i],[x,z,yaw]=entries[n];
    a.x=wardrobe||info?0:x;
    a.z=wardrobe||info?0:z;
    if(lead===3&&!wardrobe&&!info){a.x+=n===3?-.08:n===1?-.157:0;if(n===3)a.z=-.286;}
    a.yaw=Math.PI+(wardrobe?d.roll+[-.216,.266,-.074,-.127][lead]:info?-.316:yaw)+.031*Math.sin(t*.72+i);
    a.arm=wardrobe&&i===lead?d.chosen:crewRoleArm(d.book,a.role);
    a.fade=(info||wardrobe)&&n?0:1;
    a.stride=1.12+i*1.048;
 }
 q.climate.night=wardrobe?.827:.143+light*.136;q.climate.windX=2.817;
 const home=d.part==='hub'||d.part==='pages';
 const y=wardrobe?[1.103,1.077,.99,1.322,1.113,1.607,1.198,1.176][d.card]:info?1.31:1.091;
 const aim=crewV(0,y,wardrobe?0:.31);
 const range=wardrobe?(d.chosen===4?[4.69,4.81,4.92,5.49,4.93,5.81,5.12,5.18]:d.chosen===3?[4.29,4.561,4.49,5.163,4.47,5.516,4.614,5.091]:[4.223,4.063,4.34,4.978,4.434,5.461,4.607,5.031])[d.card]:info?2.982:5.633;
 const fit=portrait?Math.max(wardrobe?2.234:2.046,(wardrobe?.891:1.051)/aspect):
    wardrobe?Math.max(.954,[.988,.939,1.183,1.229][lead]/aspect):Math.max(.977,1.657/aspect);
 const eye=crewV(sway*1.89,wardrobe?1.207:1.018+sway*.391,range*fit);
 const pos=wardrobe?(d.chosen===4?[.741,.742,.754,.761,.752,.754,.762,.759]:d.chosen===3?[.737,.637,.72,.753,.748,.753,.723,.742]:[.753,.675,.733,.793,.749,.753,.724,.743])[d.card]:home?.706:.714;
 const tilt=portrait?(wardrobe?-.257:-.264):.011;
 crewViewSet(v,aim,eye,aspect,wardrobe?41.38:43.291,portrait?0:pos-.5,tilt);
 crewShowActors(v,q,wardrobe?{display:true}:{relax:.946});
 if(wardrobe&&d.chosen===4)crewBeastPortrait(d,v);
 for(const r of v.heroes)if(r)r.aperture.w=0;
 crewFX(v,q);
 crewExpose(v,q,{blur:wardrobe?.374:.443,bloom:.267});
}
function crewIntroView(d,v,q,aspect){
 const info=q.playlist,t=d.introTime;
 const a=crewLead(q);
 const h=q.foes.find(o=>o.hp>0&&o.boss);
 const second=d.reading>0;
 const actor=second?info.voice2:info.voice;
 const boss=h&&actor===4;
 const face=boss?h:q.roster[actor];
 const edge=ss(0,2.934,t);
 const dir=boss?-.04:(second?-.576:.737)*(1-edge*.528);
 const span=boss?4.331:2.256;
 const pos={...face,x:a.x,y:a.y,z:a.z,yaw:a.yaw,action:null};
 const y=boss?h.height*.676:face.height*.713;
 crewHideParty(v);
 if(!boss){
    pos.fade=1;
    const b=crewSeat(v,face);b.mesh.visible=true;
    crewPose(b,pos,d.age,{relax:.713,wind:q.climate.windX,talk:Math.max(0,Math.sin(t*23))*.64});
 }
 const mark=boss?face:pos;
 const focus=crewV(mark.x,mark.y+y,mark.z),eye=crewVec(crewPoint(mark,dir,y-.123,span-edge*.267));
 for(const [o,r] of v.foes)if(!boss||o!==h)r.mesh.visible=false;
 crewViewSet(v,focus,eye,aspect,41.6,0,-.099);
 v.eye.cut=.868;
}
function crewReadyPortrait(d){
 const v=d.view,q=d.q;
 if(!q)return;
 if(v.cam.view?.enabled)v.cam.clearViewOffset();
 for(const [o,r] of v.foes)r.mesh.visible=!o.gone;
 if(v.bell)v.bell.position.x=-2.771;
 v.eye=crewLens(crewLead(q));
 crewBindFX(v,q);
}
