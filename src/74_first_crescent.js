/* The last spark. The star stamped inside the crescent tries to follow
   the glove, then flies out of the wax. Pin the ends of the thread to
   the real rig sockets so no motion history is needed across a cut. */
let crescentInk=null;
function crescentBegin(){
 const root=new THREE.Group();
 scene.add(root);
 const ink=chaseInk(root,12,357),light=chaseGlows(root,13,47);
 return {root,ink,light};
}
function crescentMount(node,flat=false){
 const e=crescentInk||(crescentInk=crescentBegin());
 const {root,ink,light}=e;
 root.visible=true;
 root.position.copy(node.position);root.quaternion.copy(flat?camera.quaternion:node.quaternion);
 ink.clear();light.clear();
 return e;
}
function crescentFinish(e){e.ink.finish();e.light.finish();}
function crescentHide(){
 if(!crescentInk?.root.visible)return;
 crescentInk.root.visible=false;
 closeEnvelope(5).fire.value=0;
}
function crescentRay(e,start,end,v,alpha,arc,wide){
 const {ink,light}=e;
 const len=end.distanceTo(start);
 const curl=Math.min(1,len*2.4);
 for(let j=-1;j<=1;j++){
    let last=start;
    for(let i=1;i<=22;i++){
       const f=i/22,mid=Math.sin(f*Math.PI);
       const a=v*26.54-6.86*f+j*.72;
       const p=start.clone().lerp(end,f);
       p.x+=mid*curl*(.037*j*Math.sin(a)-arc*.211);
       p.y+=mid*curl*(arc+j*.057*Math.cos(a));
       p.z+=mid*curl*(.043+j*.058*Math.sin(a)+.293*len);
       const size=wide*(j?.514:1)*(.51+.49*mid);
       ink.line(last.x,last.y,last.z,p.x,p.y,p.z,size,size,
          !j?0xffface:j===1?0xffc429:0xff762b,alpha*(j?.76:1));
       if(!j&&i%5===0)light.dot(p.x,p.y,p.z,wide*26,0xff8e21,.37*alpha);
       last=p;
    }
 }
 ink.star(end.x,end.y,end.z,wide*1.96,wide*9.42,0xfffbcb,alpha,v*2);
 light.dot(end.x,end.y,end.z,wide*66,0xff9221,alpha);
}
function crescentEcho(e,p,age,mult,silver=false){
 if(!(age>=0&&age<.58))return;
 const {ink,light}=e;
 const f=age/.58,alpha=(1-f*f),k=1-(1-f)**3;
 const r=(.054+.214*k)*mult;
 const {x,y,z}=p;
 light.dot(x,y,z,mult*(.63+.33*f),0xffb334,alpha*.591);
 for(const side of [-1,1]){
    const a=(side<0?Math.PI:0)+.1+k;
    ink.circle(x,y,z,r,.004*alpha*mult,silver?0xb9ffff:0xfff7b2,alpha*.917,a,a+2.36,28);
 }
 for(let i=0;i<6;i++){
    const a=i*TAU/6+k*.72;
    const x0=x+Math.cos(a)*r,y0=y+Math.sin(a)*r;
    ink.star(x0,y0,z,.008*mult*alpha,.037*mult*alpha,0xffffe9,alpha,a);
    light.dot(x0,y0,z,.2*mult,silver?0x5cdfff:0xffa92c,.76*alpha);
 }
}
function crescentWake(f){
 if(CALM||f?.stamp==null||f.q.t-f.stamp>=.58)return;
 const e=crescentMount(roundFilm.bird,true);
 crescentEcho(e,crewV(),f.q.t-f.stamp,1.38);
 crescentFinish(e);
}
function crescentShow(f,cover,t){
 if(CALM)return;
 const e=crescentMount(cover),v=t/dispatchCut;
 const {ink,light}=e,stamp=crewV(.036,.011,.072);
 const pluck=ss(.328,.432,v)*ss(.587,.461,v);
 const kindle=ss(.527,.766,v)*ss(.923,.758,v);
 const born=ss(.744,.827,v)*ss(1,.896,v);
 const next=ss(.058,.157,v)*ss(.298,.186,v);
 const age=f?.stamp==null?4:f.q.t-f.stamp;
 const fire=next*.41+pluck*.714+kindle*.912+ss(.44,.086,age)*.819;
 closeEnvelope(5).fire.value=.12+fire*1.466;
 const heat=fire+born*.34;
 light.dot(stamp.x,stamp.y,.063,.234+heat*.572,0xff8713,.495*heat+.147);
 ink.star(stamp.x,stamp.y,.065,.006+.003*heat,.029+.063*heat,0xfff6bc,.699+heat*.18,t*.464);
 crescentEcho(e,stamp,age,1);
 if(pluck&&firstPacket?.mesh.visible){
    const finger=firstPacket.j['part1/0/2'];
    const end=cover.worldToLocal(finger.localToWorld(crewV(-.01,-.111,.014)));
    const taut=ss(.374,.488,v);
    end.lerp(stamp,ss(.485,.576,v));
    crescentRay(e,stamp,end,v,pluck,-.132+.111*taut,.008);
 }
 if(born&&roundFilm.bird.visible){
    const tip=cover.worldToLocal(roundFilm.bird.position.clone());
    crescentRay(e,stamp,tip,v,born,.178,.012);
 }
 for(let i=0;i<14;i++){
    const u=(i*.617+v*2.11)%1;
    const a=i*7.511+u*.831;
    const r=(.106+.167*u)*(.21+heat);
    const x=stamp.x+Math.cos(a)*r,y=stamp.y+Math.sin(a)*r,z=.086+.325*u;
    const alpha=Math.sin(u*Math.PI)*Math.min(1,heat*.962);
    if(alpha<.041)continue;
    ink.star(x,y,z,.0043,.016+.018*alpha,0xffed7d,alpha,a+u);
    light.dot(x,y,z,.131,0xff9521,alpha*.67);
 }
 crescentFinish(e);
}
