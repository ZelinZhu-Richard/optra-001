/* Follow the four little bells to the missing fifth address. The
   house and both letter boxes are folded with the same brass mark.
   Its five fingers also appear on the lamp in the round window. */
const crewLampStock=[0xffe8b0,0x232a42,0x186680,0x163e62,0xffbc69,0xd93427,0x2f8558,0xf66e28];
function crewFerrymanMark(S,x,y,z,r){
 const base=crewMidnight;
 S.rod([x,y,z-r*.136],[x,y,z],r*1.168,r*1.097,base,24);
 S.hoop([x,y,z],[0,0,1],r,r*.108,crewOld,24,5);
 S.hoop([x,y,z+r*.043],[0,0,1],r*.897,r*.036,crewFoil,24,4);
 S.jewel(x,y-r*.142,z+r*.031,r*.289,r*.302,r*.1,crewGold,9,4);
 for(let i=0;i<5;i++){
    const [u,v,s,h]=[[-.21,-.17,-.416,.063],[-.184,-.06,-.237,.37],[-.051,.024,-.083,.483],
       [.089,-.046,.108,.408],[.214,-.072,.277,.253]][i];
    const a=[x+s*r,y+h*r,z+r*.067];
    S.rod([x+u*r,y+v*r,z+r*.067],a,r*.078,r*.064,crewGold,6);
    S.jewel(...a,r*.063,r*.072,r*.064,crewFoil,5,3);
 }
 for(let i=0;i<4;i++){
    const u=x+Math.sin((i+.5)*Math.PI*.5)*r*.741;
    const v=y+Math.cos((i+.5)*Math.PI*.5)*r*.741;
    const p=z+r*.077;
    S.rod([u,v+r*.117,p],[u,v-r*.066,p],.061*r,.128*r,crewGold,8);
    S.jewel(u,v+.093*r,p,.069*r,.066*r,.068*r,crewGold,6,3);
    S.jewel(u,v-.102*r,p,.044*r,.047*r,.044*r,crewShine,6,3);
 }
}
function crewFerryLetterbox(S,p){
 const red=crewWax,black=crewMidnight;
 S.at(p.x,p.y,p.z,-.276);
 S.stock('wood').box(0,.398,0,.258,.924,.254,black);
 S.box(0,.181,0,.436,.534,.454,0x6a3442);
 S.stock().box(0,.083,0,.728,.177,.684,crewEdge,crewOld);
 S.box(0,.427,0,.496,.103,.501,crewBronze,crewGold);
 S.box(0,.85,0,1.309,.163,.958,black,crewOld);
 S.box(0,1.183,0,1.113,.574,.779,red);
 S.box(0,1.465,0,1.186,.087,.813,crewWine,crewGold);
 S.box(0,1.527,0,1.323,.089,.874,red);
 for(const sign of [-1,1]){
    S.quad([0,1.793,-.429],[0,1.793,.429],[sign*.671,1.561,.429],[sign*.671,1.561,-.429],crewWax);
    S.tri([0,1.793,.43*sign],[.649,1.549,.43*sign],[-.649,1.549,.43*sign],crewWine);
    S.rod([sign*.672,1.548,.442],[0,1.796,.442],.028,.028,crewFoil,5);
    S.rod([0,.488,.023],[sign*.49,.832,.023],.044,.071,crewBronze);
    S.rod([sign*.499,.934,.396],[sign*.499,1.446,.396],.052,.052,crewOld);
 }
 S.box(0,1.335,.411,.837,.15,.046,crewEdge);
 S.box(0,1.394,.472,.911,.052,.148,crewGold);
 S.box(0,1.243,.411,.858,.034,.045,crewOld);
 S.box(0,1.096,.407,.817,.227,.043,crewWine);
 S.box(0,1.096,.432,.754,.179,.024,crewSalt);
 for(let i=0;i<5;i++){
    const u=(i-2)*.134;
    S.box(u,1.101,.449,.032,.079,.016,black);
    if(i%2)S.box(u,1.143,.449,.086,.012,.016,black);
 }
 crewFerrymanMark(S,0,1.601,.447,.136);
 // A tiny distress flag made from the ferryman's spare pennant.
 S.rod([.582,1.26,.13],[.582,2.208,.13],.027,.025,crewBronze);
 S.jewel(.582,2.211,.13,.052,.062,.052,crewGold);
 S.stock('cloth').wash(.917).tri([.592,2.184,.128],[.592,1.902,.128],[1.102,2.049,.033],crewGold);
 S.tri([.637,2.121,.143],[.637,1.96,.143],[.98,2.04,.062],crewWax);
 S.reset();
}
function crewFerryPigeonhole(S,p){
 S.at(p.x,p.y,p.z,-.268);
 const frame=crewMidnight,ink=0x5c2537;
 S.box(0,.147,0,2.109,.31,1.086,frame,crewOld);
 S.stock('wood').box(0,1.109,0,1.92,1.682,.858,ink);
 S.stock().box(0,2.018,0,2.071,.169,.941,crewEdge,crewGold);
 S.box(0,2.132,0,2.211,.113,1.141,crewWax,crewGold);
 for(let i=0;i<3;i++){
    const x=(i-1)*.586;
    S.box(x,1.109,.437,.532,1.592,.052,frame);
    for(let j=0;j<4;j++){
       const y=.557+j*.382;
       S.box(x,y-.19,.492,.598,.042,.213,crewBronze,crewGold);
       if(i===1&&j===2)continue;
       for(let n=0;n<(i+j*3)%5+2;n++){
          S.box(x,y-.13+n*.043,.507-.04*hash2(i*5+n,j),.373,.037,.179,hash2(i+n,j)>.556?crewPaper:crewOld);
       }
    }
 }
 for(const d of [-1,1]){
    S.box(d*.899,1.122,.463,.119,1.687,.17,crewWax,crewGold);
    S.box(d*.289,1.122,.484,.045,1.648,.183,crewBronze,crewGold);
    S.jewel(d*.893,2.223,0,.117,.112,.117,crewOld);
 }
 crewFerrymanMark(S,0,2.051,.633,.304);
 S.reset();
}
function crewFerrymanRoof(S,h){
 const [wall,wood,tiles,frame,honey]=crewLampStock;
 const theta=Math.atan2(4.43,5.73);
 S.at(h.x,h.y,h.z);
 S.stock('wall').box(0,2.082,0,10.381,4.164,8.391,wall);
 for(const d of [-1,1]){
    const z=4.195*d;
    S.tri([-5.189,4.12,z],[5.189,4.12,z],[0,8.417,z],wall);
    S.quad([-5.189,4.121,z],[-5.189,4.567,z],[0,8.417,z],[0,4.13,z],wall);
    S.tri([5.189,4.118,z],[5.189,4.568,z],[0,8.417,z],wall);
 }
 S.stock('wood').box(0,4.051,0,10.593,.279,8.544,frame,wood);
 S.box(0,.361,0,10.58,.784,8.565,frame,wood);
 S.stock().box(0,.729,0,10.677,.093,8.689,honey,crewGold);
 for(const d of [-1,1]){
    for(const k of [-1,1]){
       const x=d*5.093,z=k*4.126;
       S.stock('wood').box(x,2.198,z,.346,4.527,.344,wood);
       S.stock().box(x,.897,z,.431,.281,.431,crewOld,crewFoil);
       S.box(x,3.661,z,.44,.236,.44,frame,crewOld);
       S.stock('wood').box(x*.391,4.917,z,.178,1.821,.316,frame);
    }
 }
 S.stock().rod([0,8.589,-4.879],[0,8.589,4.879],.198,.198,crewMidnight,10);
 for(const d of [-1,1]){
    S.at(h.x+2.865*d,h.y+6.395,h.z,0,0,-theta*d);
    S.stock('tiles').box(0,-.14,0,7.293,.28,9.342,tiles);
    S.stock().box(d*3.538,-.278,0,.297,.266,9.576,frame,crewSalt);
    for(const k of [-1,1]){
       S.box(-.032*d,-.146,k*4.704,7.678,.37,.256,wood,crewOld);
       S.box(-.032*d,-.198,k*4.851,7.581,.083,.06,crewGold);
       for(let n=0;n<11;n++){
          const x=(n-5)*.648;
          S.jewel(x,-.13,k*4.889,.071,.077,.061,n%2?crewSalt:crewGold,5,3);
       }
    }
    for(let i=0;i<7;i++){
       const x=d*(-2.84+i*.982);
       S.box(x,.016,0,.078,.096,9.294,i%2?frame:0x1e5575,0x378190);
    }
 }
 S.at(h.x,h.y,h.z);
 S.stock('wall').box(2.874,7.447,-1.06,1.316,3.68,1.189,0xa93629);
 S.stock().box(2.874,9.404,-1.06,1.732,.354,1.59,wood,honey);
 S.box(2.874,9.58,-1.06,1.384,.032,1.143,crewMidnight);
 for(const d of [-1,1]){
    const pt=[0,8.604,4.942*d];
    S.jewel(...pt,.253,.283,.241,crewOld,9,5);
    S.rod(pt,[0,9.324,4.951*d],.076,.032,crewOld);
    S.jewel(0,9.426,4.951*d,.136,.172,.135,crewFoil,7,4);
 }
 S.reset();
}
function crewFerrymanPorch(S,h){
 const [wall,wood,tiles,frame,honey]=crewLampStock;
 for(const dir of [-1,1]){
    S.at(h.x,h.y,h.z+dir*4.196,dir===1?0:Math.PI);
    for(const d of [-1,1]){
       const x=3.041*d;
       crewShopWindow(S,x,1.229,1.657,1.92,crewLampStock,false,0,false);
       crewShopWindow(S,x,1.229,1.657,1.92,crewLampStock,false,0,true);
       S.stock('wood').box(d*.931,1.861,.108,.217,2.893,.276,wood,crewSalt);
    }
    S.box(0,1.938,.074,1.782,2.856,.147,tiles);
    S.stock().box(0,3.332,.186,2.396,.224,.65,crewEdge,crewOld);
    S.box(0,3.493,.198,2.762,.137,.926,frame,honey);
    for(let i=0;i<7;i++)S.box(.218*(i-3),1.309,.166,.197,1.217,.044,frame);
    S.stock('glass').box(0,2.506,.16,1.431,.916,.021,0x174164);
    S.stock().box(0,2.506,.193,.079,1.019,.073,honey);
    S.box(0,2.506,.193,1.533,.076,.073,honey);
    S.jewel(.658,1.823,.242,.089,.099,.093,crewGold);
    const hole=[0,5.819,.206];
    S.hoop(hole,[0,0,1],1.133,.169,wood,32,6);
    S.hoop(hole,[0,0,1],.976,.044,crewGold,32,5);
    S.stock('glass').rod([0,5.819,.108],[0,5.819,.176],1.114,1.11,0x295887,32);
    S.stock().box(0,5.819,.197,.093,2.104,.097,frame);
    S.box(0,5.819,.197,2.123,.093,.097,frame);
    crewFerrymanMark(S,0,5.819,.292,.483);
    S.at(h.x+dir*5.201,h.y,h.z,dir*Math.PI*.5);
    for(const d of [-1,1]){
       crewShopWindow(S,1.847*d,1.484,1.91,1.717,crewLampStock,false,1,false);
       crewShopWindow(S,1.847*d,1.484,1.91,1.717,crewLampStock,false,1,true);
    }
 }
 S.at(h.x,h.y,h.z).stock('wood');
 S.box(0,.263,5.071,7.621,.548,2.331,frame);
 for(let n=0;n<18;n++)S.box((n-8.5)*.422,.559,5.211,.409,.073,2.104,n%2?honey:crewOchre);
 S.box(0,.127,6.466,3.498,.334,.596,frame,honey);
 for(const d of [-1,1]){
    S.box(3.622*d,1.106,5.143,.127,1.018,2.114,frame,honey);
    S.box(2.889*d,1.548,6.03,1.574,.153,.229,wood,crewGold);
    for(let n=0;n<5;n++){
       const x=(n*.388+2.092)*d;
       S.box(x,1.079,6.031,.106,.982,.114,wood);
       if(n%4===0)S.jewel(x,1.656,6.031,.169,.168,.166,crewGold,7,4);
    }
 }
 for(let i=0;i<9;i++){
    const z=7.103+i*.721;
    S.box(0,z>7.59?.063:.012,z,1.634,.044,.568,i%2?frame:tiles,honey);
    for(const d of [-1,1])S.box(.731*d,z>7.59?.091:.041,z,.073,.036,.472,frame);
 }
 S.reset();
}
function crewFarHouse(v){
 const {house,box,pigeon}=v.field.address;
 const cottage=new CrewMason(),press=new CrewMason();
 crewFerrymanRoof(cottage,house);
 crewFerrymanPorch(cottage,house);
 crewFerryLetterbox(cottage,box);
 crewFerryPigeonhole(press,pigeon);
 v.home=crewTownMesh(v,cottage,'The last address');
 v.pigeon=crewTownMesh(v,press,'A letter without a stamp');
}
