/* Roof tiles. Artwork is in the two material coordinates used by
   lineSpot. The edge seam is a change in slope under the player's feet.
   Draw the very same array of triangles used to test that contact. */
function vermTiles(parent,run){
 const g=new THREE.BufferGeometry(),xy=new THREE.BufferAttribute(new Float32Array(run.verts.length*2),2);
 const pos=new THREE.BufferAttribute(new Float32Array(run.verts.length*3),3);
 const lit=new THREE.Vector3(),sweep=new THREE.Vector4(),flare=new THREE.Vector4();
 for(let i=0;i<run.verts.length;i++){
    const {u,v}=run.verts[i];xy.setXY(i,u,v);
 }
 g.setIndex(new THREE.BufferAttribute(run.faces,1));
 g.setAttribute('position',pos.setUsage(THREE.DynamicDrawUsage));
 g.setAttribute('tile',xy);
 const m=inject(new THREE.MeshLambertMaterial({side:THREE.DoubleSide,flatShading:true}),
   'attribute vec2 tile;varying vec2 eaves;','eaves=tile;',`
    varying vec2 eaves;
    uniform vec3 litStops,uMe;
    uniform vec4 hem,traveller,uCarEye,uMailSeal[2];
    vec3 foil=vec3(0.);
    float border(float d,float h,float px){return 1.-smoothstep(h-px*.55,h+px*.55,abs(d));}
    float notch(vec2 p,float r,float px){return border(abs(p.x)+abs(p.y)-r,.032,px);}
   `,`
    vec2 p=eaves;
    float px=max(.0034,length(fwidth(p))*.774);
    float detail=1.-smoothstep(.067,.29,px);
    float side=abs(p.y),car=floor(p.x*(1./16.));
    float f=mod(p.x,16.),bay=abs(f-8.),joint=8.-bay;
    float hot=car<2.5?litStops.x:car<5.5?litStops.y:litStops.z;
    float beam=1.-smoothstep(.054,.089+px,abs(mod(p.x*.47-uTime*3.49,23.)-11.5));
    vec4 thread=texture2D(uNoise,p*.281);
    // Keep the target roof intact when approaching from above.
    float roofHeight=cameraPosition.y-dot(vViewPosition,viewMatrix[1].xyz);
    bool carLayer=roofHeight>min(uMe.y,cameraPosition.y)+.02;
    vec4 nB=thread;
    ${vermSight}
    float grain=thread.a*.28+thread.r*.36+thread.g*.36-.5;
    float exposure=1.+.348*grain;
    vec3 gold=vec3(.946,.413,.046),hi=vec3(1.,.772,.217);
    vec3 lapis=vec3(.019,.033,.078),ink=vec3(.065,.012,.028);
    vec3 tide=vec3(.014,.172,.172),red=vec3(.502,.036,.02);
    vec3 dark=vec3(.261,.017,.022),milk=vec3(1.,.807,.475);
    // A field of small overlapping scallops cut out of dyed paper.
    float row=floor((p.y+.314)*1.611);
    vec2 tileP=vec2(fract(p.x*.893+row*.5)-.5,fract((p.y+.314)*1.611));
    float sc=tileP.y*.61+.176*tileP.x*tileP.x;
    float dotInk=hs(row*7.692+floor(p.x*.893+row*.5));
    float roll=1.-smoothstep(.022,.112+px,abs(sc-.33));
    float cut=border(sc-.304,.014,px);
    float panel=border(sc-.45,.012,px);
    float fold=border(sc-.347,.026,px);
    float lips=border(abs(tileP.x)-.5,.011,px);
    float accent=1.+(.14*roll+.086*panel+.24*fold-.31*cut-.15*lips+(dotInk-.5)*.092)*detail;
    float exterior=smoothstep(2.819-px*.72,2.819+px*.72,side);
    vec3 base=mix(red,dark,.09+.24*smoothstep(1.63,2.94,side));
    base=mix(base,mix(tide,lapis,.377+.47*smoothstep(3.38,5.14,side)),exterior);
    base*=accent;
    // Tiny leaf and star motes printed into the woodblock.
    vec2 star=vec2(tileP.x,tileP.y-.246);
    float tip=1.-smoothstep(.064,.098+px,abs(star.x)*1.09+abs(star.y)*.588);
    base+=mix(vec3(.125,.024,.002),vec3(.027,.061,.06),exterior)*tip*detail;
    float outer=border(side-5.11,.129,px);
    float narrow=border(side-4.831,.04,px);
    float darkTrim=border(side-2.689,.223,px);
    float band=border(side-2.779,.081,px);
    float stitch=border(side-2.416,.029,px);
    vec2 belt=vec2(mod(p.x+.3,.64)-.32,side-2.589);
    float stars=1.-smoothstep(.071-px*.5,.11+px*.5,abs(belt.x)*.626+abs(belt.y));
    base=mix(base,ink,darkTrim);
    base=mix(base,gold,max(max(band,outer),max(narrow,stitch)));
    base=mix(base,hi,stars*detail);
    // Wide bellows at each connection, subdivided into folded gussets.
    float bellows=1.-smoothstep(.692-px,.692+px,joint);
    float ribs=cos(25.13274*p.x);
    base=mix(base,mix(lapis,ink,.42+.38*ribs*detail),bellows);
    base=mix(base,gold,border(joint-.71,.063,px));
    base=mix(base,hi,border(joint-.883,.027,px));
    base=mix(base,gold,border(joint,.139,px)*.88);
    // The mail insignia. A folded gold arrow and its cut-out tail,
    // inside two stamped circles with four separate registration marks.
    vec2 seal=vec2(f-8.,p.y);
    float ringD=length(seal);
    float ring=border(ringD-1.16,.053,px);
    ring=max(ring,border(ringD-1.33,.019,px));
    ring=max(ring,border(ringD-1.49,.042,px)*step(.356,min(abs(seal.y),abs(seal.x))));
    float coin=1.-smoothstep(1.11-px,1.11+px,ringD);
    float wing=max(max(side-(.48-.39*seal.x),.4*seal.x+side-.473),-.283-side*.663-seal.x);
    float arrow=(1.-smoothstep(-.5*px,.5*px,max(wing,seal.x-1.019)))*coin;
    float split=border(seal.y,.013,px);
    base=mix(base,ink,.32*coin);
    base=mix(base,gold,ring);
    base=mix(base,mix(hi,gold,step(0.,p.y))*(1.-split*.58*detail),arrow);
    float stripe=border(side-3.9,.026,px);
    vec2 hook=vec2(mod(p.x+2.,4.)-2.,side-3.91);
    float diamond=notch(hook,.53,px);
    float glint=1.-smoothstep(.12,.197+px,abs(hook.x)+abs(hook.y));
    base=mix(base,gold,max(glint,max(stripe*.36,diamond))*exterior*detail*(1.-bellows));
    float lightRail=max(outer,band)*(.61+hot*.45);
    foil+=vec3(.199,.077,.009)*(lightRail+ring*.48+arrow*.47+glint*.47);
    foil+=vec3(.312,.15,.035)*beam*max(band,narrow);
    foil+=vec3(.099,.015,.008)*base.r;
    // A projected wing cuts the actual material, including its
    // accordion joints. The two blue stitches are the contact limits.
    if(hem.w>0.){
       float across=abs(p.y-hem.x);
       float dist=across-hem.y;
       float trail=hem.z-p.x;
       float zone=smoothstep(-.42,.22,trail)*(1.-smoothstep(29.,36.,trail))*hem.w;
       float tooth=abs(fract((trail+abs(across)*.67)*.358+uTime*.09)-.5);
       float saw=1.-smoothstep(.039,.081+px*.1,tooth);
       float fill=1.-smoothstep(-px,px*1.2,dist);
       base=mix(base,vec3(.027,.062,.337),zone*fill*.94);
       foil+=zone*(fill*vec3(.023,.063,.252)*(1.+saw*1.48)+
          (border(dist,.066,px)+.44*border(dist+.231,.024,px))*vec3(.174,1.,1.));
    }
    if(traveller.w>0.){
       float dx=p.x-traveller.x;
       float r=distance(p.xy,traveller.xy);
       float wide=step(.5,traveller.z);
       float front=mix(r,abs(dx),wide);
       float heat=1.-smoothstep(.089,2.51,front);
       float core=border(front-.581,.073,px);
       vec3 flint=mix(vec3(1.,.42,.047),vec3(.93,.039,.036),wide);
       foil+=traveller.w*(heat*heat+core*.48)*flint;
    }
    foil+=lip*vec3(1.17,.443,.043);
    diffuseColor.rgb=base*exposure;
   `,'totalEmissiveRadiance+=foil*(1.+uDusk);');
 m.userData.u={uCarEye:vermEyeLine,uMailSeal:vermMail,litStops:{value:lit},hem:{value:sweep},traveller:{value:flare}};
 const roof=new THREE.Mesh(g,m);roof.frustumCulled=false;
 roof.receiveShadow=roof.castShadow=true;parent.add(roof);
 return bed=>{
    vermWindow(trip.classRun);
    for(let i=0;i<bed.verts.length;i++){
       const v=bed.verts[i];
       pos.setXYZ(i,v.x,v.y,v.z);
    }
    pos.needsUpdate=true;
    g.computeVertexNormals();
    const d=caravan.duty;
    sweep.w=flare.w=0;
    if(d&&(d.phase==='charge'||d.phase==='cast')){
       const f=d.phase==='charge'?ss(0,.16,1-d.cue/d.start):1;
       if(d.move==='wing'||d.move==='split'){
          const half=d.move==='split',w=half?(trainWide+.73)*.5:2.084;
          sweep.set(half?(w-.73)*d.lane:d.lane,w,d.at,f);
       }else flare.set(d.at,d.lane,d.move==='thread'?1:0,f);
    }
    const flags=burningBanks();
    lit.set(flags&1?1:0,flags&2?1:0,flags&4?1:0);
 };
}
