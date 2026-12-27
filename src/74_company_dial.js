/* Travertine, ink and hammered brass on top of an old tide clock.
   Filigree is drawn analytically in world metres, then faded under
   one pixel. There are no scrolling decals under the fighters. */
function crewClockFace(v,r){
 const g=new THREE.CylinderGeometry(r+.457,r+.604,1.263,128,1,false);
 const m=new THREE.MeshLambertMaterial({color:0xffffff});
 m.userData.u={edgeR:{value:r},tc:v.sky.tick};
 const mat=inject(m,'varying vec3 loc;','loc=position;',
    'varying vec3 loc;uniform float edgeR,tc;',`
    vec2 X=loc.xz;
    float d=length(X),a=atan(X.x,X.y)*.159154943;
    vec2 sizePx=fwidth(X);float meas=max(sizePx.x,sizePx.y)+.00001;
    vec4 rough=texture2D(uNoise,X*.0367);
    vec2 block=floor(X/vec2(2.,2.));
    float fb=fract(43.21311*fract(dot(block,vec2(.017189315,.01163638))));
    float spatter=texture2D(uNoise,X*vec2(.321,.798)).a;
    float stripe=abs(fract(a*24.+.5)-.5);
    float folds=.074*step(.25,stripe)*smoothstep(4.,7.,d);
    vec3 stone=mix(vec3(.19,.316,.324),vec3(.41,.479,.413),rough.a*.63+rough.g*.37);
    vec3 slate=mix(vec3(.031,.136,.166),vec3(.127,.257,.263),rough.g);
    vec3 metal=mix(vec3(.301,.137,.049),vec3(.866,.596,.209),.768*rough.r+.232*spatter);
    float M=edgeR-d;
    float border=step(M,3.21)+step(abs(d-7.192),.54);
    float seam=abs(fract(d/1.891+.5)-.5)*1.891;
    float weld=abs(fract(a*(d<4.?8.:d<11.?24.:48.)+.5)-.5)*d*.142;
    float crease=1.-smoothstep(.006,.024+meas*.6,min(seam,weld));
    vec3 deck=mix(stone,slate,clamp(border,0.,1.));
    deck=mix(deck,mix(slate,stone,.38),1.-smoothstep(2.827,2.845,d));
    float fillet=min(min(abs(d-2.812),abs(d-3.14)),min(abs(d-6.727),abs(d-7.689)));
    fillet=min(fillet,min(abs(M-.293),abs(M-3.21)));
    float gold=1.-smoothstep(.023,.046+meas*.567,fillet);
    float ticks=abs(fract(a*120.+.5)-.5);
    float tooth=step(ticks,.093)*step(abs(d-7.184),.291);
    float tide=step(abs(fract(a*60.+.5)-.5),.02)*step(abs(M-1.761),.864);
    float ridge=step(abs(fract(a*12.+.5)-.5),.18)*step(abs(M-1.36),.7);
    float spike=abs(fract(a*8.+.5)-.5);
    float lodestar=(.18+.34*step(.25,abs(fract(a*4.)-.5)))*(1.-d/5.6);
    float cardinal=step(spike,lodestar)*smoothstep(.78,1.2,d);
    deck=mix(deck,mix(metal,slate,.564),cardinal*.941);
    deck*=1.-.26*crease+.058*spatter-.029*fb+folds;
    gold=clamp(gold+.665*tooth+tide+.273*ridge,0.,1.);
    deck=mix(deck,metal,gold);
    float wet=smoothstep(.526,.634,rough.a*.63+rough.g*.37);
    vec3 V=normalize(vViewPosition);
    float highlight=pow(max(0.,dot(V,reflect(normalize(vec3(-.32,.69,-.62)),vNormal))),32.);
    diffuseColor.rgb=mix(deck,deck*vec3(.614,.712,.839),wet*.691);
    diffuseColor.rgb*=.912+.16*rough.r;
    diffuseColor.rgb+=highlight*vec3(.44,.39,.27)*(wet+gold*.424);
    if(loc.y<.61)diffuseColor.rgb=mix(slate*.391,metal,step(.48,abs(loc.y)));
    `);
 const mesh=new THREE.Mesh(g,mat);mesh.position.y=-.6315;
 mesh.receiveShadow=true;v.sc.add(mesh);
}
function crewBlockMat(v,wave=0,distanceInk=false,rim=0,visorUniform=null){
 const m=LAMB({side:THREE.DoubleSide,shadowSide:THREE.DoubleSide});
 m.userData.u={tc:v.sky.tick,night:v.sky.night};
 // The nearest of the 32 tangent planes belongs to a whole standard.
 // Once the eye crosses it, that pole, cloth and both lamps are in
 // front of the arena. Fade them together, keeping the far arc intact.
 if(visorUniform)m.userData.u.visor=visorUniform;
 const visor=visorUniform?'uniform vec4 visor;':'';
 const rail=rim?'varying float railFade;':'';
 return inject(m,rail+`attribute vec3 aFinish,aDist;varying vec3 print,distFold,pattern;uniform float tc;`,`
    ${rim?`float seat=floor(atan(position.x,position.z)*5.09295818+.5)*.19634954;
    float depthOfRail=dot(cameraPosition.xz,vec2(sin(seat),cos(seat)));
    railFade=smoothstep(${(rim-1.327).toFixed(3)},${(rim-.131).toFixed(3)},depthOfRail);`:''}
    print=position;pattern=aFinish;distFold=aDist;
    ${wave?`float trail=pow(1.-min(1.,aFinish.y),1.3);
    transformed.x+=trail*(.464+.286*sin(tc*3.53+position.y*1.675+position.z));
    transformed.z+=trail*(.371*cos(tc*3.661+position.y*1.36+position.x));
    transformed.y+=.164*trail*sin(tc*4.+position.x);`:''}
    `,rail+visor+`varying vec3 print,distFold,pattern;uniform float tc,night;`,`
    ${visorUniform?`if(visor.w>0.&&vViewPosition.z<visor.z-.13){
       float depth=max(.001,vViewPosition.z);
       vec2 offset=(-vViewPosition.xy/depth-visor.xy)*visor.z;
       float gap=length(offset*vec2(1.,.619))/visor.w;
       float cover=(1.-smoothstep(.773,1.815,gap))*smoothstep(.13,.569,visor.z-depth);
       float dissolve=max(1.-smoothstep(.548,2.714,depth),cover*.98);
       float ink=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
       if(ink<dissolve)discard;
    }`:''}
    ${rim?`if(railFade>0.&&railFade>fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;`:''}
    vec3 W=max(fwidth(distFold),vec3(.0004));
    vec3 line=1.-smoothstep(vec3(.006),W*.92+vec3(.011),distFold);
    float crease=max(max(line.x,line.y),line.z);
    vec3 V=normalize(vViewPosition);
    vec3 N=normalize(vNormal);
    float gilt=pattern.x;
    vec3 dust=texture2D(uNoise,vec2(print.x*.107+print.z*.038,print.y*.211+print.z*.053)).rgb;
    diffuseColor.rgb*=pattern.z*(.896+.16*dust.r+.077*dust.g-.126*crease);
    float shine=pow(abs(dot(normalize(vec3(.473,.797,.363)+V),N)),24.);
    `,`
    totalEmissiveRadiance+=vec3(1.,.59,.19)*(gilt*.481*shine+max(0.,gilt-1.)*(1.+night*.49));
    `,distanceInk?`
    vec3 brume=mix(vec3(.33,.355,.392),vec3(.116,.124,.298),night);
    float distant=smoothstep(9.,46.,vViewPosition.z);
    outgoingLight=mix(outgoingLight,brume,.12+distant*.32);
    `:'');
}
function crewStack(v,s,{wave=false,shadows=true,parent=v.sc,mat=null}={}){
 if(!s.c.length)return null;
 const g=crewClothGeometry(s,null);
 const obj=new THREE.Mesh(g,mat||crewBlockMat(v,wave));
 obj.castShadow=shadows;obj.receiveShadow=shadows||wave;parent.add(obj);
 return obj;
}
function crewFinial(S,x,y,z,t=1){
 S.rod([x,y,z],[x,y+.314*t,z],.153*t,.128*t,crewGold,7);
 S.rod([x,y+.319*t,z],[x,y+.853*t,z],.112*t,0,crewOld,7);
 S.gilt(1.61).jewel(x,y+.379*t,z,.136*t,.189*t,.136*t,0xff7825,7,4).gilt(0);
}
function crewCourtRails(v,r){
 const s=new CrewClay(),cloth=new CrewClay(),n=32;
 const ink=0x123444,base=0x266573,brick=0xb42c21;
 for(let j=0;j<n;j++){
    const a=TAU*j/n,x=Math.sin(a)*(r+.482),z=Math.cos(a)*(r+.482);
    const major=j%4===0,minor=j%2===0;
    s.at(x,0,z,a);
    s.lathe([[-3.766,.719,.794,0,0,ink],[-1.29,.564,.786,0,0,crewOld],
       [-1.01,.577,.702,0,0,base],[-.316,.749,.813,0,0,crewGold],[-.276,.811,.728,0,0,ink],
       [.147,.416,.492,0,0,crewOld],[.239,.366,.462]],8,ink);
    if(major){
       s.lathe([[.208,.468,.434,0,0,crewGold],[.437,.422,.561,0,0,brick],
          [.576,.293,.264,0,0,ink],[.771,.236,.264,0,0,base],[1.122,.33,.344,0,0,crewOld],
          [1.191,.363,.391]],8,ink);
       s.rod([0,1.06,0],[0,6.54,0],.121,.067,brick,9);
       s.box(0,5.789,0,2.728,.122,.124,ink,crewGold);
       crewFinial(s,0,6.44,0,1.162);
       s.hoop([0,1.727,-.13],[0,0,1],.493,.037,crewGold,16,5);
       for(const d of [-1,1]){
          s.rod([1.331*d,5.794,.026],[1.331*d,4.956,.026],.016,.019,crewOld,5);
          s.gilt(1.46).jewel(d*1.331,4.779,0,.16,.308,.16,0xff6a14,9,6).gilt(0);
       }
       cloth.at(x,0,z,a);
       const ys=[5.699,5.556,5.48,4.97,4.55,4.229,3.918,3.71,3.256,3.108,2.948];
       for(let k=0;k<ys.length-1;k++){
          const y=ys[k],b=ys[k+1],w=.736;
          const c=k===1||k===8?crewGold:k===2||k===7?0xd34a21:brick;
          for(const d of [-1,1]){
             cloth.satin((y-2.9)/2.85).quad([0,y,-.211],[w*d,y,-.152],[w*d,b,-.152],[0,b-(k===9?.459:0),-.211],
                d>0?c:crewPaint(c,.856));
             if(k===3||k===4||k===5||k===6){
                const a=[0,4.966,-.241],b=[.37*d,4.21,-.21],c=[0,3.713,-.241];
                if(k===4)cloth.tri(a,b,c,d>0?crewGold:crewPaper);
             }
          }
       }
       cloth.reset();
    }else if(minor){
       s.lathe([[.229,.291,.283,0,0,base],[.574,.227,.246,0,0,crewOld],[.613,.281,.322]],8,brick);
       s.gilt(1.964).jewel(0,.775,0,.212,.261,.217,0xffab43,8,5).gilt(0);
       s.lathe([[.935,.294,.282,0,0,ink],[1.104,.086,.091,0,0,crewGold],[1.263,.021,.018]],8,ink);
    }
    s.reset();
 }
 crewStack(v,s,{mat:crewBlockMat(v,false,false,r)});
 const flag=crewStack(v,cloth,{shadows:false,wave:true,mat:crewBlockMat(v,true,false,r)});
 const {aFinish,position}=flag.geometry.attributes;
 for(let i=0;i<position.count;i++)aFinish.setY(i,sat((position.getY(i)-2.9)/2.798));
}
