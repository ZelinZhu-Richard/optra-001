/* The Reeds, Moonpool and the Gold Orchard are cut from the same
   eight-sided stacks as the flight survey. The top of each stack is
   a cut edge, with a few layers of the next page showing through. */
function crewSoundStack(S,f,b,high){
 const solid=f.solids[b.id];
 const {x,y,z,r,voice}=b;
 const [foot,rock,ridge,shelf,top]=[
    [0x27304a,0x714953,0xc27651,0xe9b666,0xbd8644],
    [0x172548,0x274064,0x447296,0x9ac9d4,0x6287ae],
    [0x254157,0x335457,0x7c8061,0xfdd28b,0xa6a247]
 ][voice];
 const rim=solid.poly;
 // A different lean for every basalt stack. The ledges are cut
 // back from the surveyed rim and meet the cap at full height.
 S.reset().at(x,0,z);
 const n=rim.length,m=b.id;
 const lean=hash2(m,819)-.5;
 const vary=(i,j)=>hash2((i+n)%n+7*m,j);
 const low=voice===1?1:.844;
 const profile=[1,.983,.899,.861,.73,.77,.659,.784,.73];
 const level=[-3/y,.37/y,.187,.232,.47,.611,.847,.93,1];
 const bands=[foot,rock,ridge,rock,rock,ridge,rock,shelf,top];
 const cut=(i,j)=>{
    i=(i+n)%n;
    const top=j===8,u=level[j];
    const narrow=voice===1?1-.364*u:1-.289*Math.abs(lean)*u;
    const bend=j<2?0:narrow*(.024+.143*vary(i,212));
    const k=profile[j]*narrow-bend;
    const h=y*(u+(j<2||top?0:(.022+.05*Math.sin(u*3))*(vary(i,421)-.49)));
    return [rim[i][0]*k+Math.max(0,u)*lean*r*.184,h,rim[i][1]*k-Math.max(0,u)*lean*r*.132];
 };
 for(let i=0;i<n;i++){
    let a,c;
    for(let j=0;j<level.length;j++){
       const u=cut(i,j),v=cut(i+1,j);
       if(j){
          const tone=bands[j-1],shade=.723+.374*vary(i,271)+.122*vary(i,j);
          S.tri(a,c,v,crewPaint(tone,shade)).tri(a,v,u,crewPaint(tone,shade*.886));
       }
       a=u;c=v;
    }
    S.tri([0,y,0],a,c,crewPaint(top,.835+.176*vary(i,1112)));
    if(!high&&i%2)continue;
    for(let u=0;u<(high?3:1);u++){
       const seed=u*181,i0=vary(i,seed);
       const h=y*Math.min(.977,(.237+.741*i0)*low),w=(.093+.113*vary(i,seed+19))*r;
       const at=crewLerp3(cut(i,1),cut(i+1,1),u/3);
       const rx=at[0]*.871,rz=at[2]*.871;
       const angle=1.22*m+i+.47*u;
       const sx=rx-.86*w*Math.sin(angle),sz=rz+.86*w*Math.cos(angle);
       S.wash(.89+vary(i,seed+191)*.171).lathe([[-2,w,w,rx,rz],[.21*h,w*1.09,w*.95,rx,rz],
          [.76*h,w*.77,w*.74,sx,sz],[.942*h,w*.63,w*.59,sx,sz],[h,w*.44,w*.381,sx,sz]],
          5,(k,row)=>row===4?ridge:row===1?foot:k%3?rock:crewPaint(rock,1.326),angle,.23);
       S.wash(1);
    }
 }
 S.reset().at(x,0,z);
 if(high)crewSoundVillage(S,b);
 S.reset();
}
function crewSoundVillage(S,b){
 const {r,y,voice,id}=b;
 // Small objects give the pipes their scale. Scattered pine trees on
 // the west wind, glow reeds at night, maple saplings in the orchard.
 const dark=[0x244841,0x293559,0x693133][voice],pale=[0x83924a,0x7ce4ed,0xff9c18][voice];
 for(let j=0;j<17;j++){
    const t=j*2.39998+b.yaw,s=(voice===1?.357:.473)+.081*hash2(j+113,id);
    const u=Math.sin(t)*r*s,v=Math.cos(t)*r*s;
    const h=1.37+3.156*hash2(j*5,id);
    if(voice===1){
       const side=[u+Math.cos(t)*.541,y+h,v+Math.sin(t)*.71];
       S.gilt(.15).rod([u,y-.451,v],side,.433,.169,dark,5);
       S.gilt(1.513).jewel(...side,.249,.791,.249,pale,5,2);
    }else{
       S.stock('leaf').gilt(0).lathe([[y-.04,h*.433,h*.433,u,v],[y+h*.347,h*.307,h*.307,u,v],
          [y+h*.361,h*.384,h*.384,u,v],[y+h,0,0,u,v]],6,
          (k,l)=>l===1||k%3?dark:pale,t,.233);
    }
 }
 S.stock().gilt(0);
 if(voice===1)return;
 for(let i=0;i<4;i++){
    const t=i*Math.PI*.5+b.yaw;
    const x=Math.sin(t)*r*.36,z=Math.cos(t)*r*.36;
    const flag=voice?0xf6482b:0x389f9a;
    S.at(b.x+x,y-.21,b.z+z,t);
    if(i%2===0){
       S.stock('wall').box(0,1.421,0,3.567,3.116,4.279,0xffdda1);
       S.stock().gilt(1.523).box(0,1.37,0,3.66,.79,4.33,0xd78132);
       for(const side of [-1,1]){
          S.gilt(0).stock('tiles').quad([0,4.881,-2.77],[side*2.474,2.83,-2.77],
             [side*2.474,2.83,2.77],[0,4.881,2.77],flag);
          S.stock().tri([-1.92,2.788,side*2.167],[1.92,2.788,side*2.167],[0,4.881,side*2.167],0x833e34);
       }
    }else{
       S.stock().gilt(0).rod([0,0,0],[0,9.77,0],.223,.078,0x612d27,5);
       for(let k=0;k<5;k++){
          const pt=(i,d)=>[i*1.17,9.527-.186*i-d*(.9+.216*Math.cos(i)),.54*Math.sin(1.427*i)];
          S.stock('cloth').wash(1-.158*k).quad(pt(k,0),pt(k+1,0),pt(k+1,1),pt(k,1),k===1?crewFoil:flag);
       }
       S.wash(1);
    }
 }
}
// Day marks carry different stripes so pilots can tell the two
// entrances apart before the compass reads the name of the coast.
function crewSoundLantern(S,b){
 const {x,y,z,yaw}=b;
 const hue=[0xcc442e,0x3f62a5,0x109589][b.voice],shade=0x18314b,gold=0xffbc52;
 S.reset().at(x,y,z,yaw);
 S.stock('wall').lathe([[-1,7],[2.98,6.41],[3.76,5.06],[18.87,3.891],[21.64,4.16],[23.38,5.84]],12,
    (i,j)=>j===1?shade:j===2||j===5?hue:crewPaper);
 for(const [base,w] of [[4,5.13],[12,4.55],[20,4.24]]){
    S.stock().ring(12,w,base,w-.132,base+2.32,hue)
       .gilt(.6).ring(12,w+.03,base+2.06,w-.113,base+2.43,gold);
 }
 S.stock().gilt(0).lathe([[22.43,5.41],[23.35,6.28],[23.94,6.28],[24.18,3.14],[28.76,3.14],[29.31,4.46]],
    12,(i,j)=>j===2?gold:shade);
 S.gilt(3.06).ring(12,3.18,24.61,3.18,28.69,0xffd979);
 for(let i=0;i<12;i++){
    const t=i*TAU/12;
    const rad=(r,u)=>[r*Math.sin(t),u,r*Math.cos(t)];
    S.gilt(.316).rod(rad(3.23,24),rad(3.23,29),.149,.146,shade,4)
       .rod(rad(6.19,23.77),rad(6.19,25.33),.112,.112,shade,4);
    for(const h of [7.17,15.32]){
       S.gilt(1.711).rod(rad(h>8?4.37:4.97,h),rad(h>8?4.24:4.87,h+2.11),.376,.31,crewOld,6);
    }
 }
 S.gilt(.442).hoop([0,25.31,0],[0,1,0],6.181,.134,gold,24);
 S.gilt(0).stock('tiles').lathe([[28.74,4.827],[29.67,4.751],[30.77,3.12],[33.43,1.31],[34.86,.42]],12,
    (i,j)=>j===1?shade:i%3?hue:crewPaint(hue,.827));
 S.stock().gilt(1.79).jewel(0,34.925,0,.77,.81,.77,gold)
    .rod([0,34,0],[0,39,0],.218,.112,gold,6);
 S.gilt(.06).stock('cloth');
 for(let k=0;k<4;k++){
    const tail=t=>[t*5.96,38.68-.313*t,.412*Math.sin(t*4)];
    const hem=t=>[t*5.96,36.78+.77*t,.412*Math.sin(t*4)];
    S.wash(1-k*.169).quad(hem(k/4),tail(k/4),tail((k+1)/4),hem((k+1)/4),k===2?crewPaper:hue);
 }
 S.reset();
}
function crewSoundReeds(S,b,high){
 const {x,y,z,yaw}=b;
 S.reset().at(x,y,z,yaw);
 for(let i=-2;i<=2;i++){
    const u=i*3.36,w=-.583*Math.abs(i),h=12+(2-Math.abs(i))*3.752+1.32*Math.sin(i+b.id);
    const r=i?1.433:1.62;
    S.gilt(.523).lathe([[-.3,r+.218,r+.218,u,w],[1.66,r+.245,r+.245,u,w],[2.41,r,r,u,w],
        [h-2,r,r,u,w],[h-1,1.11*r,1.11*r,u,w],[h,1.13*r,1.13*r,u,w]],
       high?10:6,(k,j)=>j===4?crewPaper:j===3?k%3?0xd65134:0x802f39:0x693041);
    S.gilt(.957).lathe([[h-1.132,1.19*r,1.19*r,u,w],[h-.61,1.199*r,1.199*r,u,w]],
       high?10:6,crewGold);
    S.gilt(.08).lathe([[h+.05,.94*r,.94*r,u,w],[h+.08,.94*r,.94*r,u,w]],high?10:6,crewEdge);
    S.gilt(1.57).jewel(u,h-4,w+r,.284,.734,.223,crewGold,6,3);
 }
 S.reset();
}
function crewSoundTree(S,b,high){
 const {x,y,z,yaw}=b;
 S.reset().at(x,y,z,yaw);
 for(let j=0;j<(high?12:6);j++){
    const t=j*2.399918,R=4.2+hash2(j,b.id)*5.3;
    const root=[0,2+.29*j,0],fork=[R*.315*Math.cos(t),10+1.21*Math.cos(t),Math.sin(t)*R*.6];
    const u=Math.cos(t)*R,w=Math.sin(t)*R,h=14.1+5.43*hash2(j+155,b.id);
    S.gilt(0).stock('wood').wash(.931).line([root,fork,[u,h,w]],[1.293,.733,.244],0x643a32,5);
    const shade=[0xde3619,0xe75512,0xee8b21,0xffbc1d][(j+b.id)%4];
    const r=4.511+1.67*hash2(131+j,b.id);
    S.gilt(.041).stock('leaf').wash(.928).lathe([[h-4.2,r*.41,r*.683,u,w],[h-.87,r,r*.813,u,w],
       [h+1.927,r*.711,r*.713,u+.8,w],[h+3.84,r*.272,r*.193,u+.43,w]],
    high?8:6,(k,n)=>n===1?crewPaint(shade,.678):n===3?crewPaint(shade,1.262):shade,t,.162);
    if(high){
       for(let k=0;k<13;k++){
          const m=t+k*2.39;
          const p=R*.268+1.367+2*hash2(j,k+17);
          const xx=u+p*Math.sin(m),zz=w+p*Math.cos(m),yy=h+.341+3.17*hash2(k+71,j);
          const hue=k%4===0?0xf8cd41:k%3?shade:0xfce293;
          S.tri([xx,yy,zz],[xx+.61,yy+.154,zz+1.081],[xx+1,yy+.471,zz],hue)
             .tri([xx,yy,zz],[xx-.113,yy-1,zz+.67],[xx+.61,yy+.154,zz+1.081],hue);
       }
       const twig=[u,h-7.24,w];
       S.stock().gilt(.819).rod(twig,[u,h-2.78,w],.046,.037,crewGold,4)
          .gilt(2.314).jewel(u,h-7.631,w,.371,.834,.371,crewFoil,6,3);
    }
 }
 S.stock('wood').gilt(.07).rod([0,-1,0],[0,11.51,0],2.56,.81,0x533334,8);
 S.reset();
}
