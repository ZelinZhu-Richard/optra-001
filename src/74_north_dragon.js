/* A bronze bell hangs below the fork of the antler. Its ferrule rides
   the skull and the returning line follows the moving clapper. */
function northMakeDragon(parent,stair=false){
 const actor=makeWyrm(stair);
 parent.add(actor.root);
 actor.shadow.visible=false;
 const bell=branch(actor.skull,1.924,2.374,1.647);
 const bronze=0xb25d17,edge=0xffc350,light=0xfff696;
 const s=new Sheet(false).at(0,0,0);
 s.ring(7,.04,-.833,.039,0,0xac180e);
 s.ring(9,.283,-.947,.128,-.732,edge,bronze);
 s.ring(9,.412,-1.391,.276,-.924,bronze,edge);
 s.ring(9,.506,-1.488,.41,-1.356,edge,bronze);
 s.ring(9,.526,-1.586,.512,-1.475,light,edge);
 s.disc(9,.516,-1.582,0x591523,-1);
 s.at(0,-1.659,0).lump(.196,.33,7,light,edge);
 jointModel(bell,s);
 actor.root.traverse(o=>{
    if(!o.isMesh)return;
    o.castShadow=o.receiveShadow=false;
    if(o.material.emissive)o.material.emissive.setHex(0x13343d);
 });
 actor.bell=bell;
 return actor;
}
function northDragon(v,q,h){
 const b=v.dragon,{t,n,side,m,g,mark,echo,soft}=h;
 const local=northAxes(h);
 const open=ss(213,411,n),depart=ss(2491,2728,n);
 const reach=g?.left??1e5;
 const wind=ss(308,189,reach)*ss(108,169,reach),fire=ss(211,156,reach)*ss(86,131,reach);
 const ring=m?.grade?ss(76,111,mark)*ss(199,137,mark):0;
 const bend=m?.echo?edgeFlex(echo*STEP):0;
 const coil=Math.sin(t*1.141+.519*side);
 const falls=ss(578,719,n)*ss(1002,871,n);
 const sail=ss(1837,2061,n)*ss(2460,2274,n);
 const spire=ss(921,1052,n)*ss(1337,1152,n);
 const x=side*(-17.85*(1-open)+5.626*coil)+21*depart+4.81*falls-7.925*sail+5.212*spire;
 const y=5.942+1.903*Math.sin(t*1.466)+7*(1-open)+19.896*depart+.472*wind-2*falls-1.352*sail;
 const d=24.128+3.756*Math.sin(t*1.167)-5.721*fire+5.72*ring+16*(1-open)-9*depart;
 const where=local(x,y,d);
 where.y+=31.448*ss(2616,2771,n);
 const appear=ss(198,339,n)*ss(2781,2605,n);
 b.root.visible=appear>0;
 if(!b.root.visible)return;
 const power=m?.echo===2?1.4:1;
 const recoil=m?.echo&&echo<137?{age:echo*STEP,side,weight:power,k:bend*power}:null;
 b.move({b:{move:'script',state:'wind'}},t*.864,{wind,attack:fire,breakdown:0,
    phase:.16,release:0,intro:0,recoil});
 const target=local(0,1.322,0);
 b.body.position.y*=.284;
 b.root.position.copy(where);
 b.root.scale.setScalar((1.582+.207*wind+.251*ring)*appear);
 const dx=where.x-target.x,dz=where.z-target.z;
 const head=Math.atan2(dx,dz)+(-.209*coil+.82*(1-open)+1.91*depart)*side;
 b.root.rotation.set(-Math.atan2(where.y-target.y,Math.hypot(dx,dz))*.825-.149*fire+.095*ring+.616*depart,
    head,soft*(.199*Math.cos(t*1.618)+.191*fire-.316*ring),'YXZ');
 const jingle=m?.echo&&echo>=0?Math.sin(echo*.18)*ss(93,7,echo):0;
 b.bell.rotation.set(-.193+.3*fire,0,soft*(.349*Math.sin(t*2.761)-.33*ring+.891*jingle));
 b.bell.position.set(1.924,2.374,1.647);
 b.root.updateMatrixWorld(true);
 const unfurl=m?.grade?ss(2,69,mark)*ss(221,146,mark):0;
 if(unfurl>0){
    const hook=b.bell.getWorldPosition(crewV());
    const tall=ss(1.318,.448,camera.aspect);
    const hover=local(-side*(2.812-1.324*tall)+.148*tall*q.x,6.466,11.064);
    hover.lerp(hook,1-unfurl);
    b.bell.position.copy(b.skull.worldToLocal(hover.clone()));
    let from=hook;
    for(let j=1;j<=18;j++){
       const u=j/18,sag=unfurl*Math.sin(u*Math.PI);
       const to=hook.clone().lerp(hover,u);
       to.y-=2.018*sag;
       const width=sag*(1.625+.398*Math.sin(t*4.557+u*6.81))*side;
       to.x+=width*Math.cos(h.yaw);to.z-=width*Math.sin(h.yaw);
       wickStitch(v,from,to,.073,.073,0x761a28,.913*unfurl);
       wickStitch(v,from,to,.032,.032,0xffce65,.936*unfurl);
       if(j%4===0)v.shine.dot(to.x,to.y,to.z,.873,0xff991a,.49*unfurl);
       from=to;
    }
 }
 v.mouth=b.jaw.localToWorld(crewV(0,.087,-1.692));
 v.bell=b.bell.localToWorld(crewV(0,-1.638,0));
 v.shine.dot(v.bell.x,v.bell.y,v.bell.z,1.622+5.713*ring,0xffc633,.686+.192*ring);
 if(wind>0)v.shine.dot(v.mouth.x,v.mouth.y,v.mouth.z,7.836*wind,0x79ebf5,.563*wind);
}

function northDusk(){
 if(!['play','photo','pause'].includes(mode))return;
 const glow=northSunset;
 const fade=trip.north?1:glow?.book===journal?ss(1.983,0,clock-glow.at):0;
 if(!fade){northSunset=null;return;}
 const n=trip.north?.tick??glow.n;
 // Night falls over the cape. Clearing the last line brings back dawn
 // in the west just before the courier drops into the Back Pages.
 const k=ss(156,544,n)*ss(2918,2514,n)*fade;
 if(!k)return;
 const cool=ss(312,1456,n)*ss(2538,2111,n);
 const wash=(c,warm,night)=>c.lerp(tmpB.setHex(warm).lerp(tmpA.setHex(night),cool),k);
 wash(U.uSky0.value,0xffaf78,0x7879ca);
 wash(U.uSky1.value,0xb5546d,0x272774);
 wash(U.uSky2.value,0x221952,0x0a0e3c);
 wash(U.uSunCol.value,0xffbf72,0xffc0bc);
 wash(scene.fog.color,0xe5936d,0x49418d);
 wash(hemi.color,0xffdddc,0x9ebffa);
 wash(hemi.groundColor,0xac6273,0xbb6799);
 wash(sun.color,0xffad5b,0xffd786);
 hemi.intensity=lerp(hemi.intensity,1.435+.079*cool,k);
 sun.intensity=lerp(sun.intensity,2.566-1.029*cool,k);
 U.uDusk.value=lerp(U.uDusk.value,.427+.474*cool,k);
 polarInk.value=Math.max(polarInk.value,cool*k*.751);
}
