/* A capstan in a crab shell. The jaws close over the rope during
   windup, then let go as the counterweight strikes the ground. */
function crewMooring(g){
 const black=0x252040,plum=0x632840,red=0xff3224,copper=0xc06532;
 const brass=crewGold,foil=crewFoil;
 g.joint('root','base',0,0,0,S=>{
    S.lathe([[0,.913],[.118,1.061],[.243,.982],[.324,.783],[.599,.688]],12,
       (i,j)=>j===1?black:j===3?brass:j===4?plum:copper,0,.04);
    for(let i=0;i<6;i++){
       S.at(0,0,0,i*TAU/6);
       const end=[0,.063,-1.247],ankle=[0,.39,-.756];
       for(const d of [-1,1]){
          const edge=[.24*d,.08,-.81];
          S.tri([0,.416,-.543],edge,end,plum);
          S.tri(ankle,edge,end,d>0?brass:copper);
       }
       S.gilt(.922).jewel(0,.377,-.805,.083,.108,.072,black,6,2);
    }
 });
 g.joint('root','drum',0,1.546,0,S=>{
    S.lathe([[-1.091,.477],[-.837,.583],[-.733,.682],[-.598,.554],[-.58,.423],[.39,.443],[.427,.641],
       [.534,.627],[.557,.47],[.666,.479],[.672,.319]],16,(i,j)=>j===5?i%2?black:plum:j%3===2?copper:brass);
    for(let j=0;j<5;j++)S.gilt(.219).hoop([0,-.517+j*.168,0],[0,1,-.056],.433,.077,j%2?black:copper,12,4);
    for(let j=0;j<12;j++)S.at(0,0,0,j*TAU/12).gilt(.6).rod([0,.467,-.614],[0,.513,-.771],.093,.073,copper,5);
 });
 g.joint('root','latch',0,1.178,-.431,S=>{
    S.gilt(.08).rod([0,0,.14],[0,0,-.478],.428,.488,black,8);
    S.gilt(.71).hoop([0,0,-.471],[0,0,1],.422,.076,brass,12,5);
    S.gilt(1.62).badge(0,.007,-.53,.324,.389,-.139,red,0xab1241);
    S.gilt(1.93).badge(0,.017,-.668,.064,.224,-.032,foil);
 });
 for(const d of [-1,1]){
    g.joint('root','paw'+d,.649*d,.526,0,S=>{
       S.gilt(.119).rod([-.114*d,0,0],[.257*d,0,0],.343,.256,black,8);
       S.gilt(.78).rod([.246*d,0,0],[.338*d,0,0],.224,.143,brass,8);
       for(const k of [-1,1]){
          const points=[[0,0,k*.237],[.157*d,.782,k*.318],[.067*d,1.206,k*.291],
             [-.119*d,1.548,k*.211],[-.378*d,1.691,k*.116]];
          const width=[.13,.201,.181,.14,.078];
          S.gilt(.42).line(points,width,k===1?plum:0xe53e29,6);
          S.gilt(.93).line(points.map((p,i)=>[p[0]+d*width[i],p[1],p[2]]),.049,brass,5);
          const edge=[d*.171,.885,k*.399];
          S.gilt(1.25).badge(...edge,.073,.167,k*.091,red,copper);
       }
       S.gilt(.47).rod([-.381*d,1.685,-.161],[-.381*d,1.685,.161],.158,.156,brass,8);
       S.gilt(.21).rod([.021*d,1.173,-.374],[.021*d,1.173,.374],.119,.119,copper,8);
       S.gilt(.32).rod([.014*d,.734,.075],[.412*d,1.378,0],.16,.034,crewBronze,5);
    });
 }
}
function crewMooringPose(r,a,v){
 const j=r.j,off=v.slump,t=v.time;
 const h=.098*ss(.22,1,v.wind)+.036*Math.sin(t*3.9);
 j.drum.position.y=1.546+h-v.hit*.127-.639*off;
 j.drum.rotation.y=t*.377+v.wind*3.756-v.hit*4.751+a.id;
 j.drum.rotation.z=off*.327;
 j.latch.position.y=1.178+h*1.89-.522*off;
 j.latch.rotation.z=v.toss*.351-off*.36;
 const eye=1+.173*v.danger;
 j.latch.scale.set(eye,eye*(1-off*.663),eye);
 for(const d of [-1,1]){
    const paw=j['paw'+d];
    paw.rotation.z=d*(-.299+.311*v.wind-.514*v.hit-.63*off+.056*Math.sin(t*5+a.id)+.1*v.toss);
    paw.rotation.x=d*(v.wind*.271-v.toss*.161);
 }
}
