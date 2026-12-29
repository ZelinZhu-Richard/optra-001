let stairStage=null;
function stairBuild(){
 const root=branch(scene),panel=branch(root);
 const shell=stairShell(panel),dragon=northMakeDragon(root,true);
 const lamps=stairBells.map(()=>stairLantern(panel));
 const lines=chaseInk(root,7,891),glow=chaseGlows(root,9,261);
 return {root,panel,shell,dragon,lamps,lines,glow,trail:courtRibbon(root)};
}
function stairPlay(live){
 const q=live&&trip.stair;
 stairPorchDraw(live,q);
 if(!q){
    if(stairStage)stairPutDown(stairStage,live);
    return;
 }
 const v=stairStage??=stairBuild();
 v.exit=null;
 v.root.visible=v.panel.visible=true;
 v.lines.clear();v.glow.clear();
 const front=stairHorizon(q);
 stairPaintShell(v.shell,q,front);
 stairCrown(v,q,front);
 stairPilot(v,q);
 stairRescueDraw(v,q);
 stairLanterns(v,q);stairSpray(v,q);
 v.lines.finish();v.glow.finish();
}
onStair=(event,q)=>{
 stairSound(event,q);
 if(event==='rise')stairTakeOff(q);
 if(event==='crest'||event==='glide'){
    stairStart=null;
    if(stairStage?.owner===q){
       stairStage.exit={q,book:journal,at:clock,crest:event==='crest'};
    }
    if(event==='crest'&&!CALM)lookToward(LAMP);
    if(event==='crest')say(STAT.done?'Watch the dragon’s reply in Duels.':'Take the last light to the lamp.',3.3);
 }
};

/* Unfurl the glider or land at the lamp without a hard cut.
   The movement here is local to this view of this saved island. */
function stairPutDown(v,live){
 if(v.owner){
    v.trail.clear();v.owner=v.stride=null;
    featherGear.blade.glow.material.opacity=.38;
 }
 const e=v.exit;
 v.root.visible=false;
 if(!e)return;
 const age=clock-e.at;
 const depart=age*(e.crest?1.22:2.879);
 if(!live||e.book!==journal||age<0||depart>=1.92||CALM){
    v.exit=null;return;
 }
 v.root.visible=true;
 v.lines.clear();v.glow.clear();
 for(const a of v.lamps)a.visible=false;
 if(v.helper)v.helper.mesh.visible=false;
 const q={...e.q,tick:e.q.tick+age/STEP},front=stairHorizon(q);
 stairPaintShell(v.shell,q,front,depart*1.88);
 stairCrown(v,q,front,depart);
 const a=stairAxis(q.s,q.tick*STEP);
 for(let i=0;i<55;i++){
    const t=sat(depart-.362*hash2(i,8)),dir=i*2.398;
    if(t<=0||t>=1)continue;
    const angle=dir+.713*t,h=3.5+t*4.237,w=.065*(1-t);
    const x=a.x+Math.cos(angle)*h,z=a.z+Math.sin(angle)*h;
    const y=a.y+hash2(i,7)*.618+t*(1+hash2(i,11)*6);
    const c=i%3?0xffc459:0x6afff6;
    v.lines.line(x,y,z,x+.321*Math.sin(angle),y-.415,z-.321*Math.cos(angle),w,0,c,ss(1,.311,t));
 }
 v.lines.finish();v.glow.finish();
}
