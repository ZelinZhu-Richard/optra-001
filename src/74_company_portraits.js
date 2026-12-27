/* The roster portrait is a tiny sitting in the live engine. The
   source is the same skinned model that fights on the dial. Render
   one neutral view of each courier and keep the paper prints. */
let crewPrints=null;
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
function crewPortraitSheet(){
 if(crewPrints)return crewPrints;
 const side=156,columns=CREW_CAST.length,width=side*columns,portraits=[];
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
 const sheet=document.createElement('canvas');sheet.width=sheet.height=side;
 const ctx=sheet.getContext('2d',{willReadFrequently:true}),frame=ctx.createImageData(side,side);
 const rigs=[];
 try{
    const q=crewNew({pos:{z:0,yaw:Math.PI-.379}});
    target.scissorTest=true;
    renderer.setClearColor(0,0);
    for(const a of q.heroes){
       const i=a.slot;
       const rig=crewRig(i);rigs.push(rig);a.fade=1;
       scene.add(rig.mesh);crewPose(rig,a,.91,{relax:1});
       rig.mesh.updateMatrixWorld(true);
       const focus=rig.j.head.getWorldPosition(crewV());
       focus.y+=i===0?.06:i===1?.049:i===3?.046:.076;
       const diag=[.813,.811,.781,.946][i];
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
       ctx.putImageData(frame,0,0);portraits.push(sheet.toDataURL());
    }
    crewPrints=portraits;
 }finally{
    for(const rig of rigs)crewDropRig(rig);
    renderer.setRenderTarget(old);
    renderer.setViewport(vp);renderer.setScissor(scis);renderer.setScissorTest(enabled);
    renderer.setClearColor(color,alpha);target.dispose();
 }
 return portraits;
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
 const lead=wardrobe?d.card:d.book.front;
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
    a.arm=d.part==='wardrobe'&&i===lead?d.chosen:d.book.arms[i];
    a.fade=(info||wardrobe)&&n?0:1;
    a.stride=1.12+i*1.048;
 }
 q.climate.night=wardrobe?.827:.143+light*.136;q.climate.windX=2.817;
 const home=d.part==='hub'||d.part==='pages';
 const y=wardrobe?[1.103,1.077,.99,1.322][lead]:info?1.31:1.091;
 const aim=crewV(0,y,wardrobe?0:.31);
 const range=wardrobe?(d.chosen===3?[4.29,4.561,4.49,5.163]:[4.223,4.063,4.34,4.978])[lead]:info?2.982:5.633;
 const fit=portrait?Math.max(wardrobe?2.234:2.046,(wardrobe?.891:1.051)/aspect):
    wardrobe?Math.max(.954,[.988,.939,1.183,1.229][lead]/aspect):Math.max(.977,1.657/aspect);
 const eye=crewV(sway*1.89,wardrobe?1.207:1.018+sway*.391,range*fit);
 const pos=wardrobe?(d.chosen===3?[.737,.637,.72,.753]:[.753,.675,.733,.793])[lead]:home?.706:.714;
 const tilt=portrait?(wardrobe?-.257:-.264):.011;
 crewViewSet(v,aim,eye,aspect,wardrobe?41.38:43.291,portrait?0:pos-.5,tilt);
 crewShowActors(v,q,wardrobe?{display:true}:{relax:.946});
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
 const face=boss?h:q.heroes[actor];
 const edge=ss(0,2.934,t);
 const dir=boss?-.04:(second?-.576:.737)*(1-edge*.528);
 const span=boss?4.331:2.256;
 const pos={...a,yaw:a.yaw};
 const y=boss?h.height*.676:face.height*.713;
 if(!boss){
    pos.slot=actor;pos.arm=face.arm;pos.height=face.height;pos.fade=1;
    if(actor!==a.slot){
       const r=v.heroes[a.slot];if(r)r.mesh.visible=false;
       let b=v.heroes[actor];
       if(!b||b.arm!==face.arm){crewDropRig(b);b=v.heroes[actor]=crewRig(actor,face.arm);v.sc.add(b.mesh);}
       b.mesh.visible=true;
    }
    crewPose(v.heroes[actor],pos,d.age,{relax:.713,wind:q.climate.windX,talk:Math.max(0,Math.sin(t*23))*.64});
 }
 const focus=crewV(face.x,face.y+y,face.z),eye=crewVec(crewPoint(face,dir,y-.123,span-edge*.267));
 for(const [o,r] of v.foes)if(!boss||o!==h)r.mesh.visible=false;
 if(boss)v.heroes[a.slot].mesh.visible=false;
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
