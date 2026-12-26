/* The awning has a walkable incline. Only the flounce is free to
   move. Wares sit on the counter and are cut from the street sheet. */
const CREW_BAZAAR={
 bread:[0xb53223,0xffd593,0xe98e33],fruit:[0x286b5c,0xffe3a2,0xe87322],
 flowers:[0xa22e50,0xffdeb3,0xd54b69],books:[0x4e3375,0xffdba3,0x247880],
 maps:[0x23526f,0xffcc77,0xb94227],iron:[0x74272d,0xecb164,0x497b86],
 kites:[0x18878a,0xfff293,0xd4372b],fish:[0x29456c,0x97d7c5,0x28a698]
};
function crewStallMesh(S,stall,close){
 const p=stall,P=CREW_BAZAAR[p.type],pal=CREW_PAINTS[p.town];
 const x=p.w*.5,post=pal[1],beam=crewBronze;
 S.at(p.x,p.y,p.z,p.yaw);
 const n=p.w>4?9:7;
 if(!close){
    S.stock('wood');
    S.box(0,.482,2.216,p.w-.58,.954,1.106,beam);
    S.box(0,.955,2.216,p.w-.394,.169,1.212,crewOld,crewBronze);
    S.stock().box(0,.517,2.776,p.w-.773,.541,.08,P[0]);
    for(const side of [-1,1]){
       S.box(0,.52+.34*side,2.806,p.w-.48,.113,.137,post);
       S.box((x-.34)*side,.469,2.744,.177,.965,.199,post);
       S.box((x-.368)*side,2.174,2.396,.107,2.625,.131,beam);
    }
    S.box(0,3.276,3.039,p.w+.224,.162,.144,post);
    for(let i=0;i<n;i++){
       const a=i/n*p.w-x,b=(i+1)/n*p.w-x;
       const stripe=i%2?P[1]:P[0];
       S.quad([a,4.11,.014],[b,4.11,.014],[b,3.328,3.162],[a,3.328,3.162],stripe);
       S.stock().wash();
       S.quad([a,3.335,3.169],[b,3.335,3.169],[b,3.071,3.186],[a,3.071,3.186],stripe);
       S.stock('cloth').wash(.947).tri([a,3.122,3.209],[b,3.122,3.209],[(a+b)*.5,2.839,3.223],stripe);
       S.stock().wash();
    }
 }else{
    for(const side of [-1,1]){
       S.rod([side*(x-.366),2.732,2.4],[side*(x-.366),3.371,2.991],.066,.064,beam,5);
       S.jewel(side*(x+.127),3.276,3.039,.156,.121,.121,crewGold,6,4);
       S.box(side*(x-.369),2.778,2.398,.171,.137,.166,crewOld,crewGold);
       const a=side*(x-.346);
       S.box(a,1.27,2.406,.171,.421,.217,post,crewGold);
       S.rod([a,3.259,2.92],[a,2.813,2.92],.016,.017,crewGold,4);
       S.stock('glass').gilt(2.566).jewel(a,2.634,2.921,.129,.24,.139,0xffc455,7,4);
       S.stock().gilt(0).box(a,2.428,2.918,.244,.136,.23,post);
    }
    S.badge(0,.509,2.839,.423,.246,.043,crewGold,P[2]);
    S.badge(0,.509,2.899,.261,.149,.027,P[2],P[0]);
    crewShopTray(S,stall,P);
 }
 S.reset();
}
function crewShopTray(S,p,P){
 const half=p.w*.5-.467;
 const bins=p.w>4&&!['kites','flowers','iron'].includes(p.type)?3:2;
 const w=half*2/bins;
 const count=({fruit:6,bread:3,flowers:7,books:4,kites:1,iron:1,fish:3,maps:4})[p.type];
 const vivid=[0xff5050,0xe18122,0x99b94b,0x853e68,0xf99fbc,0xffae1c];
 for(let i=0;i<bins;i++){
    const x=(i+.5)*w-half,z=2.243;
    const ink=vivid[(p.id+i)%vivid.length];
    S.box(x,1.129,z,w-.042,.177,.867,0x864528,crewOld);
    for(const d of [-1,1]){
       S.box(x,1.204,z+d*.398,w-.023,.12,.084,crewBronze);
       S.box(x+d*(w-.118)*.5,1.195,z,.071,.16,.827,crewOld);
    }
    for(let j=0;j<count;j++){
       const swing=Math.cos(j*1.611+p.id);
       const u=x+((j%3)-1)*w*.273;
       const v=z+(j<3?.178:-.141);
       const h=1.239;
       const strip=j%2?P[0]:P[2];
       if(p.type==='fruit'){
          S.jewel(u,h+.091,v,.14,.144,.157,ink,6,3);
          S.tri([u,h+.226,v],[u+.121,h+.34,v],[u+.136,h+.25,v+.053],0x417853);
       }else if(p.type==='bread'){
          S.jewel(u,h+.106,z,.157,.143,.355,i===0?0xeea347:i===1?0xad4f1c:0xf0bb70,7,4);
          for(const d of [-1,0,1]){
             S.tri([u-.107,h+.157,z+.143*d-.019],[u+.107,h+.162,z+.143*d+.037],
                [u+.044,h+.261,z+.143*d-.022],crewSalt);
          }
       }else if(p.type==='flowers'){
          const b=x+(j/count-.5)*w*.784;
          const y=1.448+.182*swing+j*.064;
          S.rod([x,h,z],[b,y,v],.017,.027,0x367252,4,false);
          S.jewel(b,y,v,.154,.149,.141,j%2?ink:0xf9a478,5,3);
          S.jewel(b,y+.05,v+.112,.084,.086,.069,crewGold,4,2);
       }else if(p.type==='books'){
          const y=h+j*.131;
          S.box(x+swing*.056,y+.061,z,.531,.087,.461,crewPaper);
          S.box(x+swing*.056,y+.124,z,.573,.038,.512,strip);
          S.box(x+swing*.056,y+.069,z+.249,.564,.097,.031,strip);
          S.box(x+swing*.056,y+.06,z+.277,.248,.022,.016,crewFoil);
       }else if(p.type==='kites'){
          S.rod([x,h,z],[x,2.347,z-.099],.024,.018,crewBronze,5);
          for(const side of [-1,1]){
             S.tri([x,1.358,z+.07],[x+side*.43,2.049,z],[x,2.451,z-.036],side>0?P[2]:P[0]);
             S.tri([x,1.712,z+.071],[x+side*.424,2.048,z+.029],[x,2.139,z+.019],crewSalt);
          }
       }else if(p.type==='iron'){
          S.rod([x-.146,h,z],[x+.154,1.931,z-.061],.048,.051,crewBronze,6);
          S.box(x+.154,1.881,z-.061,.569,.226,.264,0x2a425d,0xa9bcca);
          for(const side of [-1,1])S.box(x+.154+.259*side,1.884,z-.061,.061,.26,.282,crewGold);
       }else if(p.type==='fish'){
          S.jewel(u,h+.111,z+.053,.136,.148,.278,i===0?0x619ca4:i===1?0xff8e6c:0xbdd0d7,6,4);
          S.tri([u-.112,h+.166,z-.33],[u,h+.121,z-.151],[u+.124,h+.181,z-.319],0x467181);
          S.jewel(u-.018,h+.197,z+.226,.033,.03,.04,crewMidnight,4,2);
       }else{
          const b=x+(j/(count-1)-.5)*w*.652;
          S.rod([b,h,z+.15],[b,1.799+swing*.19,z-.037],.083,.076,crewPaper,7);
          S.rod([b,1.367,z+.113],[b,1.434,z+.091],.092,.091,strip,7);
       }
    }
 }
}
