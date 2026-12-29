/* Keep movement in screen space. The camera cuts to the moth only
   during the skippable passages, never while a signal is live. */
function moraFrame(g){
 const a=g.age,p=moraLocal(),q=moraLocal(moraCore(g));
 const tall=ss(1.45,.512,camera.aspect),lift=ss(0,5,p.y);
 const back=10.448+1.482*tall+ss(1,10,p.v)*3.21;
 let eye=[.822*p.x,6.025+.734*tall+.56*lift,p.v-back];
 let aim=[.342*p.x,1.481-.938*tall,p.v+7.652];
 let fov=62.48+9.675*tall;
 const shot=(from,to,degrees,u)=>{
    if(CALM)return;
    for(let i=0;i<3;i++){
       eye[i]=lerp(eye[i],from[i],u);
       aim[i]=lerp(aim[i],to[i],u);
    }
    fov=lerp(fov,degrees,u);
 };
 if(g.state==='rise'){
    const pan=ss(0,389,a);
    shot([5.182-8.74*pan,1.061+1.927*pan,-5.726+8.26*pan],[0,Math.max(.104,q.y*.837),18.132],
       42.14+19*tall,ss(573,389,a));
 }else if(g.state==='shift'){
    const h=moraFlourish(a/393);
    shot([-6.146+9.333*ss(23,377,a),.83,5.12],[q.x,q.y-.242,q.v],49.4+11*tall,h);
 }else if(g.state==='won'){
    const h=ss(0,273,a),far=ss(669,908,a);
    shot([6.178-7.96*h+4.12*far,2.318+1.629*h,-.38+1.621*h-11*far],
       [q.x,q.y-.354,q.v],48.79+15*tall+7.44*far,ss(13,271,a)*ss(931,850,a));
 }else if(g.state==='lens'){
    const h=ss(0,106,a);
    const end=moraLocal(moraLock(g));
    // Preserve a view of the footprint when it is behind the walker.
    const v=Math.min(p.v,lerp(p.v,end.v,h));
    const side=(p.v-v+back)*end.x/(16.242-end.v);
    eye=[lerp(eye[0],p.x+side,h),eye[1]+.246*h,v-back];
    aim=[lerp(aim[0],p.x-8.18*end.x/(16.242-end.v),h),aim[1]+.318*h,p.v+8.18];
 }else if(g.state==='open'&&!CALM){
    const h=ss(0,114,a)*ss(514,423,a);
    eye[1]+=.314*h;aim[1]-=.682*h;
 }
 if(!CALM){
    // One lens punch at the guard, another when an exposed knot parts.
    const age=(31-g.burst)/120;
    const force=g.last===21?1.18:g.last===8?.94:0;
    const recoil=(g.burst?force*edgeFlex(age):0)-.526*edgeFlex((49-g.flinch)/120);
    fov-=4.148*recoil;eye[1]-=.352*recoil;
    aim[1]+=.088*recoil;
 }
 const x=moraPoint(...eye),y=moraPoint(...aim);
 camera.position.set(x.x,x.y,x.z);camera.lookAt(y.x,y.y,y.z);
 if(Math.abs(camera.fov-fov)>.001){camera.fov=fov;camera.updateProjectionMatrix();}
}
function moraDusk(g){
 return g.state==='rise'?ss(11,237,g.age):g.state==='won'?ss(792,361,g.age):1;
}
function moraLight(g){
 const u=moraDusk(g);
 if(!u)return;
 const second=g.state==='shift'?ss(62,264,g.age):g.phase;
 const tint=(v,a,b)=>v.lerp(tmpA.setHex(a),u*(1-second)).lerp(tmpA.setHex(b),u*second);
 tint(U.uSky0.value,0xf88975,0x8584f4);
 tint(U.uSky1.value,0x54338f,0x174686);
 tint(U.uSky2.value,0x130f43,0x0c1037);
 tint(scene.fog.color,0x95579d,0x535da9);
 tint(hemi.color,0xb6cbff,0xd6dbff);
 tint(hemi.groundColor,0xce8298,0xab68a2);
 hemi.intensity=lerp(hemi.intensity,1.732,u);
 sun.color.lerp(tmpA.setHex(0xffd7a5),u);
 sun.intensity=lerp(sun.intensity,2.875,u);
 scene.fog.near=lerp(scene.fog.near,46,u);
 scene.fog.far=lerp(scene.fog.far,351,u);
 const elevation=g.state==='rise'&&!CALM?lerp(.318,.109,ss(321,583,g.age)):.109;
 U.uSun.value.lerp({x:moraS,y:elevation,z:-moraC},u).normalize();
 solarOccultation.value.set(u,1,CALM?0:g.tick/120);
 polarInk.value=Math.max(polarInk.value,u*(.527+.312*second));
}
