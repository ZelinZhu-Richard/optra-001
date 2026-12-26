/* One letter, two hands, a hundred answers. The three lights work
   independently: illumination of the room, propagation through the
   street windows, then lighter-than-air lanterns from the roofs. */
function crewEveningView(v,q,shot,n,t){
 const a=crewLead(q);
 const night=shot==='self'&&n===0?ss(0,3.8,t)*.48:shot==='lamp'?.48+.52*ss(0,3,t):1;
 const time=q.clock*CREW_DT+t;
 const k=CALM?1:night;
 const twilight={...q.climate,sun:0,night:lerp(q.climate.night,.986,k),rain:(1-k)*q.climate.rain};
 const front=shot==='friends',high=shot==='together'||front;
 const anchor=high?{x:9.854,y:98.201,z:-206.961}:a;
 crewTone(v,anchor,time,twilight);
 v.sc.fog.color.lerp(crewPigment(0x242048),k*.773);
 v.sc.fog.far=lerp(v.sc.fog.far,767,k);
 v.hemi.color.set(0xc7eaff).lerp(crewPigment(0x97d2ff),k);
 v.sun.intensity*=1-.373*k;
 v.key.intensity+=.391*k;
 v.key.color.set(0xffe7dc).lerp(crewPigment(0xffb966),k);
 let wave=-100;
 if(shot==='lamp')wave=CALM?42:lerp(-12,52,ss(.624,3.723,t));
 if(shot==='self'&&n>0)wave=61;
 if(shot==='return')wave=CALM?730:64+t*98.31;
 if(high)wave=730;
 v.stone.userData.u.reply.value.set(wave,1);
 if(high){
    // The burning letters bounce warm light back onto the four faces.
    v.key.position.copy(v.key.target.position).add(crewV(-1.449,1.643,front?3.573:-3.573));
    v.key.intensity=front?2.831:2.342;v.key.color.set(0xffcd91);
    v.hemi.intensity=1.248;
    v.sun.position.copy(v.sun.target.position).add(crewV(13.55,10.132,front?-32.21:32.21));
    v.sun.color.set(0xb8d7ff);v.sun.intensity=2.541;
 }
 crewProcession(v,q,wave,t);
 // Hide the battle silhouette in cutaways. Every courier is recast in
 // the final shot, even if they fell while a teammate finished the run.
 for(const m of v.heroes)if(m)m.mesh.visible=false;
 for(const r of v.foes.values())r.mesh.visible=false;
 if(v.sails)for(const g of v.sails)if(g)g.mesh.visible=false;
 if(v.fx)for(const s of v.fx.spirits)if(s)s.mesh.visible=false;
}
function crewLastLook(v,q,t,aspect){
 // A high, unbroken sweep. As the far bank lights the press falls
 // out of view and the last end of the bridge comes into the frame.
 const u=ss(-.762,8.219,t),h=ss(-1.17,5.08,t);
 const target=crewV(-19+21*u,32.716-12.728*h,-97+198*h);
 const eye=crewV(159.8-127.941*u,172-27*u,-254.67+160*h);
 for(const b of v.blocks)if(b.building)b.building.visible=true;
 return [target,eye,58+6*clamp(1.312-aspect,0,1)];
}
function crewAllHome(v,q,t,aspect,front=false){
 const k=ss(-.681,7.064,t);
 const x=9.862,y=98.201,z=-205.952;
 const points=[[-.557,.104,-.049],[1.726,-.179,-.021],[-1.599,.359,.144],[.539,-.334,-.236]];
 for(const [i,[dx,dz,heading]] of points.entries()){
    const a=q.heroes[i],arm=a.arm;
    let r=v.heroes[i];
    if(!r||r.arm!==arm){
       crewDropRig(r);v.heroes[i]=r=crewRig(i,arm);v.sc.add(r.mesh);
    }
    r.mesh.visible=true;r.aperture.w=0;
    const turn=ss(.409,1.937,t)*ss(5.159,2.738,t);
    const yaw=Math.PI+(front?[.171,-.254,.306,-.17][i]:heading+(i===3?-.171:i===0?.246:.016)*turn);
    const actor={...a,x:x+dx,y,z:z+dz,yaw,travel:null,climb:null,swim:false,glide:false,
       hp:1,action:null,vx:0,vy:0,vz:0,entry:0,stun:0,flash:0,fade:1,ground:true};
    const talk=(front?i===0:i===3)&&t<3.92?(.56+.46*Math.sin(t*16.81))*(.52+.49*Math.sin(t*5.01)):0;
    crewPose(r,actor,t+1.21*i,{relax:1,wind:2.161,talk,friends:front?{t}:null});
    if(!front){
       r.j.neck.rotation.y+=(i===3?-.364:i===0?.479:0)*turn;
       r.j.neck.rotation.x+=.126*turn-.098;
    }
 }
 if(front){
    const zoom=clamp((aspect<.813?.899:1.114)/aspect,1,3.17);
    const at=crewV(x-.211+.357*k,y+1.214+.08*k,z+.071);
    const eye=crewV(x+1.255-1.967*k,y+1.628-.327*k,z+(6.282-.82*k)*zoom);
    return [at,eye,42.54];
 }
 const scale=clamp(Math.pow(1.13/aspect,.676),1,1.973);
 const at=crewV(x+.417-k*.649,y+1.682+.289*k,z+1.629);
 const eye=crewV(x-1.792+3.083*k,y+2.839+.62*k,z-(3.906+1.127*k)*scale);
 for(const b of v.blocks)if(b.building)b.building.visible=true;
 return [at,eye,53.669];
}
function crewNightLights(v,q,shot,t){
 const fx=v.fx?.q===q?v.fx:crewBindFX(v,q);
 const {paint,add}=fx;
 paint.begin(v.cam);add.begin(v.cam);
 const power=v.stone.userData.u.reply.value.x;
 if(shot==='lamp'){
    const h=v.field.address.house;
    const focus=crewV(h.x,h.y+5.819,h.z+4.605);
    const amount=ss(-2,18,power);
    add.card(focus,7.617,6.162,0xff913b,.771*amount);
    add.card(focus,1.807,1.847,crewFoil,.574*amount,5,t*.175);
    for(const d of [-1,1]){
       add.card(crewV(h.x+d*3.041,h.y+2.041,h.z+4.562),4.2,3.682,0xff8321,.573*amount);
    }
    for(let j=0;j<57;j++){
       const u=(hash2(j,72)+t*.18)%1;
       const k=ss(0,.27,u)*ss(1,.841,u)*.89;
       const p=q.field.address.box;
       const r=1.741*Math.sin(u*Math.PI),w=u*7.63+j*4.223;
       const pos=crewV(lerp(p.x,focus.x,u)+Math.sin(w)*r,lerp(p.y+1.77,focus.y,u)+Math.cos(w)*r*.676,lerp(p.z,focus.z,u));
       add.card(pos,.068,.071,crewFoil,k,5,t*.713+j);
       add.card(pos,.371,.325,crewOld,.461*k);
    }
 }
 if(shot==='together'||shot==='return'||shot==='friends'){
    for(const p of q.field.houses){
       const d=Math.hypot(p.x,p.z+288.77);
       const alpha=ss(d-11,d+4,power),burst=alpha*ss(d+51,d+9,power);
       const a=crewV(p.x,p.y+(p.tip||0)*.372,p.z);
       add.card(a,16.677,18.381,0xff8a25,alpha*.113+.541*burst);
       if(burst>.043)add.card(a,11.311,9.229,crewGold,burst*.729,5,t*.119);
    }
 }
 paint.end();add.end();
}
