/* A miller's stretching frame over the flood. The carpet is drawn
   in metres on the drum, with twenty embroidered birds. Each fills
   with the lamp colour when its traveller reaches the balcony. */
function crewLoomFace(v,r){
 const g=new THREE.CylinderGeometry(r+.323,r+.434,1.3,112,1,false);
 const m=new THREE.MeshLambertMaterial({color:0xffffff});
 const u=v.homed={value:0};
 m.userData.u={edgeR:{value:r},homed:u,tc:v.sky.tick};
 const mat=inject(m,'varying vec3 loc;','loc=position;',
    'varying vec3 loc;uniform float edgeR,homed,tc;',`
    vec2 X=loc.xz;
    float d=length(X),angle=atan(X.x,X.y)*.159154943+.5;
    float px=max(.0005,length(fwidth(X))*.561);
    float z=edgeR-d;
    vec4 pulp=texture2D(uNoise,X*.0412);
    vec3 sea=vec3(.021,.082,.128),blue=vec3(.065,.213,.237);
    vec3 jade=vec3(.134,.331,.296),gold=vec3(.676,.384,.096);
    float wave=.636*pulp.a+.364*pulp.r;
    float hem=step(z,2.52)+step(abs(d-4.76),.277)+step(abs(z-3.386),.143);
    vec3 pad=mix(mix(blue,jade,.861*wave),sea,min(hem,1.)*.774);
    vec2 line=abs(fract(.391*X+.5)-.5)*2.558;
    float seam=1.-smoothstep(.009,.027+px,min(line.x,line.y));
    float edge=abs(2.*fract(20.*angle+.5)-1.);
    float spoke=1.-smoothstep(0.,.04+px,edge*d*.16);
    vec2 yarn=vec2(sin(147.25*X.x),cos(139.83*X.y));
    float closeUp=(1.-smoothstep(.016,.054,px))*.033;
    pad*=.94+.097*wave+closeUp*(yarn.x+yarn.y)-.096*seam-.087*spoke;
    float crown=min(min(abs(z-.215),abs(z-2.516)),min(abs(z-3.318),abs(d-4.76)));
    float dash=step(.247,fract(180.*angle));
    float rim=(1.-smoothstep(.029,.048+px,crown))*(.346+.583*dash);
    float stars=abs(fract(angle*20.)-.5);
    float halfBand=abs(d-(edgeR-1.284));
    float stitch=abs(stars*6.74+halfBand*2.321-1.883);
    float cut=1.-smoothstep(.043,.077+px,stitch);
    pad=mix(pad,gold*(.81+.41*pulp.a),max(rim,cut*.692));
    // Two opposing feathered wings with a split tail, printed once
    // at the centre and twenty times in the embroidered border.
    vec2 bird=d<6.?X*.266:vec2((fract(angle*20.)-.5)*4.77,z-1.344);
    float wing=abs(bird.x),feather=bird.y;
    float A=abs(feather-.491*wing+.109);
    float B=.133*(1.-wing)+.176*step(.269,wing)*(1.-wing);
    float pin=max(A-B,wing-1.);
    float tail=max(abs(feather+wing*1.19+.074)-(.163-.207*wing),wing-.539);
    float swan=1.-smoothstep(.001,px*(d<6.?.284:1.),min(pin,tail));
    float lit=step(floor(angle*20.)+.5,homed)*step(6.,d);
    vec3 fire=mix(vec3(.866,.334,.083),vec3(1.85,1.12,.331),lit);
    pad=mix(pad,fire,swan*(d<6.?.442:1.));
    float dye=abs(sin(10.*angle*6.2831853+.751*d));
    float goldPurl=(1.-smoothstep(.011,.023+.711*px,dye))*smoothstep(17.4,21.4,d);
    pad=mix(pad,gold,.277*goldPurl);
    // Pinpricks of light travel outward with the moving rainwater.
    float fall=fract(2.11*wave+.293*tc);
    float wet=smoothstep(.537,.638,wave);
    vec3 V=normalize(vViewPosition);
    float sheen=pow(max(0.,dot(V,reflect(normalize(vec3(-.36,.631,-.742)),vNormal))),19.);
    diffuseColor.rgb=pad*(.891+.143*pulp.b-.269*wet+.037*fall)
       +vec3(.291,.279,.183)*sheen*(.421+wet);
    if(loc.y<.632)diffuseColor.rgb=mix(sea,gold,step(.833,fract(loc.y*2.733)));
    `);
 const mesh=new THREE.Mesh(g,mat);mesh.position.y=-.65;
 mesh.receiveShadow=true;v.sc.add(mesh);
}
function crewLoftBeacon(S,x,y,z,k){
 S.at(x,y,z,0);
 S.rod([0,0,0],[0,1.073*k,0],.163*k,.094*k,crewOcean,7);
 S.rod([0,.437*k,0],[0,.581*k,0],.195*k,.154*k,crewGold,7);
 S.rod([0,.933*k,0],[0,1.019*k,0],.347*k,.329*k,crewOld,7);
 S.gilt(2.14).jewel(0,1.246*k,0,.259*k,.369*k,.259*k,0xff9d38,9,6).gilt(0);
 S.hoop([0,1.239*k,0],[0,1,0],.266*k,.026*k,crewGold,9,4);
 S.rod([0,1.509*k,0],[0,1.766*k,0],.326*k,.038*k,crewSlate,8);
 S.jewel(0,1.789*k,0,.093*k,.117*k,.093*k,crewGold,6,3);
}
function crewLoftWaterline(v,r){
 const s=new CrewClay();
 for(let i=0;i<40;i++){
    const a=i*TAU/40,c=Math.cos(a),f=Math.sin(a);
    if(c<-.886)continue;
    const point=(u,R,y)=>[R*Math.sin(a+u*TAU/40),y,R*Math.cos(a+u*TAU/40)];
    const e=r+.31; s.reset();
    const b=point(-.5,e,-.017),d=point(.5,e,-.017);
    s.rod(b,d,.166,.166,i%2?crewTeal:crewGold,8);
    s.rod(point(-.5,e+.218,.098),point(.5,e+.218,.098),.097,.097,crewOld,7);
    for(const sign of [-1,1]){
       s.rod(point(.47*sign,e,-.023),point(1.118*sign,e-.436,-3.847),.148,.213,crewBronze,6);
    }
    if(i%2===0)crewLoftBeacon(s,e*f,.04,e*c,.721);
    else{
       s.rod(point(0,e,-.066),point(0,e,.431),.216,.146,crewOcean,9);
       s.jewel(e*f,.438,e*c,.139,.174,.139,crewGold,7,4);
    }
 }
 crewStack(v,s,{mat:crewBlockMat(v,0,false,r+.843)});
}
function crewLoomShelter(v){
 const s=new CrewClay();
 // A dry landing apron, two rows of children opposite, and the
 // chimney around which the only remaining kite line was tied.
 for(const [z,h,r] of [[-26.268,.201,14.6],[-44.612,-1.262,9.74]]){
    s.at(0,h,z,0);
    s.box(0,-1.993,0,r*2,3.831,4.971,crewTeal,crewSlate);
    for(let i=-4;i<=4;i++){
       const x=r*i*.229;
       s.box(x,-1.689,.171,.568,3.263,5.024,crewSlate,crewOcean);
       s.gilt(1.06).box(x,-1.673,2.677,.189,1.516,.081,0xffad44,0xffba34).gilt(0);
    }
    s.box(0,-.303,0,2*r+.694,.283,5.381,crewOld,crewGold);
    s.box(0,-.103,0,2*r+.916,.201,5.419,crewOcean,crewTeal);
    if(h<0)s.box(0,.146,-1.167,2*r,.317,1.901,crewSlate,crewLime);
    for(let i=-8;i<=8;i++){
       const x=r*i/8;
       s.box(x,-.004,1.986,r*.117,.017,.231,crewGold,crewGold);
    }
    for(const d of [-1,1]){
       crewLoftBeacon(s,d*(r-.461),h,z+1.72,1.601);
       crewLoftBeacon(s,d*(r-.461),h,z-1.932,1.209);
    }
 }
 s.at(0,-3.716,-47.862,.077);
 s.box(0,2.347,0,1.891,5.821,2.173,0xa53623,crewRose);
 for(let i=0;i<5;i++){
    s.box(0,1.757+i*.668,0,1.981,.091,2.232,crewOld,crewOld);
    if(i>1)s.hoop([0,1.677+.331*i,0],[.03,1,.071],1.442,.044,0xea2e21,14,5);
 }
 s.box(0,4.919,0,2.423,.397,2.563,crewLime,crewGold);
 s.box(0,5.391,0,1.933,.502,2.064,crewSlate,crewOcean);
 s.hoop([0,3.417,0],[.04,1,-.022],1.474,.107,0xd62521,12,5);
 s.reset();
 // The central balcony meets the round roof across a short bridge.
 s.box(0,-.079,-23.341,7.386,.162,2.588,crewOcean,crewSlate);
 crewStack(v,s,{shadows:false});
}


function crewLoomFan(v,x,y,z,d){
 const s=new CrewClay(),c=d===-1?0x14647a:0x941f2d;
 s.rod([0,0,-2.36],[0,0,1.46],.787,.474,crewOcean,11);
 s.hoop([0,0,.237],[0,0,1],1.047,.224,crewGold,14,6);
 s.hoop([0,0,-.539],[0,0,1],3.494,.122,crewOld,24,5);
 for(let i=0;i<6;i++){
    s.at(0,0,0,0,0,i*TAU/6);
    s.rod([0,.943,.122],[0,9.614,.12],.261,.127,crewOld,6);
    s.rod([0,2.181,.311],[0,9.694,.311],.09,.031,crewGold,5);
    const point=(k,a)=>[d*a*(1.248+.073*k),1.497+k*.748,
       -.846*a+.11*Math.sin(a*Math.PI)];
    for(let j=0;j<10;j++){
       const paint=j===3||j===8||j===9?c:j===1?crewOld:crewLime;
       const a=point(j,0),b=point(j,1),u=point(j+1,0),h=point(j+1,1);
       s.quad(a,b,h,u,paint);
       s.rod(u,h,.047,.026,j===9?crewGold:crewOcean,4);
       s.rod(b,h,.056,.061,c,5);
    }
    s.jewel(0,9.434,.088,.172,.339,.181,crewFoil,5,3);
    s.rod(point(8,1),point(9,0),.051,.034,crewGold,5);
    s.jewel(d*.894,6.19,-.324,.426,.653,.076,c,7,4);
 }
 s.reset().gilt(1.447).jewel(0,0,1.423,.671,.671,.423,0xff9d33,11,5);
 const fan=crewStack(v,s,{shadows:false});
 fan.position.set(x,y,z);fan.rotation.y=-d*.277;
 return fan;
}
function crewLoomStage(v){
 const r=v.field.radius;
 crewLoomFace(v,r);crewLoftWaterline(v,r);crewLoomShelter(v);
 const s=new CrewClay(),fans=v.fans=[];
 for(const d of [-1,1]){
    const x=d*24.88,z=-49.676,y=d<0?12.904:17.067;
    s.at(x,0,z,-d*.277);
    const c=d<0?0x166c78:0x942737;
    s.lathe([[-4.814,5.344,5.214,0,0,crewOcean],[-1.658,5.071,5.013,0,0,c],
       [-1.295,4.855,4.814,0,0,crewLime],[y-3.576,2.837,2.914,0,0,crewSlate],
       [y-3.357,4.192,4.178,0,0,crewOld],[y-3.091,4.024,3.985,0,0,c],
       [y-2.29,2.719,2.668,0,0,crewLime],[y+.997,2.493,2.473,0,0,crewSlate],
       [y+1.38,3.438,3.467,0,0,c],[y+1.728,3.192,3.184,0,0,c],
       [y+3.489,1.317,1.301,0,0,crewGold],[y+4.071,.161,.153]],12,crewSlate,.262,.092);
    for(let i=0;i<12;i++){
       const a=i*TAU/12,point=(h,r)=>[r*Math.sin(a),h,r*Math.cos(a)];
       s.rod(point(-4.517,5.309),point(y-3.165,2.904),.196,.098,crewSlate,7);
       s.gilt(1.466).rod(point(y-1.866,2.659),point(y-.479,2.581),.221,.241,0xff9e37,7).gilt(0);
       s.line([point(y+1.816,3.238),point(y+3.586,1.301),point(y+4.049,.21)],.06,crewGold);
    }
    crewFinial(s,0,y+4.792,0,1.191);
    s.reset();
    const fan=crewLoomFan(v,x-d*.861,y,z+2.994,d);
    fans.push(fan);
    for(let i=0;i<4;i++){
       const x=d*(36.199+7.791*i),z=-31.838+19.163*i;
       s.at(x,-4,z,-d*1.248);
       crewSpire(s,2.234+i,2.073+i*.352,2+((i+(d<0?1:0))%2),i,i<2);
    }
 }
 crewStack(v,s,{shadows:false});
 crewFarTown(v,92284,1.629);
 v.flood=crewFloodPeople();v.flood.mesh.castShadow=false;
 v.sc.add(v.flood.mesh);v.live.push(()=>crewDropRig(v.flood));
 v.sc.fog.near=32;v.sc.fog.far=138;
}
function crewLoomLife(v,q){
 const tick=q.t+(v.floodClock||0),life=1-(q.thread.lifted||0)/20;
 v.riders=crewFloodPlay(v,q,tick);v.ridersAt=tick;
 v.homed.value=v.riders.reduce((n,k)=>n+(k.lift===1),0);
 // Integrate by clock. The mill winds down as the storm abates.
 const age=(q.clock+(v.floodClock||0))/120;
 const dt=Math.min(1/16,Math.max(0,age-(v.fanLast||0)));
 v.fanLast=age;v.turns=(v.turns||0)+dt*(.061+.413*life);
 v.fans[0].rotation.z=v.turns;v.fans[1].rotation.z=.43-v.turns*1.31;
}
