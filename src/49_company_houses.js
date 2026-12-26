/* Each row gives the door's address relative to the bell district,
   then width, depth, eave, rotation in quarter turns, and roof.
   A terrace counts as ordinary streetscape. The two tiles of a
   pitched roof meet exactly, so both can be followed to the ridge. */
const CREW_HOUSES=[
 [[-17,8,11,9,9,1,1],[16,7,10,10,7,-1,0],[-12,-12,7,8,5,1,2],[15,-11,7,8,9,-1,1]],
 [[-17,21,9,11,7,1,1],[17,20,10,12,6,-1,2],[18,-20,11,9,9,-1,1],[-18,-19,10,10,6,1,0],
  [-26,-6,5,7,5,1,0],[26,7,6,7,5,-1,2]],
 [[-19,23,14,9,8,1,2],[20,25,11,10,7,2,1],[-24,-15,14,9,12,1,0],
  [24,-19,11,13,8,-1,1],[11,-29,9,7,6,0,0],[-18,9,7,10,5,1,1]],
 [[-23,21,10,11,6,1,1],[18,25,14,11,11,2,1],[-24,-20,10,13,12,1,1],
  [22,-24,12,10,5,-1,0],[13,-11,6,8,5,-1,1],[30,12,6,8,7,-1,0]],
 [[-18,22,11,11,9,1,1],[20,19,13,8,11,-1,0],[17,-23,11,11,8,0,1],
  [-22,-18,11,12,12,1,2],[-11,-29,8,6,6,0,0],[22,-8,6,7,6,-1,2]],
 [[-22,24,12,10,8,1,0],[17,26,15,9,6,2,1],[-21,-21,10,14,13,1,2],
  [24,-23,13,10,10,-1,1],[25,9,15,8,7,-1,0],[-11,-31,8,6,7,0,0]],
 [[-19,21,10,10,9,2,1],[17,23,10,9,7,2,2],[-21,-18,12,9,8,0,0],
  [19,-20,12,10,8,0,1],[-26,9,7,6,5,1,0],[26,-4,6,7,5,-1,0]],
 [[-31,23,12,12,12,1,1],[31,23,12,12,12,-1,1],[-35.4,-16,11.7,11,17,1,0],[35.4,-16,11.7,11,17,-1,0]]
];
function crewHouseAt(f,x,y,z,w,d,h,turn,form,palette=0){
 const yaw=-turn*Math.PI*.5;
 const roof={x,y:y+h,z,w,d,base:y,yaw,form,town:f.zone,id:f.houses.length,palette};
 const block=crewBlock(f,x,y+h,z,w,d,{kind:'house',base:y-.14,yaw,palette,extra:roof});
 roof.slab=block.id;f.houses.push(roof);
 if(form===0)return roof;
 const height=.228*d*(form===1?1.31:.691);
 const span=d*.5+.574;
 for(const sign of [-1,1]){
    const cx=x-Math.sin(yaw)*sign*span*.5,cz=z+Math.cos(yaw)*sign*span*.5;
    const row=crewBlock(f,cx,y+h+height*.5+.094,cz,w+1.09,span,
       {slopeZ:-height/span*sign,base:y+h-.324,yaw,kind:form===1?'tiles':'awning',palette,extra:roof});
    row.side=sign;
 }
 roof.tip=height+.094;
 return roof;
}
function crewSoarPost(f,x,y,z,type,extra={}){
 const p={id:f.beams.length,town:f.zone,x,y,z,type,...extra};
 f.beams.push(p);
 return p;
}
function crewTowerAt(f,x,y,z,r,height,type,style=0){
 const crown=crewDisk(f,x,y+height,z,r,{kind:'tower',base:y,sides:type==='stack'?10:12,
    tag:type,palette:style});
 const cap=crewDisk(f,x,y+height+.314,z,r+1.226,{deep:.957,kind:'crown',sides:12,palette:style});
 const h={wind:6.371,clock:6.4,stack:4,press:7.54,pagoda:5.4,crane:7.35}[type]||3.07;
 const width=type==='press'?r*.738:type==='crane'?r*.458:type==='wind'?r*.436:r*.563;
 const p={x,y:cap.y,z,r,id:f.towers.length,top:cap.id,body:crown.id,type,town:f.zone,h,width,style};
 f.towers.push(p);
 const top=p.y+h;
 const guard=(y0,y1,R)=>crewDisk(f,x,y1,z,R,{base:y0,kind:'drum',sides:12});
 p.mast=guard(cap.y,cap.y+h*.586,width).id;
 guard(cap.y+h*.586,top,width*(type==='stack'?.957:type==='crane'?.651:.578));
 if(type==='wind'){
    p.windYaw=.318+.223*Math.sin(p.id*4.34);p.rotor=r+2.831;
 }
 const over=width+(type==='pagoda'?1.84:type==='clock'?1.179:1.033);
 const narrow=type==='wind'||type==='crane'||type==='stack';
 const at=Math.min(r+.637,Math.max(r*.791,narrow?width+.807:over+.296));
 crewSoarPost(f,x,cap.y+.214,z+at,'mast');
 return p;
}
function crewTownHouses(f){
 for(const [n,rows] of CREW_HOUSES.entries()){
    f.zone=n;
    const t=CREW_QUARTERS[n];
    for(const [i,[u,v,w,d,h,yaw,form]] of rows.entries()){
       const roof=crewHouseAt(f,t.x+u,t.y,t.z+v,w,d,h,yaw,form,i%4);
       if(i%2===1)crewSoarPost(f,roof.x,roof.y+(roof.tip||0)+.193,roof.z,'roof');
    }
    const [u,v]=n===0?[9.1,-18]:n===7?[-18,-9]:n===1?[-8,9]:[10.6,9.9];
    crewChimney(f,t.x+u,t.z+v,t.y+(n===7?41:31),3.87,'vent',t.y);
    // Neighbouring tiles have different roof pitches. Give the highest
    // address an approach that does not require a special character.
    const pt=n===7?[-22,4.27]:n===0?[-19,-1.69]:n===6?[27,16]:[-8,-19];
    crewChimney(f,t.x+pt[0],t.z+pt[1],t.y+26.13,4.02,'vent',t.y);
 }
}
function crewTownSpire(f,n,u,v,r,h,type,style=0){
 f.zone=n;
 const {x,y,z}=crewTownPt(n,u,v);
 return crewTowerAt(f,x,y-.12,z,r,h,type,style);
}
function crewTownMonuments(f){
 crewTownSpire(f,0,-12.5,17.3,3.35,18.37,'clock');
 crewTownSpire(f,0,12.5,17.3,3.35,16.67,'lookout');
 crewTownSpire(f,1,-9.83,-23.52,3.06,16.47,'clock',1);
 crewTownSpire(f,1,26.41,-6.17,3.04,13.61,'bell',1);
 crewTownSpire(f,2,-14.6,-22.84,4.71,19.78,'stack');
 crewTownSpire(f,2,-26.24,-27.5,3.38,16.78,'stack',1);
 crewTownSpire(f,2,27.8,11.9,3.33,11.61,'bell');
 crewTownSpire(f,3,21.53,12.25,4.38,22.22,'pagoda');
 crewTownSpire(f,3,-14.24,-30.9,3.05,10.95,'pagoda',1);
 crewTownSpire(f,4,-25.9,9.61,5.67,25.41,'wind');
 crewTownSpire(f,4,29.7,-18.93,3.811,18.6,'wind',1);
 crewTownSpire(f,5,15.4,-12.6,5.26,20.41,'crane');
 crewTownSpire(f,5,-22.77,10.3,4.07,18.35,'bell');
 crewTownSpire(f,6,-11.36,-26.66,3.66,24.34,'clock',1);
 crewTownSpire(f,6,10.35,-26.27,3.78,28.12,'clock');
 crewTownSpire(f,7,-35.71,-1.31,5.88,34.22,'press');
 crewTownSpire(f,7,35.71,-1.31,5.88,34.22,'press');
}
