function crewFX(v,q){
 const fx=v.fx?.q===q?v.fx:crewBindFX(v,q);
 const {paint,add}=fx;
 paint.begin(v.cam);add.begin(v.cam);
 fx.time=q.clock*CREW_DT;fx.level=v.level;fx.levelY=crewLead(q).y+1.34;
 if(v.walker?.active)v.walker.active.root.visible=false;
 if(v.naming){
    for(const r of fx.spirits)if(r)r.mesh.visible=false;
    crewFootInk(fx,q,v.naming.o);
    crewWardenFlurry(fx,v,q,v.naming);
    paint.end();add.end();return fx;
 }
 if(q.alba&&v.alba?.mesh.visible)crewAlbaLanterns(fx,v,q);
 if(v.folk)crewCivilShade(fx,v);
 if(v.pleat&&(q.pleat||q.pod?.town))crewPleatGlow(fx,v,q);
 if(q.pleat?.active?.mode==='haul'){paint.end();add.end();return fx;}
 if(q.plane){
    crewSkyWake(fx,v,q);
    if(q.pod)crewSongLights(fx,v,q);
    if(q.plane.race)crewRaceInk(fx,v,q);
    crewAeroInk(fx,v,q);
 }
 else for(const actor of q.people||q.roster){
    const a=actor===v.pair?.source?v.pair.p:actor;
    if(a.fade)crewFootInk(fx,q,a);
 }
 if(v.outingActors?.length)crewOutingInk(fx,v,q);
 for(const [o] of v.foes)crewFootInk(fx,q,o);
 for(const r of fx.spirits)if(r)r.mesh.visible=false;
 const flock=q.beasts?.length||0,parade=flock&&q.beasts.find(b=>b.dive);
 const tint=parade?.dive?.count>1?.523:flock>1?.777:1;
 const strength=tint/Math.sqrt(Math.max(1,q.effects.length*.831));
 add.factor=strength;paint.factor=Math.sqrt(strength);
 for(const e of q.effects)crewFieldInk(fx,q,v,e);
 add.factor=paint.factor=1;
 if(v.packets)crewFleetLight(fx,v,q);
 crewAssembly(fx,q,v);
 crewHandSky(fx,q,v);
 if(v.beasts?.size)crewBeastInk(fx,v,q);
 if(q.ninth)crewNinthInk(fx,v,q);
 if(v.benches?.size)crewBenchInk(fx,v,q);
 if(q.spare)crewSpareInk(fx,v,q);
 for(const [o] of v.foes){
    if(!o.iro)crewWarning(fx,q,o);
    if(o.writ)crewWritInk(fx,q,o);
 }
 if(q.archive){crewArchiveInk(fx,v,q);crewArchiveLineInk(fx,q,v.cam.position);crewArchiveDeskInk(fx,v,q);crewArchiveEchoInk(fx,v,q);}
 if(q.port||q.carbon)crewAntlerInk(fx,v,q);
 if(q.port||q.carbon)crewRelayInk(fx,v,q);
 if(q.rainward&&!q.plane)crewRainInk(fx,q);
 if(q.keeper&&!q.plane)crewKeeperInk(fx,q);
 if(q.vigil)crewVigilInk(fx,q);
 if(q.spring)crewSpringInk(fx,v,q);
 if(q.glider||fx.sailWake.length)crewGliderInk(fx,q);
 if(fx.swim.length)crewSwimInk(fx,q);

 if(q.thread)crewThreadInk(fx,v,q);

 if(q.stag)crewStagInk(fx,v,q);
 if(q.hart)crewHartInk(fx,v,q);
 if(q.port)crewPostalLight(fx,q);
 if(v.postmark>0)crewLastLanterns(fx,v,q);
 if(q.port||q.carbon)crewStampInk(fx,v,q);
 if(q.alba?.keeper)crewIroInk(fx,v,q);
 else if(q.carbon)crewCarbonInk(fx,v,q);
 if(!q.outcome&&(q.kite||q.roster[3].coins||q.roster[0].crumbs))crewKeepsakes(fx,q,v);
 crewBladeInk(fx,q);
 crewArrowsInk(fx,q);
 add.factor=parade?.dive?.count>1?.642:flock>1?.859:1;
 crewHits(fx,q);
 add.factor=1;
 if(v.blocks){crewVoyageInk(fx,q,v);crewTownAir(fx,v,q);}
 if(v.coast)crewVoyageInk(fx,q,v);
 else crewBreeze(fx,v,q);
 paint.end();add.end();
 return fx;
}
