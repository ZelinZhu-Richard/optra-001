/* Fold a band of inlaid foil into the edge of the printed paper.
   All distances here are in metres from the centre of the postmark.
   This lives on the existing floor, below every attack and foot shadow. */
function courtInlay(material){
 const u={beat:{value:new THREE.Vector4()},sunset:{value:new THREE.Vector4()}};
 material.userData.u={uCourtBeat:u.beat,uCourtLight:u.sunset};
 inject(material,
    'varying vec2 vStation;',
    'vStation=position.xz;',
    `varying vec2 vStation;
     uniform vec4 uCourtBeat,uCourtLight;
     float courtPen(float v, float w, float a){
       return 1.-smoothstep(max(0.,w-a),w+a,abs(v));
     }`,
    `{
      vec2 p=vStation;
      float t=uCourtLight.x;
      float turn=uCourtLight.z, clear=uCourtLight.w;
      float kind=uCourtLight.y;
      vec3 ink=kind<.5?vec3(.016,.092,.147):kind<1.5?vec3(.218,.027,.039):vec3(.011,.061,.116);
      vec3 foil=kind>1.5?vec3(.182,.841,.719):vec3(1.,.558,.113);
      vec3 tip=kind>1.5?vec3(.784,1.,.975):vec3(1.,.94,.641);
      float r=length(p);
      float az=atan(p.x+.00008,p.y+.00012);
      float a=az*.159154943;
      float aa=clamp(fwidth(r)*.63,.012,.132);
      // Moving shade on the backing paper. Keep the printed grain in the light.
      vec2 uv=p*vec2(.009,.021)+vec2(.064,.135)+vec2(-.0071,.0013)*t;
      float cloud=.718*texture2D(uNoise,uv).g+.282*texture2D(uNoise,2.26*uv.yx).g;
      float shade=smoothstep(.427,.681,cloud);
      float sunlit=1.-smoothstep(4.4,17.9,r);
      vec3 paper=diffuseColor.rgb;
      paper*=mix(vec3(1.),vec3(.563,.653,.842),shade*(.391+turn*.134+.375*(1.-sunlit)));
      paper*=.83+.17*sunlit;
      if(kind>.5&&kind<1.5)paper*=mix(vec3(.724,.811,1.57),vec3(1.,1.,1.37),sunlit);
      // Twelve fans, each with three leaves and a brass pin.
      float v=abs(fract(a*12.)-.5);
      float w=abs(fract(a*36.)-.5);
      float scallop=13.26+1.766*smoothstep(.063,.486,v);
      float leaf=scallop-.466+.853*w;
      float outer=1.-smoothstep(15.62,15.84,r);
      float band=smoothstep(scallop-aa,scallop+aa,r)*outer;
      float tongue=courtPen(r-leaf,.046,aa)+courtPen(r-scallop,.071,aa);
      float glint=pow(.5+.5*cos(az*6.+t*.773),4.);
      float dash=abs(fract(a*96.)-.5);
      float stitch=courtPen(r-15.412,.093,aa)*(1.-smoothstep(.21,.383,dash));
      float fold=courtPen(r-15.132,.036,aa)+courtPen(r-15.682,.045,aa);
      float pin=abs(14.361-r)+6.132*v;
      float barb=abs(12.29-r)+v*6.742;
      float line=clamp(tongue+stitch+fold+courtPen(pin-.552,.045,aa),0.,1.);
      float gold=clamp(courtPen(barb-.473,.059,aa)+courtPen(pin,.321,aa)+stitch,0.,1.);
      float stroke=courtPen(barb,.594,aa);
      paper=mix(paper,ink,.716*band);
      paper=mix(paper,ink,.507*stroke+.27*courtPen(r-11.58,.031,aa));
      paper=mix(paper,foil,.799*line);
      paper=mix(paper,tip,.861*gold);
      float flash=uCourtBeat.w;
      vec2 q=p-uCourtBeat.xy;
      float age=uCourtBeat.z;
      float distanceFromHit=length(q);
      float kiss=flash*(1.-smoothstep(.03,.784,age));
      float corner=1.-smoothstep(.1,7.,distanceFromHit);
      float pulse=1.-smoothstep(.3,2.87,abs(distanceFromHit-age*36.2));
      float shine=(.172*glint+.54*pulse*flash+.39*clear)*line;
      // Only the existing gold leaf carries the travelling highlight.
      diffuseColor.rgb=paper;
      totalEmissiveRadiance+=tip*(.083*line+shine*.576+kiss*.194*corner*corner);
    }`);
 return u;
}
function courtStrike(u,d,t,phase,clear,front){
 u.sunset.value.set(t,d.index,phase,clear);
 const hit=CALM||front?null:d.events.findLast(e=>e.type==='hit'||e.type==='perfect'||e.type==='sealbreak');
 if(!hit||t-hit.t>.961){u.beat.value.w=0;return;}
 const w=hit.type==='perfect'||hit.type==='sealbreak'?1:hit.k>1?.741:.351;
 u.beat.value.set(hit.x,hit.z,Math.max(0,t-hit.t),w);
}
