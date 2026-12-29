/* The train is painted from its own copy of the path if the courier
   is far away. Only the simulation writes to the two collision beds. */
let lanternArt=null;
function makeLanternArt(){
 const root=new THREE.Group(),mat=vermMaterial(false,true),cloth=vermMaterial(true,true);
 const halt=vermHalt(root,mat);
 const tail=vermTail(root,mat,cloth);
 const roll=vermRoll(root,cloth),signals=vermSignals(root,cloth);
 const breath=vermBreath(root),head=vermFace(root,mat),bed=lineBed(),tile=vermTiles(root,bed);
 scene.add(root);
 let run,moth,casts,brood,tassel;
 const fan=vermFan(root),orra=vermOrra(root);
 function draw(){
    const s=lineDistance();
    run=caravan.awake&&Math.abs(caravan.now.s-s)<.000001?caravan.now:lineDeck(bed,s);
    const bow=mode==='play'&&!CALM?saffronView.rise:0;
    const collar=saffronGreet(run.joints[lineCars],bow);
    head.pose(collar,clock,bow);breath(collar,clock);tile(run);roll(run,clock);signals(run,clock);tail(run,clock);halt(clock,caravan.call);
    if(caravan.call&&!tassel)tassel=vermTassel(root);
    if(tassel)tassel(run,caravan.call);
    if(caravan.duty&&!moth){moth=makeMallow(root);casts=vermThreats(root);}
    if(moth){moth(run,caravan.duty);casts(run,caravan.duty);}
    fan(caravan.duty,fanInHand()?trip.firefly:null);orra(run,clock);
    if(!brood&&(caravan.duty||journal.line.wins&&caravan.awake))brood=vermMigration(root);
    if(brood)brood(run,caravan.duty,clock);
 }
 return {root,head,draw,get run(){return run;}};
}
function drawLantern(){
 const visible=lineAllowed()&&(mode==='postcard'||mode==='play'||mode==='photo'||mode==='pause'||mode==='map'||mode==='talk'||sparkAshore());
 if(visible&&!lanternArt)lanternArt=makeLanternArt();
 if(!lanternArt)return;
 lanternArt.root.visible=visible;
 if(visible)lanternArt.draw();
}
