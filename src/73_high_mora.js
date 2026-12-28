/* Mora's down is a ruff of pleated envelopes, her palps and antennae
   are cut quills. The head, irises, all six legs and the tapering body
   have independent joints. +Z is the nose. */
function moraPiece(parent,s,material,x=0,y=0,z=0){
 const m=new THREE.Mesh(sheetGeo(s),material);
 m.position.set(x,y,z);parent.add(m);return m;
}
function moraAntenna(s,d){
 const p=(v,h=0)=>[d*(3.311*v+.621*Math.sin(Math.PI*v)),3.118*v+.349*Math.sin(Math.PI*v),.737*Math.sin(4.31*v)+h];
 const c=moraInk;
 for(let j=0;j<15;j++){
    const v=j/15,a=p(v),b=p(v+1/15);
    spar(s,a,b,.086-.051*v,c.light,c.copper);
    for(const side of [-1,1]){
       const w=.36+.617*Math.sin(v*Math.PI);
       const t=[b[0]+side*d*w*.588,b[1]-side*w*.382+w*.55,b[2]-.526*w];
       vane(s,a,t,.124*w,.113*w,j%3?c.honey:c.light,c.copper,c.snow);
    }
 }
 jewel(s,...p(1),.131,.21,.143,c.light,c.honey);
}
function moraHead(parent,mat){
 const c=moraInk,root=branch(parent,0,1.427,.281);
 const s=new Sheet(false);
 jewel(s,0,.064,0,1.589,1.322,1.266,c.midnight,c.abyss,12);
 jewel(s,0,-.551,.633,1.079,.796,.821,c.violet,c.coal,9);
 const eyes=[],antennae=[];
 for(const d of [-1,1]){
    const p=(x,y,z)=>[d*x,y,z];
    // Split mask, cut brow, cheeks and small curled mouth parts.
    const ridge=[0,1.46,.75],a=p(1.332,.735,.736),b=p(.288,.332,1.297);
    s.tri([0,.222,1.392],ridge,b,c.honey).tri(b,ridge,a,c.lilac);
    s.tri(p(.119,1.229,.763),a,p(.65,1.336,.382),c.iris);
    s.tri(p(.183,.391,1.327),p(1.91,.637,.71),p(.94,.969,.974),c.light);
    s.tri(p(1.327,.832,.918),p(1.875,.571,.593),p(1.167,.149,1.173),c.copper);
    jewel(s,...p(.347,-.623,1.32),.316,.559,.253,c.honey,c.copper);
    for(let j=0;j<5;j++){
       const k=j/4;
       vane(s,p(.24+k*.37,-.483,1.238),p(2.07-.43*k,-.456-k*.911,.271),.347,.237,
          j%2?c.light:c.lilac,c.iris,c.glass);
    }
    const eye=branch(root,d*.826,.034,1.052);
    eye.rotation.y=d*.432;
    const e=new Sheet(false);
    jewel(e,0,0,0,.639,.67,.448,c.honey,c.copper,11);
    jewel(e,0,0,.121,.563,.566,.463,c.abyss,c.midnight,12);
    jewel(e,-.026*d,-.025,.262,.423,.466,.403,c.kingfisher,c.sea,11);
    jewel(e,-.014*d,.031,.432,.278,.398,.298,c.abyss,c.midnight,10);
    jewel(e,.122*d,.216,.667,.102,.141,.072,c.frost,c.glass);
    jewel(e,-.136*d,.077,.703,.046,.083,.042,c.frost,c.snow);
    const iris=moraPiece(eye,e,mat);eyes.push(iris);
    const wafer=new Sheet(false);
    moraAntenna(wafer,d);
    antennae.push(moraPiece(root,wafer,mat,.67*d,.944,.231));
 }
 jewel(s,0,.872,1.279,.177,.44,.212,c.light,c.honey,6);
 jewel(s,0,-.221,1.491,.212,.279,.16,c.rose,c.eggplant,6);
 for(let j=0;j<12;j++){
    const a=j*.441,b=a+.441;
    const p=t=>[.206*Math.sin(t),-.36-.068*t+.257*Math.cos(t),1.72+.12*Math.sin(t)];
    spar(s,p(a),p(b),.033,c.honey,c.tan);
 }
 moraPiece(root,s,mat);
 return {root,eyes,antennae};
}
function moraRuff(s){
 const c=moraInk;
 jewel(s,0,.042,-.244,1.479,2.124,1.262,c.iris,c.midnight,10);
 for(let j=0;j<3;j++)for(let i=0;i<18;i++){
    const a=i*TAU/18+j*.238;
    const p=(t,r)=>[Math.sin(t)*r,.19+Math.cos(t)*r,.451-.194*j-.064*r];
    const r=2.396-j*.448+(i%2?.143:.378),t=a+(j%2?.139:-.053);
    const u=p(a,.566),l=p(a-.19,r*.817),h=p(a+.19,r*.807),k=p(a,r*.894),v=p(t,r);
    k[2]+=.387;
    s.tri(u,k,l,j===1?c.royal:c.blue).tri(u,h,k,j?c.lilac:c.iris);
    s.tri(v,l,k,j===2?c.light:j===1?c.iris:c.kingfisher);
    s.tri(v,k,h,j===2?c.honey:j===1?c.lilac:c.sea);
    if(!j)jewel(s,...v,.098,.152,.074,c.frost,c.lilac,5);
 }
 // Lacquered collar around a loose, rotating wax centre.
 s.at(0,-.453,1.007,0,Math.PI*.5);
 formHoop(s,16,.921,0,.184,.263,c.honey,c.copper);
 s.ring(16,.78,.223,.586,.399,c.abyss,c.kingfisher).disc(16,.589,.38,c.abyss);
}
function moraInsect(parent,mat){
 const c=moraInk;
 const root=branch(parent),body=new Sheet(false),legs=[],tail=[];
 moraRuff(body);
 moraPiece(root,body,mat);
 const head=moraHead(root,mat);
 let prev=root;
 for(let i=0;i<7;i++){
    const s=new Sheet(false);
    const r=.892-.079*i;
    jewel(s,0,-.263,0,r,.726,r*.916,i%2?c.eggplant:c.midnight,c.abyss,9);
    s.ring(9,r*.932,-.334,r*.951,-.219,c.honey,c.copper);
    jewel(s,0,-.312,r*.832,r*.163,.254,r*.113,c.sea,c.glass,5);
    if(i===6)for(let j=-1;j<=1;j++)vane(s,[0,-.16,0],[j*1.226,-2.86,.596],.611,.214,c.royal,c.iris,c.honey);
    const seg=moraPiece(prev,s,mat,0,i?-.548:-1.181,i?0:-.23);
    prev=seg;tail.push(seg);
 }
 for(const d of [-1,1])for(let k=0;k<3;k++){
    const arm=new Sheet(false),leg=new Sheet(false);
    const A=[0,0,0],B=[d*(1.108+k*.217),-.589-.263*k,1.039-.297*k],C=[-d*.483,-.839-.387*k,1.204];
    spar(arm,A,B,.139,c.midnight,c.royal);
    jewel(arm,...B,.176,.181,.177,c.honey,c.copper,6);
    spar(leg,A,C,.086,c.honey,c.eggplant);
    for(const j of [-1,1])vane(leg,C,[C[0]+d*j*.19,C[1]-.442,C[2]+.161],.081,.112,c.light,c.honey,c.rose);
    const hip=moraPiece(root,arm,mat,d*.648,.033-.426*k,.65-.486*k),foot=moraPiece(hip,leg,mat,...B);
    legs.push({hip,foot,d,k});
 }
 const mark=new Sheet(false);jewel(mark,0,0,0,.561,.646,.528,c.rose,c.blood,8);
 jewel(mark,0,0,.406,.257,.379,.14,c.light,c.honey,6);
 const heart=moraPiece(root,mark,mat,0,-.426,1.54);
 return {root,head,legs,tail,heart};
}
