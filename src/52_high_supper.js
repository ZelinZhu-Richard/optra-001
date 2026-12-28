/* The fifth address. Only an accepted invitation unfolds its floor.
   The west porch faces the flight path. Local +Z is downstage. */
const supper={
 i:4,x:134,y:118,z:-133,r:23.7,title:'The Supper House',type:'highpost',
 id:'high-post-supper',icon:'☾',ink:'#2e5379',shade:0x426974,light:0xf9ae59,
 hint:'A blue door, under a leaning peach tree.'
};
const supperPoint=(x,z,y=0)=>({x:supper.x-z,y:supper.y+y,z:supper.z+x});
const supperDoor=supperPoint(0,-8.1),supperSeat=supperPoint(0,-11.84);
const supperTable=supperPoint(0,-14.524),supperElm=supperPoint(-10.15,-4.76);
const supperOpen=()=>highOpen()&&!!highLog()?.mora?.invited;
const bySupper=(p=P,extra=0)=>Math.abs(p.y-supper.y)<.58+extra&&horiz(p,supper)<supper.r+.751+extra;
const inSupper=(p=P)=>supperOpen()&&p.x>supper.x+8.41&&p.x<supper.x+20.11&&Math.abs(p.z-supper.z)<8.132&&
 p.y>supper.y-.416&&p.y<supper.y+6.147;
const supperBook=()=>highLog().supper??=supperRecord();
function supperRecord(v){
 const count=(n,m)=>Number.isSafeInteger(n)&&n>0&&n<=m?n:0;
 const stars=count(v?.stars,solarAll),flights=count(v?.flights,99999);
 const visited=v?.visited===true,open=visited&&v?.open===true,home=open&&v?.home===true;
 const post=home?count(v?.post,15):0,white=count(v?.white,15)&post;
 return {stars,flights,post,white,best:flights?Math.min(solarPop(stars),count(v?.best,7)):0,visited,open,home,secret:home&&stars===solarAll&&v?.secret===true};
}
let supperLand=null;
function closeSupper(){
 if(!supperLand)return;
 groupOn[supperLand.land]=groupOn[supperLand.latch]=0;
}
function openSupper(){
 if(!supperOpen())return;
 if(!supperLand)supperLand=makeSupperLand();
 groupOn[supperLand.land]=1;
 groupOn[supperLand.latch]=+!supperBook().open;
}
function supperBase(s){
 const n=48;
 const rim=(i,rad,depth)=>{
    const k=i*TAU/n;
    const r=rad*(supper.r+.64*Math.cos(k*5)+.292*Math.sin(k*11));
    return [Math.sin(k)*r,depth,Math.cos(k)*r];
 };
 for(let i=0;i<n;i++){
    const a=rim(i,1,0),b=rim(i+1,1,0),c=rim(i,1.017,-1.24),d=rim(i+1,1.017,-1.24);
    const e=rim(i,.912,-2.22),f=rim(i+1,.912,-2.22);
    const g=rim(i,.577,-8.33+(i%7)*.48),h=rim(i+1,.577,-8.33+((i+1)%7)*.48);
    s.tri([0,0,0],a,b,i%3?0x8ca74b:0x8ca347);
    s.quad(a,c,d,b,i%3?0x58824e:0x6a9158).quad(c,e,f,d,i%2?0xe4b051:0xf3ca64);
    s.tri(e,g,f,i%2?0x246967:0x32857b).tri(g,h,f,i%3?0x214767:0x28537c);
    s.tri(h,g,[0,-13.11,0],i%3?0x22234b:0xa65746);
 }
}
function makeSupperLand(){
 const land=newGroup(),latch=newGroup();
 const place=group=>{
    const s=new Sheet();s.group=group;
    s.at(supper.x,supper.y,supper.z,-Math.PI/2);
    return s;
 };
 const garden=place(land),house=place(land),roof=place(land),door=place(latch);
 supperBase(garden);
 // The table, trees and all four walls share the same triangles the
 // courier walks against. The shutter alone has its own collision group.
 for(const [x,z,r,h] of [[-10.15,-4.76,.826,4.17],[11.643,-5.43,.574,3.92],[-15,6,.511,3.646],
    [13.916,7.434,.516,4.276],[-6.301,14.628,.719,4.117]]){
    garden.at(supper.x-z,supper.y,supper.z+x,-Math.PI/2);
    garden.ring(8,r,0,r*.589,h,0x552c42,0x913b2d);
    garden.disc(8,r*.589,h,0xd7703c);
 }
 for(const d of [-1,1]){
    house.box(d*8.106,3.027,-14.28,.413,6.054,11.985,0xefbb78,0xa85330);
    roof.box(d*4.968,3.027,-8.394,6.65,6.054,.398,0xffdea0,0xfcca79);
 }
 house.box(0,3.027,-20.069,16.501,6.054,.393,0xce793c,0x9d462e);
 house.box(0,.642,-14.524,6.027,1.284,2.831,0x83362a,0xf9cd7a);
 roof.box(0,5.28,-8.394,3.317,1.548,.398,0xffdfa4,0xf2b15c);
 for(const z of [-8.287,-20.128])roof.tri([-8.323,6.054,z],[8.323,6.054,z],[0,10.21,z],0xf3ba71);
 for(const d of [-1,1])roof.quad([0,10.349,-6.974],[d*9.41,5.591,-6.974],[d*9.41,5.591,-21.19],[0,10.349,-21.19],d>0?0x303f70:0x216981);
 door.box(0,2.253,-8.308,3.342,4.506,.26,0x155088);
 return {land,latch,garden,house,roof};
}

const supperWords=[
 ['Pomme','“Don’t tell me. You found the peach stone.”'],
 ['Oriel','“Pomme? You got so tall.”'],
 ['Keel','“I put the ship in the window. There wasn’t room for another lighthouse.”'],
 ['Mora','“He thought the light would bring you home.”'],
 ['Oriel','“It did. Just took the long way round.”'],
 ['Tuck','“I’ll leave you four to it.”'],
 ['Pomme','“And let that fifth chair go cold?”']
];
const supperSecret=[
 ['Keel','“Look at the back of your letter.”'],
 ['Tuck','A map of seven stars. A tiny, crooked line drawn between them.'],
 ['Mora','“All those nights I carried. I never once looked up.”'],
 ['Oriel','“Stay till it gets dark. This one’s ours.”']
];
const supperGold=(log=highLog())=>log?.gold===7&&log.supper?.stars===solarAll;
const supperInStory=h=>h?.here===4&&h.page>=0;
function supperRead(h){
 if(!supperInStory(h))return null;
 return (h.secret?supperSecret:supperWords)[h.page]||null;
}
function supperChoice(h){
 if(!h||!solarSafe()||h.film||h.ride)return '';
 const book=supperBook();
 if(supperInStory(h))return h.page===(h.secret?supperSecret:supperWords).length-1?'Stay':'Next';
 if(!book.open&&horiz(P,supperDoor)<3.12)return h.knock<3?'Knock':'';
 if(book.open&&inSupper()&&horiz(P,supperSeat)<3.661)return book.home&&supperGold()?'Stars':book.home?'Visit':'Sit';
 if(horiz(P,supper)<3.331)return 'Ride';
 return '';
}
function supperLocation(h=trip.high){
 if(!supperOpen())return null;
 if(h?.here!==4)return highPost;
 const log=supperBook();
 if(log.home&&(!supperGold()||log.secret))return supper;
 return log.open?supperSeat:supperDoor;
}
function supperVisit(h){
 h.here=4;h.age=h.knock=h.wait=h.film=0;h.page=-1;h.secret=false;
 h.game=null;h.reading=-1;h.notice=0;
 const log=supperBook();log.visited=true;
 trip.focus=supper.id;
 if(solarPractice())pressStop(supper);
 onHigh('step',supper);
}
function supperStep(h){
 if(h.here!==4||h.ride)supperVisit(h);
 const log=supperBook();
 h.age++;if(h.notice)h.notice--;
 const near=horiz(P,supperDoor)<3.442;
 // Brushing the latch or the table edge must leave both feet on
 // the floor for the next knock. Jumping at the wall still climbs.
 const side=Math.abs(P.z-supper.z);
 if(!IN.jump&&(!log.open&&near&&side<1.656||
    log.open&&side<3.111&&horiz(P,supperSeat)<3.611))P.cool=Math.max(P.cool,2*STEP);
 if((h.film||h.page>=0)&&IN.drop){
    h.page=-1;h.film=0;IN.grab=IN.drop=0;return;
 }
 if(h.film){
    if(h.film++>=1141||IN.grab&&h.film>145){
       h.film=0;onHigh('hearth',supper);
    }
    IN.grab=IN.jump=0;return;
 }
 if(!inSupper()||horiz(P,supperSeat)>4.913)h.page=-1;
 if(h.wait&&!--h.wait){
    if(h.knock===3){
       log.open=true;openSupper();h.notice=311;
       onHigh('welcome',supper);
    }
    h.knock=0;
 }
 if(!log.open&&!near&&h.knock<3)h.knock=h.wait=0;
 const act=supperChoice(h);
 if(!IN.grab||IN.jump||!act)return;
 IN.grab=0;
 if(act==='Ride'){nightStart(h,supper);return;}
 if(act==='Knock'){
    h.knock++;h.wait=h.knock===3?118:456;
    onHigh('knock-home',supper);return;
 }
 if(act==='Stay'){
    if(h.secret)log.secret=true;
    log.home=true;
    h.page=-1;h.film=1;
    onHigh(h.secret?'star-supper':'stay',supper);
    return;
 }
 if(act==='Next')h.page++;
 else {h.secret=act==='Stars';h.page=0;}
 h.age=0;onHigh('paper',supper);
}
function supperRest(h){
 // Stand on the existing floor during the seated scenes. Preserve the
 // held stick so the next step after the scene has ordinary control.
 const {x,y,sprint}=IN;
 IN.x=IN.y=IN.jump=IN.grab=IN.cast=IN.roll=IN.slash=IN.use=IN.wing=0;IN.sprint=false;
 stepPlayer(STEP);
 Object.assign(IN,{x,y,sprint});
}
