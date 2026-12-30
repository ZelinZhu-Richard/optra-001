/* A sliver of sky under the paper boat. Work in the view used for
   the actual draw. Only the hill coat and its articulated gloves have
   this finish. They share the swallow, even between two film takes. */
function gazeLamp(r){
 const lamp={
    uNearBird:{value:new THREE.Vector4(0,0,0,0)},
    uNearBrim:{value:new THREE.Vector4()},
    uNearUp:{value:new THREE.Vector4()},
    uNearEyes:{value:new THREE.Vector4()},
    uNearAcross:{value:new THREE.Vector3()}
 };
 r.lamp=lamp;
 gazeStock(r,lamp);
}
function gazeStock(r,lamp){
 const m=r.mesh.material,u=m.userData.u;
 Object.assign(u,lamp);
 const pupil=d=>r.spec.findIndex(b=>b.name==='pupil'+d);
 u.uNearLens={value:new THREE.Vector2(pupil(-1),pupil(1))};
 const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=s=>{
    compile(s);
    s.vertexShader=s.vertexShader
       .replace('#include <common>','#include <common>\nuniform vec2 uNearLens;varying float vLens;')
       .replace('#include <begin_vertex>',`#include <begin_vertex>
       vLens=0.;
       #ifdef USE_SKINNING
          if(skinIndex.x==uNearLens.x)vLens=-1.;
          if(skinIndex.x==uNearLens.y)vLens=1.;
       #endif`);
    s.fragmentShader=s.fragmentShader
       .replace('#include <common>','#include <common>\nuniform vec4 uNearBird,uNearBrim,uNearUp,uNearEyes;uniform vec3 uNearAcross;varying float vLens;')
       .replace('#include <opaque_fragment>',gazeFinish+'\n#include <opaque_fragment>');
 };
 m.customProgramCacheKey=()=>key+'Glove';
}
const gazeFinish=`
 if(uNearBird.w>0.){
    vec3 lamp=(viewMatrix*vec4(uNearBird.xyz,1.)).xyz+vViewPosition;
    float d=dot(lamp,lamp);
    vec3 toLight=lamp*inversesqrt(max(.00001,d));
    vec3 silk=normalize(vNormal)*faceDirection;
    float rake=max(0.,dot(silk,toLight)*.73+.27);
    vec3 brim=-vViewPosition-(viewMatrix*vec4(uNearBrim.xyz,1.)).xyz;
    vec3 above=mat3(viewMatrix)*uNearUp.xyz;
    vec3 across=mat3(viewMatrix)*uNearAcross;
    vec3 along=cross(across,above);
    float height=dot(brim,above);
    // The lower edge of the boat is thirty millimetres below its hinge.
    float shade=smoothstep(-.276,-.083,height)*(1.-smoothstep(-.036,-.024,height));
    shade*=1.-smoothstep(.214,.326,length(brim));
    float under=uNearBird.w*shade;
    outgoingLight*=mix(vec3(1.),vec3(.343,.347,.512),under);

    // Project the ray to the light onto the underside of the folded
    // paper boat. Its overhang blocks a different part of the swallow
    // each time Tuck turns. The letter shrinks towards the two points.
    float rise=dot(above,lamp);
    float hit=(-.032-height)/max(.001,rise);
    vec3 crossing=brim+lamp*clamp(hit,0.,1.);
    float span=abs(dot(crossing,across));
    float chord=abs(dot(crossing,along));
    float corner=max(chord-.23,span+.253*chord-.389);
    float folded=(1.-smoothstep(-.036,.035,corner))*smoothstep(.006,.084,rise);
    folded*=smoothstep(0.,.214,hit)*(1.-smoothstep(.81,1.,hit));
    float influence=uNearBird.w*(1.-.874*folded)/(.154+3.149*d);
    // The thin edge of the paper takes the late sun through the back.
    vec3 sunDir=mat3(viewMatrix)*uSun;
    float edgeLight=(.238+.762*max(0.,dot(silk,sunDir)))*edge;
    outgoingLight+=vec3(1.,.53,.21)*edgeLight*.474*uNearBird.w;
    float cheek=smoothstep(-.214,-.092,height)*(1.-smoothstep(-.085,-.028,height));
    cheek*=(1.-smoothstep(.216,.319,length(brim)))*uNearBird.w;
    outgoingLight*=mix(vec3(1.),vec3(.637,.612,.808),cheek);
    float gold=pow(max(0.,dot(silk,normalize(toLight+v))),32.)*clamp(vTrim.x,0.,1.);
    vec3 lightPaper=diffuseColor.rgb*(.135+.796*rake);
    vec3 tip=vec3(.038*rake*rake+.472*gold);
    outgoingLight+=(lightPaper+tip)*vec3(1.,.578,.278)*influence;
    float glint=clamp(dot(reflect(-v,silk),sunDir),0.,1.);
    outgoingLight+=vec3(1.,.712,.438)*pow(glint,49.)*clamp(vTrim.x,0.,1.)*.421*uNearBird.w;
    // Keep the layers of red ink distinct on the sun-facing side.
    // Blend this out along with the handoff, including a late rescue.
    float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
    float excess=max(0.,peak-.741);
    outgoingLight/=1.+.631*excess*uNearBird.w;

    if(abs(vLens)>.5){
       // Two wing strokes, caught inside the moving pupils. Keep their
       // width in the ink's own units so a blink closes over them.
       vec2 eye=vLens<0.?uNearEyes.xy:uNearEyes.zw;
       vec2 xy=(vPlace.xy-eye)*vec2(1.,.91);
       float fold=.197+.643*uNearUp.w;
       vec2 feather=vec2(.014*(1.-.24*uNearUp.w),.014*fold);
       float f=clamp(dot(vec2(abs(xy.x),xy.y),feather)/dot(feather,feather),0.,1.);
       float dist=length(vec2(abs(xy.x),xy.y)-feather*f);
       float mark=1.-smoothstep(.0006,.0061,dist+.0032*f);
       float warm=.136/(1.+dot(xy,xy)*7450.);
       vec3 reflection=vec3(1.,.535,.103)*warm+vec3(1.614,1.136,.497)*mark;
       outgoingLight+=reflection*uNearBrim.w;
    }
 }
`;
function gazeEye(eye,d,point,viewer){
 // A convex reflection travels halfway between the observer and
 // the source. Avoid taking a matrix inverse through a closing lid.
 const centre=eye.getWorldPosition(crewV());
 const ray=point.clone().sub(centre).normalize().add(viewer.clone().sub(centre).normalize());
 ray.normalize().applyQuaternion(eye.getWorldQuaternion(new THREE.Quaternion()).invert());
 return [-.004*d+.013*ray.x,-.004+.019*ray.y];
}
function gazeFall(r,q,s,lens){
 const m=r.lamp,lit=m.uNearBird.value;
 lit.w=0;
 if(!q)return;
 const catchUp=sparkClose(q),age=q.t-q.opened;
 if(!catchUp&&q.open&&age>=.742)return;
 if(q.t<0)return;
 const {j}=r,bird=s.bird.position;
 const hand=catchUp?sparkCupAge(q):null;
 const take=catchUp?ss(1.574,1.054,hand.t):q.open?ss(.742,.124,age):1;
 if(take<=0)return;
 const contact=catchUp?hand.touch:1;
 const brim=j.hat.getWorldPosition(crewV());
 const up=crewV(0,1,0).transformDirection(j.hat.matrixWorld);
 const wing=saturateWing(s.wings[1].rotation.z);
 const shine=take*contact*ss(2.491,.655,brim.distanceTo(bird));
 lit.set(bird.x,bird.y,bird.z,take);
 m.uNearBrim.value.set(brim.x,brim.y,brim.z,shine);
 m.uNearUp.value.set(up.x,up.y,up.z,wing);
 m.uNearAcross.value.set(1,0,0).transformDirection(j.hat.matrixWorld);
 m.uNearEyes.value.set(...gazeEye(j['pupil-1'],-1,bird,lens.position),...gazeEye(j.pupil1,1,bird,lens.position));
}
function saturateWing(z){
 return sat((z+.577)/1.831);
}
