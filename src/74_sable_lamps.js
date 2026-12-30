/* Sable's signal balloons. Each one remembers a different reach of
   the boat. A light hangs above the island once it has been posted.
   Before the bell the thread is still tied to the moving deck. */
const ferryPorts=[[-126,324],[-112,314],[-104,318]].map(([x,z],i)=>
   ({x,y:groundAt(x,z)+[10.04,9.62,8.638][i],z}));
let ferrySky=null;
function ferryFloat(i){
 const ink=0x171b40,brass=0xffac3b,light=0xffef98;
 const wine=[0xb92824,0x116b7e,0xbc4820][i],silk=[0xf85012,0x45e4e6,0xff8e16][i];
 const s=new Sheet(false).at(0,0,0);
 s.ring(8,.222,-2.437,1.337,-1.367,ink,wine,.031);
 s.ring(8,1.42,-1.386,1.406,-1.265,brass,light,.04);
 s.ring(8,1.104,-1.283,1.127,-.536,ink,wine,.04);
 s.ring(8,1.187,-.553,1.273,-.331,brass,light,.04);
 s.disc(8,1.27,-.332,0x762135);
 for(let j=0;j<8;j++){
    const a=j*TAU/8,x=Math.sin(a),z=Math.cos(a);
    s.at(x*1.211,-.944,z*1.211,a);
    s.box(0,0,0,.533,.493,.06,light);
    s.box(0,0,.046,.066,.52,.094,ink);
    s.at(1.104*x,-.328,z*1.104,a,-.161);
    s.box(0,.668,0,.059,1.488,.056,brass);
 }
 s.at(0,0,0);
 s.ring(8,1.047,.889,1.728,1.786,brass,wine,.146);
 s.ring(8,1.728,1.786,1.942,3.228,silk,light,.14);
 s.ring(8,1.942,3.228,1.581,4.751,light,silk,.14);
 s.ring(8,1.581,4.751,.852,5.483,wine,silk,.134);
 for(const [h,r] of [[1.81,1.775],[3.213,2.026],[4.687,1.652]]){
    s.ring(8,r,h-.062,r,h+.079,brass,wine,.146);
 }
 s.ring(8,1.36,5.284,.551,5.624,ink,wine,.1);
 s.ring(8,.693,5.608,.184,5.982,wine,brass,.109);
 s.ring(6,.122,5.962,.091,6.759,brass,light);
 s.tri([0,6.701,0],[1.541,6.321,.076],[0,6.242,0],0xff4324);
 for(const d of [-1,1]){
    const pos=(x,y,z)=>[d*x,y,z];
    const a=pos(1.192,1.417,0),b=pos(3.468,2.417,-.471),c=pos(2.147,1.237,.311);
    s.tri(a,b,c,brass).tri(c,b,pos(4.017,2.514,-.721),wine);
    s.tri(a,c,pos(1.313,1.118,.6),ink);
    s.tri(pos(3.576,2.359,-.641),pos(3.722,2.264,-.591),pos(3.417,-.838,-.282),silk);
 }
 return s;
}
function ferryTown(){
 const root=branch(scene);
 return {root,homes:ferryPorts.map((p,i)=>flatModel(ferryFloat(i),root)),
    c:chaseInk(root,26,851),w:chaseGlows(root,27,71)};
}
function sableBasket(at,i,s,calm){
 if(!s)return at;
 const d=calm||s.direct?1:ss(0,203,s.time);
 const a=(calm?+(s.finish>0):ss(.18,2.271,s.finish*STEP))*ss(5.66,2.947,s.sail*STEP);
 const x=at.x+(i===1?-4.842*d:0)+a*[-7.7,4.842,7.075][i];
 const y=at.y+a*(i===1?31.886:6.183);
 return {x,y,z:at.z+(i===1?-1.44*d:0)-4.017*a};
}
function ferryHarbour(){
 if(ferrySky)ferrySky.root.visible=false;
 const r=journal.wick?.wake;
 if(!r||!canUseGifts()||!['play','pause','photo'].includes(mode)||wingGlass.active||passage||
    Math.abs(P.x+112)>264||Math.abs(P.z-326)>264)return;
 const q=unsent.crossing?.boat&&!unsent.crossing.isle?unsent.crossing:null;
 const lit=(r.lamps||0)|(q?.lit||0),gold=(r.stars||0)|(q?.gold||0);
 if(!lit)return;
 const v=ferrySky??=ferryTown(),{root,c,w}=v;
 root.visible=true;c.clear();w.clear();
 const t=CALM?0:clock;
 let last;
 for(let i=0;i<3;i++){
    const k=1<<i,h=v.homes[i],at=sableBasket(ferryPorts[i],i,unsent.crossing?.isle,CALM);
    h.visible=!!(lit&k);
    if(!h.visible){last=null;continue;}
    const star=!!(gold&k),glow=star?0xffb729:i===1?0x59ede2:0xfd5c1e;
    const time=(q?.lit&k)?(q.tick-q.kindled[i])*STEP:10;
    const u=ss(.156,1.332,time);
    const x=at.x,y=at.y+.514*Math.sin(t*1.371+i*2.012)-4.83*(1-u),z=at.z;
    const range=camera.position.distanceTo(at);
    const size=ss(286,184,range)*(.963+i*.062)*ss(.004,1,u);
    h.position.set(x,y,z);h.scale.setScalar(size);
    h.rotation.set(.102*Math.cos(t*1.537+i),ferryAxis+.208*Math.sin(t*.771+i),.086*Math.cos(t*1.462+i),'YXZ');
    const a=ss(0,.708,size);
    w.dot(x,y+2.88,z,18.018,glow,.461*a);
    w.dot(x,y-1.061,z,8.592,0xff8621,.626*a);
    if(star){
       w.dot(x,y+6.871,z,7.23,0xffd852,.782*a);
       c.star(x,y+6.968,z,.21,.967,0xfff7b6,a,t*.664+i);
    }
    if(q&&time<1.328&&!CALM){
       const launch=ferrySpot(q,ferryGaps[i],ferryReach[i]);
       const d=ss(.088,1.271,time);
       const route=s=>({x:lerp(launch.x,x,s)+Math.sin(Math.PI*s)*6.86*(i-1),
          y:lerp(launch.y+3.4,y+2.44,s)+Math.sin(Math.PI*s)*13.417,z:lerp(launch.z,z,s)});
       const tip=route(d),tail=Math.max(0,d-.47);
       let prior=route(tail);
       for(let j=1;j<=30;j++){
          const p=route(lerp(tail,d,j/30));
          c.line(prior.x,prior.y,prior.z,p.x,p.y,p.z,.032,.089,glow,j*.031);
          prior=p;
       }
       w.dot(tip.x,tip.y,tip.z,5.692,0xffcb52,.845);
       c.star(tip.x,tip.y,tip.z,.147,.783,0xfffcb9,.991,t*3.619);
    }
    if(last){
       let prev;
       for(let j=0;j<=23;j++){
          const m=j/23;
          const p={x:lerp(last.x,x,m),y:lerp(last.y,y,m)-1.875-2.626*Math.sin(m*Math.PI),z:lerp(last.z,z,m)};
          if(prev)c.line(prev.x,prev.y,prev.z,p.x,p.y,p.z,.032,.049,0xffbd66,a*last.a);
          if(j%3===1){
             w.dot(p.x,p.y-.327,p.z,1.987,glow,.73*a*last.a);
             c.star(p.x,p.y-.317,p.z,.134,.317,0xffe387,a*last.a,0);
          }
          prev=p;
       }
    }
    last={x,y,z,a};
 }
 c.finish();w.finish();
}
