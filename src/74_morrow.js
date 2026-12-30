/* The second courier. Keep the real position of the other flight even
   where the two paths coincide. Part the ink at the player's wing and
   at the camera rather than nudging either pilot off the route. */
function morrowFoil(m){
 m.userData.u.uFork={value:new THREE.Vector4(0,0,0,0)};
 // Use the creases and original pigments to separate dark indigo folds
 // from lit silk. One stipple sample per pixel keeps the skin depth, so
 // looking through two wings never adds their colours together.
 m.transparent=false;m.depthWrite=true;
 return inject(m,
    'attribute vec3 aFinish;attribute vec3 aDist; varying vec3 vRib,vFoil;',
    'vRib=aDist;vFoil=aFinish;',
     `uniform vec4 uGuard,uCompanion,uFork,uShow; varying vec3 vRib,vFoil;vec3 lamp;
    float leaveClear(vec4 g,vec3 eye,vec2 curve){
       if(g.w<.01||eye.z>g.z+.61)return 1.;
       vec2 arc=(-eye.xy/max(.1,eye.z)-g.xy)*g.z;
       return smoothstep(.41,1.,length(arc*curve) / g.w);
    }`,
    `vec2 grain=floor(gl_FragCoord.xy);
    float seed=fract(52.982*fract(dot(grain,vec2(.06711056,.00583715))));
    float open=uShow.x*smoothstep(1.81,4.66,vViewPosition.z);
    open*=leaveClear(uGuard,vViewPosition,vec2(.75,1.));
    open*=min(leaveClear(uCompanion,vViewPosition,vec2(1.)),leaveClear(uFork,vViewPosition,vec2(1.)));
    if(seed>=open)discard;
    vec3 light=diffuseColor.rgb;
    float value=dot(light,vec3(.29,.58,.13));
    vec3 paper=mix(vec3(.031,.011,.16),vec3(.251,.062,.714),smoothstep(.021,.334,value));
    paper=mix(paper,vec3(.754,.363,.867),smoothstep(.28,.693,value));
    vec3 rim=1.-smoothstep(vec3(.001),vec3(.0016)+.642*fwidth(vRib),vRib);
    float seam=max(max(rim.x,rim.y),rim.z);
    float lit=smoothstep(.24,.95,vFoil.x);
    float shine=pow(max(0.,1.-abs(dot(normalize(vNormal),normalize(vViewPosition)))),3.);
    paper=mix(paper,vec3(.802,.723,.989),lit*.391);
    diffuseColor.rgb=paper*.857;
    lamp=.267*paper+vec3(.823,.352,.73)*(lit*.281+shine*.13+.312*seam);`,
    'totalEmissiveRadiance+=lamp;');
}
function morrowGlass(parent){
 const root=branch(parent);
 const actor=crewActor(0,{x:0,y:0,z:0,yaw:0},null,1);
 const pilot=crewRig(0,0,true),sail=crewGliderRig(0,3);
 root.add(pilot.mesh,sail.mesh);
 for(const r of [pilot,sail]){
    const m=r.mesh.material;
    morrowFoil(m);
    r.mesh.castShadow=r.mesh.receiveShadow=false;
    r.mesh.renderOrder=16;
 }
 const ink=chaseInk(root,18,176),shine=chaseGlows(root,19,36);
 return {root,actor,pilot,sail,ink,shine,
    clear:[pilot.aperture,pilot.secondAperture,pilot.mesh.material.userData.u.uFork.value]};
}
function morrowBody(a,q,p,visibility){
 const t=q.t,elapsed=q.open?t-q.opened:0;
 const yaw=p.yaw-q.vx*.023;
 Object.assign(a,{x:p.x,y:p.y,z:p.z,yaw,glide:q.open,sail:Math.max(0,elapsed*87),fade:visibility,
    ground:false,flight:97,stride:t*2.76,vx:p.fx*20-p.fz*q.vx,vz:p.fz*20+p.fx*q.vx,vy:q.vh+p.slope*17});
 return a;
}
function morrowPose(v,q,p,visibility){
 const {actor:a,pilot:r,sail:w}=v;
 const t=q.t,drawn=ss(.018,.384,q.open?t-q.opened:0);
 morrowBody(a,q,p,visibility);
 crewPose(r,a,t,{wind:.46});
 r.root.rotation.z=q.bank*.393;
 r.root.rotation.x=-1.18*(1-drawn)-.131*drawn+.148*q.flow;
 w.mesh.visible=q.open;
 if(q.open){
    crewSailPose(w,a,r,t);
    w.show.set(visibility*drawn,0,.456,1);
 }
 r.show.w=1;
}
function morrowFaint(q,b,eye){
 const range=Math.hypot(q.x-b.x,q.y-b.y,q.z-b.z);
 const depth=Math.hypot(eye.x-b.x,eye.y-b.y,eye.z-b.z);
 const across=Math.abs((b.x-q.x)*q.fz-(b.z-q.z)*q.fx);
 const behind=(q.x-b.x)*q.fx+(q.z-b.z)*q.fz;
 const overtake=ss(-.51,1.11,behind)*ss(4.5,.7,across);
 return (1-.822*overtake)*ss(.674,3.264,range)*ss(2.461,5.567,depth)*ss(133,82,range);
}
function morrowEdges(w){
 return [-1,1].map(d=>w.j['flap'+d].localToWorld(new THREE.Vector3(d*.57,0,.656)));
}
function morrowTrail(v,race){
 const wake=[];
 let walk=null;
 for(let t=0;t<race.run.tape.ticks;t+=5){
    walk=morrowSeek(race.run,t,walk);
    const q=walk.q;
    if(q.open&&q.t<27){
       const p=sparkPlace(q);
       crewSailFold(v.sail,morrowBody(v.actor,q,p,1),q.t);
       wake.push(morrowEdges(v.sail));
    }else wake.push(null);
 }
 return wake;
}
// Keep both fork targets legible, including when a trail runs right
// across a star. Use the same field of view for pigment and light.
function morrowWindow(g,at,w,lift=0){
 const center=compassPoint.set(at.x,at.y+lift,at.z).applyMatrix4(camera.matrixWorldInverse);
 const d=Math.max(.01,-center.z);
 g.set(center.x/d,center.y/d,d,d>.4?w:0);
}
function morrowClear(v,p,q){
 const [coat,gate,fork]=v.clear;
 morrowWindow(coat,p,1.676,1.36);
 gate.w=fork.w=0;
 if(q.next<6){
    const left=sparkMarks[q.next][0]-q.t,w=ss(4.94,3.93,left)*(2.03+ss(1,3,left)*.612);
    if(w){
       morrowWindow(gate,sparkTarget(q.next,q.next===1?-1:q.side),w);
       if(q.next===1)morrowWindow(fork,sparkTarget(1,1),w);
    }
 }
 const wing=v.sail;
 wing.aperture.copy(coat);wing.secondAperture.copy(gate);
 wing.mesh.material.userData.u.uFork.value.copy(fork);
}
function morrowLight(v,at){
 const eye=compassPoint.copy(at).applyMatrix4(camera.matrixWorldInverse);
 const d=-eye.z;
 let a=ss(2.4,6.72,d);
 if(a)for(const g of v.clear){
    if(g.w<.01||d>g.z+.61)continue;
    const r=Math.hypot((eye.x/d-g.x)*(g===v.clear[0]?.75:1),eye.y/d-g.y)*g.z/g.w;
    a*=ss(.41,1,r);
 }
 return a;
}
function morrowStreak(v,race,head,alpha){
 const {q}=head;
 const edge=morrowEdges(v.sail),{ink,shine}=v;
 for(let k=0;k<2;k++){
    let a=edge[k],start=alpha*morrowLight(v,a);
    const base=.64+.31*q.flow;
    shine.dot(a.x,a.y,a.z,1.73,0xffabf3,start*base);
    ink.star(a.x,a.y,a.z,.021,.192+.11*q.flow,0xfff5db,start,.31);
    const last=Math.floor((q.tick-1)/5);
    for(let i=0;i<21;i++){
       const b=race.trail[last-i]?.[k];
       if(!b)break;
       const age=(q.tick-5*(last-i))/105,t=1-age;
       const end=alpha*t*morrowLight(v,b);
       const w=.019*t*(1+q.rush*.62),wave=.834+.16*Math.cos(13*age-7*q.t);
       ink.line(a.x,a.y,a.z,b.x,b.y,b.z,w*1.53,w*1.52,0x542791,start*.82,end*.82);
       ink.line(a.x,a.y,a.z,b.x,b.y,b.z,w*.81,w*.75,0xffaae9,start*wave,end*wave);
       if((last-i)%3===0)shine.dot(b.x,b.y,b.z,1.247,0xeb77ef,end*.384);
       a=b;start=end;
    }
 }
}
function morrowDraw(a,q,p,race){
 let v=a.rival;
 if(v)v.root.visible=false;
 if(!race||race.rescue||q.t<1.45||q.t>=25.96)return;
 if(!v)v=a.rival=morrowGlass(a.root);
 const head=race.head=morrowSeek(race.run,q.tick,race.head);
 const other=head.q,mark=sparkPlace(other);
 const strength=ss(1.45,2.65,q.t)*ss(25.96,24.571,q.t)*ss(28,25,other.t);
 const alpha=morrowFaint(p,mark,camera.position)*strength;
 if(alpha<.015)return;
 v.root.visible=true;
 v.ink.clear();v.shine.clear();
 if(!race.trail&&!CALM)race.trail=morrowTrail(v,race);
 morrowClear(v,p,q);
 morrowPose(v,other,mark,alpha);
 if(other.open&&!CALM)morrowStreak(v,race,head,alpha);
 v.ink.finish();v.shine.finish();
}

// Frame the title in the empty half of the sky. Stay in the lens used
// by the flight, including the tight shot of the outstretched hand.
function morrowLens(q,p,poster=false){
 const slim=innerWidth<=670&&innerHeight>innerWidth*.98;
 // Block the film cover after Vesper has found her place in the shot.
 // Leave a little room for the swallow between her beak and the dial.
 const inset=ss(1.78,1.11,camera.aspect);
 if(poster&&!slim){camera.fov+=13+13*inset;camera.updateProjectionMatrix();}
 const framing=slim?0:poster?.128+.115*inset:.147*ss(.74,1.276,camera.aspect)+.061;
 const half=Math.tan(camera.fov*Math.PI/360);
 camera.rotateY(Math.atan(2*framing*half*camera.aspect));
 if(slim||poster)camera.rotateX(-Math.atan((slim?poster?.462:.42:.042)*half));
 camera.updateMatrixWorld();
}

function morrowFeatherLens(cover){
 // Drift under the canopy. Move the physical eye after positioning
 // Vesper, keeping the little swallow above the type in portrait too.
 const left=1-ss(0,5,cover.time),slim=ss(1.247,.66,camera.aspect);
 const s=Math.tan(camera.fov*DEG*.5);
 camera.translateX(-.124*left);camera.translateZ(.207*left);
 camera.rotateY((.043*left+.052*slim)*s);
 camera.rotateX(-Math.atan((.239+.182*slim)*s));
 camera.rotateZ(.033*left);
 camera.updateMatrixWorld();
}
