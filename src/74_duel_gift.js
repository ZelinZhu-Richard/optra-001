/* A model of the thing the guardian leaves in Tuck's keeping. Each gift
   is creased from a single sheet, down to the teeth of the little seal. */
function giftFold(index,silver=false){
 const s=new Sheet(false),paper=0xfff5cf,light=0xffd46c,dark=0x5f1d35;
 const polar=(a,r,z=0)=>[r*Math.cos(a),r*Math.sin(a),z];
 const ridge=(x,y,r,b,c,col,hot,k=6)=>{
    for(let i=0;i<k;i++){
       const p=j=>[x+r*Math.sin(j*TAU/k),y+r*Math.cos(j*TAU/k),b];
       s.tri(p(i),p(i+1),[x,y,c],i%2?col:hot);
    }
 };
 if(index===0){
    // The hawk's feather. A nick in the vane for every gust.
    const deep=silver?[0x1e567a,0x93dbfa,0x71fff7]:[0x153c6a,0x116a91,0x37cfc3];
    const pale=silver?[0x4583b4,0xe7faff,0xc4edff]:[0xbe4b14,0xffa40f,light];
    const edge=silver?[light,0xffffff]:[paper,light];
    const stem=(t,off=0,z=0)=>[.483*t*t+off-.167,-1.38+2.76*t,.22*t*t+z];
    for(let i=0;i<21;i++){
       const u=i/21,v=u+1/21;
       for(const d of [-1,1])s.quad(stem(u,0,.045),stem(v,0,.045),stem(v,d*.031*(1-u)),stem(u,d*.031*(1-u)),d>0?light:dark);
    }
    for(let i=0;i<12;i++){
       const t=.186+i*.061,r=.435*Math.sin((i+1)*Math.PI/13)**.73;
       for(const d of [-1,1]){
          const a=stem(t),p=stem(t+.068),v=.92+.189*d;
          const b=stem(t+.071,d*v*r,-.132),c=stem(t+.139,d*v*r*(1.097-.023*i),-.105);
          const m=stem(t+.069,d*v*r*.57,.027);
          const ink=i===3||i===4||i===9?deep:pale;
          s.tri(a,b,m,ink[0]);
          s.tri(a,p,m,ink[1]);
          s.tri(m,p,c,ink[2]);
          s.tri(m,b,c,edge[i%3?1:0]);
       }
    }
    ridge(-.142,-.886,.122,.076,.18,0x17416d,0x33ecdd);
 }else if(index===1){
    // Carmine's star is stamped into a red fluted wax rosette.
    for(let i=0;i<36;i++){
       const a=i*TAU/36,b=a+TAU/36;
       const p=polar(a,.83,.19),q=polar(b,.83,.19);
       const r=polar(a,i%2?1.027:1.118),t=polar(b,i%2?1.118:1.027);
       s.tri([0,0,.221],p,q,i%3?0xb62331:0xd0341b);
       s.quad(r,p,q,t,i%2?0xf25928:0x9e1930);
       s.quad(p,q,polar(b,.783,.212),polar(a,.783,.212),light);
       s.quad(r,t,[t[0],t[1],-.18],[r[0],r[1],-.18],dark);
       s.tri(r,t,[0,0,-.21],0xb62331);
    }
    for(let i=0;i<6;i++){
       const a=TAU*i/6+Math.PI/2;
       const tip=polar(a,.762,.24);
       s.tri(tip,polar(a-.518,.297,.258),[0,0,.506],light);
       s.tri(tip,polar(a+.518,.297,.258),[0,0,.506],paper);
    }
 }else{
    // Two currents on the same crescent, one face catching the light.
    for(let j=0;j<31;j++){
       const at=(i,r,z=0)=>{
          const theta=i/31*1.612*Math.PI+.194*Math.PI;
          const f=Math.sin(i*Math.PI/31);
          return polar(theta,1.125-r*f,z*f);
       };
       const k=j+1;
       s.quad(at(j,0),at(k,0),at(k,.118,.084),at(j,.118,.084),light);
       s.tri(at(j,.118,.084),at(k,.118,.084),at(j,.454,.216),0x2fc6b4);
       s.tri(at(k,.454,.216),at(k,.118,.084),at(j,.454,.216),j%4?0x8ffff2:paper);
       s.quad(at(j,.454,.216),at(k,.454,.216),at(k,.734,-.07),at(j,.734,-.07),j%3?0x143e68:0x126281);
    }
    ridge(.416,.04,.251,0,.3,paper,light,4);
    ridge(.071,.497,.109,0,.13,paper,light,4);
    ridge(.907,-.233,.067,0,.084,paper,light,4);
 }
 return s;
}
const prizeFolds=[];
function courtGift(a,d,u){
 for(const m of prizeFolds)if(m)m.visible=false;
 if(mode!=='duelReel'||duel.reel!=='free'||u<.138||CALM)return;
 const {lines,shine}=a,{index:i,b}=d;
 const silver=d.dawn&&morrowSilverWing(d);
 const m=prizeFolds[silver?3:i]??=flatModel(giftFold(i,!!silver),court.root);
 const tall=ss(1.134,.432,camera.aspect),near=u>=giftCut;
 const fly=ss(.138,giftCut,u),land=ss(.538,.784,u);
 const start=ss(.138,.292,u),end=1-ss(.617,.79,u);
 const target=near?courtSealTarget(i):null;
 if(near)courtSealInk(a,target,d,u);
 if(!end)return;
 const source=crewV(b.x,guardians[i].body.position.y+[.19,.25,.4][i],b.z);
 const depth=near?.848:4.187+.812*(1-fly),h=depth*Math.tan(camera.fov*DEG/2);
 function eye(t,side=0){
    const s=ss(0,1,t),arch=Math.sin(s*Math.PI);
    const x=-.488+.32*tall+arch*(near?.072:-.174)+side;
    const y=.135+arch*(near?.069:.204);
    const anchor=crewV(x,y,.5).unproject(camera).sub(camera.position);
    anchor.multiplyScalar(depth/anchor.dot(camera.getWorldDirection(crewV())));
    anchor.add(camera.position).sub(court.root.position);
    return near?anchor.lerp(target,s):source.clone().lerp(anchor,s);
 }
 const scale=(.183+.181*fly)*h*(1-.379*tall)*start*end;
 const t=near?land:fly;
 const q=eye(t),spin=(1-fly)*TAU*.942-.189+land*.365;
 m.visible=true;m.position.copy(q);m.quaternion.copy(camera.quaternion);
 m.rotateZ((i===0?-.571:.113)+.23*Math.sin(8.63*u));
 m.rotateY(spin);m.rotateX(.279-.174*fly);m.scale.setScalar(scale);
 const hue=silver?0x83edff:d.card.accent;
 const glitter=ss(.729,.618,u)*start;
 if(glitter)for(const hand of [-1,1]){
    let p=q;
    for(let j=1;j<=19;j++){
       const w=j/19,r=eye(Math.max(0,t-w*.43),hand*.041*Math.sin(w*5));
       const weight=(1-w)*scale;
       lines.line(p.x,p.y,p.z,r.x,r.y,r.z,weight*.067,weight*.044,hand===1?hue:0xfffbd2,glitter);
       p=r;
    }
 }
 shine.dot(q.x,q.y,q.z,scale*5.31,hue,.417*start*end);
 const ring=edgePlane(lines,q.x,q.y,q.z,scale);
 for(let j=0;j<28;j++){
    const theta=2.398*j+u*.82;
    const r=1.124+hash2(j,i+12)*1.156;
    const point=ring(r*Math.cos(theta),r*Math.sin(theta),Math.sin(j));
    const glint=ss(.17,.84,Math.sin(j*17.1+u*20))*ss(.242,.437,u)*end;
    lines.star(...point,.029*scale,.106*scale,j%3?0xfff6d9:hue,glint,theta);
 }
}
