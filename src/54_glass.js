/* The sun and the moon. A polished line of silver has two faces.
   In local courtyards +z points towards home, +x to the player's right.
   Each mirror sends a beam through 90 degrees exactly. A mirror can be
   crossed twice from different sides, so record the entry direction too. */
const glassPost=seaStop('glass'),loomSpacing=1.245,loomAxis=1.7;
const weaving=()=>isPassage('glass')&&passage.stage==='run';
function loomPoint([i,j]){
 const u=(i-6)*loomSpacing,v=loomAxis+(j-6)*loomSpacing;
 return {...postSite(glassPost,u,v),i,j,u,v};
}
function makePrism(source,moon,sigil,pairs,mask,link=0){
 return {source:loomPoint(source),moon:loomPoint(moon),sigil:loomPoint(sigil),
   mirrors:pairs.map(loomPoint),mask,link};
}
const prisms=[
 makePrism([0,9],[12,3],[0,3],[[3,9],[3,3]],3),
 makePrism([0,6],[12,6],[6,10],[[2,6],[2,2],[10,2],[10,6],[2,10],[10,10]],42),
 makePrism([0,6],[12,2],[6,12],[[2,6],[2,2],[6,2],[10,2],[2,10],[6,10],[10,10],[10,6],[6,6]],456,10)
];
const mirroredAt=(loom,i,j)=>loom.mirrors.findIndex(m=>m.i===i&&m.j===j);
const flipPlate=(loom,k)=>(loom.link&(1<<k))?loom.link:1<<k;
function tracePrism(loom,mask){
 const {source,moon,sigil,mirrors}=loom;
 const path=[source],trace=[],seen=new Set();
 let {i,j}=source,dir=0,win=false,seal=false;
 for(let step=0;step<512;step++){
   i+=[1,0,-1,0][dir];j+=[0,1,0,-1][dir];
   if(i===moon.i&&j===moon.j){win=true;path.push(moon);break;}
   if(i===sigil.i&&j===sigil.j)seal=true;
   if(i===0||i===12||j===0||j===12){
      path.push(loomPoint([i,j]));break;
   }
   const k=mirroredAt(loom,i,j);
   if(k<0)continue;
   const entry=4*k+dir;
   if(seen.has(entry))break;
   seen.add(entry);trace.push(k);path.push(mirrors[k]);
   dir^=(mask&(1<<k))?1:3;
 }
 return {win,seal,path,trace};
}
// Hints search from the player's current arrangement. On an optional detour,
// the best move can involve a different mirror than in the original setup.
function prismHint(loom,mask){
 const list=[[mask,-1]],seen=new Set([mask]);
 for(let i=0;i<list.length;i++){
   const [at,move]=list[i],q=tracePrism(loom,at);
   if(q.win)return move;
   for(const k of q.trace){
      const next=at^flipPlate(loom,k);
      if(seen.has(next))continue;
      list.push([next,move<0?k:move]);seen.add(next);
   }
 }
 return -1;
}
function glassBoard(p){
 const a=prisms[p.stamp];
 Object.assign(p,{loom:a,mask:a.mask,woven:tracePrism(a,a.mask),near:-1,
    highlight:-1,helpT:0,turning:0,spool:0,reach:[],order:0,flash:0,last:-1,lit:0});
}
function glassStart(p){
 const q=p.post,a=loomPoint([6,9]);
 Object.assign(P,{x:a.x,z:a.z,y:a.y+.02,state:'ground',yaw:q.yaw,px:a.x,py:a.y,pz:a.z,
    vx:0,vy:0,vz:0,ny:1,nx:0,nz:0,stam:P.max,tired:false,rest:1});
 IN.cam=q.yaw;p.turns=0;glassBoard(p);
}
function nearbyPlate(p){
 let dist=2.214,k=-1;
 for(const [i,m] of p.loom.mirrors.entries()){
   const d=horiz(P,m);if(d<dist){dist=d;k=i;}
 }
 return k;
}
function rotateGlass(p,k){
 if(p.lit||p.turning>0||k<0||k>=p.loom.mirrors.length)return false;
 p.mask^=flipPlate(p.loom,k);
 p.turns++;p.last=k;p.highlight=-1;p.helpT=0;p.still=0;
 p.woven=tracePrism(p.loom,p.mask);
 p.turning=.224;p.spool=.108;
 onChime('silver',p);
 return true;
}
function touchGlass(k){
 const p=passage;
 if(!weaving()||p.lit||!Number.isInteger(k)||!p.loom.mirrors[k]||p.reach.length>=7)return false;
 p.reach.push(k);return true;
}
function glassInput(p){
 // Pointing and keyboard movement share one walk. Keep raw input intact
 // between fixed steps, so the next key press can always take over.
 const hand=Math.hypot(IN.x,IN.y)>.045,turn=IN.grab||IN.jump;
 p.mx=IN.x;p.my=IN.y;p.mfast=IN.sprint;
 IN.cam=p.post.yaw;
 if(hand||turn)p.reach.length=0;
 if(!p.lit){
    if(hand||turn||p.reach.length)p.started=true;
    if(IN.use){
       p.highlight=prismHint(p.loom,p.mask);
       p.helpT=5;onChime('tip',p);
    }
    if(turn)rotateGlass(p,nearbyPlate(p));
    if(p.reach.length){
       const k=p.reach[0],m=p.loom.mirrors[k];
       const [a,b]=seaFrame(p.post,P.x,P.z),dx=m.u+b,dz=a-m.v;
       const d=Math.hypot(dx,dz);
       if(d<=1.41){
          IN.x=IN.y=0;
          if(rotateGlass(p,k))p.reach.shift();
       }else{
          IN.x=dx/d;IN.y=dz/d;IN.sprint=d>3.4;
       }
    }
 }else IN.x=IN.y=0;
 clearHandPress();IN.gust=IN.slash=0;
}
function glassStep(p,dt){
 IN.x=p.mx;IN.y=p.my;IN.sprint=p.mfast;
 // The four brass edges keep you inside the illuminated court.
 const q=p.post,[a,b]=seaFrame(q,P.x,P.z);
 const u=clamp(a,loomAxis-8.18,loomAxis+8.18),v=clamp(b,-8.18,8.18);
 if(a!==u||b!==v){
    [P.x,P.z]=homeward(q,u,v);
    P.vx*=.34;P.vz*=.34;
 }
 p.still+=dt;p.near=nearbyPlate(p);
 p.turning=Math.max(0,p.turning-dt);p.helpT=Math.max(0,p.helpT-dt);
 if(p.lit){
    p.lit+=dt;
    if(p.lit>1.31){
       p.stamp++;
       if(p.stamp===prisms.length){finishCall();return;}
       glassBoard(p);p.still=0;onChime('unfold',p);
    }
 }else if(p.spool>0){
    p.spool-=dt;
    if(p.spool<=0){
      const seal=1<<p.stamp;
      if(p.woven.seal&&!(p.marks&seal)){p.marks|=seal;p.flash=1.37;onChime('stone',p);}
      if(p.woven.win){p.lit=.001;p.reach.length=0;onChime('moon',p);}
    }
 }
}
seaCalls.set('glass',{
 post:glassPost,name:'The Sun Loom',start:glassStart,input:glassInput,step:glassStep,
 call:'Wake the great lens',hint:'Visit the great lens to weave a path from sun to moon.'
});
