function crewFX(v,q){
 const fx=v.fx?.q===q?v.fx:crewBindFX(v,q);
 const {paint,add}=fx;
 paint.begin(v.cam);add.begin(v.cam);
 fx.time=q.clock*CREW_DT;fx.level=v.level;
 for(const a of q.heroes)crewFootInk(fx,q,a);
 for(const [o] of v.foes)crewFootInk(fx,q,o);
 for(const r of fx.spirits)if(r)r.mesh.visible=false;
 const strength=1/Math.sqrt(Math.max(1,q.effects.length*.831));
 add.factor=strength;paint.factor=Math.sqrt(strength);
 for(const e of q.effects)crewFieldInk(fx,q,v,e);
 add.factor=paint.factor=1;
 if(v.packets)crewFleetLight(fx,v,q);
 crewAssembly(fx,q,v);
 for(const [o] of v.foes)crewWarning(fx,q,o);
 crewBladeInk(fx,q);
 crewArrowsInk(fx,q);
 crewHits(fx,q);
 crewBreeze(fx,v,q);
 paint.end();add.end();
 return fx;
}
