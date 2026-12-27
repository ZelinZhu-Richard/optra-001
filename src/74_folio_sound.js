/* Plate VIII. The sky clock is a brass orrery. The crank under the
   saddle lifts a courier on one eccentric, with the three singers
   following on their own wire arms. */
function folioSoundBank(v,d){
 const bank=folioLayer(v,d*3.777,0,-1.167,.182,.42*d);
 const S=new CrewClay(),orchard=d>0;
 const reef=folioOval(1.022,1.099,37+d);
 folioBank(S,reef,.032,.368,orchard?0x649862:0x137684,folioWine,true);
 for(let i=0;i<3;i++){
    S.reset().at(d*(i-1)*.476,.153,.347*i-.337);
    const h=[1.232,1.544,.985][i];
    const tint=orchard?0x28726f:0x653336;
    S.lathe([[.09,.382,.353],[h*.76,.298,.28],[h*.943,.279,.289],
       [h,.334,.312,0,0,crewGold],[h+.075,.346,.342,0,0,folioCream]],7,tint);
    S.reset();
    const x=d*(i-1)*.476,z=.347*i-.337;
    if(orchard){
       S.at(x,h+.213,z);
       const k=[1,1.358,.926][i];
       folioTree(S,k,[0xe54615,0xe98e1b,0xffb327][i],true);S.reset();
       for(let j=0;j<3;j++){
          const m=.197*Math.sin(2.4*j);
          S.jewel(x+m,h+.916*k+.103*j,z+.187*Math.cos(2.4*j),.31*k,.247*k,.241*k,
             [0xf35322,0xfc761b,0xffcf49][j],6,4);
       }
    }else{
       for(let j=-1;j<=1;j++){
          const n=.283+.671*(1-Math.abs(j))+.264*i;
          S.at(x+d*.178*j,h+.232,z-.086*j);
          S.lathe([[0,.109],[n*.67,.094],[n*.68,.122,.122,0,0,0xffb947],
             [n,.102],[n+.037,.131,.131,0,0,crewGold]],8,j<0?folioBlue:folioRed);
          S.box(0,.618*n,.1,.071,.151,.012,folioBlue);
          S.reset();
       }
    }
 }
 folioSculpt(v,S,bank);
 folioPennon(v,bank,orchard?.401:-.86,.346,-.618,orchard?1.199:1.547,orchard?0xc8441b:0x125980,d);
}
function folioSoundClock(v){
 const rise=folioLayer(v,.037,2.244,-1.171,.214,.974);
 const W=new CrewClay(),M=new CrewClay();
 for(let i=0;i<2;i++){
    const r=1.64+i*.199;
    W.gilt(.77).hoop([0,0,.035*i],[0,0,1],r,i?.034:.064,i?crewGold:folioBlue,64,4);
    W.gilt(1.246).hoop([0,0,.039*i],[0,0,1],r-.041,.014,crewGold,64,4);
 }
 for(let j=0;j<48;j++){
    const a=j*TAU/48,e=j%4===0;
    const p=(r,y=0)=>[Math.cos(a)*r,Math.sin(a)*r,y];
    W.gilt(.789).rod(p(e?1.432:1.679,.018),p(1.855,.03),e?.033:.009,e?.036:.018,crewGold,4);
    if(e){
       W.gilt(1.28).jewel(...p(1.786,.056),.087,.088,.081,j%12?crewFoil:folioRed,6,3);
       W.gilt(.36).jewel(...p(1.415,.02),.074,.074,.072,0x39d8d1,5,3);
    }
 }
 folioSculpt(v,W,rise);
 M.gilt(.7).hoop([0,0,-.011],[0,0,1],1.156,.021,crewGold,52,4);
 for(let i=0;i<3;i++){
    const a=TAU*i/3;
    const point=r=>[Math.cos(a)*r,Math.sin(a)*r,-.013];
    M.gilt(.641).rod(point(.078),point(1.625),.043,.017,crewGold,6);
    M.satin(.64).jewel(...point(1.148),.163,.176,.163,CREW_SOUND_VOICES[i].color,8,5);
    M.hoop(point(1.148),[0,0,1],.171,.023,crewGold,12,4);
 }
 M.gilt(1.152).jewel(0,0,.001,.341,.34,.191,crewGold,12,6);
 const hand=folioSculpt(v,M,rise);
 v.play.push(t=>{hand.rotation.z=t*.277+.19*Math.sin(t*.296);});
}

function folioSoundMachine(v){
 const under=folioLayer(v,0,0,.057,.108);
 const S=new CrewClay();
 S.lathe([[0,1.718,1.507,0,0,folioBlue],[.141,1.679,1.458,0,0,crewGold],
    [.177,1.588,1.394,0,0,0x1c4869],[.219,1.532,1.341]],36,0x12637d);
 S.gilt(.584).lathe([[.148,.327],[.391,.218],[.447,.105],[1.77,.019]],12,crewGold);
 for(let i=0;i<2;i++)S.hoop([0,.236+.022*i,0],[0,1,0],.816+.223*i,.017,crewGold,32,4);
 // The wave shapes are cut from progressively paler stock.
 S.reset();
 for(let k=0;k<5;k++){
    const z=1.136+.282*k,width=3.883+.279*Math.cos(k*.437);
    for(let j=0;j<52;j++){
       const point=(j,top)=>{
          const x=(-1+2*j/52)*width;
          return [x,(top?.282+.139*Math.cos(x*4.518-1.763*k):.026)+.046*(4-k),z+.117*Math.sin(x*2.641)];
       };
       const a=point(j,false),b=point(j+1,false),c=point(j+1,true),d=point(j,true);
       const col=[0x253f67,0x28587a,0x22949a,0x48c3b8,0x94e6cf][k];
       S.tri(a,b,c,col);S.tri(c,d,a,crewPaint(col,.87));
       if(j%3)S.rod(c,d,.016,.016,crewFoil,4,false);
    }
 }
 folioSculpt(v,S,under);
 const rig=(r,parent)=>{
    r.mesh.geometry=r.mesh.geometry.clone();
    r.mesh.material.dispose();r.mesh.material=v.stock;parent.add(r.mesh);
    return r;
 };
 for(let i=0;i<3;i++){
    const arm=folioLayer(v,0,0,0,.228+i*.061);
    const ray=rig(crewManta(i),arm);
    const post=new CrewClay();
    post.gilt(.816).rod([0,0,0],[0,1,0],.013,.009,crewGold,5);
    const rod=folioSculpt(v,post,arm,false);
    const path=[
       [-3.142,1.387,1.243,.058,2.714],
       [-1.772,2.671,-.823,.068,3.69],
       [3.219,1.496,.973,.06,.786]
    ][i];
    v.play.push(t=>{
       const [cx,cy,cz,size,heading]=path;
       const w=t*.983+1.52*i,angle=t*.654+i*3.615;
       const x=cx+.479*Math.sin(angle),z=cz+.446*Math.cos(angle);
       const y=cy+.341*Math.cos(w);
       crewRayPose(ray,{x,y,z,pitch:.02+.162*Math.sin(w),yaw:heading+.289*Math.sin(angle),bank:.321*Math.cos(angle),size},t,false);
       rod.position.set(x,.037,z);rod.scale.y=y-.037;
    });
 }
 const middle=folioLayer(v,0,0,0,.274);
 const plinth=new THREE.Group();plinth.scale.setScalar(.58);middle.add(plinth);
 const paint=v.data?.wing?CREW_PIPER:0,gilt=v.data?.wing===2;
 const mount=rig(crewSkylarkRig(false,paint,gilt),plinth);
 mount.paint=paint;
 const pilot=rig(crewRig(0),plinth);
 const q=crewNew({pos:{x:0,y:0,z:0,yaw:0}}),a=crewLead(q);
 Object.assign(a,{x:0,y:0,z:0,fade:1,ground:false});
 const f=q.plane={age:566,thrust:.69,open:1,turn:0,air:true,brake:0,climb:1,roll:0,speed:24,ground:-46};
 const model={lark:mount,heroes:[pilot],samplePaint:paint};
 q.book={air:{paint,sound:{gold:gilt?511:0}}};
 v.play.push(t=>{
    const arc=t*.754,beat=Math.cos(arc*1.7);
    plinth.position.set(.316*Math.sin(arc),1.898+.146*beat,.417+.245*Math.cos(arc));
    a.yaw=f.yaw=-2.441+.149*Math.sin(arc);
    f.turn=.312*Math.cos(arc);
    f.pitch=.072-.077*Math.sin(arc*1.7);
    f.climb=14.381*f.pitch;
    f.bank=-.278+.167*Math.cos(arc);
    f.airflow=15.418*t;
    crewSkylarkPose(model,q,t);
 });
}
function folioSound(v){
 for(const side of [-1,1])folioSoundBank(v,side);
 folioSoundClock(v);
 folioSoundMachine(v);
}
