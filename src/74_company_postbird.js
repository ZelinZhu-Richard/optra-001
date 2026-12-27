/* One articulated draw for the whole post. The five moving pieces
   are stamped once, then weighted by each bird's gait and flight.
   The reflection sees the same heading, beat and position. */
const crewPostbirdVert=`
 attribute vec4 aPaper;
 attribute vec4 roost;
 attribute vec4 walk;
 attribute vec4 fly;
 attribute vec4 crest;
 uniform float night;
 uniform vec4 birdWindow;
 uniform vec3 airColor;
 varying vec3 birdDye;
 varying float birdVisibility;
 mat2 spinBird(float u){
    float c=cos(u),s=sin(u);
    return mat2(c,s,-s,c);
 }
 void main(){
    float joint=aPaper.y;
    vec3 p=position;
    vec3 n=normal;
    float pace=walk.y;
    float air=fly.x;
    float flap=sin(fly.y);
    if(joint>.5&&joint<1.5){
       p-=vec3(0.,.776,-.061);
       mat2 turn=spinBird(walk.z);
       p.xz=p.xz*turn;
       n.xz=n.xz*turn;
       mat2 tip=spinBird(walk.w);
       p.xy=tip*p.xy;
       n.xy=tip*n.xy;
       p+=vec3(0.,.776,-.061);
    }else if(joint>1.5&&joint<3.5){
       float side=joint<2.5?1.:-1.;
       vec3 elbow=vec3(side*.27,.659,.038);
       float sweep=mix(.116+.173*pace,1.631+.791*flap,air);
       mat2 spread=spinBird(side*sweep);
       mat2 flex=spinBird(.524*pace*side*sin(walk.x)-.38*air);
       p-=elbow;
       p.yz=flex*p.yz;n.yz=flex*n.yz;
       p.xy=spread*p.xy;n.xy=spread*n.xy;
       p+=elbow;
    }else if(joint>3.5){
       float side=joint<4.5?1.:-1.;
       mat2 stride=spinBird(-.704*pace*side*cos(walk.x)-1.456*air);
       p.yz-=vec2(.254,.01);
       p.yz=stride*p.yz;n.yz=stride*n.yz;
       p.yz+=vec2(.254+.099*pace*max(0.,side*sin(walk.x)),.01);
    }
    mat2 bank=spinBird(fly.z);
    mat2 head=spinBird(fly.w);
    p.y-=.474;
    p.yz=head*p.yz;n.yz=head*n.yz;
    p.xy=bank*p.xy;n.xy=bank*n.xy;
    p.y+=.474;
    p*=roost.w;
    mat2 turn=spinBird(crest.w);
    p.xz=p.xz*turn;n.xz=n.xz*turn;
    vec4 at=modelViewMatrix*vec4(roost.xyz+p,1.);
    gl_Position=projectionMatrix*at;
    vec4 foot=modelViewMatrix*vec4(roost.xyz+vec3(0.,.618*roost.w,0.),1.);
    birdVisibility=smoothstep(.991,3.366,-foot.z);
    if(birdWindow.w>0. && -foot.z<birdWindow.z-.21){
       vec2 along=foot.xy/max(.001,-foot.z)-birdWindow.xy;
       float diff=length(along*vec2(1.,.692))*birdWindow.z;
       float spread=birdWindow.z/max(1.,-foot.z)*roost.w*.584;
       birdVisibility*=smoothstep(.748,1.673,(diff-spread)/birdWindow.w);
    }
    vec3 tone=mix(color,crest.rgb,step(112.,aPaper.x));
    float sun=.364+.746*abs(dot(n,vec3(.496,.71,-.512)));
    vec3 shade=vec3(.551,.637,.822);
    vec3 light=mix(vec3(1.09,1.024,.918),shade,night);
    float rim=pow(max(0.,1.-abs((mat3(modelViewMatrix)*n).z)),3.);
    vec3 foil=vec3(1.,.837,.614)*rim*.089;
    birdDye=mix(tone*(sun*light+.14+aPaper.x*.00175)+foil,
       airColor,smoothstep(29.,156.,-at.z)*.74);
 }`;
const crewPostbirdFrag=`
 varying vec3 birdDye;
 varying float birdVisibility;
 void main(){
    if(birdVisibility<1.&&birdVisibility<=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
    gl_FragColor=vec4(birdDye,1.);
    #include <colorspace_fragment>
 }`;
function crewPostbirdFlock(v){
 const spots=48;
 const g=new THREE.InstancedBufferGeometry();
 const shared=crewTownGeometry(crewPostbirdPaper(v.level>0));
 for(const k of ['position','normal','color','aPaper'])g.setAttribute(k,shared.attributes[k]);
 const stream=k=>{
    const a=new THREE.InstancedBufferAttribute(new Float32Array(spots*4),4);
    a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);
    return a;
 };
 const roost=stream('roost'),walk=stream('walk'),fly=stream('fly'),crest=stream('crest');
 g.instanceCount=0;
 const uniforms={...v.sky,birdWindow:v.stone.userData.u.sight};
 const mat=new THREE.ShaderMaterial({uniforms,vertexShader:crewPostbirdVert,fragmentShader:crewPostbirdFrag,
    side:THREE.DoubleSide,vertexColors:true});
 const mesh=new THREE.Mesh(g,mat);
 mesh.name='Pleat · Postmasters';mesh.frustumCulled=false;mesh.visible=false;
 v.sc.add(mesh);
 return {roost,walk,fly,crest,mesh,record:[],at:0};
}
function crewPostbirdWrite(batch,o){
 const i=batch.at++;
 batch.record[i]=o;
 const ink=crewPigment(o.col);
 batch.roost.setXYZW(i,o.x,o.y,o.z,o.size);
 batch.walk.setXYZW(i,o.step,o.pace,o.glance,o.tip);
 batch.fly.setXYZW(i,o.air,o.wing,o.bank,o.nod);
 batch.crest.setXYZW(i,ink.r,ink.g,ink.b,o.yaw);
}
function crewPostbirdEnd(batch){
 for(const a of [batch.roost,batch.walk,batch.fly,batch.crest])a.needsUpdate=true;
 batch.mesh.geometry.instanceCount=batch.at;
 batch.mesh.visible=batch.at>0;
 batch.record.length=batch.at;
}
