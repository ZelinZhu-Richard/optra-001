// Both a flight kept in an adventure and a personal record from the
// cover can bring Marble home. Watching or taking over a replay cannot.
let marbleBadge=false;
function renewMarble(){
 marbleBadge=[journal.turn,checkTurns(store.get(LOOSE_TURN))].some(v=>
    v?.best?.some(s=>turnSummary(s)?.both===6));
}
const hasMarble=()=>canUseGifts()&&marbleBadge;


let pocketKoi=null,flyMarble=storeMarblePreference();
function storeMarblePreference(){
 try{return JSON.parse(localStorage.getItem('deckle-marble'))!==false;}catch{return true;}
}
function koiOption(){
 show('marbleToggle',hasMarble());
 setText('marbleToggle',flyMarble?'Marble flies with you':'Marble rests');
 $('marbleToggle').setAttribute('aria-pressed',String(flyMarble));
}
function littleCarp(){
 const sh=new Sheet(false);
 carpetScale(sh);marbleFins(sh);
 const u={tick:{value:0},shine:{value:0}};
 const mat=new THREE.ShaderMaterial({uniforms:u,side:THREE.DoubleSide,
    vertexShader:`
       uniform float tick,shine;
       attribute vec4 aHue;
       varying vec4 paint;varying vec3 vPoint;
       void main(){
          float f=position.z*.00967;
          vec3 p=position;
          p.x+=sin(tick*6.3+f*7.)*(.93+16.*f*f);
          p.y+=max(0.,abs(p.x)-10.)*.32*sin(tick*4.-f*6.);
          p.y+=2.7*sin(tick*2.41+f*3.);
          p.z-=38.;
          vPoint=(modelMatrix*vec4(p,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(vPoint,1.);
          paint=aHue;
          paint.rgb+=vec3(.14,.12,.064)*shine;
       }`,
    fragmentShader:`
       varying vec4 paint;varying vec3 vPoint;
       void main(){
          vec3 n=normalize(cross(dFdx(vPoint),dFdy(vPoint)));
          float light=.731+.392*max(0.,dot(n,vec3(.512,.726,.441)));
          vec3 c=paint.rgb*mix(vec3(light),vec3(1.28),paint.a)+vec3(.039,.016,.036);
          gl_FragColor=vec4(c,1.);
       }`});
 const carp=new THREE.Mesh(wetGeometry(sh),mat);carp.visible=false;scene.add(carp);
 const glow=chaseGlows(scene,14,24);
 const now=new THREE.Vector3(),goal=new THREE.Vector3(),ahead=new THREE.Vector3();
 let appear=0,before=-1;
 function update(dt,active){
    if(!active){
       glow.clear();glow.finish();carp.visible=false;appear=0;before=-1;
       return;
    }
    const sine=Math.sin(P.yaw),cosine=Math.cos(P.yaw);
    const weaving=CALM?.1:Math.sin(clock*1.97)*.384;
    const x=P.x+cosine*(2.84+weaving)-sine*1.23,z=P.z-sine*(2.84+weaving)-cosine*1.23;
    const h=Math.max(P.y+1.2+.527*weaving,groundAt(x,z)+.43,waterAt(x,z)+.54);
    if(h>P.y+3.7)goal.set(P.x+2*cosine,P.y+2.2,P.z-2*sine);
    else goal.set(x,h,z);
    if(before<0||clock<before||now.distanceToSquared(goal)>81)now.copy(goal);
    if(before!==clock){
       now.lerp(goal,1-Math.exp(-12.8*dt));appear=Math.min(1,appear+dt*2.2);
    }
    before=clock;
    carp.visible=true;
    carp.position.copy(now);
    carp.rotation.set(.046*Math.sin(clock*1.73),P.yaw+weaving*.52,-weaving*.346,'YXZ');
    carp.scale.setScalar(.0193*ss(0,1,appear));
    u.tick.value=clock;u.shine.value=windSight.on?1:0;
    glow.clear();
    glow.dot(now.x,now.y,now.z,2.93,0xffb431,.316*appear);
    for(let j=0;j<14;j++){
       const t=(j/14+clock*.83)%1;
       ahead.set(now.x+sine*(1+2*t)+.25*Math.sin(j+clock),
          now.y+.16*Math.sin(clock*4+t*17),now.z+cosine*(1+2*t)+.25*Math.cos(j+clock));
       glow.dot(ahead.x,ahead.y,ahead.z,.37*(1-t),0xffdc5c,appear*.89);
    }
    glow.finish();
 }
 return {update};
}
function glideWithMarble(dt){
 const active=flyMarble&&hasMarble()&&P.state==='glide'&&(mode==='play'||mode==='photo')&&!passage;
 if(!pocketKoi&&!active)return;
 if(!pocketKoi)pocketKoi=littleCarp();
 pocketKoi.update(dt,active);
}
