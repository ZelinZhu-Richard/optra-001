/* A silhouette remains visible across the lagoon. The inside of a
   lantern or the hinge on a shutter is made as you approach. Keep the
   most recent neighbourhoods ready if a skater doubles back. */
function crewTownMesh(v,S,name){
 if(!S.c.length)return null;
 const g=crewTownGeometry(S);
 const m=new THREE.Mesh(g,v.stone);
 m.name=name;m.castShadow=v.level>0;m.receiveShadow=true;
 v.sc.add(m);
 return m;
}
function crewTownPaint(v,t,close){
 const f=v.field,S=new CrewMason(),n=t.id,p=CREW_QUARTERS[n],pal=CREW_PAINTS[n];
 for(const id of t.slabs){
    const s=f.solids[id];
    if(!s.static||s.off||s.kind==='address'||s.kind==='drum'||s.kind==='counter'||s.kind==='awningCloth'||s.kind==='leaves'||s.kind==='trunk')continue;
    if(!close)crewQuayBase(S,s,false);
    if(s.kind==='plaza')crewQuayArcades(S,s,close);
    if(['viaduct','bridge','boardwalk'].includes(s.kind))crewBridgeShape(S,s,f.roads[s.road],close);
 }
 for(const p of t.houses){
    crewCityHouse(S,p,close);
    if(p.stall)crewStallMesh(S,p.stall,close);
 }
 for(const p of t.towers)crewSteeple(S,p,f,close);
 for(const p of t.trees)crewCityTree(S,p,close);
 if(!close)for(const p of t.objects){
    if(p.kind==='bell')crewAddressBell(S,p);
    else if(p.type==='lift'&&p.span)crewLiftFace(S,p);
    else if(p.type==='vent')crewBlowhole(S,p);
    else crewBrassEye(S,p);
 }
 if(!close&&t.main)crewCompassTile(S,p,n===7?16.361:n===0?5.972:10.681,pal[3],n);
 const b=crewTownMesh(v,S,p.name+(close?' · Street':' · Quay'));
 return b||false;
}
function crewTownCloth(v){
 const f=v.field;
 v.windward={value:new THREE.Vector2()};
 v.tide={value:f.sea};
 v.stone=crewTownMaterial(v);crewLagoon(v);crewHills(v);
 v.sc.fog.near=51;v.sc.fog.far=386;
 v.cam.far=626;v.cam.updateProjectionMatrix();
 const blocks=new Map(),patch=(x,z,n)=>{
    const cx=Math.floor((x+32)/64),cz=Math.floor((z+32)/64);
    const k=n+cx*16+cz*65536;
    if(!blocks.has(k))blocks.set(k,{id:n,x:cx*64,z:cz*64,slabs:[],towers:[],houses:[],trees:[],objects:[],main:false,detail:null,used:0});
    return blocks.get(k);
 };
 for(const s of f.solids){
    if(s.archive)continue;
    const t=patch(s.x,s.z,s.town);
    t.slabs.push(s.id);
    if(s.kind==='plaza')t.main=true;
 }
 for(const p of f.houses)patch(p.x,p.z,p.town).houses.push(p);
 for(const p of f.towers)patch(p.x,p.z,p.town).towers.push(p);
 for(const p of f.trees)patch(p.x,p.z,p.town).trees.push(p);
 for(const p of [...f.beams,...f.stops,...f.quays,...f.gusts.filter(c=>c.type==='vent')])
    patch(p.x,p.z,p.town??p.id).objects.push(p);
 v.blocks=[...blocks.values()];v.shuttles=[];
 for(const b of v.blocks)b.building=crewTownPaint(v,b,false);
 for(const s of f.dynamic){
    if(s.archive)continue;
    const S=new CrewMason();
    crewQuayBase(S,{...s,x:0,y:0,z:0},false);
    const tray=s.kind==='tray';
    if(tray)crewTraySeat(S,s.extra.pin);else if(s.kind==='lift')crewLiftFloat(S);
    const g=crewTownMesh(v,S,tray?'Type tray':'Tide lift');
    v.shuttles.push({s,g});
 }
 crewFoundry(v);crewFans(v);crewFarHouse(v);
 v.blockClock=0;
}
function crewTownTick(v,q){
 const a=crewLead(q),clock=++v.blockClock;
 v.tide.value=v.sea=q.field.sea;
 v.windward.value.set(q.climate.windX,q.climate.windZ);
 const mail=q.port?.log,u=v.stone.userData.u,lit=mail?.sent||0;
 u.litWard.value.set(lit&1,(lit>>1)&1,(lit>>2)&1,(lit>>3)&1);
 u.reply.value.set(mail?.read?730:-100,0);
 crewDrivePress(v,q);crewTurnFans(v,q);crewCityFerry(v,q);
 if(q.port&&q.port.dialog?.kind!=='read')crewProcession(v,q);
 const near=v.level===2?102:v.level===1?78:57;
 const candidates=[];
 for(const t of v.blocks){
    const d=Math.hypot(t.x-a.x,t.z-a.z);t.dist=d;
    if(t.building){
       t.building.visible=d<(v.level===0?337:582);
       t.building.castShadow=d<=134&&v.level>0;
    }
    if(d<near&&t.detail===null)candidates.push(t);
    if(t.detail){
       t.detail.visible=d<=near+8;
       t.detail.castShadow=v.level===2&&d<86;
       if(t.detail.visible)t.used=clock;
       else if(d>near+68&&clock-t.used>337){
          v.sc.remove(t.detail);t.detail.geometry.dispose();t.detail=null;
       }
    }
 }
 if(candidates.length){
    candidates.sort((a,b)=>a.dist-b.dist);
    const t=candidates[0];
    t.detail=crewTownPaint(v,t,true);t.used=clock;
 }
 for(const {s,g} of v.shuttles){
    g.position.set(s.x,s.y,s.z);
    g.visible=!s.off&&crewGap(s,a)<174;
 }
}
