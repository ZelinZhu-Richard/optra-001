/* Wind sight only reads the simulation. The ribbon paths follow the field
   measured at a single time, not a forecast of where a parcel must land. */
const windSight={on:false,atlas:null,redraw:0,alpha:0,tip:'',t:0,reading:{}};
function resetSightView(next){
 const w=windSight;
 if(next!=='play'){
   w.atlas?.hide();w.redraw=w.alpha=0;
   if(next==='title'||next==='course'||next==='dispatch'){
     w.on=false;w.t=0;$('vane').setAttribute('aria-pressed','false');
   }
 }
 vaneT=0;
}
function toggleWindSight(){
 if(mode!=='play'||passage)return;
 const w=windSight;
 w.on=!w.on;w.redraw=0;vaneT=0;
 $('vane').setAttribute('aria-pressed',String(w.on));
 if(w.on){
   if(!w.atlas)w.atlas=makeWindAtlas(156,17);
   w.tip='Gold marks heat. Green marks lift. Blue traces the wind.';
   sayLast='windSight';say(w.tip,3.36);
   if(AC&&!muted)paperVoice(1,7,0,1.02,.048,.24);
 }else{
   if($('say').textContent===w.tip){sayGap=sayT=0;sayLast='';$('say').classList.remove('on');}
   if(AC&&!muted)paperVoice(1,4,0,.74,.039,-.14);
 }
}
$('vane').addEventListener('click',()=>{toggleWindSight();canvas.focus({preventScroll:true});});
function showWindReading(normal){
 const w=windSight,b=$('vane'),key=padUI?'LT':'T';
 setText('windKey',key);
 let label=normal,hint='Trace the wind',kind='';
 if(w.on){
   const [tag,m,arrow,field]=windReading(airAt(P.x,P.y+1.4,P.z,w.reading));
   const r=m.toFixed(1)+' m/s';
   label=(innerWidth<751||innerHeight<501?'':tag+'  ')+arrow+r;
   hint=tag+' · '+r+' · Hide wind sight';kind=field;
 }
 setText('vT',label);
 if(b.dataset.air!==kind)b.dataset.air=kind;
 const title=hint+(touchUI?'':' ('+key+')');
 if(b.title!==title)b.title=title;
}
function drawWindSight(dt){
 const w=windSight;
 if(!w.atlas)return;
 if(mode!=='play'||passage){w.atlas.hide();return;}
 w.alpha=CALM?+w.on:damp(w.alpha,+w.on,9,dt);
 if(w.alpha<.012&&!w.on){w.alpha=0;w.atlas.hide();return;}
 const small=Q.small||Q.far<.84||Q.lastMedian>36;
 if((w.redraw-=dt)<=0){
   w.atlas.start();windSeeds(w.atlas,P,small?0:1);w.atlas.flush();w.redraw=small?.149:.104;
 }
 if(!CALM)w.t+=dt;
 w.atlas.style(CALM?0:w.t,w.alpha,small?1.27:1.06);
}
