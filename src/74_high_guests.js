function supperLine(h=trip.high){
 return supperRead(h)?.[0]||'';
}
function supperCat(){
 const t=CALM?0:clock,speak=supperLine()==='Oriel';
 const [x,z,yaw]=supperChairs[1],a=supperPoint(x,z,1.109);
 return {...a,ground:a.y-.134,yaw:-Math.PI*.5+yaw,air:0,run:0,t,phase:t,scale:1.367,
    joy:speak?.93:.617,trill:speak&&!CALM?.91*moraFlourish(trip.high.age/73):0,look:speak?-.099:.313,crouch:.12};
}
function supperTalk(q,h){
 const {head,eyes,torso,arms,bird}=q;
 const speaking=supperLine(h)===(bird?'Keel':'Pomme');
 const t=(CALM?0:clock)+(bird?.212:2.317);
 const talk=speaking?1:0,u=h?.age||0;
 const v=CALM?0:talk*moraFlourish(u/152);
 const nod=.042*Math.cos(1.817*t)+v*.141*Math.sin(t*7.266);
 const blink=ss(.126,.014,Math.abs(t%3.73-.54));
 eyes.forEach(m=>m.scale.y=1-.93*blink);
 head.rotation.set(.071+nod,.541*(bird?1:-1)+.17*Math.sin(t*1.43),.023+.136*nod);
 torso.rotation.set(.127+.022*Math.cos(t*2.315),talk*.217*(bird?1:-1),.037*Math.sin(2.1*t));
 for(let i=0;i<2;i++){
    const d=i*2-1;
    arms[i].rotation.set(-.346-.062*Math.sin(t+d)-v*(i===+bird?.743:.162),0,d*(.031+.394*v));
 }
}
function supperMora(m){
 const [x,z]=supperChairs[3],t=CALM?0:clock,talk=supperLine()==='Mora';
 const q=supperPoint(x,z,2.079+.132*Math.cos(2.971*t));
 m.actor.visible=true;
 m.actor.position.set(q.x,q.y,q.z);m.actor.scale.setScalar(.137);
 m.actor.rotation.set(0,-Math.PI/2-.329,0);
 const {head,root,legs,tail,heart}=m.body;
 root.rotation.set(.029,.087*Math.cos(1.114*t),.084*Math.cos(1.729*t));
 head.root.rotation.set(talk?-.161:0,-.172,.038);
 head.eyes.forEach(eye=>eye.scale.y=1-.941*ss(.136,0,Math.abs(t%4.71-.561)));
 head.antennae.forEach((a,j)=>a.rotation.set(.137*Math.sin(3*t+j),0,(j*2-1)*.098));
 legs.forEach(({hip,foot,k})=>{hip.rotation.x=.117*Math.sin(k+t*3.11);foot.rotation.x=-.493;});
 tail.forEach((seg,i)=>seg.rotation.set(.111*Math.cos(2.14*t-i*.382),0,.017));
 heart.scale.setScalar(1);
 for(const w of m.wings)moraWingBeat(w,t*(talk?5.037:3.022),.963,0,0,CALM);
 m.mat.userData.u.uFx.value.set(0,0,.024,t*.041);
}
