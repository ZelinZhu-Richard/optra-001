/* At each address Tuck passes over the same stamped envelope the player found.
   This blocking affects actors only. The courier's actual footing never moves. */
const hostFace=Math.atan2(-1.87,1.45),exchangeLength=1.67;
const tagLight=new THREE.PointLight(0xffbb65,0,4,1.7);scene.add(tagLight);
const handoffPage=MAIL.map(m=>{
 const s=new Sheet(false).at(0,0,0);
 s.box(0,0,0,.53,.352,.033,0xfff6d9);
 s.tri([-.265,.175,.018],[.265,.175,.018],[0,-.047,.028],0xeed6b1);
 for(let i=-3;i<=3;i++){
   s.at(i*.076,-.143,.019,0,0,-.5).box(0,0,0,.045,.055,.005,i%2?0xc53729:0x19355a);
 }
 s.at(0,-.017,.028,0,Math.PI/2).ring(9,.084,0,.079,.019,m.color).disc(9,.079,.019,m.color);
 stampWax(s,m.seal,.068,.021,0xffeb88);
 const page=model(s,{crease:.33});page.visible=false;return page;
});
function frameExchange(){
 const m=waking,u=ss(0,exchangeLength,filmT),a=.49+.17*u;
 const x=m.x+.67,y=m.y+1.15,z=m.z+.73;
 // Hold the distance to the doorway even on portrait screens. Backing the
 // camera into the hillside beside the night clerk would cut the ground away.
 const d=3.72-.18*u;
 camera.fov=2*Math.atan(.405*Math.max(1,1.32/camera.aspect))/DEG;camera.updateProjectionMatrix();
 if(wishUnseal()&&!CALM){
    const pick=ss(.636,1.652,filmT),pan=.902-.659*pick;
    const r=3.392-.754*pick,hi=y+.184+.249*pick;
    const mid=x+.358*pick,back=z-.377*pick;
    camera.position.set(mid+Math.sin(pan)*r,hi+.137+.205*pick,back+Math.cos(pan)*r);
    camera.lookAt(mid,hi,back);
 }else{
    camera.position.set(x+Math.sin(a)*d,y+.56-.21*u+(m.id==='loft'?.52:0),z+Math.cos(a)*d);camera.lookAt(x,y,z);
 }
}
function playExchange(){
 tagLight.intensity=0;
 const shot=mode==='delivery'&&filmT<exchangeLength;
 for(let i=0;i<handoffPage.length;i++)handoffPage[i].visible=shot&&MAIL[i]===waking;
 if(!shot)return;
 const m=waking,idx=MAIL.indexOf(m),host=courierBoxes[idx],p=handoffPage[idx];
 const t=filmT,u=ss(.15,1.18,t),lift=Math.sin(Math.PI*u);
 const x=m.x-.25,z=m.z+1.45,y=groundAt(x,z);
 TK.root.visible=true;TK.root.position.set(x,y,z);TK.root.rotation.y=hostFace;
 TK.body.rotation.set(-.037-.1*lift,0,0);TK.body.scale.set(1,1,1);TK.body.position.y=.76;
 const j=TK.j;
 j.lL.rotation.set(.04,0,-.037);j.lR.rotation.set(-.075,0,.04);
 j.kL.rotation.x=j.kR.rotation.x=-.028;
 j.aL.rotation.set(.28+1.1*lift,0,-.12);j.aR.rotation.set(.7+.75*lift,0,.1);
 j.eL.rotation.set(.24+.28*lift,0,0);j.eR.rotation.set(.59-.24*lift,0,0);
 j.head.rotation.set(.12+.17*lift,-.09,0);j.torso.rotation.set(0,0,.013);
 letter.grp.visible=false;
 const h=lerp(y+1.05,m.y+host.person.position.y+host.person.scale.y*.995,u);
 p.position.set(x+lerp(.43,1.46,u),h+lift*.54,z-lerp(.18,1.03,u));
 p.rotation.set(-.24+lift*.31,.34+lift*.46,-.17+.27*u+lift*.52,'XYZ');
 postPaper(host,p,t,x,y,z);
 tagLight.position.copy(p.position);tagLight.position.z+=.4;tagLight.intensity=.75+lift*.6;
}
