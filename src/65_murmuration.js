/* The six birds are made from the keeper's stationery. They fly in the
   courier's moving frame, so banking, diving and turning all change the
   formation. They never push the player or constrain the route. */
const skyPost=(()=>{
 const paper=new Sheet(false).at(0,0,0),wing=new Sheet(false).at(0,0,0);
 const white=0xffefb7,gold=0xffc43d,umber=0xbe5d19;
 for(const d of [-1,1]){
   const neck=[.096*d,.035,-.064],beak=[0,.13,-.589],top=[0,.167,-.081],chest=[0,-.12,-.096],tail=[0,.026,.396];
   paper.tri(neck,beak,top,white).tri(beak,neck,chest,gold).tri(chest,neck,tail,umber).tri(tail,neck,top,gold);
   paper.tri([d*.114,.048,.09],[d*.377,.154,.813],tail,gold);
   paper.tri([d*.114,.048,.09],[d*.377,.154,.813],[d*.324,.129,.521],umber);
 }
 const p=[0,0,-.172],q=[.56,.135,-.235],tip=[1.014,.014,.413],end=[.17,-.038,.183];
 wing.tri(p,q,tip,white).tri(p,tip,end,gold).tri(p,end,[0,0,.156],white);
 // Instance colours multiply the white paper. The stripes stay warm in shade.
 const body=flock(paper,6,{crease:.09,shadow:false}),left=flock(mirrored(wing),6,{crease:.079,shadow:false}),right=flock(wing,6,{crease:.079,shadow:false});
 const tint=new THREE.Color();
 const markers=new Sheet(false).at(0,0,0);
 markers.tri([.443,.101,-.065],[1.037,.012,.433],[.693,.035,.135],0xffffff);
 markers.tri([.7,.13,-.057],[1.037,.016,.433],[.89,.078,.127],0xffffff);
 markers.tri([.64,.104,.194],[1.037,.013,.433],[.902,.077,.228],0xffffff);
 const bars=flock(markers,6,{crease:.07,shadow:false});
 // Build left- and right-handed wings independently. Negative instance
 // scales would reverse the lighting on the entire underside.
 const plumage=[0x3bc0a3,0xf75321,0x32bfe9,0x9855c6,0xffad14,0xcd275d];
 function mirrored(s){
   const out=new Sheet(false).at(0,0,0);
   for(let j=0;j<s.p.length;j+=9){
     const point=k=>[-s.p[j+k],s.p[j+k+1],s.p[j+k+2]];
     out.tri(point(0),point(6),point(3),s.c[j/9]);
   }
   return out;
 }
 const bandsL=flock(mirrored(markers),6,{crease:.07,shadow:false});
 for(let i=0;i<6;i++){
   tint.setHex(plumage[i]);bandsL.setColorAt(i,tint);bars.setColorAt(i,tint);
 }
 const all=[body,left,right,bandsL,bars];
 for(const m of all){m.count=6;m.visible=false;m.material.emissive.setHex(0x512005);}
 const motes=new Sheet(false);
 motes.at(0,0,0).tri([-.4,0,0],[0,.396,0],[.4,0,0],white).tri([-.4,0,0],[0,-.39,0],[.4,0,0],gold);
 const flecks=flock(motes,90,{shadow:false});flecks.material.emissive.setHex(0xdd6413);flecks.visible=false;
 const at=new THREE.Vector3(),q0=new THREE.Quaternion(),q1=new THREE.Quaternion();
 const previous=Array.from({length:6},()=>({p:new THREE.Vector3(),spent:false}));
 let lit=false,began=-100,bearing=0,last=-1,active=false;
 function reset(){
   last=-1;began=-100;lit=active=false;
   for(const m of all)m.visible=false;
   flecks.visible=false;
 }
 function sweep(dt){
   if(mode==='photo')return;
   const flying=mode==='play'&&isAdventure()&&trip.trial<0&&!passage&&!CALM&&P.state==='glide';
   const rising=flying&&trip.thermal>2.6&&P.vy>4;
   if(clock<last){lit=active=false;}
   last=clock;
   if(!flying)active=false;
   if(rising&&!lit){
     bearing=P.yaw;began=clock;active=lit=true;
     for(const a of previous)a.spent=false;
   }
   if(!flying||trip.thermal<=0)lit=false;
   const age=clock-began;
   if(age>10.2)active=false;
   for(const m of all)m.visible=active;
   flecks.visible=active;
   if(!active)return;
   const turn=angDiff(P.yaw,bearing);
   bearing+=turn*(1-Math.exp(-dt*2.71));
   const side=Math.cos(bearing),back=Math.sin(bearing),slim=clamp(camera.aspect*1.13,.56,1.06);
   const bank=clamp(turn,-.7,.7),lift=ss(3,16,P.vy);
   const glide=ss(1.54,4.2,age),dive=ss(.05,.74,P.dive||0);
   for(let i=0;i<6;i++){
     const memo=previous[i],d=i%2?1:-1,row=Math.floor(i*.5);
     const t=age-.243*i,launch=ss(0,1.79,t);
     const exit=ss(5.47+.22*i,9.01+.173*i,age);
     const size=ss(0,.59,t)*(1-ss(.63,1,exit))*(i===0?1.12:.82+Math.sin(i)*.13);
     const phase=t*1.48+i*2.91;
     let s=d*(2.81+row*2.69+.49*Math.sin(phase)+.93*(1-glide));
     let f=-2.1+launch*(4.07+row*1.65)+Math.cos(t*1.15+i)*.73;
     let h=-5.91+launch*(8.41+(row%2?-1.73:row*.52))+.603*Math.sin(phase*1.12);
     f+=exit*(20+i*4)+glide*1.84+1.57*dive;
     s+=d*(6.58*exit*exit+1.5*dive)-bank*f;
     h+=exit*(9.18+2*i)+bank*s*.37-1.55*dive;
     const narrow=1-slim;
     f+=narrow*8*launch;h+=narrow*(i%2?2:-1);
     s*=slim;
     const x=P.x+s*side-f*back,z=P.z-s*back-f*side;
     const y=Math.max(P.y+h,groundAt(x,z)+2.1);
     // Ease out of a quick turn. Keep enough clearance above the tree line.
     const a=1-Math.exp(-dt*(7.92-row*.63));
     if(t<.16||memo.p.distanceToSquared(at.set(x,y,z))>400)memo.p.copy(at);
     else memo.p.lerp(at,a);
     const flap=.096+.6*Math.sin(t*8.793+i)*(.96-.765*glide+.54*ss(.24,.94,exit));
     const roll=.263*Math.sin(phase*.8)+d*.345*(1-launch)-bank*.97+d*.89*exit;
     q0.setFromEuler(E3.set(.146+lift*.345+.24*exit-.383*dive,bearing+.246*Math.sin(phase*.71)-d*.498*exit,roll));
     const p=memo.p;
     setInst(body,i,p.x,p.y,p.z,q0,size);
     for(let j=0;j<2;j++){
       const dir=j*2-1;
       at.set(dir*.058*size,.079*size,0).applyQuaternion(q0).add(p);
       q1.copy(q0).multiply(Q4.setFromEuler(E3.set(0,0,dir*flap)));
       setInst(j?right:left,i,at.x,at.y,at.z,q1,size);
       setInst(j?bars:bandsL,i,at.x,at.y,at.z,q1,size);
     }
     for(let j=0;j<15;j++){
       const u=(j/15+.792*t+8)%1,k=size*4.74*u,crinkle=1.83*j+i*3.42;
       const dx=Math.sin(crinkle)*.54*u,dz=Math.cos(crinkle)*.6*u;
       const r=size*(.063+.07*hash2(i,j))*(1-u)*(.35+.72*exit+.42*lift);
       setInst(flecks,i*15+j,p.x+back*k+dx,p.y-.64*k*lift+dz-.48*u,p.z+side*k+dz,Q4.setFromEuler(E3.set(t+i,crinkle*.6,4*t+j)),r);
     }
     if(t>1.11&&!memo.spent){
       memo.spent=true;
       paperVoice(i,[5,7,9,5,12,10][i],0,1.64,.054,d*.58);
     }
   }
   for(const m of all)m.instanceMatrix.needsUpdate=true;
   flecks.instanceMatrix.needsUpdate=true;
 }
 return {reset,sweep};
})();
