/* The turn has a wide lens of its own. Every object, including the
   folded underside, is in one scene and shares one depth buffer. */
let longLetter=null;
function newLongLetter(){
 const scene=new THREE.Scene(),lens=new THREE.PerspectiveCamera(63,1,.19,8192);
 const u={
    fNow:{value:0},fClose:{value:1},fSea:{value:0},fGlide:{value:0},fView:{value:0},fReply:{value:0},
    fAtlas:{value:null},fNoise:{value:noiseTex},fWeb:{value:glassWeb()},fEye:{value:lens.position},
    fLens:{value:new THREE.Matrix3()},fZenith:{value:new THREE.Vector3(0,1,0)},
    fPool:{value:new THREE.Vector4(0,0,0,0)},fKeel:{value:new THREE.Vector3()},
    fSun:{value:new THREE.Vector3(.32,.5,-.8).normalize()}
 };
 const stage={scene,lens,u,rect:new THREE.Vector2(),target:new THREE.Vector3()};
 stage.front=endlessMat(stage);stage.verso=endlessMat(stage,{back:true});
 stage.warm=endlessMat(stage,{trim:true});stage.cool=endlessMat(stage,{trim:true,back:true});
 stage.silk=endlessMat(stage,{flat:true,vehicle:true});
 addSkyToTurn(stage);pageTerrain(stage,false);pageTerrain(stage,true);
 const paint=letterShadows();
 quireHouses(stage,paint);quireHouses(stage,paint,true);quireGrove(stage,paint);
 stage.posts=bendLandmarks(stage,paint);
 stage.ports=turnHarbours(stage,paint);
 stage.gulls=airmailFlocks(stage);stage.shoal=airmailFlocks(stage,true);
 u.fAtlas.value=paint.across();stage.pilot=surfPlane(stage);stage.gates=twinArches(stage);
 stage.wakes=braidWakes(stage);stage.other=racingShadow(stage);
 stage.fish=marbleLive(stage);
 stage.air=turnMotes(stage);
 stage.atmosphere=turnAtmosphere(stage);
 return stage;
}
function takeLetterStage(){
 return longLetter||(longLetter=newLongLetter());
}
function turnLens(stage,q,angle={}){
 const {u,lens,target}=stage;
 const {pan=0,orbit=0,spin=0,tilt=.25,radius=835,shiftX=0,shiftY=0}=angle;
 const b=twinBoom(q,lens.aspect,CALM,pan);
 const pose=orbit?turnCrane(b,turnBox(u.fClose.value),radius,spin,tilt,orbit,q.both===6?angle.reply:0):b;
 lens.position.copy(pose.eye);
 target.copy(pose.target);lens.up.copy(pose.up);lens.fov=lerp(b.fov,55,orbit);
 lens.lookAt(target);lens.rotateZ(b.roll*(1-orbit));
 u.fZenith.value.copy(lens.up).normalize();
 lens.updateProjectionMatrix();
 lens.projectionMatrix.elements[8]-=shiftX;
 lens.projectionMatrix.elements[9]-=shiftY;
 lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();
 lens.updateMatrixWorld();
 // Camera-relative rays only for the atmosphere. The terrain is curled in
 // world coordinates, including those parts currently behind the courier.
 const k=Math.tan(lens.fov*Math.PI/360);
 u.fLens.value.setFromMatrix4(lens.matrixWorld);
 const a=u.fLens.value.elements;
 for(let j=0;j<3;j++){
    a[j]*=k*lens.aspect;a[3+j]*=k;a[6+j]=-a[6+j]-shiftX*a[j]-shiftY*a[3+j];
 }
 const solar=TAU*q.s/TURN_LENGTH;
 u.fSun.value.set(.12+.517*Math.cos(solar*2.0),.34+.19*Math.sin(solar*3),-1).normalize().applyQuaternion(lens.quaternion);
 u.fView.value=orbit;
}
function paintTurnFrame(stage,q,t,angle={}){
 const {u,lens,scene,rect}=stage;
 renderer.getDrawingBufferSize(rect);
 const w=angle.width||rect.x,h=angle.height||rect.y;
 lens.aspect=w/Math.max(h,1);
 u.fClose.value=angle.paper??1;
 u.fSea.value=angle.night??turnWater(q.s);
 u.fGlide.value=ss(0,38,q.boost);
 u.fNow.value=t;
 u.fReply.value=q.both===6?ss(.77,2.82,angle.reply??0):0;
 u.fKeel.value.set(q.x,q.h,ribbonS(q.s));
 turnLens(stage,q,angle);
 stage.pilot.pivot.visible=u.fClose.value===1;
 stage.pilot.fly(q,t);
 stage.gates.update(q,t,angle.orbit||0);
 stage.fish.swim(q,t,angle);
 stage.wakes.draw(q,t,angle);
 stage.other.fly(q,angle);
 stage.posts.update(t);
 stage.air(t);
 if(angle.bare)renderer.render(scene,lens);
 else stage.atmosphere.paint(w,h,angle);
}
