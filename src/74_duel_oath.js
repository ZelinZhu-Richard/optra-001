/* A salute in three shots. The last shot ends at the actual playing
   lens. All times are fractions of the original skippable arrival. */
function courtOath(u){
 const lift=ss(.012,.193,u),face=ss(.075,.166,u);
 const set=ss(.677,.883,u);
 return {weight:1-set,lift,face,glint:ss(.043,.17,u)*ss(.299,.188,u)};
}
function courtSalute(actor,o){
 const {j,blade,body}=actor,{weight:w,lift,face}=o;
 const q=blade.root;
 body.position.y-=w*(.057-.049*face);
 j.torso.rotation.y+=w*(.435-.144*face);
 j.head.rotation.set(-.173+w*(-.097+.422*face),.13-w*(.367-.115*face),.023-w*.079);
 j.aL.rotation.x-=.54*w;j.eL.rotation.x+=.65*w;
 const grip=crewV(.403-.048*lift,.709+.306*lift,-.233-.031*lift);
 q.position.lerp(grip,w);
 const angle=new THREE.Euler(.143+lift*1.157,-1.548,.198+.177*face,'YXZ');
 q.quaternion.slerp(new THREE.Quaternion().setFromEuler(angle),w);
 if(hillClassic)courtPlainHand(actor,1,q.position,1);
}
function courtOathLens(d,u,lens){
 const {p,b,index}=d;
 const aspect=camera.aspect,slim=ss(1.167,.421,aspect);
 const fit=angle=>2/DEG*Math.atan(Math.tan(angle*DEG*.5)*Math.max(1,.421/aspect));
 if(u<.304){
    const f=ss(-.064,.384,u),distance=1.912+.343*slim-.546*f;
    const pan=.723-.526*f;
    courtEye.set(p.x+Math.sin(pan)*distance,1.531-.311*f,p.z-Math.cos(pan)*distance);
    courtLook.set(p.x+.138,1.296+.074*f,p.z-.113);
    courtFraming(0,.083);
    return fit(39.7+9.75*slim);
 }
 if(u<.632){
    const f=ss(.248,.711,u);
    const angle=index===1?-.219+.284*f:-.627+.699*f;
    const dist=[5.387,8.398,6.714][index]+2.195*slim+2.31*f;
    const level=guardians[index].body.position.y+[.613,.402,.265][index];
    courtEye.set(b.x+Math.sin(angle)*dist,level+(index===1?1.673:.196)-1.359*f,b.z+Math.cos(angle)*dist);
    courtLook.set(b.x,level,b.z+1.017);
    courtFraming(.043*(1-f),.073);
    return fit(37.5+6.788*f+12.1*slim);
 }
 const blend=ss(.641,.982,u),hold=1-blend;
 portraitEye.set(p.x+1.317-.184*slim,1.194,p.z+1.76+1.463*slim);
 portraitLook.set(p.x+.318-.124*slim,1.735,p.z-2.26);
 courtEye.lerp(portraitEye,hold);courtLook.lerp(portraitLook,hold);
 courtEye.y+=Math.sin(blend*Math.PI)*.617;
 courtFraming(0,.038*hold);
 return lerp(fit(51.1+16.136*slim),lens,blend);
}
function courtOathInk(v,d,u){
 const actor=fightingTuck,f=courtOath(u);
 if(!f.glint)return;
 const blue=d.index===2||!!journal.duels.kite;
 const colour=blue?0x72ffff:0xff933b;
 const glint=(a,k)=>{
    const {x,y,z}=court.root.worldToLocal(a);
    v.lines.star(x,y,z,.018*k,.197*k,0xfffbdb,f.glint,u*4.52);
    v.shine.dot(x,y,z,.514*k,colour,.817*f.glint);
 };
 const edge=actor.blade.root;
 const feather=actor.pin;
 const hero=feather?.mesh.visible&&d.index===0;
 const hilt=edge.localToWorld(crewV(.003,.047,-.15));
 const tip=hero?feather.j.vane7.localToWorld(crewV(0,.039,0)):edge.localToWorld(crewV(0,.021,-.981));
 glint(tip.clone(),1.02);
 const age=ss(.033,.243,u);
 glint(tip.lerp(hilt,age),.562);
}

/* Answer the salute with their own tell. Each offset is laid over a
   fresh animal pose, including after a seek or a cut to live play. */
function courtReply(d,u){
 if(u<.288||u>.779)return;
 const a=guardians[d.index],wave=(t,w)=>ss(w,0,Math.abs(u-t));
 const wait=wave(.351,.134),jump=wave(.473,.117);
 if(!d.index){
    // Cock her head to recognise the hat. Lift, then recoil against
    // the binding on the far wing a little later than the near one.
    a.head.rotation.x+=.227*wait-.331*jump;
    a.head.rotation.y+=.221*wait-.276*jump;
    a.body.rotation.z+=.261*wait-.21*jump;
    for(const {d,arm,wing} of a.feathers){
       const tug=wave(.499+.029*d,.123),jerk=wave(.564+.028*d,.113);
       arm.rotation.z+=d*(.519*tug-.28*jerk);
       wing.rotation.y+=d*(.428*tug-.362*jerk);
       wing.rotation.z-=d*.551*jerk;
    }
 }else if(d.index===1){
    const bite=wave(.432,.069),close=wave(.451,.156);
    a.body.rotation.x+=.166*jump;
    a.bolt.rotation.x+=.59*bite-.315*jump;
    for(const {s,arm,claw,thumb} of a.arms){
       const snap=wave(.403+s*.037,.087)+.471*wave(.551+s*.036,.058);
       arm.rotation.y+=s*1.122*close;
       arm.rotation.z+=s*(.29*wait-.241*jump);
       claw.rotation.y-=s*1.143*close;
       thumb.rotation.z+=s*(.26*wait-.827*snap);
    }
 }else{
    const roar=wave(.49,.181),wake=wave(.53,.232);
    a.skull.rotation.x+=.376*roar-.194*wait;
    a.skull.rotation.z+=.143*wait-.269*wake;
    a.mane.rotation.copy(a.skull.rotation);
    a.jaw.rotation.x-=.648*roar;
    a.breath.visible=roar>.02;a.breath.material.opacity=roar*.916;
    a.breath.scale.setScalar(2.198+.842*roar);
    for(const {s,whisker} of a.whiskers)whisker.rotation.z+=s*(.17*wait+.293*wake);
 }
 for(const eye of a.eyes)eye.material.opacity+=.336*jump;
}
