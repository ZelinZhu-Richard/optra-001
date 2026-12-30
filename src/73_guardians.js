/* Creature paper. Each animal has a spine, hinged limbs and its own folded
   silhouette. Its horizontal position and facing come from the hit model. */
const gild=0xffbf48,paleGild=0xffea94,jet=0x192037,softInk=0x2c334f;
function jewel(s,x,y,z,rx,ry,rz,a,b,steps=8,twist=.13){
 const point=(u,v,k)=>[x+Math.cos(u+twist)*rx*k,y+ry*v,z+Math.sin(u+twist)*rz*k];
 for(let i=0;i<steps;i++){
   const p=i*TAU/steps,q=(i+1)*TAU/steps;
   const low=point(p,-.35,.89),low2=point(q,-.35,.89),high=point(p,.29,1),high2=point(q,.29,1);
   s.tri(low,[x,y-ry,z],low2,b);
   s.quad(low,high,high2,low2,i%2?a:b);
   s.tri(high,high2,[x,y+ry,z],i%3?a:b);
 }
}
/* A tapered folded vane through two points. The spine is raised above both faces. */
function vane(s,a,b,w,k,A,B,C=gild){
 const x=(b[0]-a[0]),z=b[2]-a[2],l=Math.max(.001,Math.hypot(x,z));
 const point=(f,side,y)=>[lerp(a[0],b[0],f)-z/l*w*side,lerp(a[1],b[1],f)+y,lerp(a[2],b[2],f)+x/l*w*side];
 const spine=point(.38,0,k),left=point(.39,1,0),right=point(.58,-.83,0);
 s.tri(a,left,spine,A).tri(a,spine,right,B);
 s.tri(left,b,spine,B).tri(spine,b,right,A);
 if(C!==null){
   const foot=(p,u,v)=>p.map((n,i)=>lerp(n,b[i],u)+(i===1?v:0));
   s.tri(foot(left,.73,.009),foot(spine,.68,.009),b,C);
   s.tri(foot(right,.69,.009),foot(spine,.68,.009),b,C);
 }
}
function paperEye(parent,x,y,z,hue,size){
 const eye=gleam(hue,size,.78,parent);
 eye.position.set(x,y,z);return eye;
}
function jointModel(parent,s,x=0,y=0,z=0,shine=0,stock={crease:.27}){
 const m=model(s,stock,parent);
 m.position.set(x,y,z);
 m.userData.shine=shine;
 if(shine)m.material.emissive.setHex(shine);
 return m;
}
function bodyGroup(){
 const root=branch(court.root),body=branch(root);
 root.visible=false;
 return {root,body};
}
/* The gold leaf and indigo share a single sheet. The colour of each
   face selects the stock before wet ink, pleats and the hit tint. The
   camera sees a moving reflection as the shoulders and wrists turn.
   The two lights travel with the gift or Blackfin's actual cords. */
const hawkStock={crease:.27,fragment:`
 uniform vec3 uSky0,uSky2;
 uniform vec4 uPinionL,uPinionR;
 uniform float uPinionSize;
 vec3 pinionLamp(vec4 at,vec3 face,vec3 toEye){
    if(at.w==0.)return vec3(0.);
    vec3 ray=((viewMatrix*vec4(at.xyz,1.)).xyz+toEye)/uPinionSize;
    float d=dot(ray,ray);
    float dotLight=abs(dot(ray,face))*inversesqrt(d+.014);
    float flux=(.39+.61*dotLight)/(1.+d*.96);
    return (at.w>0.?vec3(1.,.276,.034):vec3(.086,.743,1.))*abs(at.w)*flux;
 }
 `,extra:`
 {
    vec3 eye=normalize(vViewPosition),n=normalize(vNormal);
    vec3 ray=reflect(-eye,n);
    vec3 light=(viewMatrix*vec4(uSun,0.)).xyz;
    float up=dot(ray,viewMatrix[1].xyz);
    float rim=1.-clamp(abs(dot(n,eye)),0.,1.);
    float cut=min(vD.x,min(vD.y,vD.z));
    float line=1.-smoothstep(.002,.019+min(px,.059),cut);
    float foil=step(.35,vColor.r)*step(.164,vColor.g)*(1.-step(.27,vColor.b)*step(.5,vColor.g));
    float indigo=step(vColor.r*1.48,vColor.b);
    float sunlit=clamp(dot(ray,light),0.,1.);
    float band=1.-smoothstep(.014,.21,abs(up-.126));
    vec3 reflection=mix(uSky0,uSky2,smoothstep(-.02,.79,up));
    float gleam=.46*band+.33*rim*rim+1.4*pow(sunlit,46.);
    c*=1.-.181*foil;
    glow+=foil*(c*mix(vec3(.14,.068,.03),reflection,.37)+vec3(1.,.723,.285)*(gleam+.157*line));
    vec3 silk=mix(vec3(.025,.109,.24),vec3(.151,.416,.61),rim);
    glow+=indigo*silk*(.059+.174*line+.37*gleam+.139*rim);
    glow+=indigo*reflection*(.02+.092*rim)*rim;
    glow+=(pinionLamp(uPinionL,n,vViewPosition)+pinionLamp(uPinionR,n,vViewPosition))*(.272+.347*line+.412*rim+.372*foil);
 }
 `};
function hawkLeaf(root){
 const left=new THREE.Vector4(0,0,0,0),right=left.clone();
 const lights={uPinionL:{value:left},uPinionR:{value:right},uPinionSize:{value:1}};
 return {
    press(parent,s,x=0,y=0,z=0,shine=0){
       const mesh=jointModel(parent,s,x,y,z,shine,hawkStock);
       Object.assign(mesh.material.userData.u??={},lights);
       return mesh;
    },
    clear(){left.set(0,0,0,0);right.copy(left);lights.uPinionSize.value=1;},
    light(side,point,amount){
       if(!amount||CALM)return;
       root.updateWorldMatrix(true,false);
       lights.uPinionSize.value=Math.max(.01,root.matrixWorld.getMaxScaleOnAxis());
       (side<0?left:right).set(point.x,point.y,point.z,amount);
    }
 };
}
/* The reverse side of a torn address is the same blue as the feather
   in Tuck's hat. Open the outer vanes only after their cord gives way. */
function hawkRelease(bone,amount){
 if(amount<=.001){
    if(bone.sky)bone.sky.visible=false;
    return;
 }
 if(!bone.sky){
    const {wing,d}=bone;
    const s=new Sheet(false).at(0,0,0);
    for(let i=0;i<9;i++){
       const u=i/8;
       const x=d*(3.697-u*2.57+.142*Math.sin(i*2.121)),z=1.037+u*2.841;
       for(const edge of [-1,1]){
          const a=[d*(.617-.29*u),.106-.209*u+.153*edge,u*1.723+.29];
          const y=.125-u*.658+edge*.117;
          const b=[x,y,z];
          vane(s,a,b,.384,.046*edge,i%2?0x3186d6:0x3379bb,edge<0?0x135192:0x46c5ee,i%2?0xffdf7a:0xd5ffff);
          const tip=(p,h)=>[lerp(x,a[0],p)+d*h*u,lerp(y,a[1],p)+edge*.022,z+(a[2]-z)*p-(1-u)*h];
          s.tri(b,tip(.234,-.143),tip(.168,.114),i%3?0x77fbff:0xffdc7e);
       }
    }
    bone.sky=bone.leaf.press(wing,s,0,0,0,0x07304e);
    bone.sky.castShadow=bone.sky.receiveShadow=false;
 }
 const m=bone.sky;
 m.visible=true;
 m.scale.set(.034+.966*amount,.753+.247*amount,.15+.85*amount);
 m.rotation.y=(1-amount)*.62*bone.d;
}
function makeHawk(free=false){
 const {root,body}=bodyGroup();
 const leaf=hawkLeaf(root),bones=[],eyes=[],tail=branch(body,0,.03,.61);
 const S=new Sheet(false).at(0,0,0),blue=0x345086,night=0x18253e,ink=0x212853,scarlet=0xe74222;
 jewel(S,0,0,0,.96,.94,1.55,ink,night,9);
 for(const d of [-1,1]){
   S.plate([0,.28,-1.41],[d*.81,.35,-.62],[0,-.86,-.47],.056,0xf3d8a3,0xb97933);
   S.plate([d*.73,.32,-.83],[d*.97,.62,.09],[d*.51,-.62,.13],.033,blue,ink);
   S.plate([d*.97,.46,.1],[d*.55,-.64,-.43],[d*.73,.03,.92],.06,night,jet);
   S.tri([.84*d,.48,-.49],[.21*d,-.13,-1.21],[0,-.7,-.81],gild);
 }
 // Two arcs of gold lock the lost address at her breast.
 S.at(0,-.13,-1.19,Math.PI,Math.PI/2+.52);
 S.ring(10,.29,-.098,.272,.13,0xd48f41,gild).disc(10,.278,.131,scarlet);
 stampWax(S,'Wing',.214,.142,paleGild);
 leaf.press(body,S);
 const H=new Sheet(false).at(0,0,0);
 jewel(H,0,.12,.028,.75,.745,.78,night,blue,10);
 H.plate([0,.46,-.62],[0,-.276,-1.27],[.313,-.18,-.515],.031,gild);
 H.plate([0,.46,-.62],[0,-.276,-1.27],[-.313,-.18,-.515],.031,paleGild);
 H.plate([0,-.276,-1.266],[0,-.5,-1.051],[0,-.224,-.459],.12,0xc96b2a);
 H.tri([.3,-.18,-.558],[-.3,-.18,-.558],[0,-.28,-1.24],0x723224);
 for(const d of [-1,1]){
    H.plate([.09*d,.23,-.846],[.811*d,.51,-.117],[.638*d,-.211,-.417],.041,jet);
    H.plate([.127*d,.214,-.851],[.725*d,.348,-.379],[.45*d,.035,-.727],.031,0xff5a15,0xffa442);
    H.plate([.17*d,.186,-.868],[.61*d,.275,-.533],[.411*d,.1,-.767],.015,0xffefae);
    H.plate([.037*d,.192,-.89],[.17*d,.426,-.796],[1.012*d,.773,.052],.045,gild,bronzeQuill);
    H.plate([.038*d,.182,-.891],[.35*d,.337,-.711],[.11*d,.352,-.812],.03,paleGild);
    H.plate([d*.1,.671,-.064],[d*.525,1.42,.823],[d*.69,.342,.062],.039,night,blue);
    H.plate([d*.477,.93,.415],[d*.525,1.434,.828],[d*.611,.779,.385],.015,gild);
    H.plate([d*.744,.37,-.16],[d*1.026,-.256,.713],[d*.51,-.22,-.4],.036,blue);
    H.plate([d*.571,-.034,-.501],[d*.813,-.46,-.025],[d*.23,-.38,-.552],.024,0xffd481);
 }
 H.plate([0,.24,-.893],[0,.914,-.388],[.276,.613,-.491],.024,paleGild);
 H.plate([0,.24,-.893],[0,.914,-.388],[-.276,.613,-.491],.024,gild);
 H.plate([0,.873,-.468],[0,1.46,.312],[0,.446,.39],.084,scarlet);
 const head=leaf.press(body,H,0,.49,-1.02);
 for(const d of [-1,1])eyes.push(paperEye(head,d*.396,.157,-.828,0xff7114,1.1));
 const fan=new Sheet(false);
 for(let i=-3;i<=3;i++){
    const w=Math.abs(i)/3;
    vane(fan,[.127*i,.214-.09*w,0],[.49*i,.33+.18*w,2.45-w*.62],.33,.19,w>.7?jet:ink,blue,gild);
 }
 leaf.press(tail,fan);
 for(const d of [-1,1]){
   const arm=branch(body,d*.61,.27,0),wing=branch(arm,d*1.58,.22,-.64);
   const a=new Sheet(false),b=new Sheet(false);
   a.plate([0,.025,-.64],[1.6*d,.27,-.82],[1.46*d,.14,1.27],.112,ink,night);
   a.plate([.05*d,0,-.49],[.54*d,.05,1.4],[1.52*d,.15,1.06],.12,blue,jet);
   for(let j=0;j<5;j++){
      vane(a,[d*(.14+j*.32),.29+.04*j,-.63],[d*(.41+j*.3),.03*j,1.46-.04*j],.341,.193,j%2?blue:ink,night,j%2?gild:0xed4930);
   }
   for(let j=0;j<9;j++){
     const u=j/8;
     vane(b,[d*(.4-u*.31),.09-.24*u,u*1.84],[d*(3.54-u*2.64),.11-u*.632,1.01+u*2.72],.47,.119,j%2?ink:jet,j%3?blue:0x243567,j%4?gild:scarlet);
   }
   for(let j=0;j<6;j++){
     const u=j/5;
     vane(b,[0,.26,u*1.28],[d*(2.55-u*1.26),.25-.231*u,.98+u*1.52],.42,.174,j%2?ink:blue,night,0xffeab4);
   }
   b.plate([0,.265,-.12],[d*3.59,.14,.907],[d*.47,.38,.64],.049,0xef9832,gild);
   b.plate([d*.334,.31,.17],[d*2.62,.236,.786],[d*1.01,.462,.713],.035,night,jet);
   leaf.press(arm,a);leaf.press(wing,b);
   const foot=branch(body,.37*d,-.51,-.051);
   const toes=new Sheet(false).at(0,0,0);
   toes.ring(6,.135,-.56,.197,.115,0xae6329,gild);
   for(let i=-1;i<=1;i++){
      const u=i*.22;
      toes.plate([0,-.46,0],[u,-.577,-.358],[u,-.795,-.282],.072,gild);
      toes.plate([u,-.6,-.35],[u,-.815,-.288],[u,-.76,-.19],.044,0x452437);
   }
   leaf.press(foot,toes);
   const joint={arm,wing,foot,d,leaf};
    if(free)hawkRelease(joint,1);
    bones.push(joint);
 }
 const shadow=contact(root,6.34,5.16,.72);
 return {root,body,head,eyes,tail,shadow,leaf,feathers:bones,move(d,t,v){
    leaf.clear();
    const {wind,attack,breakdown,charge,phase,release,intro}=v;
    const surge=d.b.phase?(d.b.state==='change'?ss(.01,1.76,d.b.age):1):0;
    const beat=lerp(Math.sin(4.03*t),Math.sin(5.34*t),surge),low=d.b.move==='stoop';
    const {k=0,side=0,drop=0}=v.recoil||{};
    const tips=v.recoil?.wave(.068),fan=v.recoil?.wave(.123);
    body.position.y=2.09+.17*beat+wind*(low?.68:.46)+.64*phase-.81*breakdown-attack*(low?.7:.46)+release*7.16+intro*3;
    body.rotation.x=.18-.19*wind-.3*attack-.61*breakdown+.29*release;
    body.rotation.z=-.11*Math.sin(t*2.7)+(d.b.move==='wing'?.67*attack:0);
    head.rotation.x=-.27-.11*beat+.31*wind-.76*breakdown;
    head.rotation.y=.11*Math.cos(t*1.6);
    tail.rotation.x=.12+.19*beat+.57*attack-.661*(fan?.k||0);
    // Vesper takes the cut on a shoulder. The pinions follow the
    // leading edge and the tail fan is the last to change course.
    body.position.z=.41*k;body.position.y-=.247*drop;
    body.rotation.x-=.347*k+.184*drop;body.rotation.z+=.328*side;
    head.rotation.x-=.486*k+.231*drop;head.rotation.y+=.458*side;
    for(const {arm,wing,foot,d:s} of bones){
      let flap=(.17+.38*beat)*(1-.56*wind)+wind*.915-.71*attack;
      flap+=.27*phase-.475*breakdown;
      arm.rotation.z=s*flap;
      arm.rotation.y=-s*(.23*wind-attack*.29);
      wing.rotation.z=s*(.36*Math.cos(t*4.03+.186)-.42*charge+.13*wind);
      wing.rotation.y=-s*(.22+.25*wind-.17*attack);
      foot.rotation.x=-.47+.22*beat+attack*1.29+.51*k;
      arm.rotation.z+=.166*k*s+.489*side+.227*drop*s;
      if(tips){
         wing.rotation.y+=s*.694*tips.k+.173*tips.side;
         wing.rotation.z+=.31*tips.side+.113*tips.drop*s;
         foot.rotation.x+=.228*tips.drop;
      }
    }
    shadow.material.opacity=.65-.36*release-.35*intro;
 }};
}
const bronzeQuill=0xb46a21;

/* Carmine wears a red seal like a shield. Each half of the wax stamp is
   mounted on two hinges. Six other legs keep the shell level as it runs. */
function makeCrab(){
 const {root,body}=bodyGroup(),legs=[],arms=[],eyes=[];
 const red=0xb7221e,orange=0xfa5027,umber=0x631526,berry=0x891520,ink=0x371c2d,cream=0xffe8b3;
 const S=new Sheet(false);
 jewel(S,0,-.34,.09,2.12,.87,1.62,umber,ink,12);
 S.at(0,.06,.18,0,-.13);
 S.ring(12,1.79,-.59,2.13,-.38,red,umber,.03)
  .ring(12,2.13,-.38,2.18,-.22,gild,bronzeQuill,.03)
  .ring(12,2.18,-.22,2.27,.08,berry,orange,.065)
  .ring(12,2.27,.08,1.81,.65,red,orange,.035)
  .ring(12,1.81,.65,.98,1.00,red,0xe93e26,.033)
  .ring(12,.98,1,.89,1.1,gild,bronzeQuill)
  .disc(12,.895,1.108,berry);
 stampWax(S,'Star',.8,1.128,paleGild);
 for(let i=0;i<8;i++){
    const a=i*.56+.81,z=Math.cos(a),x=Math.sin(a);
    vane(S,[1.43*x,.74,1.43*z],[2.48*x,.48,2.48*z],.63,.34,orange,berry,i%2?gild:paleGild);
 }
 S.at(0,0,0);
 for(const side of [-1,1]){
    // Shoulder escutcheons, gill folds and mouthparts.
    S.plate([side*.32,.18,-1.79],[side*1.21,.51,-1.63],[side*.92,-.55,-1.79],.11,gild,red);
    S.plate([side*.53,-.14,-1.95],[side*.98,.32,-1.79],[side*.82,-.76,-1.89],.105,orange,berry);
    S.plate([side*.4,-.26,-1.98],[side*.74,-.51,-1.96],[side*.32,-.87,-1.93],.114,ink);
    S.plate([side*.21,-.51,-1.93],[side*.61,-.66,-2.03],[side*.24,-.91,-1.97],.074,cream);
    // Whiskers.
    S.plate([side*.59,-.25,-1.91],[side*1.69,.34,-2.41],[side*.77,-.24,-1.81],.031,gild);
    S.plate([side*1.6,.25,-2.36],[side*1.69,.34,-2.41],[side*1.93,.02,-2.53],.035,bronzeQuill);
    S.at(side*.814,.09,-1.28,0,-.2,-side*.21)
     .ring(6,.213,.04,.154,1.21,red,ink)
     .ring(6,.21,.72,.20,.82,gild,bronzeQuill);
    jewel(S,0,1.08,0,.46,.42,.45,jet,ink,8);
    S.at(0,0,0);
    const x=side*1.037,y=1.16,z=-1.53;
    jewel(S,x,y,z-.323,.26,.216,.151,0xff9421,0xf75c25);
    jewel(S,x,y,z-.428,.122,.162,.107,paleGild,cream);
    S.plate([x-side*.43,y+.035,z-.5],[x+side*.52,y+.411,z-.12],[x+side*.24,y+.39,z-.32],.084,orange,red);
    eyes.push(paperEye(body,x,y,z-.56,0xffc54a,1.64));
 }
 S.at(0,-.13,-1.933,Math.PI,Math.PI/2+.16);
 S.ring(10,.605,-.22,.569,.123,gild,bronzeQuill).disc(10,.57,.125,umber)
  .ring(10,.505,.125,.48,.147,orange).disc(10,.48,.15,red);
 stampWax(S,'Star',.46,.161,cream);
 jointModel(body,S);
 const bolt=branch(body,0,.936,.51);
 const handle=new Sheet(false);
 handle.ring(10,.67,0,.52,.27,bronzeQuill,gild,.13)
  .ring(10,.52,.27,.284,.63,0x682b28,ink)
  .ring(10,.284,.63,.476,1.326,ink,0x5f342e)
  .ring(10,.48,1.33,.615,1.37,gild,bronzeQuill)
  .ring(10,.615,1.37,.57,1.574,gild,paleGild)
  .disc(10,.57,1.576,red);
 stampWax(handle,'Star',.48,1.59,gild);
 jointModel(bolt,handle);
 for(const s of [-1,1]){
    for(let i=0;i<3;i++){
       const hip=branch(root,s*(1.16-.124*i),0,i*.73-.58);
       const knee=branch(hip,s*1.71,.14,.38*i),leg=new Sheet(false),toe=new Sheet(false);
       leg.plate([0,.11,0],[s*.53,-.39,.086],[s*1.83,.11,.38*i],.43,berry,ink);
       leg.plate([0,.17,0],[s*1.71,.33,.38*i],[s*1.81,.03,.38*i],.302,orange,red);
       jewel(leg,s*1.71,.14,i*.38,.389,.398,.421,red,berry,6);
       jewel(leg,s*1.71,.14,i*.38,.418,.238,.44,bronzeQuill,gild,6);
       toe.plate([s*.26,.23,.03],[-.17*s,.12,.025],[s*.69,-1.65,.221],.34,red,berry);
       toe.plate([s*.27,.23,.04],[s*.584,-.71,.13],[s*.12,-.61,.11],.39,orange,red);
       toe.plate([s*.67,-1.54,.221],[s*.43,-1.28,.18],[s*.631,-1.867,.2],.158,ink);
       jointModel(hip,leg);jointModel(knee,toe);
       legs.push({hip,knee,s,i});
    }
    const arm=branch(body,s*1.52,.025,-.48);
    const elbow=branch(arm,s*1.31,.263,-.92);
    const claw=branch(elbow,s*.324,.09,-.88);
    const thumb=branch(claw,-s*.31,-.176,-.27);
    const humerus=new Sheet(false),wrist=new Sheet(false),palm=new Sheet(false),nail=new Sheet(false);
    jewel(humerus,s*.63,0,-.54,1.04,.48,.65,red,berry,7);
    humerus.plate([s*.09,.26,-.472],[s*1.44,.57,-1.03],[s*1.49,-.38,-.936],.31,orange,berry);
    humerus.plate([s*.72,.18,-.74],[s*1.68,.55,.14],[s*1.25,.44,-.91],.136,orange,red);
    jewel(wrist,0,0,0,.535,.53,.54,gild,bronzeQuill);
    jewel(wrist,s*.211,.056,-.441,.47,.461,.701,ink,berry,7);
    wrist.at(s*.33,.067,-.78,0,-Math.PI/2).ring(10,.61,-.12,.59,.14,gild,bronzeQuill,.034);
    jewel(palm,0,.032,.037,.979,.943,.987,red,berry,9);
    jewel(palm,s*.126,.271,-.24,.96,.845,.857,orange,red,8);
    const profile=(poly)=>poly.map(([x,y])=>[x*s,y]);
    palm.at(0,.1,-.39,-s*.29);
    palm.slab(profile([[.81,-.21],[1.067,.32],[.91,.96],[.391,1.47],[-.26,1.72],[-.87,1.71],[-1.46,1.45],
      [-.784,1.36],[-.385,1.09],[-.212,1.24],[.17,.81],[.029,.536],[-.32,.342],[.07,-.18]]),.823,red,umber);
    palm.plate([s*.91,.81,-.427],[-s*.26,1.72,-.432],[s*.12,.79,-.622],.067,orange,red);
    palm.plate([s*.81,.29,-.426],[s*.12,.79,-.62],[s*.95,.833,-.412],.06,orange);
    palm.plate([-s*.049,1.411,-.447],[-s*.28,1.757,-.439],[-s*1.47,1.46,-.476],.087,gild,bronzeQuill);
    palm.at(s*.075,.098,-1.031,Math.PI,Math.PI/2);
    palm.ring(10,.595,-.27,.514,.085,gild,bronzeQuill).disc(10,.514,.093,red);
    stampWax(palm,'Star',.455,.105,paleGild);
    nail.at(0,0,-.17,-s*.265);
    nail.slab(profile([[.211,-.45],[-.41,-.52],[-.92,-.412],[-1.27,-.15],[-1.537,.39],[-1.602,1],
      [-1.081,.58],[-1.117,.367],[-.847,.416],[-.53,.086],[-.216,.197],[.11,.14]]),.585,red,berry);
    nail.plate([-s*.11,-.414,-.311],[-s*1.333,-.091,-.32],[-s*.53,.091,-.51],.036,orange);
    nail.plate([-s*1.41,.028,-.313],[-s*1.61,1.04,-.34],[-s*.985,.54,-.31],.127,gild,bronzeQuill);
    jointModel(arm,humerus);jointModel(elbow,wrist);
    jointModel(claw,palm);jointModel(thumb,nail);
    arms.push({s,arm,elbow,claw,thumb});
 }
 const shadow=contact(root,8.24,6.81,.83);
 return {root,body,eyes,shadow,legs,arms,bolt,move(d,t,v){
    const {wind,attack,breakdown,phase,release,intro}=v;
    const {b}=d;
    const stomp=['stamp','press','double'].includes(b.move);
    // Unfold the wax arms when the guard is broken. The two halves
    // stay wide during the follow-through before the shell shuts.
    const last=b.state==='recover'||b.state==='change'||b.state==='free'?
       d.events.findLast(e=>e.type==='sealbreak'):null;
    const pinned=b.state==='stagger'&&d.p.action==='finish'?ss(0,.249,b.age):0;
    const open=last?ss(.678,.314,t-last.t):Math.max(pinned,breakdown);
    const {k:impulse=0,side=0,drop=0}=v.recoil||{};
    const clasp=v.recoil?.wave(.054);
    const clock=b.step*2.87+t*1.21+(b.move==='scuttle'?attack*19:0);
    const breath=Math.sin(t*3.08);
    const height=1.695+.065*breath+wind*(stomp?1.08:.17)-attack*(stomp?.52:.12)
       +.24*phase-.482*breakdown+release*7.1+intro*2.31;
    body.position.y=height;
    body.rotation.x=(stomp?.175:0)*wind-.13*attack-.21*breakdown;
    body.rotation.z=.031*Math.sin(clock)+.091*wind*Math.sin(6*t);
    // The shell recoils against six planted legs. The hinged seal
    // separates visibly at the wrist before springing back.
    body.position.z=.186*impulse;
    body.rotation.x-=.242*impulse+.086*drop;body.rotation.z+=.224*side;
    bolt.rotation.x=.36+.16*Math.sin(t*1.42)-wind*.54+attack*.69+.643*impulse;
    for(const {hip,knee,s,i} of legs){
       const stride=Math.sin(clock+Math.PI*(i+(s>0?1:0)));
       hip.position.y=height+.18*Math.max(0,stride);
       hip.rotation.y=s*(.31*stride-.12*i);
       hip.rotation.z=s*((1.7-Math.min(2.6,height))*.437+.11*Math.max(0,stride));
       knee.rotation.z=-s*((1.7-height)*.361+.066*stride);
    }
    for(const {s,arm,elbow,claw,thumb} of arms){
       const lift=(1.16+Math.sin(5.71*t+s)*.09)*wind;
       const chop=b.move==='pincer'?attack:0;
       arm.rotation.z=s*(.075+.092*Math.sin(t*2.3+s)+lift+.43*phase-.51*breakdown-.29*attack);
       arm.rotation.y=s*(.104+chop*1.19-.41*wind-1.228*open);
       arm.rotation.z+=s*.31*open;
       elbow.rotation.x=.05+.142*breath+.67*wind-.271*attack;
       claw.rotation.z=-s*(.046+.21*wind-.28*attack-.417*open);
       claw.rotation.y=-s*(.12+chop*.61-.494*open);
       const swing=.68*impulse+.32*s*side;
       arm.rotation.y+=s*swing*(.63-.957*open);
       elbow.rotation.x+=.395*swing+.119*drop;
       thumb.rotation.z=s*(.25+.12*Math.sin(t*2.11+s)+.513*wind-.41*attack);
       if(clasp){
          const snap=.59*clasp.k+.41*s*clasp.side;
          claw.rotation.z+=s*snap*.936;
          thumb.rotation.z-=s*.472*snap;
       }
    }
    shadow.material.opacity=.81-.25*wind-.4*release-.49*intro;
 }};
}


/* Palimpsest. A long strip of paper is folded into a string of scales.
   Every link advances the same distance along a changing three-dimensional
   tangent, so a tight bend never separates one page from the next. */
function makeWyrm(stair=false){
 const {root,body}=bodyGroup(),eyes=[],spine=[],whiskers=[];
 const jade=0x0d7e86,ink=0x12324d,deep=0x05546a,mint=0x67e4d2;
 const cream=0xffedd0,amber=0xfc9329,red=0xc7392a;
 const mane=branch(body),skull=branch(body,0,0,-.43),jaw=branch(skull,0,-.32,-.51);
 const head=new Sheet(false),lower=new Sheet(false),fringe=new Sheet(false);
 jewel(head,0,.12,0,1.392,1.165,1.43,jade,ink,10);
 jewel(head,0,.021,-.993,.811,.595,1.13,cream,0xe3ae74,8);
 jewel(head,0,.024,-1.806,.694,.432,.61,jade,deep,8);
 jewel(head,0,-.29,-1.11,.782,.281,1.01,red,0x4f212c,10);
 jewel(lower,0,-.093,-.61,.682,.249,1.031,0xb32d2b,0x691d2b);
 jewel(lower,0,-.287,-.614,.733,.291,1.075,paleGild,0xcf8734);
 for(const s of [-1,1]){
    // Ridged nose, lacquer nostril and swept mask.
    head.plate([s*.51,-.12,-2.166],[s*.224,.11,-2.402],[s*.46,.355,-2.099],.03,ink);
    head.plate([s*.418,.079,-2.333],[s*.201,.19,-2.366],[s*.23,.03,-2.414],.03,0xff5028);
    head.plate([s*.15,.46,-1.91],[s*1.03,.56,-.741],[s*.733,.12,-1.06],.08,0xe9bd85,cream);
    head.plate([s*.179,.453,-1.98],[s*.087,.735,-1.184],[s*1.121,.64,-.638],.08,cream);
    head.plate([s*.37,.532,-1.316],[s*1.443,.75,-.482],[s*.97,-.254,-1.019],.083,ink);
    head.plate([s*.448,.459,-1.349],[s*1.349,.58,-.589],[s*.974,-.082,-1.013],.083,red);
    head.plate([s*.49,.398,-1.366],[s*1.241,.468,-.803],[s*.91,.104,-1.17],.086,0xffb944);
    head.plate([s*.607,.381,-1.359],[s*1.031,.37,-1.033],[s*.882,.155,-1.223],.055,0xfff6bf);
    eyes.push(paperEye(skull,s*.851,.285,-1.292,0xff4924,2.13));
    head.plate([s*.199,.39,-1.541],[s*.61,.817,-1.098],[s*1.957,1.254,-.063],.11,gild,bronzeQuill);
    head.plate([s*.199,.39,-1.542],[s*.317,.624,-1.45],[s*.982,.78,-.991],.036,paleGild);
    head.plate([s*.643,-.321,-1.233],[s*1.432,.031,-.674],[s*1.863,-.55,.074],.15,jade,deep);
    head.plate([s*.584,-.35,-1.214],[s*.934,.115,-1.058],[s*1.714,-.69,.041],.056,cream);
    for(let j=0;j<4;j++){
       const x=s*(.572-.04*j),z=-1.864+j*.27;
       head.plate([x,-.228,z],[x,-.3,z+.32],[x*.9,j?-.598:-.962,z-.066],.091,cream,paleGild);
       lower.plate([x*.84,-.142,z+.693],[x*.88,-.142,z+.993],[x*.82,j?.224:.49,z+.793],.093,cream);
    }
    // The antlers split twice. Each tine has a hot foil tip.
    const tine=(a,b,c,w)=>{
       const v=p=>[p[0]*s,p[1],p[2]];
       vane(head,v(a),v(b),w,.19,amber,gild,paleGild);
       vane(head,v(b),v(c),w*.76,.17,bronzeQuill,gild,paleGild);
       head.plate(v(a),v(b),v([b[0]-.148,b[1]+.212,b[2]]),.147,gild,bronzeQuill);
    };
    tine([.612,.81,.11],[1.671,2.09,1.27],[1.82,2.94,2.39],.248);
    tine([1.29,1.639,.82],[1.62,2.433,.54],[1.91,2.94,.463],.18);
    tine([1.627,1.92,1.14],[2.16,2.36,1.38],[2.732,2.71,1.9],.184);
    head.plate([s*.58,.614,.019],[s*1.342,1.66,.83],[s*.963,.531,.462],.28,bronzeQuill,gild);
    for(let i=0;i<7;i++){
       const a=i/6,dy=(a-.5)*2.62;
       vane(fringe,[s*.621,dy*.45,-.023],[s*(1.62+1.363*Math.sin(a*Math.PI)),dy*1.21+.4,1.325+.4*a],.593,.329,
         i%2?mint:jade,i%3?deep:ink,i%2?cream:gild);
    }
    vane(fringe,[s*.463,.327,.235],[s*2.34,2.411,1.884],.54,.527,ink,jade,mint);
    vane(fringe,[s*.071,.78,0],[s*.597,2.31,1.918],.51,.54,jade,deep,cream);
    // Whiskers follow the snout and stream backwards in the air.
    const whisker=branch(skull,s*.56,-.092,-1.868),ribbon=new Sheet(false);
    const pts=[[0,0,0],[.664,.111,-.512],[1.432,.35,-.542],[2.391,.52,-.347],[3.087,.323,.23],
       [3.47,-.27,1.184],[3.42,-.968,2.019],[3.012,-1.054,2.771],[2.732,-.781,2.939]];
    const v=(p,w)=>[p[0]*s,p[1]+w,p[2]];
    for(let j=1;j<pts.length;j++){
       const a=pts[j-1],b=pts[j],w=.092*(1-.093*j);
       ribbon.quad(v(a,-w),v(b,-w),v(b,w),v(a,w),paleGild);
       ribbon.quad(v(a,-w*1.4),v(b,-w*1.4),v(b,-w),v(a,-w),amber);
    }
    jointModel(whisker,ribbon,0,0,0,0x522607);whiskers.push({s,whisker});
 }
 // Moon-seal brow and fire-paper beard.
 head.plate([0,.461,-1.976],[.29,1.184,-.369],[-.29,1.184,-.369],.07,gild);
 head.at(0,.932,-1.004,Math.PI,Math.PI/2+.514)
    .ring(10,.366,-.309,.328,.093,gild,bronzeQuill)
    .disc(10,.328,.102,deep);
 stampWax(head,'Moon',.309,.115,cream);
 for(let i=-2;i<=2;i++){
   const x=i*.144;
   lower.plate([x-.158,-.336,-1.356],[x+.153,-.341,-1.427],[x*2,-1.37+Math.abs(x),-.526],.076,i%2?mint:jade,deep);
 }
 jointModel(skull,head);jointModel(jaw,lower);jointModel(mane,fringe);
 const breath=paperEye(jaw,0,.084,-1.651,0x69faf4,3.16);breath.visible=false;
 for(let i=0;i<24;i++){
    const t=i/23,r=1.026-.84*t**1.38;
    const scale=new Sheet(false);
    jewel(scale,0,0,0,r,r*.973,.91,i%2?jade:deep,i%2?ink:0x184860,8);
    scale.at(0,0,0,0,Math.PI/2);
    scale.ring(8,r*.9,-.104,r*1.016,.123,i%3?mint:gild,i%3?jade:amber,.05);
    scale.at(0,0,0);
    if(!stair||i<17)vane(scale,[0,r*.34,-.37],[0,r*(2.06+.38*Math.sin(i*.61)),.99],r*.28,r*.36,mint,deep,i%2?gild:cream);
    for(const s of [-1,1]){
       scale.plate([0,-r*1.01,-.563],[s*r*.767,-r*.493,.031],[0,-r*.917,.47],.064,cream,amber);
       vane(scale,[s*r*.34,r*.47,-.31],[s*r*1.52,r*.44,.98],r*.31,r*.19,deep,jade,i%2?gild:mint);
       if(i===3||i===12){
          const x=s*r;
          scale.plate([x*.31,-.54,0],[x*1.41,-.65,.117],[x*1.21,-1.71,.74],.356,jade,ink);
          scale.plate([x*1.42,-1.55,.67],[x*.89,-1.741,.02],[x*1.02,-1.85,-.81],.282,gild,jade);
          for(let k=-1;k<=1;k++){
             const u=x*(1.01+.37*k);
             scale.plate([x*1.01,-1.78,-.484],[u,-1.967,-1.04],[u,-2.36,-1.13],.15,paleGild,gild);
          }
       }
    }
    if(i===23&&!stair)for(let j=-3;j<=3;j++)vane(scale,[.011*j,.015,0],[.619*j,.22+.137*j,3.14-.213*Math.abs(j)],.542,.274,j%2?mint:deep,jade,gild);
    const bone=jointModel(body,scale);
    bone.rotation.order='YXZ';spine.push(bone);
 }
 const shadow=contact(root,7.01,5.8,.75);
 return {root,body,eyes,shadow,skull,jaw,mane,breath,whiskers,spine,move(d,t,v){
   const {wind,attack,breakdown,phase,release,intro,progress}=v;
   const {b}=d,cast=['script','rays','storm','stars'].includes(b.move),sweep=b.move==='tail';
   const spin=v.turn??(sweep&&b.state==='strike'?ss(0,.98,progress)*TAU:0);
   const a=1.81*t,roll=.097*Math.sin(a);
   body.position.y=2.363+.227*Math.sin(a)+wind*.796-attack*(cast?.28:.646)+.851*phase-.97*breakdown+release*8.15+intro*3.32;
   body.rotation.y=spin;
   skull.rotation.x=-.126+.069*Math.sin(a+.29)+wind*.402-.27*attack-.46*breakdown;
   skull.rotation.y=.104*Math.sin(a-.5);
   skull.rotation.z=roll;
   // The airborne bell encounter supplies its own single impulse
   // and keeps the original pitch, delay and shoulder.
   const strike=v.recoil?.k||0,wave=v.recoil?.wave;
   if(wave){
      const {side,drop}=v.recoil;
      skull.rotation.z+=side*.484;skull.rotation.x-=strike*.417+drop*.228;
      skull.rotation.y+=side*.206;
   }else{
      skull.rotation.z+=strike*(v.recoil?.side||1)*.44;skull.rotation.x-=strike*.439;
   }
   skull.position.z=-.442+.443*wind-.595*attack+strike*.637;
   mane.rotation.copy(skull.rotation);
   jaw.rotation.x=-.134-.079*Math.cos(a*2)-.471*wind-.63*attack*Number(cast)-.126*phase+.09*breakdown;
   breath.visible=cast&&(wind>0||attack>0);
   breath.material.opacity=Math.min(1,wind+attack)*.93;
   breath.scale.setScalar(2.96+attack*2.24);
   const thread=wave?.(.087);
   for(const {s,whisker} of whiskers){
     whisker.rotation.z=s*(.122*Math.sin(a+s)+.32*wind+.25*attack-.28*breakdown);
     whisker.rotation.y=s*(.117*Math.cos(1.24*a+s)-.26*attack);
     if(thread){
        whisker.rotation.z+=s*thread.drop*.429+.197*thread.side;
        whisker.rotation.y+=thread.side*.613;
     }
   }
   let x=0,y=.114,z=0;
   for(const [i,link] of spine.entries()){
      const u=i/23;
      let yaw=Math.sin(a*.783-u*7.62)*1.434+.61*Math.sin(u*3.94+a*.343);
      let pitch=.486*Math.sin(a*.93-u*8.01)-.495+.284*breakdown;
      pitch=lerp(pitch,0,(sweep?attack:0)*.81);
      // The dragon takes the strike down the spine one joint at a time.
      if(wave){
         const pulse=wave(i*.023);
         pitch+=(.264*pulse.k+.125*pulse.drop)*(1-u);
         yaw+=.371*pulse.side*(1-.867*u);
      }else if(v.recoil)pitch+=.336*edgeFlex(v.recoil.age-i*.023)*v.recoil.weight*(1-u);
      const step=.724-.221*u;
      x+=step*Math.sin(yaw)*Math.cos(pitch);
      y-=step*Math.sin(pitch);
      z+=step*Math.cos(yaw)*Math.cos(pitch);
      link.position.set(x,y,z);
      link.rotation.set(pitch,yaw,.285*Math.sin(a-u*5.61));
   }
   shadow.material.opacity=.71-.46*release-.35*intro;
 }};
}
const guardians=[makeHawk(),makeCrab(),makeWyrm()];
for(const actor of guardians){
  actor.panels=[];
  actor.body.parent.traverse(node=>{
    if(node.isMesh&&node.material.emissive)actor.panels.push(node);
  });
}
/* Breaks can interrupt a windup or a strike, and a finish can
   interrupt a stagger. Rebuild that last silhouette from its event
   so the limbs yield into the interruption instead of teleporting.
   The same paper folds back through a saved or reversed reel. */
function guardianBeat(d,t,u){
 const {b}=d;
 const phase=b.state==='change'?Math.sin(u*Math.PI):0;
 let strike=b.state==='strike',wind=b.state==='wind';
 let pressure=1,fold=b.state==='stagger'?u:-1,turn=0;
 const broken=b.state==='stagger'||b.state==='recover'||b.state==='free'||b.state==='change';
 if(broken&&b.age<.394&&d.events.length){
    const hit=d.events.findLast(e=>e.type==='sealbreak'||e.type==='stagger'||e.type==='free');
    if(hit&&t>=hit.t&&t-hit.t<.394){
       const before=d.events.findLast(e=>e.type==='stagger'||e.type==='cast'||e.type==='warning');
       if(hit.type==='sealbreak'||hit.type==='free'&&(before?.type==='stagger'||d.p.action==='finish')){
          // A committed finish holds the open seal, even if its
          // original stagger has aged out of the two-second log.
          fold=.5;
          pressure=ss(.362,.011,t-hit.t);
       }else if(hit===before||hit.type==='free'){
          const from=d.events.findLast(e=>e.type==='cast'||e.type==='warning');
          const move=INK_MOVES[from?.text];
          if(move&&from.text===b.move){
             const cast=from.type==='cast';
             const span=cast?move.span:move.wind*d.rules.wind*(b.phase?.89:1);
             const elapsed=hit.t-from.t;
             if(elapsed>=0&&elapsed<=span+.0084){
                pressure=ss(.221,.006,t-hit.t);
                strike=cast;wind=!cast;u=sat(elapsed/span);
             }
          }
       }
    }
 }
 const lift=strike?ss(.263,0,u):wind?ss(0,.76,u):0;
 const attack=strike?ss(0,.201,u)*ss(1,.618,u):0;
 const breakdown=fold<0?0:ss(0,.12,fold)*ss(1,.88,fold)*(b.state==='stagger'?1:pressure);
 if(strike&&b.move==='tail'){
    const angle=ss(0,.98,u)*TAU;
    turn=(angle>Math.PI&&b.state!=='strike'?angle-TAU:angle)*pressure;
 }
 return {wind:lift*pressure,attack:attack*pressure,charge:(wind?u:strike?lift:0)*pressure,
    breakdown,phase,turn,progress:u};
}
function poseGuardian(d,t,entry=0,freed=0){
 const {b,index}=d,actor=guardians[index],u=sat(b.age/Math.max(b.duration,.01));
 for(let j=0;j<guardians.length;j++)guardians[j].root.visible=j===index;
 actor.root.position.set(b.x,0,b.z);
 actor.root.rotation.y=b.yaw;
 const beat=guardianBeat(d,t,u),{breakdown,phase,charge}=beat;
 actor.move(d,t,{...beat,release:freed,intro:entry,recoil:courtRecoil(d,t)});
 const flashAge=b.state==='free'?Math.max(0,t-d.time):0;
 const hot=ss(.026,.158,b.flash-flashAge)*(CALM?.046:.21),flame=phase*.121+(b.phase?.013:0)+charge*.066;
 for(const m of actor.panels){
   const e=m.material.emissive.setHex(m.userData.shine||0);
   e.r+=.862*hot+flame+freed*.28;
   e.g+=.364*hot+flame*(index===2?1.62:.25)+freed*.205;
   e.b+=.156*hot+flame*(index===2?1.78:.066)+freed*.108;
 }
 for(const eye of actor.eyes)eye.material.opacity=(.56+charge*.43+.097*Math.cos(t*4))*(1-.83*breakdown);
 return beat;
}

