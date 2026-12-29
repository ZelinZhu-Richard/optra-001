/* The maker cut these little pincers from the two red corners of
   the envelope. A bell, an eye and a folded thumb on each side. */
function wishCrab(parent){
 const root=branch(parent),shell=branch(root),arms=[];
 const ink=0x401331,red=0xc22221,orange=0xff9323,gold=0xffdb68,cream=0xfff6bf;
 const paper=new Sheet(false);
 shell.scale.set(1.19,.942,.827);
 paper.ring(16,.503,-.732,.962,-.363,red,0xfa411d,.033)
    .ring(16,.962,-.363,1.003,.268,orange,0xffc14b,.034)
    .ring(16,1.003,.268,.689,.659,0xea2d19,0xff5623,.046)
    .ring(16,.689,.659,.468,.743,0x801630,0xd52e18);
 for(const s of [-1,1]){
    paper.ring(16,.493,.728*s,.482,.8*s,ink,0x852133)
       .ring(16,.51,.737*s,.503,.788*s,gold)
       .disc(16,.484,.805*s,s<0?cream:0xff9f19,s);
 }
 for(let j=0;j<16;j++){
    paper.at(0,0,0,TAU*j/16);
    paper.quad([-.021,-.358,.965],[.021,-.358,.965],[.019,.271,1.009],[-.019,.271,1.009],0xf26b1c);
    for(const s of [-1,1]){
       const y=s<0?-.363:.268,r=s<0?.967:1.011;
       paper.tri([-.096,y,r],[.096,y,r],[0,s*.655,s<0?.621:.712],gold)
            .tri([-.088,y,r],[.088,y,r],[0,y-s*.12,r+.009],cream);
    }
 }
 // The Star is turned away from the face. Both sides have something
 // to see when the camera crosses the bridle.
 paper.at(0,-.032,-1.014,Math.PI,Math.PI/2);
 paper.disc(16,.482,0,ink).disc(16,.447,.008,gold).disc(16,.396,.019,red);
 stampWax(paper,'Star',.363,.028,cream);
 const lantern=flatModel(paper,shell);
 const marks=[];
 const band=new Sheet(false).ring(20,1.031,.267,.863,.496,0x25264a,0x3b2946)
    .ring(20,1.036,.266,1.018,.294,0xffdb79)
    .ring(20,.881,.478,.869,.503,0xffc64f);
 for(let i=0;i<3;i++){
    const a=(i-1)*.341;
    const x=.961*Math.sin(a),z=.961*Math.cos(a);
    band.at(x,.393,z,a,.911).disc(9,.156,0,0x86162c).disc(9,.137,.014,ink);
    const gem=new Sheet(false).at(x,.393,z,a,.911);
    gem.disc(9,.148,.018,0x0d9db9);
    stampWax(gem,'Star',.146,.029,0xffffbc);
    const stone=flatModel(gem,shell);stone.visible=false;
    marks.push(stone);
 }
 flatModel(band,shell);
 const rim=new Sheet(false);
 for(const s of [-1,1]){
    rim.at(.174*s,-.075,.844,0,0,.38*s).box(0,0,0,.382,.049,.043,ink);
    rim.at(.728*s,-.074,.672,.547*s,Math.PI*.5).disc(10,.103,0,0xff5116);
    rim.at(.476*s,.345,.555,0,0,-.173*s);
    rim.ring(9,.075,0,.105,.45,ink,red).ring(9,.122,.239,.127,.298,gold);
    const eye=branch(root,.567*s,.85,.648);
    const dot=new Sheet(false).at(0,0,0,0,Math.PI/2);
    dot.ring(16,.137,-.183,.22,-.052,0x872033,red).ring(16,.22,-.052,.194,.079,cream,gold)
       .disc(16,.196,.085,ink).disc(12,.166,.088,0x23102c);
    dot.at(-.057*s,.062,.094,0,Math.PI/2).disc(10,.063,0,0xfff8d8);
    dot.at(.072*s,-.071,.094,0,Math.PI/2).disc(8,.025,0,0xffda67);
    flatModel(dot,eye);
    const arm=branch(root,1.004*s,-.05,.007),hand=branch(arm,.473*s,.294,.046);
    const claw=new Sheet(false),finger=new Sheet(false);
    const face=(x,y,z=.02)=>[x*s,y,z];
    claw.plate(face(-.097,.066),face(.201,-.186),face(.411,.094,.12),.165,0xd0241d,0x801434)
        .plate(face(.215,-.082),face(.217,.123),face(.613,.464),.113,0xff7623,red);
    claw.at(.267*s,.011,.145,0,Math.PI/2).disc(9,.092,0,ink).disc(9,.061,.011,gold);
    flatModel(claw,arm);
    const fan=(p,a,b,c,tilt)=>{
       const centre=face(.046,.096,.183);
       const u=[a,b,c];
       for(let j=0;j<u.length;j++){
          const x=face(...u[j]),y=face(...u[(j+1)%3]);
          p.tri(centre,x,y,[tilt,0xff8c25,red][j]);
          p.tri(face(.063,.098,-.178),y,x,0xb91f17);
       }
    };
    fan(finger,[-.204,.096],[.24,-.127],[.431,.699],0xff4a1c);
    finger.plate(face(.334,.368,.071),face(.431,.699),face(.209,.442,.039),.023,gold);
    flatModel(finger,hand);
    const thumb=branch(hand,-.117,.011,.021),tab=new Sheet(false);
    fan(tab,[-.214,.161],[.147,-.152],[-.176,.596],0xf52d16);
    tab.plate(face(-.176,.596),face(-.193,.357,.083),face(-.076,.376,.059),.027,cream);
    thumb.position.x=-.094*s;flatModel(tab,thumb);
    const legs=branch(root,.864*s,-.302,-.078),feet=new Sheet(false);
    for(let j=0;j<3;j++){
       const x=.491-j*.146,y=-.212-j*.096,z=.313-j*.319;
       const tip=face(x+.109,y-.339,z-.144);
       feet.plate(face(-.133,.085,z*.87),face(x+.13,y,z),face(x-.093,y-.051,z),.067,j===1?orange:red);
       feet.plate(face(x-.083,y,z),face(x+.131,y,z),tip,.048,0xff4c12,0x8d0e29);
       feet.tri(face(x+.131,y,z+.049),tip,face(x+.059,y-.063,z+.042),gold);
    }
    flatModel(feet,legs);
    arms.push({s,eye,arm,hand,thumb,legs});
 }
 flatModel(rim,root);
 return {root,shell,lantern,arms,marks};
}
function wishClaws(v,t,call,lean,lit=0){
 for(let i=0;i<3;i++)v.marks[i].visible=!!(lit&1<<i);
 const bob=CALM?0:Math.sin(t*3.863);
 for(const {s,eye,arm,hand,thumb,legs} of v.arms){
    const blink=CALM?1:1-.886*ss(.105,0,Math.abs((t+.048*s)%3.671-2.847));
    eye.scale.y=blink;
    eye.rotation.y=-.081*s+.129*lean;
    arm.rotation.z=s*(.056+.287*bob+.423*call)-lean*.207;
    hand.rotation.z=-s*(.083+.347*call+.161*bob);
    thumb.rotation.z=s*(-.121-.336*call+.147*bob);
    legs.rotation.z=.114*s*bob-.194*lean;
 }
 v.lantern.material.color.setRGB(1.04+call*.61,1.01+call*.931,.974+call*1.512);
}

function wishWarn({claw,s}){
 const p=new Sheet(false).at(.075*s,.098,-1.031,Math.PI,Math.PI/2);
 p.disc(12,.526,.117,0xa6fff5).disc(12,.479,.126,0x086091);
 stampWax(p,'Star',.459,.132,0xf6fff7);
 const warning=flatModel(p,claw);
 const sparkle=gleam(0x75f7ff,3.013,.561,claw);
 sparkle.position.set(.075*s,.098,-1.213);
 return {warning,sparkle};
}
function wishCourt(d,t,beat,freed,read){
 const b=guardians[1];
 const lit=journal.wick?.wish;
 const carried=d.index===1&&lit!==undefined&&!duel.study&&isAdventure();
 const silver=carried&&lit===7&&!!read?.now;
 for(const arm of b.arms){
    if(!arm.light&&!silver)continue;
    const {warning,sparkle}=arm.light??=wishWarn(arm);
    warning.visible=silver;sparkle.visible=silver&&!CALM;
 }
 if(!carried){
    if(b.lamp)b.lamp.root.visible=false;
    return;
 }
 // The lamp perches on the moving seal itself. On a windup it
 // folds the legs in and tips forward, out of the path of the claws.
 const v=b.lamp??=wishCrab(b.bolt);
 v.root.visible=true;
 const lean=beat.wind*.288+beat.attack*.247;
 const k=.406*(1+freed*.33-.267*lean);
 v.root.position.set(0,1.596+.801*k,0);
 v.root.rotation.set(CALM?0:.173-lean,Math.PI,0,'YXZ');
 v.root.scale.setScalar(k);
 wishClaws(v,CALM?.49:t,.076+beat.breakdown*.786+freed*.31,0,lit);
 if(silver)v.lantern.material.color.setRGB(.382,3.883,18.491);
}
