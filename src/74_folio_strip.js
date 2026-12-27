/* Plate VI. Follow the two-sided course in its own material frame,
   then flatten the tabletop projection. The pilot rolls a half-turn
   each time around. A complete circuit winds twice around the page. */
function folioFoldPoint(s,x,h,out=crewV()){
 const p=turnWorld(s,x,h);
 return out.set(.01466*p.z,1.913+p.x*.00924+.000996*p.z,.00812*p.y);
}
function folioFoldFrame(s){
 const {x,h}=turnCourse(s);
 const p=folioFoldPoint(s,x,h);
 const after=turnCourse(s+.37),before=turnCourse(s-.37);
 const ahead=folioFoldPoint(s+.37,after.x,after.h).sub(folioFoldPoint(s-.37,before.x,before.h)).normalize();
 const rise=folioFoldPoint(s,x,h+.82).sub(p).normalize();
 const right=crewV().crossVectors(rise,ahead).normalize();
 const up=crewV().crossVectors(ahead,right);
 return {p,ahead,right,up};
}
// Use one indexed surface around the *double* circuit. The ink
// interpolates between samples. Both sides share their last row of
// vertices with the first one, so neither lighting nor colour jumps.
function folioEnamel(v,host){
 const n=v.small?112:196,cols=v.small?34:52,row=cols+1;
 const g=new THREE.BufferGeometry(),xyz=[],color=[],index=[];
 const wash=[0x166988,0x69cfbf,0xfbd181,0x53a875,0xcb7836,0xffe7af].map(h=>new THREE.Color(h));
 const dark=[0x24265e,0x41659a,0xbc899b,0x614699,0x714280,0xe59578].map(h=>new THREE.Color(h));
 const ink=wash.map(c=>c.clone()),tint=new THREE.Color(),p=crewV();
 for(let i=0;i<2*n;i++){
    const s=i*TURN_SPAN/n,k=turnWater(s);
    for(let z=0;z<ink.length;z++)ink[z].copy(wash[z]).lerp(dark[z],k);
    for(let j=0;j<=cols;j++){
       const x=TURN_EDGE*(2*j/cols-1);
       const h=turnGround(s,x),r=Math.abs(h-TURN_SKIN);
       folioFoldPoint(s,x,h,p);
       xyz.push(p.x,p.y,p.z);
       const wave=.15+.048*Math.cos(x*.158)+.047*Math.sin(s*.086+.04*x);
       tint.copy(ink[0]).lerp(ink[1],wave+.52*ss(0,1.26,r))
          .lerp(ink[2],ss(.087,1.632,r)).lerp(ink[3],ss(1.528,6.51,r))
          .lerp(ink[4],ss(13,26,r)).lerp(ink[5],ss(34.214,56.29,r));
       color.push(tint.r,tint.g,tint.b);
       if(j===cols)continue;
       const a=i*row+j,b=((i+1)%(n*2))*row+j;
       index.push(a,a+1,b+1,a,b+1,b);
    }
 }
 g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
 g.setIndex(index);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,specular:0x181114,shininess:15}));
 m.receiveShadow=m.castShadow=true;host.add(m);
}
function folioStrip(v){
 const pop=folioLayer(v,0,0,0,.093),S=new CrewClay();
 const n=136,r=TURN_EDGE;
 folioEnamel(v,pop);
 // The postal stripe follows one continuous edge for two turns.
 for(let i=1;i<=2*n;i++){
    const s=i*TURN_SPAN/n;
    const t=(i-1)*TURN_SPAN/n;
    const edge=(side,k,d,h=1.484)=>folioFoldPoint(k,(r-d)*side,h).toArray();
    for(const side of [-1,1]){
       for(const [x,y,col] of [[0,3,0x671725],[3,6,crewGold],[6,20,folioCream],
           [20,22,folioWine],[22,25,crewGold],[9,17,i%6<3?folioRed:folioBlue]]){
          const lift=x===9?1.936:1.549;
          S.quad(edge(side,s,x,lift),edge(side,s,y,lift),edge(side,t,y,lift),edge(side,t,x,lift),col);
       }
    }
    S.quad(edge(1,s,0),edge(1,t,0),edge(1,t,0,-1.484),edge(1,s,0,-1.484),crewOld);
 }
 let prev;
 for(let j=0;j<=204;j++){
    const s=TURN_LENGTH*j/204,{p,up,right,ahead}=folioFoldFrame(s);
    if(j&&j%5!==1){
       S.rod(prev.toArray(),p.toArray(),.012,.012,j%2?crewGold:crewFoil,4,false);
    }
    prev=p;
    if(j%17===8){
       S.hoop(p,ahead,.198,.031,j%2?crewOld:folioRed,21,5);
       S.hoop(p,ahead,.243,.014,crewGold,22,4,-.093,4.882);
       for(let i=0;i<4;i++){
          const a=i*Math.PI*.5,w=p.clone().addScaledVector(up,.229*Math.cos(a)).addScaledVector(right,.229*Math.sin(a));
          S.jewel(w.x,w.y,w.z,.049,.049,.049,0xffec9c,5,3);
       }
    }
 }
 folioSculpt(v,S,pop);
 const A=new CrewClay();
 for(const h of [-1,1]){
    A.tri([0,.042,.32],[h*.04,.034,-.179],[h*.241,.105,-.211],folioCream);
    A.tri([0,.042,.32],[h*.04,.034,-.179],[0,-.119,-.137],folioTan);
    A.quad([h*.04,.034,-.179],[h*.241,.105,-.211],[h*.223,.101,-.167],[h*.041,.035,-.142],folioRed);
 }
 const courier=folioSculpt(v,A,pop),basis=new THREE.Matrix4();
 const glow=gleam(0xffa329,.967,.611,courier);
 const sparks=[];
 for(let i=0;i<8;i++){
    const m=gleam(i%2?0xff8f1e:0xffe696,.316,.923,pop);
    sparks.push(m);
 }
 v.play.push(t=>{
    const s=74+136*t,{p,right,up,ahead}=folioFoldFrame(s);
    courier.position.copy(p);courier.quaternion.setFromRotationMatrix(basis.makeBasis(right,up,ahead));
    glow.material.opacity=.463+.231*Math.sin(t*7.261);
    for(let i=0;i<sparks.length;i++){
       const m=sparks[i],u=s-16-i*4.336,x=turnCourse(u);
       folioFoldPoint(u,x.x,x.h,m.position);
       m.scale.setScalar(.477-.041*i);m.material.opacity=.692-.081*i;
    }
 });
}
