/* Three coats of enamel on the quill’s guard, made with the same dies
   as the guardian posts. A win is the only record, even on old saves. */
function quillSeat(i){
 return i===0?crewV(0,.126,-.148):crewV(i===1?-.193:.193,.077,-.129);
}
function quillMedal(i,parent){
 const card=GUARDIANS[i],s=new Sheet(false).at(0,0,0),r=i?.081:.111;
 const flank=i===1?0x791533:0x123454,brass=0x995328,foil=0xffdb72;
 const enamel=[0x1998c5,0xe31f25,0x065977][i];
 s.ring(14,r*.861,-.073,r,.003,brass,foil).disc(14,r*.871,-.073,flank,-1)
    .ring(14,r,.003,r*.84,.013,foil,brass).disc(14,r*.853,.013,enamel);
 stampWax(s,card.seal,r*.734,.016,i===2?0xa2fffa:0xfff6cd);
 for(let j=0;j<7;j++){
    const a=j*TAU/7,x=.932*r*Math.sin(a),z=.932*r*Math.cos(a);
    s.at(x,.01,z).lump(.0057,.883,4,0xfffee6,foil);
 }
 const m=model(s,{crease:.23},parent);
 m.position.copy(quillSeat(i));
 m.castShadow=m.receiveShadow=false;
 m.material.emissive.setHex(i===1?0x320800:0x041429);
 return m;
}
function quillSeals(blade,duels,pending=-1){
 for(let i=0;i<3;i++){
    const live=i!==pending&&!!duels[GUARDIANS[i].id];
    if(!live&&!blade.enamel?.[i])continue;
    const marks=blade.enamel??=[];
    const pin=marks[i]??=quillMedal(i,blade.root);
    pin.visible=live;
 }
}
