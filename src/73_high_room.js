/* Five place settings. Local room coordinates place the fourth
   sibling directly behind the letter and the courier downstage. */
const supperChairs=[
 [-3.817,-14.77,1.164],[-1.508,-16.481,.274],[3.789,-14.81,-1.186],
 [1.616,-16.514,-.339],[0,-12.471,Math.PI]
];
function supperChair(s,low){
 const c=supperInk;
 for(const d of [-1,1]){
    s.box(.476*d,.382,.469,.118,.764,.119,c.pine);
    s.box(d*.476,low?.636:1.124,-.421,.132,low?1.272:2.248,.132,c.wine);
    if(low)continue;
    jewel(s,d*.476,2.311,-.421,.097,.132,.097,c.honey,c.wood,6);
    s.box(.195*d,1.423,-.424,.131,1.142,.092,c.wood);
 }
 s.box(0,.733,0,1.183,.216,1.131,c.oak,c.wood);
 s.box(0,.866,.041,1.066,.132,.941,c.clay,c.poppy);
 s.box(0,low?1.213:2.077,-.429,1.162,.254,.196,c.wine,c.wood);
}
function supperCup(s){
 const c=supperInk;
 s.ring(10,.081,0,.146,.252,c.white,c.cream);
 s.ring(10,.13,.183,.142,.212,c.blue);
 s.ring(10,.147,.242,.15,.273,c.honey);
 s.disc(10,.135,.247,c.pine);
 for(let j=0;j<5;j++){
    const p=i=>[.124+.096*Math.sin(Math.PI*i/5),.15+.087*Math.cos(Math.PI*i/5),0];
    spar(s,p(j),p(j+1),.029,c.white);
 }
}
function supperMeal(s,lit){
 const c=supperInk;
 s.at(0,1.302,-14.524);
 s.box(0,0,0,6.311,.131,2.993,c.wine,c.cherry);
 for(const d of [-1,1]){
    s.box(0,-.064,1.479*d,6.147,.249,.097,c.red,c.orange);
    for(let j=-7;j<=7;j++){
       const x=j*.396;
       s.tri([x-.196,-.186,d*1.51],[x,-.367,d*1.528],[x+.196,-.186,d*1.51],j%2?c.poppy:c.cream);
    }
 }
 for(let j=-7;j<=7;j++)s.box(j*.393,.067,0,.19,.007,2.911,0xe15e4b);
 s.box(0,.073,0,6.293,.023,.674,c.toast,c.straw);
 for(const [i,[x,z]] of [[-2.53,0],[-1.429,-.943],[2.471,0],[1.522,-.943],[0,1.011]].entries()){
    s.at(x,1.395,z-14.524);
    s.disc(12,.387,0,c.iron).disc(12,.348,.014,c.white);
    s.ring(12,.221,.03,.283,.174,c.lapis,c.sky);
    s.ring(12,.283,.174,.298,.22,c.cream);
    s.disc(12,.273,.197,c.orange);
    for(let d of [-1,1])jewel(s,.098*d,.217,.043,.066,.045,.059,c.straw,c.pear,5);
    spar(s,[.387,.023,-.254],[.411,.059,.231],.014,c.straw);
    jewel(s,.406,.074,.192,.057,.036,.11,c.honey,c.straw,5);
    supperCup(s.at(x+(i===0?.146:i===2?-.161:-.568),1.393,z-14.491+(i===0?.53:i===2?-.56:0)));
 }
 for(let k=0;k<2;k++){
    const x=k?1.468:-1.483,z=-14.253;
    s.at(x,1.391,z);
    s.ring(10,.216,0,.484,.224,c.green,c.lime);s.disc(10,.459,.217,c.yew);
    for(let i=0;i<6;i++){
       const a=Math.sin(i*2.614)*.266,b=.307+.216*(i>3),d=.226*Math.cos(i*2.614);
       jewel(s,a,b,d,.162,.157,.167,i%2?c.peach:c.orange,c.poppy,6);
       vane(s,[a,b+.131,d],[a+.179,b+.287,d+.044],.082,.064,c.green,c.lime);
    }
 }
 for(const d of [-1,1]){
    const x=.649*d,z=-14.773;
    s.at(x,1.397,z);
    s.ring(8,.192,0,.069,.25,c.honey,c.wood);
    s.ring(7,.084,.221,.087,.718,c.white,c.straw);
    jewel(lit,x,2.248,z,.066,.161,.067,c.straw,c.white,6);
 }
 clockEnvelope(s.at(0,1.407,-14.677,.243,-1.474),.592);
}
function supperFloor(s){
 const c=supperInk;
 for(let j=0;j<17;j++){
    const z=-19.54+j*.664;
    for(let i=-1;i<=1;i++){
       const shade=[0x9c4829,0xbb6335,0x9b4328,0xab5433][(3*i+j+4)%4];
       s.box(5.191*i,.013,z,5.157,.034,.649,c.wine,shade);
    }
 }
 s.box(0,.046,-14.437,10.831,.016,6.97,c.iron,c.iron);
 s.box(0,.055,-14.43,10.412,.013,6.577,c.blue,c.lapis);
 for(const d of [-1,1]){
    s.box(0,.068,-14.437+3.199*d,10.214,.015,.058,c.wood);
    s.box(5.107*d,.068,-14.437,.067,.015,6.384,c.wood);
    for(let j=-8;j<=8;j++){
       const a=.562*j,z=-14.437+2.973*d;
       s.quad([a-.245,.071,z],[a,.071,z+.164],[a+.245,.071,z],[a,.071,z-.164],j%2?c.honey:c.sky);
    }
 }
 for(const [x,z,yaw] of supperChairs)supperChair(s.at(x,.062,z,yaw),yaw===Math.PI);
}
function supperBookcase(s,d){
 const c=supperInk;
 for(const k of [-1,1])s.box(k*1.51,2.604,0,.191,5.231,.963,c.pine,c.oak);
 for(let j=0;j<5;j++){
    const y=.534+j*1.123;
    s.box(0,y,0,3.263,.144,1.046,c.pine,c.wood);
    if(j===4)continue;
    for(let i=0;i<9;i++){
       const x=(i-4)*.307,dy=.593+.119*((i+4*j+2*d+6)%4);
       const col=[c.lapis,c.red,c.orange,c.yew,c.green,c.poppy,c.sky,c.cream][(j*3+i+2*d+3)%8];
       s.box(x,y+dy*.5+.073,.068,.272,dy,.681,col,c.cream);
       s.box(x,y+.184,.422,.226,.047,.036,c.honey);
       s.box(x,y+dy-.041,.426,.226,.053,.032,c.straw);
    }
 }
 s.box(0,5.207,0,3.463,.259,1.171,c.red,c.wood);
}
function supperStove(s,lit){
 const c=supperInk;
 for(const d of [-1,1]){
    s.box(d*1.397,1.371,0,.397,2.724,1.341,c.pine);
    for(let j=0;j<5;j++)s.box(d*1.267,(j+.5)*.459,.191,.74,.426,1.344,j%2?c.red:c.clay,c.poppy);
 }
 s.box(0,1.366,0,2.012,2.741,.703,c.night);
 s.box(0,2.542,.271,3.612,.461,1.284,c.clay);
 s.box(0,2.881,.307,3.812,.211,1.641,c.oak,c.toast);
 s.box(0,.153,.853,3.832,.306,2.456,c.wine,c.wood);
 for(let j=-3;j<=3;j++){
    const x=j*.216,y=1.811-.267*Math.abs(j)+.312*Math.cos(j*3.139);
    const z=.71+(j%2)*.113;
    lit.tri([x-.261,.32,z],[x+.041,y,z-.064],[x+.283,.32,z],j%2?c.honey:c.poppy);
    lit.tri([x-.173,.32,z+.117],[x-.019,y*.579,z+.053],[x+.183,.32,z+.087],c.straw);
 }
 for(const d of [-1,1])spar(s,[d*.768,.48,1.09],[-d*.711,.71,.921],.128,c.coal,c.red);
}
function supperWalls(s,lit){
 const c=supperInk;
 s.at(0,0,0);
 for(let i=-8;i<=8;i++){
    const x=i*.922;
    s.box(x,3.123,-19.797,.836,5.794,.16,i%2?0xb55e39:0xbd663f);
    s.box(x,1.219,-19.636,.769,2.275,.184,i%2?c.oak:c.pine);
 }
 for(const y of [2.291,5.847])s.box(0,y,-19.633,16.317,.193,.26,c.pine,c.wood);
 for(const d of [-1,1]){
    s.at(0,0,0);
    s.box(d*7.826,2.936,-14.186,.276,5.865,11.891,c.oak);
    s.box(d*7.726,5.871,-14.186,.34,.244,11.941,c.wine);
    for(let i=0;i<5;i++)s.box(d*7.642,2.918,-19.439+2.522*i,.329,5.736,.297,c.pine);
    supperBookcase(s.at(5.927*d,0,-19.176),d);
    supperWindow(s.at(d*7.63,3.329,-14.336,-d*Math.PI/2),lit.at(d*7.63,3.329,-14.336,-d*Math.PI/2),false);
 }
 supperStove(s.at(-2.57,0,-19.044),lit.at(-2.57,0,-19.044));
 supperWindow(s.at(2.243,3.528,-19.472),lit.at(2.243,3.528,-19.472),true);
 supperShip(s.at(2.243,2.541,-18.654),.967);
 highClock(s.at(-2.571,4.516,-19.148,0,Math.PI*.5));
 s.at(0,0,0);lit.at(0,0,0);
 // Festoon lamps. The two wires have different slack.
 for(let i=-9;i<9;i++){
    const tip=u=>[u*.82,4.891+.0142*u*u,-17.338+.531*Math.cos(u*.214)];
    const a=tip(i),b=tip(i+1);
    spar(s,a,b,.024,c.pine);
    const [x,y,z]=a;
    if(!(i%3)){
       jewel(lit,x,y-.397,z,.197,.359,.197,c.honey,c.white,7);
       spar(s,a,[x,y-.178,z],.042,c.wine);
    }else s.tri(a,[x+.383,y-.681,z-.197],b,[c.straw,c.cherry,c.green][(i+10)%3]);
 }
}
function supperInside(parent){
 const m=branch(parent),s=new Sheet(false),lit=new Sheet(false);
 supperFloor(s);
 supperMeal(s,lit);
 supperWalls(s,lit);
 model(s,{crease:.134,extra:'glow+=c*(.138+.217*exp(-.412*abs(vL.x+2.)-.28*abs(vL.z+16.)));'},m);
 supperLamp(lit,m,.49);
 return m;
}
