/* The child has not folded the hat yet. The last shot lets the red band
   appear one pleat at a time, an echo of the courier on the shore. */
function littleHull(group,make){
 const hull=group(),s=new Sheet(false),silver=0xa9c8ce,pearl=0xffefc5;
 const R=0xd84022,B=0x612532,S=0xa12526;
 // Crimped tin hull. A pointed bow, a low transom and rolled silver gunwales.
 const shape=[[-1.392,.054],[-.839,-.475],[.607,-.443],[1.31,-.24],[1.382,.234],[.668,.469],[-.866,.491]];
 function corners(i,height,r){
    const [x,z]=shape[i%shape.length];
    return [x*r,height+.091*Math.pow(Math.abs(x)/1.38,4),z*r];
 }
 const strips=[[.756,-.262,.921,.076,B],[.921,.076,.997,.517,R],[.998,.316,1.031,.377,pearl],[1.033,.449,1.039,.521,silver],[1.039,.519,.921,.513,pearl],[.921,.513,.797,.067,0x713632]];
 for(let i=0;i<shape.length;i++)for(const [a,h,d,l,c]of strips){
    s.quad(corners(i,h,a),corners(i+1,h,a),corners(i+1,l,d),corners(i,l,d),c);
 }
 for(const x of [-.592,.173,.86]){
    s.at(x,.295,0).box(0,0,0,.321,.06,.737,0x84432b,0xf0ae57);
 }
 for(let j=-3;j<=3;j++)s.at(.218*j,.192,.463,0,Math.PI/2).disc(6,.024,.011,pearl);
 // The bow lantern.
 s.at(-.921,.67,-.071).ring(6,.146,-.143,.172,-.073,0x352737)
  .ring(6,.131,-.07,.114,.218,0xffae24,0xffcc54)
  .ring(6,.173,.223,.056,.297,0x442433);
 for(let j=0;j<4;j++){
    s.at(-.921+.108*Math.sin(j*TAU/4),.736,-.071+.108*Math.cos(j*TAU/4))
     .box(0,0,0,.032,.332,.031,B);
 }
 s.at(.921,.578,.265,-.205).ring(6,.112,0,.112,.082,silver).disc(12,.114,.084,pearl);
 make(s,hull);
 const vane=gleam(0xffad33,1.398,.964,hull);vane.position.set(-.969,.772,.132);
 const child=group(hull,.206,.378,.019),coat=new Sheet(false);
 const yellow=0xe5891a,light=0xffc032,green=0x0b9f63,face=0xf5bd84,hair=0x53282a;
 coat.at(0,0,0).ring(8,.398,-.082,.245,.45,yellow,light,.081)
  .ring(8,.25,.424,.384,.56,light,yellow,.116)
  .ring(8,.394,.56,.188,.639,light,0xffe49d)
  .ring(8,.398,-.054,.378,.002,0xa33a21);
 for(let j=0;j<3;j++)coat.at(.009,j*.147+.096,.364-.045*j).lump(.034,1.047,31,0x592132);
 coat.at(-.283,.271,.187,0,0,.371).box(0,0,0,.188,.394,.225,yellow,light);
 coat.at(-.391,.218,.352).lump(.143,1.01,14,green);
 make(coat,child);
 const head=group(child,0,.54,.025),h=new Sheet(false);
 h.at(0,0,0).ring(11,.173,.004,.348,.22,face).ring(11,.348,.22,.331,.519,face)
  .ring(11,.331,.519,.208,.645,hair).disc(22,.221,.654,hair);
 h.at(0,.349,-.105).lump(.371,1.01,78,hair);
 for(const d of [-1,1]){
    h.at(.294*d,.343,.086).lump(.1,1.542,39,hair);
    h.at(.121*d,.24,.322,d*.336).box(0,0,0,.059,.091,.019,0x241737);
    h.box(-.009,.023,.013,.019,.021,.008,0xfff9de);
    h.at(.204*d,.187,.268,.632*d,Math.PI/2).disc(11,.045,0,0xda7660);
    h.at(.031*d,.108,.257,.153*d,0,d*.248).box(0,0,0,.066,.021,.024,0x893a31);
 }
 for(let i=-2;i<=2;i++){
    h.at(.118*i,.493,.356-.028*i*i,.429*i);
    h.tri([-.128,.043,0],[.107,.053,0],[.026,-.153+.025*(i%2),0],hair);
 }
 make(h,head);
 const bonnet=group(head,0,.374,-.047),p=new Sheet(false);
 p.at(0,.084,-.069).lump(.494,1.078,4,yellow,light);
 p.at(0,-.036,.208,0,Math.PI/2)
  .ring(14,.511,-.124,.484,.141,yellow,light,.034)
  .ring(14,.484,.141,.398,.243,light,0xffdb6d,.023);
 make(p,bonnet);
 const hat=group(head,0,.509,-.006),page=new Sheet(false);
 for(const d of [-1,1]){
    page.at(0,0,0).tri([-.57,.05,d*.287],[.57,.05,d*.287],[0,.63,.013],pearl);
    page.tri([.57*d,.05,.287],[.57*d,.05,-.287],[0,.63,.013],0xd9b87b);
    page.box(0,.034,.345*d,1.122,.224,.099,pearl,0xfff8dc);
    page.box(0,.027,.4*d,1.116,.056,.014,R);
    page.tri([.563*d,-.074,.347],[.761*d,.086,.012],[.563*d,.14,.347],0xe7c78b);
    page.tri([.563*d,-.074,.347],[.563*d,-.074,-.347],[.761*d,.086,.012],pearl);
 }
 make(page,hat);
 const palm=group(child,.274,.482,.073),glove=new Sheet(false);
 glove.at(0,0,0).ring(7,.144,-.085,.087,.476,light,yellow,.052).ring(7,.123,.439,.125,.55,0x44e0a4)
  .ring(7,.123,.546,.143,.723,green,0x11bf7d)
  .ring(7,.143,.722,.069,.827,0x24c78a).disc(14,.069,.827,green);
 glove.at(-.127,.634,.016,0,0,.443).lump(.099,1.225,14,green);
 make(glove,palm);
 const wink=gleam(0x35ffa3,1.41,.416,palm);wink.position.set(0,.674,.079);
 const wink2=gleam(0xffb747,1.61,.31,child);wink2.position.set(-.392,.317,.163);
 return (q,k)=>{
    const at=q.stage,reach=at===3?ss(2.79,5.04,q.t):at>3?1:0;
    hull.visible=k>.32;
    hull.scale.setScalar(Math.max(.01,ss(.32,.94,k))*(1.23-.23*reach));
    hull.position.set(tinX(q),q.heave-.626*(1-k)+.026,tinTrack(q));
    hull.rotation.set(q.pitch,.045*Math.sin(q.tide)+.144*q.vessel,q.lean*(1-reach*.79));
    child.rotation.z=-.079*Math.cos(q.tide*1.356);
    head.rotation.set(-.117-.043*Math.cos(q.tide*2.677),.176*Math.sin(q.tide*1.371),-.103-.064*reach);
    const f=at===3?ss(4.829,6.91,q.t):at>3?1:0;
    bonnet.visible=f<.96;bonnet.rotation.x=-f*2.51;bonnet.position.z=-.09-.36*f;
    bonnet.scale.setScalar(1-.72*f);
    hat.visible=f>.071;hat.scale.set(Math.max(.19,f),Math.max(.035,f**2),Math.max(.17,f));
    hat.rotation.z=.111*(1-f);
    const wave=at===0?1:at===3?reach:.296;
    palm.rotation.set(.079,.059,-1.956+wave*(1.122+.438*Math.cos(q.tide*5.523)));
    wink.material.opacity=at===0?.367+.333*q.sweep:.023;
    vane.material.opacity=.572+.249*Math.cos(q.tide*15.86);
    wink2.material.opacity=.191+.184*reach;
 };
}
