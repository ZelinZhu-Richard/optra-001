/* A carved courier on brass pins. Forward is +Z. The hat, letter and
   dancing scarf share the scale of a real tab on the wind-up book. */
function toyCourier(v){
 const root=branch(v.floor),waist=branch(root),suit=0x13569a,shoe=0x382033;
 const m={root,waist,legs:[],arms:[],ribbon:[]};
 m.body=toyPart(v,waist,s=>{
    s.lathe([[-.03,.172,.13],[.066,.138,.106],[.217,.173,.112],[.261,.115,.091]],9,suit);
    s.box(0,.03,0,.327,.056,.234,0x63272a);
    s.gilt(.672).box(0,.034,.126,.066,.041,.032,toyFoil);
    s.gilt(.113).box(0,.152,-.131,.317,.224,.123,0x72282b);
    s.box(0,.182,-.189,.335,.141,.071,0xc26534);
    s.box(0,.171,-.23,.149,.101,.024,toyCream);
    s.jewel(0,.171,-.249,.028,.028,.013,toyRed,8,4);
    s.at(0,.234,0);
    s.lathe([[0,.145,.135],[.054,.195,.152],[.104,.134,.108]],10,toyRed);
    s.gilt(.652).rod([-.127,.221,.092],[.131,.065,.122],.021,.021,toyGold);
 });
 m.head=toyPart(v,waist,s=>{
    const hair=0x352039;
    s.jewel(0,.003,.018,.201,.201,.181,0xffad63,12,7);
    s.jewel(0,.057,-.031,.222,.206,.188,hair,12,6);
    for(const d of [-1,1]){
       s.jewel(d*.078,.003,.186,.026,.043,.021,0x19213a,8,5);
       s.jewel(d*.078,.019,.204,.01,.011,.006,toyCream,6,3);
       s.jewel(d*.113,-.051,.166,.033,.016,.013,0xe2723e,7,4);
       s.jewel(d*.176,-.007,.092,.047,.115,.062,hair,8,4);
       s.jewel(d*.199,-.032,.016,.049,.056,.049,0xd9783f,8,4);
    }
    s.rod([-.013,-.078,.189],[.029,-.069,.188],.008,.009,hair,5);
    for(let i=0;i<5;i++)s.rod([.065*i-.163,.157,.131],[.067*i-.105,.064+.024*(i%3),.185],.068,.009,hair,6);
    s.at(0,.104,0,0,-.092,.043);
    s.ring(8,.347,.007,.238,.093,toyCream,0xffd483,.096);
    s.ring(8,.236,.093,.042,.236,toyCream,0xffe19e,.125);
    s.gilt(.614).ring(8,.353,-.018,.347,.007,toyGold,0xa54125,.096);
    s.jewel(0,.23,0,.037,.041,.036,toyRed,6,3);
    s.at(0,.29,.102,.13,-.572);
    toyDisk(s,0,0,.038,.059,.03,toyRed,9);
    toyDisk(s,0,.001,.06,.023,.01,toyFoil,6);
 },0,.475,0);
 for(let j=0;j<2;j++){
    const sign=j?1:-1;
    const knee=toyPart(v,waist,s=>{
       s.rod([0,.01,0],[0,-.159,0],.078,.068,toyInk,8);
       s.jewel(0,-.141,0,.067,.067,.07,suit,8,4);
    },sign*.083,0,0);
    const boot=toyPart(v,knee,s=>{
       s.rod([0,.011,0],[0,-.139,0],.058,.047,shoe,7);
       s.rod([0,-.016,0],[0,-.074,0],.07,.069,0xa3371f,7);
       s.jewel(0,-.137,.028,.069,.061,.097,shoe,8,5);
       s.gilt(.623).box(0,-.118,.093,.072,.032,.026,toyGold);
    },0,-.143,0);
    m.legs.push({knee,boot});
    const arm=toyPart(v,waist,s=>{
       s.jewel(0,0,0,.074,.082,.079,suit);
       s.rod([0,0,0],[0,-.131,0],.071,.056,suit,8);
       s.gilt(.652).jewel(.066*sign,-.012,0,.026,.043,.044,toyGold,7,4);
    },sign*.177,.21,0);
    const hand=toyPart(v,arm,s=>{
       s.rod([0,.013,0],[0,-.136,0],.058,.069,0x153d7d,8);
       s.gilt(.611).rod([0,-.099,0],[0,-.131,0],.071,.076,toyGold,8);
       s.gilt(0).jewel(0,-.166,0,.061,.074,.067,shoe);
       s.jewel(-.042*sign,-.149,.031,.028,.043,.032,0x823727,7,4);
    },0,-.127,0);
    m.arms.push({arm,hand});
 }
 let prev=branch(waist,.11,.285,-.113);
 for(let j=0;j<4;j++){
    const piece=toyPart(v,prev,s=>{
       s.box(0,0,-.098,.155-.013*j,.029,.213,toyRed);
       if(j===3)s.gilt(.55).box(0,0,-.151,.126,.032,.02,toyGold);
    },0,0,j===0?0:-.183);
    m.ribbon.push(piece);prev=piece;
 }
 return m;
}
function toyAct(m,t,x,y,z,o={}){
 const {walk=0,reach=0,both=false,look=0,lean=0,curl=0,angle=1.026,swim=0,climb=0}=o;
 m.root.position.set(x,y,z);m.root.rotation.y=angle;
 m.waist.position.y=.336+.028*walk*Math.abs(Math.sin(12*t))-.103*curl;
 m.waist.rotation.set(.112*walk+.666*curl+lean+1.237*swim,.076*walk*Math.sin(12*t),0);
 m.head.rotation.set(-.146-.081*walk-1.27*swim-look,.043*Math.cos(t*3.33),0);
 for(let j=0;j<2;j++){
    const side=j?1:-1,f=side*Math.sin(t*12),e=side*Math.cos(t*12);
    const {knee,boot}=m.legs[j],{arm,hand}=m.arms[j];
    knee.rotation.x=(.647*f-.232)*walk-(1.241+.455*e)*climb-.857*curl+.373*f*swim;
    boot.rotation.x=.071+.836*Math.max(0,e)*walk+.996*climb+1.011*curl+.257*swim;
    const a=(j||both)?reach:0;
    arm.rotation.set(-.178-.616*f*walk-1.16*a-2.31*climb+.441*climb*e-.94*swim,
       .296*a*side,side*(.136+.392*f*swim+.085*a));
    hand.rotation.x=-.273-.226*a-.315*climb-.536*curl;
 }
 m.ribbon.forEach((m,j)=>{
    m.rotation.set((j===0?.461*walk-.489-.892*swim:.073)+.19*Math.sin(t*5.248-j*1.221),
       (j===0?-.462:0)+.019*Math.sin(t*2.38),.158*Math.sin(t*3.11-j*.362));
 });
}
