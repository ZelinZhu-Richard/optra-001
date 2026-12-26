function crewDialClock(S,x,y,z,r,palette,detail){
 const [plaster,frame,roof,band,stone,flag]=palette;
 const face=z+.31;
 if(!detail){
    S.rod([x,y,z-.13],[x,y,z+.17],r*1.006,r*1.057,frame,24);
    S.rod([x,y,z+.16],[x,y,face],r*.958,r*.901,stone,24);
    S.rod([x,y,face-.03],[x,y,face+.073],r*.797,r*.778,frame,24);
    return;
 }
 for(let i=0;i<24;i++){
    const a=i*TAU/24,c=Math.cos(a)*r,s=Math.sin(a)*r;
    S.gilt(i%2?1.01:1.616).rod([x+c*(i%2?.656:.561),y+s*(i%2?.656:.561),face+.127],
       [x+c*.747,y+s*.747,face+.128],r*.017,r*.026,crewSalt,4);
 }
 S.gilt(1.714).rod([x,y,face+.159],[x-r*.37,y+r*.266,face+.162],r*.051,r*.036,crewOld,6);
 S.rod([x,y,face+.182],[x+r*.411,y+r*.511,face+.19],r*.046,r*.021,crewGold,6);
 S.gilt(1.417).jewel(x,y,face+.207,r*.111,r*.11,r*.074,flag,8,4).gilt(0);
}
function crewSteeple(S,p,f,near){
 const s=f.solids[p.body],r=p.r,h=s.y-s.base;
 const pal=CREW_PAINTS[p.town],[plaster,beam,roof,band,stone,flag]=pal;
 const mast=p.type==='stack',pointed=p.type==='pagoda',watch=p.type==='press',clock=p.type==='clock';
 const levels=Math.max(1,Math.floor(h/(mast?7.2:5.22)));
 const shape=p.type==='stack'?10:12;
 const apron=TAU/shape;
 for(let i=0;i<levels;i++){
    const k=i*h/levels,H=h/levels;
    S.at(p.x,s.base+k,p.z);
    if(!near){
       const d=pointed?r*.382:r*.061;
       S.lathe([[0,r+.014,r+.014,0,0,beam],[.281,r+.211,r+.211,0,0,stone],
          [.514,r+.236,r+.236,0,0,roof],[.621,r+d,r+d,0,0,band],[1.062,r+.044,r+.044]],
          shape,roof,Math.PI/shape,0,false);
       if(mast)S.lathe([[H*.34,r+.09],[H*.67,r+.127]],shape,roof,Math.PI/shape,0,false);
    }
    if(mast)continue;
    for(let j=0;j<shape;j++){
       const a=j*apron,x=p.x+Math.sin(a)*r*Math.cos(apron*.5),z=p.z+Math.cos(a)*r*Math.cos(apron*.5);
       const wide=r*Math.sin(apron*.5);
       S.at(x,s.base+k,z,a);
       if(!near){
          S.box(-wide,H*.55,.042,.147,H*.867,.258,band);
          const hue=clock&&i===levels-1?beam:roof;
          S.box(0,H-.179,.131,wide*2.16,.311,.247,hue,stone);
       }
       if(clock&&i===levels-1&&j%3===0){
          crewDialClock(S,0,H*.522,.148,Math.min(2.144,r*.582),pal,near);
          continue;
       }
       if(clock&&i===levels-1)continue;
       if(watch&&i%2===0&&!near)S.box(0,H*.537,.186,wide*1.65,H*.71,.422,beam);
       const height=H*.47;
       crewShopWindow(S,0,H*.323,Math.min(1.29,wide*.84),height,pal,(i+j)%4!==0,i+j,near);
    }
 }
 S.at(p.x,p.y,p.z);
 if(!near){
    const y=p.h,r0=p.width;
    const side=mast?.18:pointed?1.37:clock?.878:.617;
    if(p.type==='wind'){
       crewRotorCap(S,p,pal);
    }else if(p.type==='crane'){
       crewDockBoom(S,p,pal);
    }else{
       S.lathe([[0,r0,r0,0,0,beam],[.551,r0,r0,0,0,plaster],[y*.469,r0*.823,r0*.823,0,0,band],
          [y*.54,r0+side,r0+side,0,0,crewSalt],[y*.619,r0+side*1.341,r0+side*1.341,0,0,roof],
          [y*.836,r0*(mast?.882:.533),r0*(mast?.882:.533),0,0,band],
          [y,mast?r0:.234,mast?r0:.234]],shape,roof,Math.PI/shape,.014);
       if(!mast){
          S.rod([0,y-.21,0],[0,y+2.94,0],.163,.046,crewOld,6);
          S.stock('cloth').wash(.784);
          S.tri([0,y+.961,0],[0,y+2.84,0],[4.361,y+2.239,.867],flag);
          S.stock().wash();
          S.gilt(2).jewel(0,y+.416,0,.239,.461,.241,crewGold,6,4).gilt(0);
       }else{
          S.gilt(2.4).rod([0,y,0],[0,y+.047,0],r0*.86,r0*.85,0xff7211,12).gilt(0);
       }
    }
 }
 if(near){
    for(let i=0;i<shape;i+=2){
       const x=Math.sin(apron*i)*(r+.362),z=Math.cos(apron*i)*(r+.362);
       S.rod([x,0,z],[x,1.061,z],.087,.073,beam,5);
       S.rod([x,.573,z],[x,.757,z],.162,.216,crewOld,6);
       S.gilt(2.03).jewel(x,1.12,z,.174,.284,.175,flag,6,4).gilt(0);
    }
 }
 S.reset();
}
