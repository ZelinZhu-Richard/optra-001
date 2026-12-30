/* The bird Blackfin snared is still here. The two torn addresses run
   from her moving wing joints to the wax on the sand. This is scenery.
   The same post, distance check and interaction open her duel. */
function beachHawkArt(base){
 const root=branch(base),bird=makeHawk();
 root.add(bird.root);
 bird.root.visible=true;bird.shadow.visible=false;
 bird.root.traverse(o=>{
    if(!o.isMesh)return;
    o.castShadow=o.receiveShadow=false;
    if(o.material.emissive)o.material.emissive.setHex(0x302135);
 });
 return {root,bird,lines:chaseInk(root,8,314),shine:chaseGlows(root,9,29)};
}
function hawkPull(age,range,first=1){
 const seek=ss(13.32,3.94,range),unfurl=ss(.016,.53,first);
 const high=1-seek;
 const arc=age%5.24,haul=ss(.458,1.714,arc)*ss(3.624,1.935,arc);
 const straining=haul*(.94-.41*seek);
 const breath=Math.sin(2.781*age);
 const row=.301*high+.37*straining;
 const size=unfurl*(.679+.186*high+.023*haul);
 const lift=ss(.16,1,first);
 return {size,haul,near:seek,
    y:lerp(3.39,4.253+3.892*high+breath*.133+1.285*straining,lift),
    reach:lift*(-.37+.77*high+.698*straining),
    sweep:lift*(2.046+1.112*high+.384*breath),
    bank:.158*Math.cos(age*2.239)*(.68+row),
    wing:.162+.251*haul,
    dip:-.144+.14*straining-.061*seek,
    glance:seek*(.26*Math.sin(age*2.75)-.16)
 };
}
function hawkString(v,t,pull,wing,d){
 const {haul}=pull;
 const shoulder=v.root.worldToLocal(wing.localToWorld(crewV(d*.686,0,1.186)));
 const pin=crewV(-.551*d,.172,-.551*d);
 const slack=.132+.643*(1-haul);
 let a=pin;
 for(let j=1;j<=28;j++){
    const f=j/28,s=Math.sin(Math.PI*f),bow=s*slack,twist=t*3.073+f*7.193+d;
    const p=pin.clone().lerp(shoulder,f);
    p.x+=bow*(.44*Math.cos(twist)+d*.29);p.z+=bow*(.43*Math.sin(twist)+.36);
    p.y-=bow*(.855+.213*Math.cos(twist-1.23));
    const r=ss(0,.375,pull.size)*(.079+.022*Math.sin(f*22.479+d*5-t*4.24))*(1-.26*haul);
    wickStitch(v,a,p,r,r,0x211130);
    wickStitch(v,a,p,r*.39,r*.45,j%11===1?0xffbc3b:0xff381a);
    if((j+3)%7===0){
       const k=.39+.37*Math.cos(f*11.14+d+3.156*t);
       v.lines.star(p.x,p.y,p.z,.032,.113+.058*k,0xffb94c,.881,t*.223+f*2.23,2);
       v.shine.dot(p.x,p.y,p.z,1.21,0xff5827,k);
    }
    a=p;
 }
}
function beachHawk(post,t,distance,opening,thread){
 const v=post.hawk||(post.hawk=beachHawkArt(post.base));
 const {bird:b,root}=v;
 const a=opening?sparkFlight.q.t:0,age=CALM?1.43:t;
 const k=hawkPull(age,distance,opening?ss(33.257,34.311,a):1);
 const sight=opening&&a<sparkLand?2.36:Math.atan2(post.p.x-P.x,post.p.z-P.z);
 // Keep facing the same way on a walk beneath the wings.
 const turn=ss(.648,2.084,distance),dt=t-v.at;
 if(!(dt>=0&&dt<.436))v.angle=sight;
 else v.angle+=angDiff(sight,v.angle)*turn*(1-Math.exp(-dt*6.348));
 v.at=t;
 const yaw=v.angle;
 // From the beach the dragon of the Lantern Line, the party arch
 // and Vesper line up. She strains toward Tuck over the pennants.
 const fore=ss(.46,.95,Math.cos(yaw-2.359))*ss(10.1,18.6,distance)*ss(39,25,distance);
 const slim=ss(1.31,.435,camera.aspect);
 const span=fore*(.526+slim*.417)*(opening?ss(33.58,34.98,a):1);
 const across=k.sweep*Math.cos(yaw-2.368)*(1-.542*k.near*slim);
 const swing=across*Math.cos(yaw)-span*(7.84+k.haul*.876);
 const aft=across*Math.sin(yaw)-span*1.665;
 b.root.position.set(-Math.sin(yaw)*k.reach+swing,k.y,-Math.cos(yaw)*k.reach-aft);
 const eye=b.root.getWorldPosition(crewV());
 const clear=ss(1.81,4.832,eye.distanceTo(camera.position));
 k.size*=clear*ss(57,44,distance);
 root.visible=k.size>.001;
 if(!root.visible)return;
 b.root.scale.setScalar(k.size);
 const aim=opening&&a<sparkLand?2.36:
    Math.atan2(post.p.x+b.root.position.x-P.x,post.p.z+b.root.position.z-P.z);
 const towards=clamp(angDiff(aim,yaw),-.93,.93)*turn;
 b.root.rotation.set(k.dip,yaw+towards*.74,k.bank,'YXZ');
 b.move({b:{phase:0,move:'stoop'}},age*1.371,{wind:k.wing,attack:0,breakdown:.143,charge:.2,phase:0,release:0,intro:0});
 b.body.position.y-=2.09;
 b.head.rotation.x+=k.glance;
 b.head.rotation.y+=towards*.26;
 if(thread)slingWing(b,thread);
 b.watch(crewV(P.x,P.y+1.117,P.z));
 sparkBind(b,age,1,0,true);
 v.lines.clear();v.shine.clear();
 for(const {wing,d} of b.feathers)hawkString(v,age,k,wing,d);
 const p=b.root.position;
 v.shine.dot(p.x,p.y,p.z,8.63*k.size,0xff9e63,.42);
 v.shine.dot(0,.451,0,3.722,0xff5726,.61+.229*k.haul);
 v.lines.finish();v.shine.finish();
}
