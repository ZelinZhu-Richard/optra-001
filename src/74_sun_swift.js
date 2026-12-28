/* A rival cut from the silver inside of an envelope. The two narrow
   tails follow the recorded bends of the last flight. */
function foldSilverSwift(parent){
 const root=branch(parent),wings=[];
 const white=0xf5fffb,blue=0x166cc2,ink=0x192f62,ice=0x75f8ff;
 const chest=new Sheet(false);
 for(const s of [-1,1]){
    const nose=[0,.012,-.88],brow=[s*.129,.112,-.421],crown=[0,.206,-.274];
    const keel=[0,-.167,-.138],tail=[0,.047,.553],side=[s*.197,.013,.038];
    chest.tri(nose,brow,keel,ink).tri(nose,crown,brow,white)
       .tri(crown,brow,side,blue).tri(crown,side,tail,white).tri(keel,brow,side,white)
       .tri(keel,side,tail,ice).tri([0,.013,.236],[s*.478,.149,1.189],side,blue)
       .tri(tail,[s*.478,.149,1.189],side,ice);
    const joint=branch(root),wing=new Sheet(false);
    const p=(x,y,z)=>[s*x,y,z];
    const arm=p(.76,.17,-.317),arc=p(1.32,.051,.048),tip=p(1.746,-.042,.773);
    const small=p(1.123,.046,.243),valley=p(.543,.044,.074),tuck=p(.143,.041,.374);
    wing.tri(brow,arm,valley,white).tri(brow,valley,tuck,ice)
       .tri(arm,arc,small,white).tri(arm,valley,small,ice)
       .tri(arc,tip,small,white).tri(valley,tuck,p(.768,.071,.326),blue)
       .tri(valley,small,p(1.374,.028,.556),blue)
       .tri(small,tip,p(1.357,.019,.526),ink)
       .tri(p(.475,.138,-.31),p(.709,.166,-.202),p(.524,.121,-.127),0xffb93d);
    const m=model(wing,{crease:.024,extra:'glow+=c*.42;'},joint);
    m.castShadow=false;
    wings.push({joint,s});
 }
 const body=model(chest,{crease:.033,extra:'glow+=c*.39;'},root);
 body.castShadow=false;
 return {root,wings};
}
function drawSilverSwift(a){
 const book=swiftBook(),flight=book?.rival;
 if(a.swift)a.swift.root.visible=false;
 if(!flight||moraMounted()||highFeet()||trip.high?.game||trip.road?.order===7)return;
 const run=book.run,t=run?.end||0;
 if(t>flight.end+66||!t&&horiz(P,noonDial)>6)return;
 const {root,wings}=a.swift??=foldSilverSwift(a.root);
 const {lines,shine}=a;
 const v=swiftPoint(flight,t),head=swiftPoint(flight,t+10),aft=swiftPoint(flight,t-10);
 const x=head.x-aft.x,z=head.z-aft.z,h=Math.hypot(x,z);
 const yaw=h>.031?Math.atan2(-x,-z):Math.atan2(v.x-sunRoses[0].x,v.z-sunRoses[0].z);
 // Keep the bird abreast of the glider when both couriers share
 // the same line. Its tail still points down the recorded course.
 const close=ss(13,3,distanceTo(P,v));
 const side=close*(1.49+ss(350,104,t)*.59);
 const left=-Math.cos(CAM.yaw)*side,back=Math.sin(CAM.yaw)*side;
 const height=1.84+.62*close;
 const size=.82*ss(flight.end+66,flight.end,t)*ss(1.71,3.07,distanceTo(lines.eye,v));
 if(size<.01)return;
 root.visible=true;
 root.position.set(v.x+left,v.y+height,v.z+back);
 root.rotation.set(clamp(Math.atan2(head.y-aft.y,h+.23),-.91,.91),yaw,0,'YXZ');
 root.scale.setScalar(size);
 const beat=CALM?.21:.18+.46*Math.sin(clock*10.4);
 for(const {joint,s} of wings)joint.rotation.z=s*beat;
 shine.dot(v.x+left,v.y+height,v.z+back,3.74*size,0x64f4ff,.61);
 if(CALM)return;
 for(const s of [-1,1]){
    let prev=root.localToWorld(crewV().set(s*.46,.144,1.152));
    for(let i=1;i<=16&&t>=i*3;i++){
       const p=swiftPoint(flight,t-i*3),f=1-i/17;
       const k=s*(.3+.07*Math.sin(clock*9-i*.42));
       p.x+=k*Math.cos(yaw)+left*f;p.z+=back*f-k*Math.sin(yaw);
       p.y+=height+.1*Math.sin(clock*6+i*.68)-.147;
       lines.line(prev.x,prev.y,prev.z,p.x,p.y,p.z,.052*f,.052*f,0x74ffff,.93*f);
       if(i%5===1)lines.star(p.x,p.y,p.z,.053*f,.261*f,0xfaffff,f,clock*1.55+i,2);
       prev=p;
    }
 }
}
