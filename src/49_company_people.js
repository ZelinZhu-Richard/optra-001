/* Eight people tend the bells. The speaker's world position is shared
   between street contact, the eyeline for conversation and the pose. */
const CREW_PEOPLE=[
 ['Captain Moss','sailor',3,1.074,1.13,0x154469,0xc43522,0xffeedb,0x625448,0xb4bccb],
 ['Nell','seller',1,.969,1.083,0xc07123,0x2b5d50,0xfce7a9,0x44233a,0x832946],
 ['Aunt Coral','baker',0,.976,1.22,0xab3030,0xdf7133,0xffebcb,0x923924,0xd47749],
 ['Headmistress Yen','tutor',2,1.097,.984,0x402250,0x226791,0xc0e1dc,0x222239,0x8981ac],
 ['Pip','child',1,.756,.916,0x19776c,0xd53427,0xffc958,0x3a1f20,0x873b25],
 ['Pilot Lio','pilot',2,1.017,.962,0x17415b,0xc25819,0xffe49b,0x28101d,0x854224],
 ['Mr. Mallard','clerk',3,1.01,.971,0x4e5458,0x143947,0xd7d9c2,0x5c2623,0xffe29e],
 ['Kestrel','smith',0,1.097,1.179,0x722936,0x532626,0xecc372,0x322237,0x63516f]
];
function crewBystander(stop){
 const [name,trade,face,scale,width,coat,sash,linen,hair,light]=CREW_PEOPLE[stop.id];
 const pt=CREW_QUARTERS[stop.id],yaw=crewYaw(stop,pt);
 return {name,trade,face,scale,width,coat,sash,linen,hair,light,yaw,
    town:stop.id,x:stop.x,z:stop.z,y:stop.y+.222,height:1.75*scale,r:.291*scale};
}
function crewTendBells(f){
 f.keepers=f.stops.map(crewBystander);
}
function crewBellSpace(q,a,stop){
 if(!q.field.keepers||a.climb||a.travel||!a.ground)return;
 const h=q.field.keepers[stop.id],d=crewGap(h,a),range=h.r+a.r+.029;
 if(d>=range)return;
 const x=d?(a.x-h.x)/d:-Math.sin(h.yaw),z=d?(a.z-h.z)/d:-Math.cos(h.yaw);
 crewDisplace(q,a,(range-d)*x,(range-d)*z);
}
