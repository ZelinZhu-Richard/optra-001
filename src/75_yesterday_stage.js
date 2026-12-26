/* The post office sits over Flyleaf. Its shutters, streets and cast are
   built on first entry. Switching spreads keeps the city and the four
   articulated couriers. Only the replaceable stage owns its resources. */
let yesterdayDesk=null,yesterdaySet=null;
const clockAtSea=yesterdayMailClock();
function yesterdayBuild(){
 const p=yesterdayBay,root=branch(scene,p.x,p.y,p.z);
 const binding=yesterdayBinding(root),company=[];
 for(const role of ['copy','copy','now','friend']){
    const group=branch(root),actor=yesterdayPuppet(group,role,company.length===1?1:0);
    company.push({group,actor});
 }
 return {root,binding,company,spread:null,turn:yesterdayTurner(binding.book),beads:yesterdayBeads(root),stars:yesterdayStarlight(root)};
}
function yesterdayDress(set,page){
 if(set.spread){
    const old=set.spread.group;
    set.root.remove(old);
    old.traverse(o=>{
       if(o.isSprite){o.material.dispose();return;}
       if(o.geometry)o.geometry.dispose();
       if(o.material)o.material.dispose();
    });
 }
 const group=branch(set.root);
 const feet=page.parts.map(p=>clockFoot(group,p));
 const buttons=page.notes.map(n=>yesterdayButton(group,n,page.parts[n.i]));
 const stamp=yesterdayToken(group),goal=yesterdayLetter(group);
 const wires=yesterdayThread(group,page);
 set.spread={page,group,feet,buttons,stamp,goal,wires};
}
function paintYesterday(t){
 const d=mode==='yesterday'?yesterdayDesk:null;
 const beach=clockAtSea;
 beach.root.visible=(mode==='play'||mode==='photo'||mode==='pause')&&isAdventure();
 if(beach.root.visible){
    beach.arrow.rotation.y=-clock*.521-1.384;
    beach.halo.material.opacity=.443+(CALM?0:.24*Math.cos(clock*2.7));
 }
 if(yesterdaySet)yesterdaySet.root.visible=!!d;
 if(!d)return;
 const s=yesterdaySet||(yesterdaySet=yesterdayBuild());
 if(s.watch)s.watch.group.visible=false;
 const q=d.turn&&d.turn.t<.5?d.turn.from:d.r.q;
 const seconds=q.tick/YDAY_HZ;
 const open=CALM?1:ss(0,2.94,d.open);
 const curtain=ss(.491,1,open);
 if(q.page!==s.spread?.page)yesterdayDress(s,q.page);
 turnClockCover(s.binding,seconds,open);
 const change=yesterdayChange(d.turn);
 s.turn(d.turn,d.r.q);
 for(const town of s.binding.towns){
    town.scale.y*=.034+.966*change;
    town.position.y=-.26*(1-change);
 }
 s.binding.face.scale.y*=.612+.388*change;
 for(const g of s.binding.gears)g.scale.y=.81+.19*change;
 s.beads(d);s.stars(d);
 const v=s.spread;
 v.group.visible=curtain>0&&change>.005;
 v.group.position.y=-6.84*(1-change);
 v.group.scale.y=Math.max(.001,change);
 if(v.group.visible){
    for(const f of q.floors)windClockFoot(v.feet[f.p.i],f,curtain);
    clockInstruments(q.page,v,q,seconds+.29*d.time,open);
    if(memoryFilm(d))memoryWatch(d,s);
 }
 for(const a of s.company)a.group.visible=false;
 for(const a of q.actors){
    const prop=s.company[a.role==='copy'?a.i:a.role==='now'?2:3];
    prop.group.visible=curtain>.53&&change>.741;
    if(!prop.group.visible)continue;
    poseYesterdayActor(prop.actor,a,q,seconds+.34*d.time,ss(.57,1,curtain)*ss(.736,1,change));
    if(memoryFilm(d)){
       const v=prop.actor,k=CALM?1:ss(.204,1.501,d.final);
       v.ring.visible=v.marker.visible=false;
       if(a.role!=='copy'&&a.z<0){
          const x=a.role==='friend'?-3.226:3.226;
          const nx=lerp(a.x,x,k),nz=lerp(a.z,-9.791,k);
          v.root.position.set(nx,a.y,nz);
          v.root.rotation.y+=angDiff(Math.sign(x)*1.183,v.root.rotation.y)*k;
          v.shade.position.set(nx,.05,nz);
          v.j.head.rotation.x+=k*.369;
       }
    }
 }
}
function yesterdayLight(){
 const d=yesterdayDesk;
 if(mode!=='yesterday'||!d)return;
 const id=d.r.q.page.id;
 const hour=i=>wildHours[[0,1,0,1,2,1,2,2,0][i]];
 const p=hour(id),a=d.turn?hour(d.turn.from.page.id):p;
 const blend=d.turn?ss(.125,.882,d.turn.t):1;
 const tint=(c,k)=>c.setHex(a[k]).lerp(tmpA.setHex(p[k]),blend);
 U.uDusk.value=lerp(a.dusk,p.dusk,blend);
 tint(U.uSky0.value,'low');tint(U.uSky1.value,'mid');tint(U.uSky2.value,'high');
 U.uSun.value.set(-.664,.916,-.465).normalize();
 tint(U.uSunCol.value,'key');U.uRain.value=0;
 sun.color.copy(U.uSunCol.value).lerp(tmpA.setHex(0xffedc3),.434);
 sun.intensity=id>=4?3.07:3.32;
 hemi.color.setHex(0xd6edff);hemi.groundColor.setHex(0xffbf9b);
 hemi.intensity=1.805;
 scene.fog.near=Math.max(45,camera.position.y-yesterdayBay.y+19);
 scene.fog.far=scene.fog.near+268;
 tint(scene.fog.color,'haze');
 polarInk.value=ss(.57,.876,U.uDusk.value);
}
/* Counter the foreshortening of the near edge and the extra height
   of the two high bridges. Keep north fixed while there are live feet. */
function yesterdayCamera(d){
 const q=d.r.q,p=yesterdayBay;
 const aspect=camera.aspect,skinny=1-ss(.57,1.1,aspect);
 const u=CALM?1:ss(.189,3.65,d.open);
 const turn=CALM?0:ss(0,2.761,d.final||0);
 const tall=q.page.id===5||q.page.id===7;
 const fov=lerp(38,41,u);
 const slope=.929+.142*skinny+(tall?.037:0);
 const c=d.cursor;
 const leaf=d.turn?Math.sin(d.turn.t*Math.PI):0;
 const h=clamp(lerp(.216,slope,u)-.224*turn-.318*leaf+(c?.tilt||0),.075,1.519);
 const yaw=lerp(-.949,0,u)+.245*turn-.663*leaf+(c?.spin||0);
 const g=yesterdayDatum(q,q.page.end);
 const hero=q.hero;
 const tx=p.x+(c?.follow?hero.x:g.x*turn*.536);
 const ty=p.y+.89*leaf+(c?.follow?hero.y+1.072:lerp(2.31,tall?1.43:.371,u)+turn*.42);
 const tz=p.z+(c?.follow?hero.z:lerp(-1.51,tall?1.248:2.046,u)+turn*g.z*.449);
 const edge=ss(.62,.464,aspect);
 const spare=ss(570,768,innerHeight);
 const w=q.page.id===0?31.9:34.48;
 const fit=lerp(38.4,w,edge*spare);
 const full=Math.max((tall?50.9:46.73),14.17+fit/aspect);
 const dist=lerp(Math.max(57,58/aspect),full,u)*(1-.214*turn+.162*leaf)*(c?.zoom||1);
 const flat=Math.cos(h)*dist;
 camera.position.set(tx+Math.sin(yaw)*flat,ty+Math.sin(h)*dist,tz+Math.cos(yaw)*flat);
 camera.lookAt(tx,ty,tz);
 camera.fov=fov;camera.updateProjectionMatrix();
 if(memoryFilm(d)){memoryLens(d,tx,ty,tz);return;}
 if(!d.printing&&yesterdayMenu(d)&&innerWidth>676){
    camera.projectionMatrix.elements[8]=-.398;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
 }
}
