/* Two little swallows of folded glass sit on the moving margins. They
   point at the ground while the wing winds up. On release they spring
   outward, showing their forked tails. */
function makeGrassWing(){
 const root=branch(letter.grp),rims=chaseInk(root,8,94);
 const fans=[];
 const butter=0xffefb5,night=0x162b4b;
 for(const d of [-1,1]){
    const socket=branch(root),sail=branch(socket);
    const wing=new Sheet(false);
    const beak=[.03*d,.025,-.56],heel=[.11*d,.11,.33],keel=[.134*d,.197,.1],
     tail=[.15*d,.042,.86],fork=[.313*d,.136,1.028],elbow=[.587*d,.221,.08],
     outer=[1.09*d,.038,.33],cheek=[.318*d,.043,-.1];
    wing.tri(beak,cheek,keel,0xfbc954).tri(beak,keel,heel,butter)
        .tri(cheek,elbow,keel,0xd87718).tri(beak,outer,elbow,0xfff9df)
        .tri(outer,elbow,[.534*d,.132,.385],0xefab2f)
        .tri(cheek,keel,fork,0xffdb7e).tri(fork,keel,heel,night)
        .tri(heel,tail,keel,0xf9f3d7).tri(beak,[.037*d,.095,-.41],[.114*d,.11,-.39],night);
    wing.tri([.28*d,.106,-.32],[.469*d,.114,-.191],[.26*d,.131,-.156],0xc63b22);
    const fin=model(wing,{crease:.034,extra:'glow+=c*.33;'},sail);
    fin.castShadow=false;
    const spark=gleam(0x44ffab,1.34,.65,socket);
    fans.push({socket,sail,spark,d,fin});
 }
 function draw(){
    const q=trip.swoop,arc=swoopPose();
    const charged=q?.fall>1.1&&q.depth<11.1&&P.stam>=7;
    const wet=q?.armed&&q.depth<=swoopLow;
    const lifting=q?.tick<swoopTicks;
    root.visible=!!(q&&TK.root.visible&&P.state==='glide'&&!wingGlass.active&&(charged||lifting));
    if(!root.visible)return;
    const bright=charged?q.armed?1:ss(11.16,5.76,q.depth)*.41:ss(swoopTicks,47,q.tick);
    const gold=wet||lifting&&q.low;
    const color=gold?0xffb627:0x58ffad,edge=gold?0xff4318:0x14a884;
    const length=charged?.149+bright*.243:(.22+arc*(.577+.386*q.power))*bright;
    const a=letter.mesh.geometry.attributes.position.array;
    rims.clear();
    for(let i=0;i<2;i++){
       const row=emberMargins.row[i];
       const {socket,sail,spark,d,fin}=fans[i];
       const k=row[5];
       socket.position.set(a[k]+d*.006,a[k+1]+.037,a[k+2]);
       const r=CALM?0:.11*Math.sin(clock*13.1);
       sail.rotation.set(lifting?arc*.51:-.72,0,d*(.24+r+(lifting?.84*arc:-.36)));
       sail.scale.setScalar(length);sail.position.y=.04+arc*.09;
       fin.material.color.setHex(gold?0xffedbd:0x62ffbf);
       spark.material.color.setHex(color);
       spark.material.opacity=(CALM?.34:.69)*bright;
       spark.scale.setScalar(1.12+bright*.68);
       for(let j=0;j<8;j++){
          const l=row[j],n=row[j+1];
          const base=bright*.048*ss(0,.2,letter.open);
          const x=a[l],y=a[l+1]+.023,z=a[l+2],X=a[n],Y=a[n+1]+.023,Z=a[n+2];
          rims.line(x,y,z,X,Y,Z,base*1.32,base*1.32,edge,bright*.91);
          rims.line(x,y,z,X,Y,Z,base,base,color,bright);
          rims.line(x,y,z,X,Y,Z,base*.34,base*.34,0xfff6cc,bright);
       }
    }
    rims.finish();
 }
 return {draw};
}
const grassWing=makeGrassWing();
