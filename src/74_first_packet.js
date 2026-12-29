let firstPacket=null;
function packetShow(cover,t,slim){
 const v=t/dispatchCut;
 if(v>=.752||CALM){packetStow();return;}
 if(!firstPacket){
    firstPacket=packetRig();
    scene.add(firstPacket.mesh);
 }
 firstPacket.mesh.visible=true;
 const hold=d=>1-ss(0,.078,packetSlip(d,v));
 closeEnvelope(5).grip.set(hold(-1),hold(1));
 packetPose(firstPacket,cover,camera,t,v,slim);
}
function packetStow(){
 crescentHide();
 if(firstPacket?.mesh.visible){
    firstPacket.mesh.visible=false;
    closeEnvelope(5).grip.set(0,0);
 }
}
