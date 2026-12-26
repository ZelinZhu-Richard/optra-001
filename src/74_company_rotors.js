/* Windward mills. Each sail has a wooden spine and a bias-cut cloth
   whose trailing edge is twisted off the wheel plane. The gold side
   marks the direction in which the leading edge is passing. */
function crewRotorCap(S,p,pal){
 const [plaster,frame,roof,band,,flag]=pal;
 const w=p.width,h=p.h;
 S.at(p.x,p.y,p.z,p.windYaw);
 S.lathe([[0,w,w,0,0,frame],[.46,w*1.18,w*1.18,0,0,plaster],[h*.56,w*.974,w*.974,0,0,band],
    [h*.61,w*1.224,w*1.224,0,0,crewFoil],[h*.641,w*1.228,w*1.228,0,0,roof],
    [h*.763,w*.908,w*.908,0,0,band],[h,.247,.247]],12,band,.262);
 S.rod([0,h*.718,0],[0,h*.718,p.rotor+.09],.831,.502,frame,8);
 S.rod([0,h*.718,p.rotor-1.147],[0,h*.718,p.rotor-.786],.973,1.113,crewGold,12);
 for(const d of [-1,1]){
    S.rod([d*w*.673,.513,0],[0,h*.712,p.rotor-.972],.219,.138,crewOld,6);
    const fin=[0,h+2.71,0];
    S.rod([0,h-.16,0],fin,.118,.046,crewGold,6);
    S.stock('cloth').wash(.633);
    S.tri([0,h+.789,0],[0,h+2.42,0],[2.981*d,h+1.337,-4.334],flag);
    S.wash().stock();
 }
 S.at(p.x,p.y,p.z);
}
function crewRotorWing(S,p){
 const [plaster,frame,roof,band,stone,flag]=CREW_PAINTS[p.town];
 const R=7.58+p.r*1.187,count=p.r>5?6:4;
 for(let i=0;i<count;i++){
    const t=TAU*i/count;
    S.at(0,0,0,0,0,t);
    S.rod([0,.272,0],[.019,R,0],.261,.104,frame,6);
    S.rod([0,.478,.187],[0,R,.103],.104,.066,crewOld,4);
    const pt=(u,v)=>{
       const width=R*(.046+u*.232)*v;
       return [width,u*R+v*(.226-u*.11),v*width*.148-.581*v*(1-u)+Math.sin(v*Math.PI)*.411];
    };
    for(let j=0;j<9;j++){
       const a=.28+.08*j,b=a+.08;
       const paint=j===0?band:j===7?crewGold:j===8?roof:j===2||j===4?crewSalt:crewShine;
       const edge=pt(a,1);
       S.rod(pt(a,0),edge,.084,.044,crewBronze,4);
       for(let n=0;n<3;n++){
          const l=n/3,u=(n+1)/3;
          S.stock('cloth').wash(1);
          S.quad(pt(a,l),pt(b,l),pt(b,u),pt(a,u),n===2&&j>0&&j<7?flag:paint);
          S.wash().stock();
       }
    }
    S.rod(pt(1,0),pt(1,1),.087,.054,crewGold,5);
    S.gilt(1.67).jewel(.001,R,.014,.224,.287,.234,crewFoil,5,3).gilt(0);
 }
 S.reset().rod([0,0,-.396],[0,0,.652],1.428,1.391,band,12);
 S.rod([0,0,.64],[0,0,.961],1.18,1.01,crewGold,12);
 S.gilt(1.98).jewel(0,0,.978,.713,.719,.421,flag,12,5);
 S.reset();
}
function crewFans(v){
 v.turbines=[];
 for(const p of v.field.towers)if(p.type==='wind'){
    const S=new CrewMason();
    crewRotorWing(S,p);
    const g=crewTownMesh(v,S,'Kite reel');
    const angle=p.windYaw;
    g.position.set(p.x+p.rotor*Math.sin(angle),p.y+.718*p.h,p.z+p.rotor*Math.cos(angle));
    g.rotation.order='YXZ';g.rotation.y=angle;
    v.turbines.push({p,g});
 }
}
function crewTurnFans(v,q){
 for(const {p,g} of v.turbines){
    const t=q.clock*CREW_DT,d=crewGap(p,crewLead(q));
    g.visible=d<(v.level===0?304:532);
    g.castShadow=v.level>0&&d<94;
    g.rotation.z=t*(.802-.072*p.r)+.221*Math.sin(.57*t+p.id)+p.id*1.771;
 }
}
function crewDockBoom(S,p,pal){
 const [plaster,beam,roof,band,stone,flag]=pal;
 const w=p.width,h=p.h,dir=p.x>0?1:-1;
 const angle=(p.id*15.1283)%.76;
 S.at(p.x,p.y,p.z,angle);
 S.stock('wood').lathe([[0,w,w,0,0,beam],[.739,w,w,0,0,plaster],[h*.417,w*.926,w*.926,0,0,band],
    [h*.501,w*1.224,w*1.224,0,0,roof],[h*.536,w*.908,w*.908,0,0,beam],[h,.391,.391]],8,band,.392).stock();
 const extent=dir*(p.r*1.764+6.19);
 const rear=-dir*4.87;
 const pt=(t,k,z=0)=>[lerp(rear,extent,t),h*.67+t*5.742+k,z];
 for(const d of [-1,1]){
    S.rod(pt(0,0,d*.531),pt(1,0,d*.531),.162,.121,beam,6);
    S.rod(pt(0,1.071,d*.531),pt(1,1.071,d*.531),.183,.119,crewOld,6);
    for(let i=0;i<12;i++)S.rod(pt(i/12,(i%2)*1.071,d*.531),
       pt((i+1)/12,((i+1)%2)*1.071,d*.531),.077,.072,stone,4);
    S.rod(pt(0,0,d*.361),[0,1.307,d*.681],.117,.156,crewBronze,4);
    S.rod(pt(.744,0,d*.361),[0,1.307,d*.681],.172,.218,crewBronze,4);
    S.rod(pt(.997,1.138,d*.232),[extent,2.691,d*.214],.062,.07,beam,4);
 }
 S.box(rear,h*.604,0,1.65,2.437,1.729,beam,crewOld);
 S.box(rear,h*.551,0,1.81,.614,1.85,crewGold);
 S.hoop([extent,2.413,0],[0,0,1],.583,.113,crewGold,11,5,-1.63,3.119);
 S.rod([extent,2.816,0],[extent,3.648,0],.352,.543,crewOld,6);
 S.stock('cloth').wash(.681);
 S.tri(pt(.577,.021),pt(.807,.019),[extent*.627,h*.523,.172],flag);
 S.stock().wash().at(p.x,p.y,p.z);
}
