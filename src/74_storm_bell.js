/* A little Ravel made by the children of Flyleaf suspends the bell
   over the grass. Its wings are free to move. The compass follows the
   actual slope rather than cutting a flat plinth into the beach. */
const wakeBell=(()=>{
 const {x,y,z}=stormBell;
 const box=branch(scene,x,y,z),yaw=.996;
 const gold=0xffc158,sun=0xffed94,amber=0xc77b29,dark=0x4b2751;
 const ink=0x132b50,lapis=0x205c91,teal=0x55ddd9,green=0x258984;
 const milk=0xfff1cc,red=0xc53832;
 const tile=new Sheet(false);
 // Set the compass directly on the terrain, even between triangular folds.
 const V=(a,r,h=.049)=>{
    const u=r*Math.sin(a),v=r*Math.cos(a);
    return [u,groundAt(x+u,z+v)-y+h,v];
 };
 for(let i=0;i<40;i++){
    const a=TAU*i/40,b=TAU*(i+1)/40;
    tile.quad(V(a,1.73),V(a,2),V(b,2),V(b,1.73),i%2?lapis:ink);
    tile.quad(V(a,1.68),V(a,1.73),V(b,1.73),V(b,1.68),gold);
    const h=(a+b)/2,j=i%5===0;
    tile.tri(V(a+.018,1.776,.074),V(h,j?2.317:1.93,.074),V(b-.018,1.776,.074),j?milk:gold);
    tile.tri(V(0,0),V(a,1.68),V(b,1.68),i%10<5?lapis:green);
    if(j){
       tile.tri(V(h-.413,.57,.087),V(h,1.581,.098),V(h,.46,.092),teal);
       tile.tri(V(h,.46,.092),V(h,1.581,.098),V(h+.4,.57,.087),sun);
    }
 }
 const compass=model(tile,{crease:.15},box);compass.castShadow=false;
 const kite=branch(box,0,4.3,0),bell=branch(kite,0,-.32,0);
 const brass=new Sheet(false);
 let prior=[.13,.17];
 for(const [r,h,c,d] of [[.13,-.226,amber,gold],[.39,-.374,gold,sun],[.568,-.692,gold,amber],
    [.559,-.748,dark,ink],[.69,-1.197,gold,amber],[.88,-1.34,gold,sun],[.896,-1.432,amber,gold],
    [.813,-1.447,dark,ink],[.51,-.626,dark,0x6e3933]]){
    brass.ring(12,prior[0],prior[1],r,h,c,d,.024);prior=[r,h];
 }
 brass.disc(12,.51,-.624,dark,-1);
 for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    brass.at(Math.sin(a)*.645,-.965,Math.cos(a)*.645,a,.24)
       .slab([[0,.195],[-.101,0],[0,-.195],[.101,0]],.042,ink,amber);
    brass.at(Math.sin(a)*.689,-.966,Math.cos(a)*.689,a,.24)
       .slab([[0,.111],[-.046,0],[0,-.111],[.046,0]],.024,teal);
 }
 const cast=model(brass,{crease:.082},bell);
 const pendulum=branch(bell,0,-.613,0);
 const clapper=new Sheet(false);
 clapper.ring(6,.041,0,.054,-1.039,red,amber)
    .ring(8,.094,-1.228,.191,-1.101,dark,ink)
    .ring(8,.191,-1.101,.05,-.962,gold,sun).disc(8,.093,-1.228,teal,-1);
 model(clapper,{crease:.18},pendulum);
 const rib=new Sheet(false);
 const left=[-.654,.103,.09],right=[.654,.103,.09],tip=[0,.236,.82],tail=[0,.14,-1.32],peak=[0,.47,.021];
 for(const d of [-1,1]){
    const hip=d<0?left:right;
    rib.plate(tip,peak,hip,.054,lapis,ink);
    rib.plate(peak,tail,hip,.052,ink,green);
    rib.plate(hip,[.391*d,-.293,.096],tip,.036,teal,milk);
    rib.plate(tip,[d*.433,-.31,.112],[0,-.274,.154],.047,milk,lapis);
    rib.at(.25*d,.068,.616,0,Math.PI*.5).ring(10,.093,-.08,.11,0,dark).disc(10,.109,.007,ink)
       .disc(10,.068,.014,gold).disc(10,.039,.024,teal).at(0,0,0);
 }
 rib.ring(10,.285,-.234,.262,.126,ink,dark).ring(10,.353,-.287,.281,-.231,gold,sun)
    .ring(10,.123,-.623,.161,-.217,dark).disc(10,.33,-.29,dark,-1);
 rib.plate([0,.467,-.049],[0,.421,-1.124],[0,1.119,-.401],.058,amber,gold);
 model(rib,{crease:.15},kite);
 const fins=[];
 for(const d of [-1,1]){
    const wing=new Sheet(false);
    const p=(a,h,v)=>[a*d,h,v];
    const front=p(0,0,.374),back=p(0,.054,-.893),a=p(1.104,.046,.31),b=p(2.698,.246,-.637);
    const c=p(1.375,-.153,-.231),e=p(.781,-.172,-.845);
    wing.plate(front,a,c,.049,lapis,teal).plate(a,b,c,.039,ink,green)
       .plate(front,c,back,.054,0x1e3964,milk).plate(back,c,e,.042,lapis,gold)
       .plate(c,b,e,.035,green,teal);
    wing.plate(front,a,p(.84,.123,.415),.052,milk,sun)
       .plate(a,b,p(.84,.123,.415),.049,gold,sun);
    wing.plate(p(.05,-.025,.369),p(1.26,-.137,-.148),p(.23,-.097,.16),.031,gold,sun);
    const m=model(wing,{crease:.17},kite);m.position.set(.511*d,.118,0);
    fins.push(m);
 }
 const wind=chaseInk(box,4,155),halo=gleam(0xffca53,3.326,.72,pendulum);
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 halo.position.y=-1.069;
 box.visible=false;
 return (t,show)=>{
    const range=horiz(P,stormBell);
    box.visible=show&&range<136;
    if(!box.visible)return;
    const time=CALM?.792:t,k=ss(7,2,range),won=!!journal.ray;
    const lurk=ss(9,2,range)*ss(y+.583,y+2.91,P.y);
    kite.position.y=4.286+.187*Math.sin(time*1.73)+.43*k+2.24*lurk;
    kite.rotation.set(-.072+.094*Math.sin(time*1.356),yaw+.176*Math.cos(.8*time),.092*Math.sin(1.26*time),'YXZ');
    bell.rotation.set(-kite.rotation.x+.111*Math.cos(2.9*time),.18*time,
       -kite.rotation.z+.144*Math.cos(2.17*time));
    pendulum.rotation.z=.238*Math.cos(2.17*time+.795);
    cast.material.emissive.setHex(won?0x8c4f15:0x562f08);
    halo.material.opacity=(.67+.237*k)+.168*Math.cos(time*3.86);
    compass.material.emissive.setHex(won?0x145451:0x0a253b);
    wind.clear();
    for(const [j,m] of fins.entries()){
       const side=j===0?-1:1;
       m.rotation.z=side*(.112+.27*Math.sin(2.44*time-.44));
       if(range>74)continue;
       // Tethers and streamers follow the moving points on the wing.
       box.worldToLocal(m.localToWorld(a.set(side*.219,0,-.37)));
       b.copy(a);
       for(let i=1;i<=24;i++){
          const u=i/24,f=7*u+4.3*time;
          c.set(a.x+side*u*.61+u*.217*Math.sin(f)+SKY.dx*u*.824,
             a.y-3.648*u+.563*u*u+.074*Math.sin(f)*u,a.z+.23*u*Math.cos(f)+SKY.dz*u*.987);
          wind.line(b.x,b.y,b.z,c.x,c.y,c.z,.067,.067,won?teal:0xd93124,.934);
          b.copy(c);
       }
       const ring=1.41,px=side*ring*Math.cos(yaw),pz=-side*ring*Math.sin(yaw);
       wind.line(a.x,a.y,a.z,px,groundAt(x+px,z+pz)-y+.128,pz,.019,.018,0xffe287,.953);
    }
    wind.finish();
 };
})();

/* Saved at the moment of the last release. Photo mode, duels and
   pausing all keep precisely the same wingbeat as the adventure clock. */
const ravelVisitor=(()=>{
 const wave={section:3,won:true,hit:0,fierce:0},r={};
 const clip=new THREE.Frustum(),test=new THREE.Matrix4(),bounds=new THREE.Sphere(new THREE.Vector3(),49);
 let visitor=null,passed=false;
 return live=>{
    if(visitor)visitor.body.visible=false;
    if(!live||!journal.ray||passage||isHeronZone()||airborneShoal){passed=false;return;}
    const time=clock-(journal.ray.freed||0);
    homeFlight(time,r);
    const range=distanceTo(P,r);
    if(range<65&&!passed&&mode==='play'){
       passed=true;ravelCall(.418);
    }else if(range>92)passed=false;
    bounds.center.set(r.x,r.y,r.z);
    if(bounds.center.distanceTo(camera.position)>Math.min(574,scene.fog.far+49))return;
    clip.setFromProjectionMatrix(test.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    if(!clip.intersectsSphere(bounds))return;
    if(!visitor)visitor=makeRavel(scene);
    visitor.body.visible=true;
    visitor.arrange(wave,r,time,1);
 };
})();
