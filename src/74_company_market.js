/* The canopy and the footboard use the same local street coordinates
   as the collision slices. Each shop cuts the materials for its sail. */
function crewMarketStamp(S,b,r){
 const p=crewFoil,k=b.ink;
 const point=(a,x,y=0,z=0)=>[x*Math.cos(a),x*Math.sin(a)+y,z];
 const sectors=[4,2,5,8][b.i];
 S.gilt(1.113);
 S.hoop([0,0,.008],[0,0,1],r,.057*r,crewGold,16,4);
 for(let j=0;j<sectors;j++){
    const t=j*TAU/sectors+(b.i===3?.24:0);
    if(!b.i){
       const u=point(t,r*.893,0,.026),v=point(t-.694,.467*r,0,.054);
       S.tri([0,0,.08],u,v,p).tri([0,0,.08],point(t+.37,r*.563,0,.067),u,b.trim);
    }else if(b.i===1){
       const d=j?1:-1;
       const X=(x,y,h)=>[d*r*x,r*y,h*r];
       S.tri(X(.318,-.611,.071),X(.741,.166,.062),X(.123,.011,.087),p);
       S.tri(X(.741,.166,.062),X(.311,.712,.067),X(.431,.032,.084),b.trim);
       S.tri(X(.311,.151,.067),X(.103,.481,.084),X(.113,-.112,.099),p);
    }else{
       const u=point(t,r*.799,0,.073),v=point(t+.354,r*.449,0,.036);
       const z=point(t-.381,r*.396,0,.058);
       S.tri([0,0,.103],u,v,p);
       S.tri([0,0,.103],z,u,b.i===2?0xff8695:crewOld);
    }
 }
 S.badge(0,0,.093*r,.197*r,.243*r,.051*r,b.i===1?0xffcc54:k,crewGold);
 return S.reset();
}
function crewMarketDisplay(S,b,d,high){
 const dye=b.ink;
 const trim=b.trim;
 const ground=1.634;
 // Keep the small postmaster behind the samples.
 const origin=(x,z,y=0,yaw=0)=>S.reset().at(x,ground+y,z*d,yaw);
 origin(-4.536,7.524).stock('wood').box(0,.069,0,5.356,.138,.519,crewBronze,crewGold);
 for(let k=-2;k<=2;k++){
    const ix=k+2,x=-4.489+k*.946,seed=b.i*41+k+124*d;
    const red=hash2(seed,31)>.693;
    const c=[dye,trim,b.cloth,crewGold,red?0xff6042:b.cloth][ix];
    if(d===-1){
       // Spools, wax and a row of corner-folded paper slips.
       origin(x,7.409,.127).stock('wood');
       const h=.216+.316*hash2(31,seed);
       S.lathe([[0,.19,.171,0,0,crewBronze],[.073,.199,.169,0,0,c],
          [h,.186,.176,0,0,crewGold],[h+.066,.21,.199]],6,crewGold);
       if(high){
          S.rod([0,h+.187,0],[0,h,0],.036,.042,crewOld,5);
          S.box(0,-.28,.086,.748,.424,.048,dye);
          S.gilt(.816).badge(0,-.28,.141,.093,.171,.01,trim);
       }
       continue;
    }
    origin(x,7.534,.149).stock('wood');
    if(b.i===0){
       S.rod([0,0,0],[0,.882,.087],.036,.017,crewBronze,4);
       const e=[0,1.062,.115],f=[0,.314,.139],z=[0,.737,-.081];
       for(const s of [-1,1]){
          const p=[s*.354,.798,.046];
          S.tri(p,e,z,s>0?crewShine:c).tri(f,p,z,s>0?c:dye);
       }
    }else if(b.i===1){
       S.box(0,.094,0,.846,.173,.623,crewBronze,crewPaper);
       for(const j of [-1,1]){
          const color=red?0xe74d37:0x538b98;
          S.jewel(.054,.352,j*.143,.276,.123,.111,color,6,3);
          S.tri([-.217,.356,j*.143],[-.377,.519,j*.143],[-.413,.264,j*.143],c);
       }
    }else if(b.i===2){
       S.lathe([[0,.179],[.256,.242],[.318,.12]],6,c);
       for(let k=0;k<(high?5:2);k++){
          const t=k*2.83+seed,p=[Math.sin(t)*.226,.682+.223*Math.cos(t*4),Math.cos(t)*.211];
          S.rod([0,.17,0],p,.024,.013,0x328b68,4,false);
          S.jewel(...p,.138,.158,.123,k%2?0xff829b:crewFoil,5,3);
       }
    }else{
       S.lathe([[0,.277],[.192,.29],[.282,.11],[.51,.07]],6,crewBronze);
       S.hoop([0,.662,0],[0,0,1],.315,.054,crewGold,10,4);
       S.rod([0,.662,-.046],[0,.662,.07],.264,.266,c,10);
       S.rod([0,.661,-.047],[.223,.613+Math.sin(seed)*.171,-.064],.038,.019,crewFoil,4);
    }
 }
 return S.reset();
}
function crewMarketTent(S,b,d,high){
 const x=-4.537,z=8.61*d,y=4.715;
 const dye=d>0?b.ink:[0xd34132,0x197879,0xc94166,0x2b708b][b.i];
 const dark=crewPleatDeep,top=crewFoil;
 const point=(u,v,lift=0)=>[x+u,y+.231*v+lift,z+v*d];
 for(const side of [-1,1]){
    const r=x+side*2.569;
    S.reset().stock('wood').rod([r,1.486,9.331*d],[r,5.121,9.331*d],.171,.105,dark,6);
    S.box(r,3.449,7.916*d,.176,3.613,.164,crewBronze,crewGold);
    S.gilt(.647).rod([r,3.526,d*7.927],point(2.599*side,-1.878),.059,.048,crewGold,5);
    S.gilt(.123).rod(point(2.689*side,-2),point(2.689*side,2),.101,.145,dark,6);
 }
 S.reset().stock('wood').box(x,3.833,9.781*d,5.412,.213,.18,dark);
 S.box(x,y-.495,6.673*d,5.734,.161,.184,crewGold);
 const strips=11;
 for(let j=0;j<strips;j++){
    const u=-2.765+5.53*j/strips,w=5.53/strips,v=u+w;
    const A=point(u,-1.954),B=point(v,-1.954);
    const m=point(u+w*.5,-1.954,-(j===5?.813:.516)),c=j%2?top:dye;
    S.stock('cloth').gilt(.09);
    S.quad(A,B,point(v,1.954),point(u,1.954),c);
    S.quad(A,B,point(v,-1.954,-.275),point(u,-1.954,-.275),c);
    S.tri(point(v,-1.954,-.275),point(u,-1.954,-.275),m,c);
    if(high){
       S.gilt(.739).tri(point(v,-1.939,-.261),point(u,-1.939,-.261),point(u+w*.5,-1.94,-.398),crewGold);
    }
 }
 const turn=d<0?0:Math.PI;
 S.reset().at(x,3.49,d*6.577,turn).stock('wood');
 for(const side of [-1,1])S.rod([.627*side,.869,0],[.627*side,.313,0],.036,.032,crewBronze,4,false);
 S.stock('cloth').box(0,.21,0,1.51,1.29,.151,b.ink);
 S.at(x,3.682,d*6.468,turn);
 crewMarketStamp(S,b,.568);
 crewMarketDisplay(S,b,d,high);
 if(high){
    for(const side of [-1,1])crewPleatLantern(S,x+side*2.229,3.421,6.961*d,.271,b.trim,true);
 }
}
function crewMarketGate(S,b,high){
 const k=b.i,wall=4.21,front=3.259,dark=crewPleatDeep;
 S.reset().stock('wood');
 for(const d of [-1,1]){
    const z=d*1.52;
    S.rod([wall,.086,z],[wall,3.816,z],.169,.139,dark,7,false);
    S.gilt(.563).rod([wall,.113,z],[wall,.481,z],.219,.196,crewGold,7);
 }
 S.gilt(.126).box(4.02,2.861,0,.464,.311,3.61,dark);
 const tilt=k===1?.42:.311;
 for(let j=0;j<9;j++){
    const z0=(j-4.5)*.451,z1=z0+.452,c=j%2?b.ink:b.cloth;
    const x=front;
    S.stock('tiles').quad([x,2.951,z0],[wall,2.951+tilt,z0],[wall,2.951+tilt,z1],[x,2.951,z1],c);
 }
 S.gilt(.587).box(front,2.907,0,.122,.142,4.269,crewBronze,crewGold);
 for(const d of [-1,1]){
    const z=d*2.138;
    crewPleatLantern(S,3.661,2.771,z,.334,k===2?0xff8776:0xffb53a,high);
    const at=(i,w,h)=>[3.977,3.49+h,(i*w+1.588)*d];
    const end=Math.max(1.771,b.tower.y-CREW_PLEAT.y-4.926);
    S.reset().stock('cloth').gilt(.189);
    S.quad(at(-1,.473,0),at(1,.473,0),at(1,.473,end),at(-1,.473,end),b.ink);
    S.tri(at(-1,.473,0),at(1,.473,0),at(0,0,-.509),b.ink);
    if(high){
       for(let j=0;j<5;j++){
          S.at(3.949,3.814+(end-.582)*j/4,1.588*d,-Math.PI/2);
          S.gilt(.179).badge(0,0,0,.157,.167,.013,j%2?crewFoil:b.trim);
       }
    }
 }
 S.reset().at(3.719,4.371,0,0,0,0);
 S.stock('wood').rod([0,0,0],[.478,0,0],1.037,1.037,dark,12);
 S.at(3.709,4.371,0,-Math.PI/2);
 crewMarketStamp(S,b,.914);
}
function crewPleatWorkshop(S,b,high){
 crewMarketGate(S,b,high);
 for(const d of [-1,1])crewMarketTent(S,b,d,high);
 S.reset();
}

function crewMarketLife(v,q){
 const a=crewLead(q),s=q.pleat,m=s?.active,log=q.book.pleat;
 const t=q.clock*CREW_DT;
 for(const b of q.field.pleat.wards){
    const port=v.pleat.ports[b.i];
    const deliver=s&&(!m||m.mode==='won'&&m.i===b.i)&&(log.lit&~log.gliders&1<<b.i);
    const display=deliver?crewGliderStall(b,3.451):null;
    const distance=deliver?crewAirDistance(a,display):1000;
    if(!deliver||distance>48){
       if(port.stall)port.stall.rig.mesh.visible=false;
       continue;
    }
    if(!port.stall){
       const stage=port.stall={sc:v.sc,u:{uInk:{value:new THREE.Color()},uTime:{value:0}}};
       v.live.push(()=>crewDropRig(stage.rig));
    }
    const age=s.lightAt?.[b.i]==null?9:(q.t-s.lightAt[b.i])/120;
    const at=port.stall;
    const h=CALM?0:Math.sin(t*1.731);
    crewGliderModel(at,b.i+1,0,age+.791,.031*h,1.331,CALM);
    const w=at.rig;
    const size=ss(48,38,distance)*ss(2.38,4.241,distance)*ss(.136,.974,age);
    const head=Math.atan2(-b.dz,b.dx)-.416;
    w.mesh.position.set(display.x-b.dz*.816,display.y+h*.157,display.z+b.dx*.816);
    w.mesh.rotation.y=head+.257*clamp(angDiff(crewYaw(display,a)+Math.PI,head),-.842,.842);
    w.mesh.scale.setScalar(.617*size);
    w.mesh.visible=size>.021;
    w.show.z=.876;
    w.mesh.material.emissive.setHex(b.trim).multiplyScalar(.081);
 }
}
function crewMarketGlow(fx,v,q,b,t){
 const {add,paint}=fx,a=crewLead(q),stall=v.pleat.ports[b.i].stall.rig;
 const p=stall.mesh.position,k=stall.mesh.scale.x*1.561;
 const h=CREW_GLIDERS[b.i+1].ink;
 add.card(p,2.763,1.421,h,.337*k);
 paint.card(crewPolar(p,0,0,1.413),.114,.321,crewFoil,k,1,t*.76);
 const dir=crewGliderStall(b,.086);
 const cue=q.pleat&&!q.pleat.active&&crewGliderNear(q)===b.i;
 if(cue)return;
 const near=crewGap(a,dir);
 if(near<19&&near>2.67){
    const dist=Math.min(near,13),angle=crewYaw(dir,a),count=7;
    for(let i=0;i<count;i++){
       const u=(1+i/count-t*.563%1)%1;
       const center=crewPolar(dir,angle,dist*u);
       const bright=ss(.92,.667,u)*ss(0,.16,u);
       for(const d of [-1,1]){
          const arm=crewPolar(center,angle+d*.794,.227);
          paint.dash(center,arm,.027,crewFoil,k*bright);
          add.dash(center,arm,.091,h,k*bright*.71);
       }
    }
 }
}
