/* A paper dart opens into a flying fish. The crease lacing stays on the
   same triangular panels as the tips swing aft. The pilot keeps one foot
   forward, shifting their weight to brace for a turn. */
const dartMilk=0xfff4d8,dartFold=0xe3b779,dartNavy=0x122e57,dartRed=0xe82e1c;
const dartFoil=pearlPaint(0xffbc28,.65),dartEdge=pearlPaint(0xffec97,.91);
function silkTip(stage,parent,side,mat){
 const wing=branch(parent,side*.225,.01,0);
 const span=new Sheet(false);
 const at=(x,h,z)=>[x*side,h,z];
 const nose=at(0,.14,-3.62),tail=at(0,0,1.91);
 const crest=at(2.353,.321,.01),heel=at(2.353,.07,1.911),toe=at(.945,.04,1.324);
 const lerpPt=(a,b,q)=>a.map((v,j)=>lerp(v,b[j],q));
 const tint=(a,h=.012)=>[a[0],a[1]+h,a[2]];
 function stripe(o,a,b,p,q,col,high=.018){
    const pos=(v,u)=>tint(lerpPt(o,v,u),high);
    span.quad(pos(a,p),pos(a,q),pos(b,q),pos(b,p),col);
 }
 span.tri(nose,tail,toe,dartFold).tri(nose,toe,crest,dartMilk).tri(toe,crest,heel,0xf3d49d);
 stripe(toe,nose,crest,.86,1,dartNavy);
 stripe(toe,nose,crest,.815,.843,dartFoil);
 stripe(nose,tail,toe,.843,.919,dartRed);
 stripe(nose,toe,crest,.843,.919,dartRed);
 stripe(crest,toe,heel,.865,1,dartNavy);
 stripe(crest,toe,heel,.81,.833,dartFoil);
 // The postal seal is drawn in the plane of the wing.
 const seal=(x,y)=>{
    const a=(.366+y)*.92,b=.447+x,c=1-a-b;
    return tint(crest.map((t,i)=>t*a+toe[i]*b+nose[i]*c),.032);
 };
 for(let j=0;j<24;j++){
    const p=k=>seal(.129*Math.cos(k*TAU/24),.065*Math.sin(k*TAU/24));
    span.tri(seal(0,0),p(j),p(j+1),j%3===1?0xb9231e:0xcf2e23);
 }
 span.tri(tint(seal(-.072,-.017)),tint(seal(.023,.048)),tint(seal(.066,-.036)),dartEdge);
 turnMesh(stage,span,mat,wing);
 const fold=branch(wing,side*2.353,.321,.01);
 const tip=new Sheet(false);
 const a=[0,0,0],b=at(0,-.251,1.901),c=at(2.94,.145,2.518),d=at(1.295,.061,1.856);
 tip.tri(a,c,d,dartMilk).tri(a,d,b,dartRed).tri(b,c,d,dartNavy);
 tip.tri(a,lerpPt(a,c,.894),tint(lerpPt(a,d,.705),.028),dartFoil);
 tip.tri(c,tint(lerpPt(a,c,.733)),tint(lerpPt(b,c,.582)),dartRed);
 tip.tri(c,tint(lerpPt(a,c,.94),.047),tint(lerpPt(b,c,.91),.047),dartEdge);
 turnMesh(stage,tip,mat,fold);
 const finger=branch(fold,side*2.94,.145,2.518);
 return {wing,fold,side,finger};
}
function surfDoll(stage,kit){
 const actor=courierDoll(kit,fightingTuck);
 const {body,root,j,scarf}=actor;
 root.position.set(0,.086,.234);
 root.scale.setScalar(1.56);
 body.scale.setScalar(1);
 body.visible=true;
 j.hat.rotation.set(0,0,0);j.bag.rotation.set(-.08,0,0);
 body.traverse(o=>{
    if(!o.isMesh)return;
    const geom=o.geometry.clone(),color=geom.attributes.color;
    const out=new Uint8Array(color.count*4);
    for(let k=0;k<color.count;k++){
       const c=new THREE.Color().fromBufferAttribute(color,k).convertLinearToSRGB();
       out[k*4]=Math.round(255*c.r);out[k*4+1]=Math.round(255*c.g);out[k*4+2]=Math.round(255*c.b);
    }
    geom.setAttribute('aHue',new THREE.BufferAttribute(out,4,true));
    o.geometry=geom;o.material=stage.silk;o.frustumCulled=false;
 });
 const pos=scarf.geometry.attributes.position,hue=new Uint8Array(pos.count*4);
 for(let k=0;k<pos.count;k++){
    const i=k%23,c=i===21||i===19?dartEdge:0xf02e19;
    hue.set([c>>>16&255,c>>>8&255,c&255,.36*255],k*4);
 }
 scarf.geometry.setAttribute('aHue',new THREE.BufferAttribute(hue,4,true));
 scarf.material=stage.silk;
 const pin=new THREE.Vector3();
 function tuck(q,t,boost){
    const bank=q.bank,lean=.72*bank,breath=Math.sin(t*4.6)*.022;
    const crouch=.073*boost+.056*Math.abs(bank)-breath;
    body.position.set(.077*lean,.666-crouch,0);
    body.rotation.set(-.102,.147,.227*lean);
    j.torso.rotation.set(-.156-.277*boost+breath,.18+lean*.27,.27*lean);
    j.head.rotation.set(.173+.25*boost,-.284+lean*.38,-.31*lean);
    for(const [side,sign] of [['L',-1],['R',1]]){
       const lead=sign<0,fold=.29+1.02*crouch;
       j['l'+side].rotation.set(lead?fold+.472:fold-.31,0,sign*.223);
       j['k'+side].rotation.set(-fold*2-.323,0,0);
       j['a'+side].rotation.set(-.244-boost*.813+sign*.4,0,sign*(1.306+breath+.113*sign*bank-.67*boost));
       j['e'+side].rotation.set(.18-.12*sign-.46*boost,0,-sign*.224);
    }
    j.torso.localToWorld(pin.set(.06,.447,.133));root.worldToLocal(pin);
    let {x,y,z}=pin;
    for(let i=0;i<=22;i++){
       const u=i/22,p=t*10.56-u*8.51,angle=1.17+.5*Math.sin(p*.762);
       if(i){
          const a=.309+.26*Math.cos(p*.742)+bank*.57,b=.067+.223*Math.sin(p)+.12*boost;
          const d=(2.4+.3*boost)/22/Math.hypot(a,b,1);
          x+=a*d;y+=b*d;z+=d;
       }
       const width=.109*(1-.31*u),dx=Math.sin(angle)*width,dy=Math.cos(angle)*width;
       pos.setXYZ(i,x+dx,y+dy,z);pos.setXYZ(i+23,x-dx,y-dy,z-(i===22?.224:0));
    }
    pos.needsUpdate=true;
 }
 return tuck;
}

function surfPlane(stage,impression=null){
 const pivot=branch(stage.scene),craft=branch(pivot),hull=new Sheet(false);
 const board=impression||endlessMat(stage,{flat:true,vehicle:true,effect:`
    float colder=smoothstep(.16,.91,fSea);
    vec3 nacre=vec3(.34,.896,.961)*(.46+.22*slope);
    vec3 hot=mix(vec3(1.,.22,.068),vec3(1.,.77,.27),vPaint.a);
    if(vPaint.r>vPaint.b)col=mix(col,vPaint.g>.61?nacre*1.29:hot,colder*.813);
    col+=vec3(.14,.085,.036)*fGlide;
 `});
 hull.box(0,-.112,-.096,.582,.317,4.342,dartNavy,0xd59632);
 for(const sign of [-1,1]){
    const a=[0,.16,-3.993],b=[sign*.313,.092,1.87],c=[0,-.65,2.62],d=[sign*.234,.142,-3.62];
    hull.tri(a,b,c,dartRed).tri(a,b,d,dartFoil).tri(b,c,[0,.079,1.93],dartNavy);
    hull.tri([0,-.53,1.56],[sign*.55,.661,3.52],[0,.12,2.33],dartRed);
    hull.tri([0,.16,2.12],[sign*.55,.689,3.51],[0,-.084,1.33],dartEdge);
 }
 turnMesh(stage,hull,board,craft);
 const wings=[silkTip(stage,craft,-1,board),silkTip(stage,craft,1,board)];
 const tuck=impression?null:surfDoll(stage,craft);
 const right=new THREE.Vector3(),up=new THREE.Vector3(),ahead=new THREE.Vector3(),matrix=new THREE.Matrix4();
 function fly(q,t,past=false){
    const track=past?turnCourse(q.s):null;
    const f=twinPosition(q.s,q.x+(track?.x||0),q.h+(track?.h||0));
    const wet=past?turnWater(q.s):stage.u.fSea.value;
    const boost=past?ss(0,38,q.boost):stage.u.fGlide.value;
    pivot.position.copy(f.p);
    ahead.copy(f.n);
    right.crossVectors(ahead,up.copy(f.y)).normalize();
    up.crossVectors(right,ahead).normalize();
    pivot.quaternion.setFromRotationMatrix(matrix.makeBasis(right,up,ahead.negate()));
    craft.rotation.set(q.tilt+.082+Math.sin(t*4.9)*.014,-q.u*.011,
       q.bank-(CALM?0:rollPhase(q)*TAU),'YXZ');
    for(const a of wings){
       const beat=Math.sin(5.86*t+a.side*.12);
       a.wing.rotation.z=a.side*(.019+beat*(.041+.09*wet)+.123*boost);
       a.fold.rotation.z=a.side*(.149+beat*(.073+.32*wet)-.119*boost);
       a.fold.rotation.y=-a.side*(.049+.366*boost+.223*wet);
    }
    if(!past&&tuck)tuck(q,t,boost);
 }
 return {pivot,craft,wings,fly};
}
