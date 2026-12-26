/* The Typesetter. A continuous logarithmic spiral winds between the
   inked chambers of the shell. The six missing sorts sit outside it.
   Dormant, it keeps a single eye on the inverted mountaintop. */
const typeNavy=0x251f48,typeBlue=0x14487e,typePlum=0x682953;
const typeOrange=0xd43a1c,typeShell=0xffe5ad,typeBone=0xd09372;
const typeAqua=pearlPaint(0x42e5f6),typeCoral=pearlPaint(0xff5041,.63),typeHalo=pearlPaint(0xffce6c);
const typeWhite=pearlPaint(0xfff9dd),typeBlack=0x160f28;
function buildSpiral(){
 const S=new Sheet(false);
 // The tangent grows in proportion to the distance around the curve.
 const pt=(i,j,m=1)=>{
    const a=i*TAU/72+1.227;
    const h=Math.exp((i-163)*.02178),z=j*TAU/20;
    const r=(5.846+3.672*m*Math.cos(z))*h;
    return [r*Math.cos(a),r*Math.sin(a)+.664,h*Math.sin(z)*4.51*m];
 };
 for(let i=0;i<163;i++){
    const stripe=i%6===0||i%6===5;
    for(let j=0;j<20;j++){
       const trim=j===0||j===6||j===13||j===19;
       const c=trim?(stripe?typeHalo:mOchre):stripe?(i%2?typeOrange:seaWine):j>=2&&j<5?typeShell:typeBone;
       S.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),c);
       if(i%6===0&&j===6&&i>64){
          const u=pt(i,j,1.025),v=pt(i,j,1.119);
          spar(S,u,v,.076,typeAqua,mGold);
       }
       if(i===162){
          const tip=pt(163,j),next=pt(163,j+1);
          const a=pt(163,j,.865),b=pt(163,j+1,.865);
          S.quad(tip,next,b,a,j%2?typeHalo:typeBone);
          S.quad(a,b,pt(156,j+1,.639),pt(156,j,.639),typePlum);
          S.tri(pt(156,j,.639),pt(156,j+1,.639),pt(156,0,0),typeNavy);
       }
    }
    if(i%3===0&&i>53){
       const h=pt(i,0,1.03),p=pt(i-.766,0,1.63),d=pt(i+2.18,1,1.023);
       const e=pt(i+2.18,-1,1.023);
       S.tri(h,d,p,mRed).tri(h,p,e,mGold).tri(p,d,e,seaWine);
    }
 }
 const end=pt(163,0,0);
 for(let j=0;j<10;j++){
    const a=TAU*j/10,t=end;
    const spine=[t[0]+Math.cos(a)*2.246,t[1]+Math.sin(a)*2.346,t[2]+.215];
    spar(S,t,spine,.374,typePlum,typeOrange);
 }
 return S;
}
function typeEye(){
 const S=new Sheet(false).at(0,0,0,0,Math.PI/2);
 S.ring(14,.973,-.73,1.072,-.04,mKeel,typePlum);
 S.ring(14,1.075,-.042,1.006,.323,typeHalo,mGold);
 S.ring(14,1.006,.323,.955,.424,mOil,typeBlack);
 S.ring(14,.955,.424,.77,.648,typeAqua,typeWhite);
 S.ring(14,.77,.648,.654,.708,typeBlue,typeAqua);
 S.disc(28,.654,.708,typeBlack);
 S.disc(24,.537,.714,mOil);
 S.disc(24,.427,.724,typeBlack);
 S.at(.29,.234,.732,0,Math.PI/2).disc(10,.193,.01,typeWhite);
 S.at(-.31,-.226,.736,0,Math.PI/2).disc(10,.081,.01,typeWhite);
 return S;
}
function setterHead(s,body){
 const g=branch(body,0,-4.78,2.931);
 const S=new Sheet(false),eyes=[];
 for(let i=0;i<9;i++){
    const u=-Math.PI/2+i*Math.PI/9,v=u+Math.PI/9;
    for(let j=0;j<24;j++){
       const pt=(k,t)=>[Math.sin(t)*4.44,Math.cos(t)*Math.cos(k*TAU/24)*2.65,Math.cos(t)*Math.sin(k*TAU/24)*2.84];
       S.quad(pt(j,u),pt(j+1,u),pt(j+1,v),pt(j,v),j<3||j>20?typeOrange:j<9?mRed:typePlum);
    }
 }
 for(const sign of [-1,1]){
    const tip=sign*2.37;
    const stalk=branch(g,tip,.48,2.12);
    bathMesh(s,typeEye(),stalk);
    eyes.push(stalk);
    for(let i=0;i<3;i++){
       const x=sign*(2.92+.148*i),y=-.441-i*.324;
       const a=[x,y,1.99],b=[x+sign*2.433,y+.54,1.23],c=[x+.67*sign,y+.44,1.919];
       S.tri(a,b,c,i===1?typeHalo:typeCoral);
    }
    // Tiny inward-facing plates suggest the old type press.
    for(let i=0;i<4;i++){
       const x=sign*(.176+.322*i),high=-.397-.11*i;
       S.box(x,high,2.838,.279,.712,.23,i===0?typeAqua:mGold);
    }
    S.tri([0,-1.32,2.743],[sign*1.522,-1.05,2.49],[0,-2.47,3.186],sign>0?typePlum:typeNavy);
    spar(S,[.73*sign,1.015,2.58],[3.42*sign,1.771,2.45],.198,mGold,typeNavy);
 }
 bathMesh(s,S,g);return {g,eyes};
}
function makerPlate(s,body){
 const frame=new Sheet(false);
 frame.at(0,0,4.78,0,Math.PI/2);
 etchedWheel(frame,60,pressRadius,typeHalo,typePlum);
 formHoop(frame,32,pressRadius+.53,-.18,.23,.36,mOchre,mGold);
 formHoop(frame,32,pressRadius+1.017,-.28,.082,.44,typeAqua,typeBlue);
 for(let i=0;i<30;i++){
    const a=i*TAU/30;
    frame.at(0,0,4.78,0,0,a);
    const base=pressRadius;
    frame.box(base+.495,0,0,.981,.087,.53,i%5===0?typeHalo:mRed,mGold);
    if(i%5===0)frame.box(base+.988,0,.311,.62,.59,.3,typePlum);
 }
 return bathMesh(s,frame,body);
}
function makeTypeLatch(s,i){
 const tip=branch(s.live);
 const seal=new Sheet(false).at(0,0,0,0,Math.PI/2);
 seal.ring(12,1.296,-.31,1.342,.298,typeBlue,typeNavy);
 seal.ring(12,1.386,.12,1.531,.193,mGold,typeOrange,.079);
 seal.ring(12,1.342,.298,1.096,.534,mGold,mOchre);
 seal.disc(24,1.096,.534,MAIL[i].color);
 stampWax(seal,MAIL[i].seal,1.03,.553,typeWhite);
 bathMesh(s,seal,tip);
 const X=new Sheet(false);
 X.at(0,0,.28,0,Math.PI/2);
 etchedWheel(X,18,1.979,typeAqua,mGold);
 const live=bathMesh(s,X,tip);
 const Y=new Sheet(false);
 for(const sign of [-1,1]){
    Y.at(0,0,.14,0,0,sign*Math.PI*.5);
    Y.tri([-.71,2.9,0],[.71,2.9,0],[0,1.46,0],typeHalo);
    Y.tri([-.71,2.9,0],[.71,2.9,0],[0,4.46,0],typeCoral);
 }
 const found=bathMesh(s,Y,tip);
 return {tip,live,found};
}
function drawTypesetter(s){
 const root=branch(s.live),body=branch(root);
 const shell=bathMesh(s,buildSpiral(),body);
 const face=setterHead(s,body),gear=makerPlate(s,body);
 const pins=MAIL.map((_,i)=>makeTypeLatch(s,i));
 s.press={root,body,shell,face,gear,pins};
 s.press.arms=setterArms(s);
}
function inkUp(s,d,t){
 const {q}=d,b=q.shell,{root,body,face,gear,pins}=s.press;
 const p=s.lens.position;
 const up=b?bodyRise(b.t,b.phase):Math.sin(1.14*t)*.94;
 root.position.copy(NAUTILUS_HOME);root.position.y+=up;
 root.visible=!!b||!q.clear&&p.distanceToSquared(root.position)<21500;
 root.rotation.y=b?b.face:.21*Math.sin(t*.59);
 const scale=b?1:q.flags===7?.83:.536;
 body.scale.setScalar(scale);
 stampMotion(s,d,t);
 gear.rotation.z=b?b.spin:.123*t;
 if(!b)body.rotation.set(.32,.045,.023*Math.sin(t*1.32));
 else{
    const released=ss(0,187,b.t-b.bump);
    body.rotation.set(b.bump>0?.243*Math.sin(6.29*released):0,0,.016*Math.sin(t*2.31));
 }
 for(let j=0;j<2;j++){
    const n=face.eyes[j];
    n.rotation.set(.089*Math.sin(t*2.43)+.1*(b?.h||0)/10,(.5-j)*.433,0);
    n.scale.y=.061+.939*ss(.05,.146,Math.abs(Math.sin(t*.872)));
 }
 for(let i=0;i<6;i++){
    const {tip,live,found}=pins[i];
    tip.visible=!!b&&i>=b.pin;
    if(!tip.visible)continue;
    printPin(b,i,tip.position);
    tip.rotation.y=b.face;
    live.visible=i===b.pin;found.visible=i===b.pin&&!!b.shine;
    tip.scale.setScalar(i===b.pin?1+.083*Math.sin(8*t):.665);
    live.rotation.z=t*1.14;
 }
}
