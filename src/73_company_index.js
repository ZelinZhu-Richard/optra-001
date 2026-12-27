/* The brass owl. Indigo calfskin covers, thirteen vellum flight
   feathers on each wing and a seven-piece astronomical clock. */
const crewCover=0x141536,crewSpine=0x283363,crewEndpaper=0x5866ad;
const crewSealing=0xf22633,crewWaxShadow=0x760d32,crewWaxLight=0xff731b;
function crewIndexFeather(S,d,x,y,z,dx,dy,dz,width,k,light=false){
 const A=t=>[d*(x+dx*t),y+dy*t+Math.sin(Math.PI*t)*1.763,z+dz*t-.614*Math.sin(Math.PI*t)];
 const row=[0,.24,.66,.821,.925,1].map(A);
 const tip=k%3?crewGold:crewSealing;
 const colors=[crewBronze,light?crewOld:crewSpine,light?crewPaper:crewEndpaper,crewCover,tip];
 const size=[.46,.91,1,.744,.469,.007].map(w=>w*width);
 S.satin(.37).strip(row,size,[.21,.631,.476,.355,.257,.01],[0,.55,-1],colors,
    light?crewOld:crewCover,light?crewFoil:crewSpine);
 const stem=[.21,.37,.667,.818,.912].map((t,k)=>{
    const p=A(t);p[1]+=.19;p[2]-=k<2?.686:.52;return p;
 });
 S.satin(.076).gilt(.694).line(stem,[.149,.113,.116,.073,.001],light?crewBronze:crewGold,4);
 S.reset();
}
function crewIndexBinding(S,d){
 const rail=[[0,0,0],[4.39,2.32,-.153],[10.812,3.63,.048],[17.19,1.81,-.878],[24.538,2.426,-.48]];
 const map=(t,y,z)=>t.map(([a,b,c])=>[a*d,b+y,c+z]);
 S.strip(map(rail,0,0),[2.61,3.818,4.844,3.957,1.54],[2.966,2.541,2.241,1.751,.791],[0,0,-1],crewCover,crewCover,crewSpine);
 S.strip(map(rail,1.843,-1.653),[1.456,2.34,1.479,1.498,.159],[1.273,1.479,1.326,1.272,.282],[0,0,-1],crewSpine,crewCover,crewEndpaper);
 S.gilt(.77).line(map(rail,2.59,-2.771),[.508,.593,.378,.349,.182],crewGold);
 S.line(map(rail,.43,-2.759),[.48,.59,.49,.381,.169],crewOld);
 S.gilt(1.39).line(map(rail,.1,-2.897),[.19,.3,.27,.254,.115],crewFoil,4);
 S.reset();
 for(let k=0;k<8;k++){
    const x=2.481+k*2.636,fall=Math.sin(k*.47);
    crewIndexFeather(S,d,x,1.687+fall,.352,3.657+k*1.083,-12.41-2.489*fall,k*1.15+6,2.193,k,true);
    const rise=k%2?1.1:0;
    const p=[x*d,3.674+rise,-2.941];
    if(k<6)S.badge(...p,.584,.895,-.497,k%3?crewFoil:crewWaxLight,crewOld);
    const a=[d*(x-1.923),.826,-2.137],b=[d*x,-4.231+rise*.842,-1.318];
    S.strip([a,[d*x,-1.231,-2.687],b],[.94,1.487,.017],[.311,.517,.061],[0,0,-1],
       k%2?crewCover:crewSpine,crewCover,crewSpine);
 }
 const p=[d*1.776,1.23,-2.747];
 S.rod([p[0],p[1],2.643],p,1.748,2.168,crewBronze,10);
 S.hoop(p,[0,0,1],1.926,.318,crewGold,12);
 S.jewel(p[0],p[1],-3.149,1.55,1.55,.67,crewCover);
 S.gilt(1.73).badge(p[0],p[1],-3.813,.826,1.276,-.213,crewFoil);
}
function crewIndexQuills(S,d){
 for(let k=0;k<5;k++){
    const h=(2-k)*2.828;
    crewIndexFeather(S,d,-3.684,-k*.619,.691,21.815-k*1.847,h*1.687,k*3.196-5.768,2.417,k);
    const toe=[d*(15.354-k*1.779),h*1.355+.466-k*.58,k*2.62-5.081];
    const tip=[d*(18.682-k*1.847),h*1.687-.619*k,k*3.196-5.768];
    S.gilt(.881).rod(toe,tip,.267,0,k%2?crewSealing:crewGold,4);
 }
 S.reset();
}
function crewIndexMask(S,d){
 const x=4.297*d,y=3.693,z=-5.811;
 const n=[0,0,1];
 S.satin(.284).jewel(x,y,-1.87,4.171,4.618,4.782,crewSpine,11,7);
 S.rod([x,y,-4.45],[x,y,z-.937],3.42,3.511,crewCover,12);
 S.hoop([x,y,z-1],n,3.494,.326,crewOld,16,5);
 S.hoop([x,y,z-1.398],n,2.717,.326,crewGold,16,4);
 S.gilt(1.724).jewel(x,y,z-1.311,2.478,2.478,.616,crewWaxLight,10,6);
 S.gilt(.083).jewel(x,y,z-1.953,1.726,1.726,.545,0x0d1231,10,5);
 S.gilt(2.531).badge(x,y,z-2.52,.479,1.647,-.252,0xffffe6,0xffc42d);
 S.jewel(x-.612,y+.557,z-2.467,.407,.407,.155,crewShine,7,4);
 S.reset();
 for(let j=0;j<12;j++){
    const u=j*TAU/12;
    const co=Math.cos(u),si=Math.sin(u);
    S.rod([x+3.037*co,y+3.037*si,z-1.141],[x+3.51*co,y+3.51*si,z-1.231],.148,.198,crewFoil,4,false);
 }
 // A horn, an eyebrow and three vanes of the facial disk.
 const brow=[[.112,5.277,-8.115],[3.666,6.223,-8.271],[7.458,8.493,-5.858],[11.587,13.692,-2.234]].map(([a,b,c])=>[d*a,b,c]);
 S.strip(brow,[.59,1.635,1.656,.012],[.847,1.28,1.051,.001],[0,0,-1],crewCover,crewEdge,crewSpine);
 S.gilt(.638).line(brow.map(([x,y,z])=>[x,y-.576,z-1.084]),[.171,.486,.44,.008],crewGold,5);
 S.reset();
 for(let i=0;i<3;i++){
    const a=[d*(6.941-.733*i),2.815-1.492*i,-5.51];
    const b=[d*(8.716-.42*i),-.319-2.082*i,-4.896];
    const c=[d*(14.761-i*2.884),-1.321-i*4.713,-1.842];
    S.strip([a,b,c],[.619,1.837,.016],[.235,1.211,.022],[0,0,-1],
       [crewEndpaper,i===1?crewOld:crewSpine],crewCover,i===1?crewFoil:crewEndpaper);
    S.gilt(.776).line([a,[b[0],b[1],b[2]-1.261],c],[.241,.222,.041],i===1?crewGold:crewFoil,4);
    S.reset();
 }
}
function crewIndexChest(S){
 const n=[0,0,1];
 S.satin(.294).jewel(0,0,.51,8.575,8.937,7.915,crewCover,13,8);
 S.jewel(0,-5.73,1.405,6.141,6.398,5.795,crewSpine,11,7);
 S.rod([0,0,6.381],[0,0,10.94],5.241,3.842,crewBronze,12);
 S.gilt(.471).hoop([0,0,10.21],n,4.528,.581,crewGold,16,6);
 S.gilt(1.84).jewel(0,0,10.94,3.293,3.293,.851,0x78edff,10,6);
 S.gilt(.447).hoop([0,0,-1.973],n,8.217,.521,crewGold,20,6);
 S.hoop([0,0,-2.431],n,7.158,.259,crewOld,20,4);
 S.reset();
 for(const d of [-1,1]){
    crewIndexMask(S,d);
    for(let i=0;i<4;i++){
       const start=[d*(.516+1.141*i),-4.03+i*.313,4.471];
       const mid=[d*(1.87+2.039*i),-9.144+i*1.514,10.283];
       const end=[d*(2.378+i*4.156),-16.827+i*3.347,24.738-i];
       S.strip([start,mid,crewLerp3(mid,end,.78),end],[1.621,2.214,1.16,.018],[1.194,1.38,.664,.023],
          [0,.977,.35],[crewEdge,i%2?crewEndpaper:crewSpine,crewGold],crewCover,i%2?crewSpine:crewOld);
    }
    const paw=d*3.019;
    S.jewel(paw,-9.381,.264,2.441,2.384,2.492,crewCover);
    for(let j=0;j<3;j++){
       const x=paw+d*(j-1)*1.564;
       S.gilt(.583).line([[x,-10.41,.87],[x,-11.782,-2.215],[x,-10.94,-4.642]],[.892,.682,.03],crewGold,5);
    }
    for(let k=0;k<3;k++){
       const y=-3.149-1.886*k;
       S.line([[0,y-2.285,-5.431],[d*(5.768-k*.762),y,-4.783]],[.368,.216],k%2?crewGold:crewOld);
    }
    S.reset();
 }
 S.gilt(.67).strip([[0,3.35,-6.934],[0,1.419,-8.135],[0,-.813,-9.324],[0,-4.652,-8.308]],
    [.36,2.434,1.421,.064],[1.35,1.746,1.639,.163],[0,0,-1],crewGold,crewBronze,crewOld);
 S.gilt(1.237).badge(0,7.868,-5.728,2.467,3.569,-1.231,crewGold,crewOld);
 S.gilt(.297).badge(0,7.531,-7.139,1.32,2.249,-1.091,crewSealing,crewWaxShadow);
 S.reset();
}
function crewIndexSeal(S,large){
 const n=[0,0,1],m=large?1.578:1,z=large?-4.711:0;
 const c=[0,0,z];
 S.satin(.283).rod([0,0,2.473],c,2.617*m,3.934*m,crewCover,12);
 S.gilt(.714).hoop(c,n,3.893*m,.534*m,crewGold,16,5);
 S.hoop([0,0,z+.389],n,4.227*m,.371,crewBronze,16,4);
 for(let k=0;k<12;k++){
    const a=k*TAU/12;
    const pos=(d,h)=>[m*d*Math.cos(a),m*d*Math.sin(a),z+h];
    S.rod(pos(3.647,-.297),pos(k%3?4.681:5.577,-.241),m*(k%3?.317:.817),.043,crewFoil,4);
 }
 S.satin(.353).gilt(.788).jewel(0,0,z,3.589*m,3.589*m,1.578*m,crewWaxShadow,12,5);
 S.gilt(1.519).jewel(0,0,z-1.067*m,3.256*m,3.256*m,.717*m,crewSealing,12,6);
 S.gilt(1.286).hoop([0,0,z-1.477*m],n,2.775*m,.179*m,crewWaxLight,20,4);
 S.reset();
 if(!large){
    S.gilt(2.042).badge(0,0,-1.863,2.069,2.606,-.271,crewFoil,crewGold);
    S.gilt(.613).badge(0,0,-2.257,1.179,1.702,-.153,crewSealing,crewWaxShadow);
 }else{
    S.gilt(.478).jewel(0,0,z-2.785,3.483,3.483,.781,crewCover,13,7);
    S.gilt(2.227).hoop([0,0,z-3.08],n,3.368,.173,crewFoil,20,5);
    S.badge(0,0,z-3.573,1.388,3.223,-.611,crewShine,crewWaxLight);
    S.jewel(-1.499,1.275,z-3.359,.672,.672,.313,crewShine,7,3);
 }
 S.reset();
}
function crewIndexRegister(S){
 const plane=[0,0,1];
 S.satin(.271).hoop([0,0,.29],plane,18.712,.654,crewCover,56,5);
 S.gilt(.687).hoop([0,0,-.116],plane,19.382,.323,crewGold,56,4);
 S.gilt(1.247).hoop([0,0,-.172],plane,17.892,.231,crewOld,56,4);
 for(let k=0;k<72;k++){
    if(k%18===0)continue;
    const t=k*TAU/72,major=k%3===0;
    const v=(r,z=-.551)=>[r*Math.cos(t),r*Math.sin(t),z];
    S.gilt(major?1.157:.533).rod(v(major?16.641:18.164),v(major?21.431:19.213),
       major?.193:.115,major?.376:.067,k%9?crewFoil:crewSealing,4,false);
    if(k%9===0){
       S.gilt(.381).rod(v(21.348),v(24.671),1.232,.046,crewGold,4);
       S.gilt(1.963).jewel(...v(20.613,-.877),.752,.752,.632,crewWaxLight,6,3);
    }
 }
 S.reset();
}
function crewIndexRig(){
 return crewTailor('The Index',g=>{
    g.joint(null,'chest',0,0,0,crewIndexChest);
    for(const d of [-1,1]){
       const wing=g.joint('chest','wing'+d,CREW_INDEX_HINGE*d,0,0,S=>crewIndexBinding(S,d));
       g.joint(wing,'clasp'+d,16.811*d,1.467,-3.879,S=>crewIndexSeal(S,false));
       g.joint(wing,'quill'+d,22.361*d,2.416,0,S=>crewIndexQuills(S,d));
    }
    g.joint('chest','halo',0,0,-8.73,crewIndexRegister);
    for(let i=0;i<4;i++){
       const t=i*TAU/4;
       g.joint('halo','tab'+i,18.712*Math.cos(t),18.712*Math.sin(t),0,S=>crewIndexSeal(S,false));
    }
    g.joint('chest','heart',0,0,-6.341,S=>crewIndexSeal(S,true));
 },0xff7417);
}
function crewRaiseIndex(v,q){
 const w=q.plane?.sky.mission?.index;
 if(!w||w.veil<=.002)return;
 if(!v.index){
    v.index=crewIndexRig();
    v.sc.add(v.index.mesh);
 }
 const r=v.index,b=w.body,t=w.age*CREW_DT;
 r.mesh.visible=true;
 r.mesh.position.set(b.x,b.y,b.z);
 r.root.rotation.set(-b.pitch,b.yaw,b.roll,'YXZ');
 const alive=i=>{
    const node=w.nodes[i];
    return node?.down?ss(53,0,q.t-node.down):1;
 };
 for(let i=0;i<2;i++){
    const d=i?1:-1;
    r.j['wing'+d].rotation.z=d*w.hinge;
    r.j['quill'+d].rotation.z=d*w.tip;
    const clasp=r.j['clasp'+d];
    clasp.scale.setScalar(Math.max(.0001,w.act>0?0:alive(i)));
    clasp.rotation.z=d*t*.628;
 }
 r.j.halo.rotation.z=w.spin;
 r.j.halo.scale.setScalar(Math.max(.0001,w.crown));
 for(let i=0;i<4;i++){
    const tab=r.j['tab'+i];
    tab.rotation.z=i*TAU/4+.381*Math.sin(t*1.812);
    tab.scale.setScalar(Math.max(.0001,w.act===1?alive(i):0));
 }
 r.j.heart.rotation.z=.139*Math.sin(t*1.941);
 r.j.heart.scale.setScalar(Math.max(.0001,w.iris*(w.act===2?alive(0):0)));
 const hit=w.nodes.reduce((n,o)=>Math.max(n,o.hp?o.flash/14:0),0);
 const heat=w.attack?sat(w.attack.age/w.attack.delay):0;
 r.show.set(w.veil,.317*hit,.574+.484*w.iris+.536*heat+1.041*w.fall,0);
}
