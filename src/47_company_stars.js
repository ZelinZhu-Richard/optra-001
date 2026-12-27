/* Little Bear is a constellation with three physical edges. A pulse
   measures the shortest distance from those lines to each body. Its
   drawings and Parallax use the very same clipped endpoints. */
function crewSetChart(q,a,p,o,r,life){
 if(q.stars){
    const i=q.effects.indexOf(q.stars);if(i>=0)q.effects.splice(i,1);
 }
 const link=crewFind(q,o.id);
 q.stars=crewField(q,a,'chart',{...p,yaw:a.yaw},r,life,1,null,{
    nodes:[],lines:[],ready:q.t+18,fast:0,volley:0,nextMend:0,arm:a.arm,link:link&&crewGap(link,p)<7?link.id:0
 });
 crewPlotStars(q,q.stars);
 crewPips(q,a,3);
}
function crewChartAssist(q,a,o,h){
 const e=q.stars;
 if(!e||e.age>=e.life||h.passive||h.reaction||h.key==='chorus'||!o.hp||a!==crewLead(q))return;
 if(crewGap(o,e)>15||!crewSight(q,{...e,height:1.1},o))return;
 e.link=o.id;
 if(q.t>=e.ready)crewStarVolley(q,e,o);
}
function crewStarVolley(q,e,o){
 const owner=q.roster[6];
 e.ready=q.t+(q.t<e.fast?37:76);
 const i=e.volley++%3,b=e.nodes[i];
 if(!b||!crewSight(q,{...b,height:.08},o))return;
 const hit={key:'skill',kind:'starlight',power:74,guard:15,element:1,passive:true};
 crewShot(q,owner,o,hit,{origin:{x:b.x,y:b.y,z:b.z},speed:31,r:.248,life:108,steer:6.4});
 if(e.arm===0&&i===2)crewMend(q,crewLead(q),68);
 crewEvent(q,'twinkle',b,{slot:2,role:6,n:i});
}
function crewStarVisible(q,from,to){
 return crewSight(q,{x:from.x,y:from.y-.027,z:from.z,height:.044},{x:to.x,y:to.y-.022,z:to.z,height:.045},.045);
}
function crewStarLimit(q,from,to){
 if(crewStarVisible(q,from,to))return to;
 let lo=0,hi=1,point=from;
 for(let i=0;i<8;i++){
    const f=(lo+hi)*.5;
    const b={x:lerp(from.x,to.x,f),y:lerp(from.y,to.y,f),z:lerp(from.z,to.z,f)};
    if(crewStarVisible(q,from,b)){point=b;lo=f;}else hi=f;
 }
 return point;
}
function crewPlotStars(q,e){
 const outside=ss(0,40,e.age)-ss(e.life-26,e.life,e.age);
 const angle=e.yaw-e.age*.0116;
 const radius=e.r*(.576+.339*outside);
 const centre={x:e.x,y:e.y+1.29,z:e.z};
 for(let i=0;i<3;i++){
    const t=angle+i*TAU/3;
    const b={x:e.x+Math.sin(t)*radius,z:e.z+Math.cos(t)*radius,
       y:e.y+1.336+.616*Math.sin(e.age*.034+i*TAU/3)};
    e.nodes[i]=crewStarLimit(q,centre,b);
 }
 for(let i=0;i<3;i++)e.lines[i]=crewStarLimit(q,e.nodes[i],e.nodes[(i+1)%3]);
}
function crewLineTouch(b,c,o,gap){
 return crewBladeDistance(b.x,b.y,b.z,c.x,c.y,c.z,o.x,o.y,o.z,o.r,Math.max(o.r,o.height-o.r))<=(o.r+gap)**2;
}
function crewStarStep(q,e,a){
 const target=crewFind(q,e.link);
 if(e.arm===2)crewPull(q,e,.267);
 if(e.age%3===0)crewPlotStars(q,e);
 if(q.t>=e.ready&&target)crewStarVolley(q,e,target);
 if(e.age%4)return;
 const onLine=b=>{
    if(crewGap(e,b)>e.r+b.r||Math.abs(b.y-e.y)>5)return false;
    for(let i=0;i<3;i++)if(crewLineTouch(e.nodes[i],e.lines[i],b,.246))return true;
    return false;
 };
 const p=crewLead(q);
 if(e.nextMend<=q.t&&onLine(p)&&crewMend(q,p,74)){
    e.nextMend=q.t+98;
    crewEvent(q,'twinkle',p,{slot:2,role:6,n:3});
 }
 for(const o of q.foes){
    if(!o.hp||o.asleep||o.gone||o.nextStar>q.t||!onLine(o))continue;
    o.nextStar=q.t+72;
    crewDeal(q,a,o,{key:'skill',kind:'stitch',element:1,power:42,guard:11,passive:true});
 }
}
function crewParallax(q,a,u,h,o){
 const e=q.stars;
 const src=crewBladeWorld(a).tip;
 const target={x:o.x,y:o.y+(o.height||0)*.52,z:o.z};
 const starts=[src,...(e?.nodes||[])];
 for(let i=0;i<starts.length;i++){
    const b=starts[i],dx=target.x-b.x,dy=target.y-b.y,dz=target.z-b.z;
    const k=1+(i?2.3:4.8)/Math.max(.021,Math.hypot(dx,dy,dz));
    const c=crewStarLimit(q,b,{x:b.x+dx*k,y:b.y+dy*k,z:b.z+dz*k});
    const r=i?.237:.423;
    crewEvent(q,'ray',b,{to:c,r,slot:2,role:6});
    for(const v of q.foes){
       if(v.asleep||v.gone||v.hp<=0||!crewLineTouch(b,c,v,r))continue;
       const n=crewDeal(q,a,v,{...h,power:i?48:h.power,guard:i?9:h.guard,passive:i>0,contact:{x:v.x,y:v.y+v.height*.52,z:v.z}});
       if(n){u.hits++;a.lastHit=q.t;q.assist=Math.max(q.assist,36);}
    }
 }
 if(e&&e.arm===1){
    crewBlast(q,a,e,e.r,{...h,power:221,guard:94,lift:6,stagger:95,bypass:true});
    crewEvent(q,'ring',e,{slot:2,role:6,kind:'eclipse',r:e.r});
    e.age=e.life;
 }
}
