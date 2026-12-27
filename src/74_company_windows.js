/* A street that only existed on the captain's sheet of carbon.
   The floor is one continuous strip of paper. Each house opens at
   its crease and half of each pair of shutters turns on a hinge. */
function crewWindowHouse(v,i){
 const wall=[0xf5dbad,0xf6a196,0xc3ded1,0xf3c793,0xf9dea1,0xfccea9][i];
 const roof=[0x284652,0x9b343b,0x38577a,0x765274,0xa3412e,0x7d2c4a][i];
 const deep=crewRuskInk,wood=0x673945,S=new CrewClay();
 const height=5.22+i%3*.638,width=2.314+i%2*.125;
 const peak=height+1.87;
 S.box(0,height/2,-1.471,width*2,height,2.942,wall);
 for(const d of [-1,1]){
    S.tri([-width,height,-1.471+d*1.472],[width,height,-1.471+d*1.472],[0,peak,-1.471+d*1.472],wall);
    const eave=d*(width+.281);
    const front=[eave,height-.123,.387],ridge=[0,peak+.183,.387];
    S.quad(front,ridge,[0,peak+.183,-3.414],[eave,height-.123,-3.414],roof);
    S.rod(front,ridge,.089,.091,wood,5);
    S.rod([eave,height-.118,-3.39],front,.104,.133,deep,5);
    S.box(d*(width-.15),height/2,.063,.187,height,.136,wood);
    for(let j=1;j<12;j++){
       const z=-3.379+j*.308;
       S.rod([eave,height-.081,z],[0,peak+.236,z],.027,.039,crewRuskPlum,4);
    }
    const x=d*1.465;
    S.box(x,1.16,.073,1.167,1.872,.142,wood);
    S.gilt(1.71).box(x,1.16,.158,.923,1.516,.058,0xffc462);
    S.gilt(0).box(x,1.16,.236,.067,1.691,.065,wood);
    S.box(x,1.331,.236,1.067,.071,.067,wood);
    S.box(x,.36,.186,1.41,.16,.53,crewRuskNavy);
 }
 S.box(1.052,peak-.141,-2.17,.613,1.767,.652,0xad604c);
 S.box(1.052,peak+.673,-2.17,.752,.234,.76,wood);
 S.box(0,1.251,.087,1.341,2.511,.153,wood);
 S.box(0,1.127,.189,1.092,2.334,.091,roof);
 S.box(0,.915,.262,.731,.18,.054,crewGold);
 S.box(0,.931,.296,.592,.072,.011,deep);
 S.box(0,.082,.224,1.418,.166,.802,crewPaper);
 const y=height-1.289;
 S.box(0,y,.057,2.956,2.286,.164,wood);
 S.gilt(2.93).box(0,y,.156,2.573,2.044,.067,0xffc776);
 S.gilt(0).box(0,y-1.121,.186,3.417,.187,.863,deep);
 S.box(0,y+1.227,.127,3.243,.217,.34,roof);
 crewGem(S,0,height+.613,.134,.393,CREW_COLOURS[i][1],crewFoil);
 const home=crewStack(v,S,{shadows:false}),panes=[];
 for(const d of [-1,1]){
    const leaf=new CrewClay();
    leaf.box(.679*d,0,0,1.348,2.11,.132,roof);
    leaf.box(.68*d,0,.071,1.027,1.85,.113,wood);
    for(let j=0;j<8;j++)leaf.box(.68*d,j*.217-.754,.127,.936,.114,.091,roof);
    const blade=crewStack(v,leaf,{parent:home,shadows:false});
    blade.position.set(-1.362*d,y,.243);
    panes.push({d,blade});
 }
 return {home,panes,y};
}
function crewWavingHand(v,home,y){
 const hair=0x9c5538,skin=0xdb925b,robe=0x9e2651,near=0x301f34;
 const S=new CrewClay();
 S.lathe([[-1.197,.517,.382,0,.528,robe],[-.718,.429,.339,0,.548,crewRuskPlum],
    [-.263,.352,.305,0,.518,robe],[-.193,.271,.241,0,.521,skin],[0,.217,.219,0,.529]],13,robe);
 S.jewel(0,.211,.51,.518,.516,.413,hair,14,6);
 S.jewel(0,.129,.672,.422,.429,.377,skin,14,7);
 for(let i=0;i<6;i++){
    const x=-.373+i*.139;
    S.jewel(x,.49-.05*Math.sin(i),.812,.164,.167,.199,hair,7,4);
 }
 for(const d of [-1,1]){
    const x=d*.173;
    S.jewel(d*.426,.074,.615,.097,.146,.097,skin,7,4);
    S.jewel(x,.142,1.018,.045,.073,.035,near,8,4);
    S.jewel(x+.016,.169,1.05,.016,.018,.009,crewShine,6,3);
    S.jewel(.261*d,.034,.97,.06,.033,.017,0xd57353,6,3);
    S.rod([0,-.137,1.01],[d*.129,-.083,.993],.016,.011,near,5);
    S.jewel(d*.45,.427,.633,.23,.216,.193,hair,9,4);
 }
 S.jewel(0,.64,.53,.491,.226,.458,robe,11,4);
 S.jewel(0,.914,.534,.116,.112,.116,crewFoil,8,4);
 S.rod([-.237,-.376,.628],[-.653,-.96,1.019],.17,.146,crewRuskPlum,9);
 S.jewel(-.627,-.958,1.04,.194,.121,.135,skin);
 S.rod([.247,-.396,.63],[.563,-.688,.84],.167,.139,robe,9);
 const body=crewStack(v,S,{parent:home,shadows:false});
 body.position.set(.017,y,0);
 const arm=new CrewClay();
 arm.rod([0,0,0],[.103,.589,.123],.133,.095,crewRuskPlum,8);
 arm.jewel(.103,.585,.146,.133,.081,.133,crewFoil);
 arm.jewel(.114,.753,.14,.12,.174,.077,skin,9,4);
 for(let j=0;j<4;j++){
    const a=(j-1.5)*.053;
    arm.rod([.115+a,.769,.147],[.109+a*1.57,1.016-a*.31,.172],.031,.023,skin,6);
 }
 arm.rod([.052,.733,.16],[-.083,.841,.18],.048,.034,skin,6);
 const sleeve=crewStack(v,arm,{parent:body,shadows:false});
 sleeve.position.set(.562,-.685,.847);
 return {sleeve,body};
}
function crewVillageSheet(v,q){
 const root=new THREE.Group(),houses=[],S=new CrewClay();
 const top=q.field.post;
 root.position.set(top.x,top.y+5.773,top.z+14.753);
 v.sc.add(root);
 const pos=u=>[(u-2.5)*5.701,Math.cos(u*.781)*.464,1.766-Math.pow(u-2.5,2)*.556];
 const ends=(u,d)=>{
    const [x,y,z]=pos(u);return [x,y,z+3.73*d];
 };
 for(let j=0;j<48;j++){
    const i=j/8-.5,k=i+.125;
    S.quad(ends(i,-1),ends(k,-1),ends(k,1),ends(i,1),j%3?crewPaper:0xf9e5c4);
    for(const d of [-1,1])S.quad(ends(i,d*.84),ends(k,d*.84),ends(k,d*.977),ends(i,d*.977),
       [crewRuskRose,crewPaper,crewRuskNavy,crewPaper][j%4]);
 }
 crewStack(v,S,{parent:root,shadows:false});
 for(let i=0;i<6;i++){
    const a=crewWindowHouse(v,i);
    houses.push(a);root.add(a.home);
    a.home.position.set(...pos(i));
    a.home.position.y+=.067;
    a.home.rotation.order='YXZ';
 }
 const child=crewWavingHand(v,houses[5].home,houses[5].y);
 const stock=crewV(...pos(5));stock.y+=houses[5].y;
 return v.windowStreet={root,houses,child,stock,top};
}
function crewWindowStreet(v,q,shot,t,k,wide){
 const s=v.windowStreet||crewVillageSheet(v,q);
 const {houses,child,root}=s,launch=shot==='street',last=shot==='sunrise';
 const lamp=q.field.post;
 root.visible=true;
 root.position.y=lamp.y+6.761+.137*Math.sin(v.reel*.711);
 const o=root.position.clone(),a=crewV(o.x,o.y+3.024,o.z);
 for(const [i,z] of houses.entries()){
    const open=launch?ss(i*.47,.896+i*.47,t):1;
    z.open=launch?ss(.542+i*.47,1.426+i*.47,t):1;
    z.home.rotation.x=(open-1)*Math.PI*.49;
    z.home.rotation.y=(i-2.5)*-.108;
    for(const {d,blade} of z.panes)blade.rotation.y=-2.322*z.open*d;
 }
 child.sleeve.rotation.z=-.223+.413*Math.sin(t*6.46);
 child.body.position.y=houses[5].y-.082+Math.sin(t*4.311)*.072;
 child.body.rotation.z=.047*Math.sin(t*2.235);
 const boat=v.morning.body;
 boat.visible=last||launch;
 boat.rotation.set(-.035,.721+.209*k,.143-.143*k,'YXZ');
 boat.position.set(o.x-34.781+k*9.273,o.y+13.289+k*8.978,o.z-33.492-k*16.384);
 if(last){
    const from=crewV(o.x-(10+k*20)*wide,o.y+8.172+21.32*k,o.z+(35.31+61.872*k)*wide);
    const at=crewV(o.x-6.264,o.y+6.287,o.z-8.478);
    return {at,from,fov:47};
 }
 if(launch){
    const from=crewV(a.x+lerp(-17.161,14.738,k),a.y+4.614-6.692*k,
       a.z+(21.812+7.19*k)*wide);
    return {at:a,from,fov:44};
 }
 const at=s.stock.clone().add(o);at.z+=.841;
 const from=crewV(at.x-2.069+1.34*k,at.y+.357-.617*k,at.z+(4.91-1.083*k)*wide);
 return {at,from,fov:36};
}
function crewWindowLights(v,t){
 const {add,paint}=v.fx;
 const {root,houses}=v.windowStreet;
 for(const [i,w] of houses.entries()){
    if(w.open<.001)continue;
    const flicker=.8+.09*Math.cos(w.open*4.85+t*3.742+i);
    const point=crewV(0,w.y,.375).applyQuaternion(w.home.quaternion).add(w.home.position).add(root.position);
    add.card(point,5.041,4.172,0xffb74b,.417*flicker*w.open);
    for(let j=0;j<16;j++){
       const u=(t*.164+j/16)%1;
       const size=.119+hash2(i,j)*.134;
       const p=point.clone().add(crewV(Math.sin(u*5.346+j)*(.71+5.92*u),u*(6+5*hash2(j,i)),u*3.41));
       const col=CREW_COLOURS[i][1],fade=flicker*w.open*Math.sin(u*Math.PI);
       add.card(p,size*4,size*4,col,fade*.7,2);
       paint.card(p,size,size*1.36,crewFoil,fade,5,t*.83+j);
    }
 }
}
