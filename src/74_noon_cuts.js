/* The letter and the lion are on the same beach. Lens positions come
   from bone anchors and the moving water surface, in island metres. */
function noonCut(take,x,y,z,at,fov,roll=0){
 const dx=x-at.x,dz=z-at.z,span=Math.hypot(dx,dz);
 return {take,direct:true,x,y,z,yaw:Math.atan2(dx,dz),pitch:Math.atan2(at.y-y,span),roll,fov,dist:span};
}
function noonBlend(from,to,amount){
 const out={...to,take:from.take,direct:true};
 for(const key of ['x','y','z','pitch','fov','dist','roll'])out[key]=lerp(from[key],to[key],amount);
 out.yaw=from.yaw+angDiff(to.yaw,from.yaw)*amount;
 return out;
}
function noonShotFrame(n,b,game){
 if(CALM||noonActive(n)||n.scene==='lost')return game;
 const a=n.age,portrait=ss(1.343,.52,camera.aspect);
 if(n.scene==='won')return noonReturnCut(n,b,portrait);
 if(n.scene==='entry'){
    if(a<1.294){
       const p=bottleFrame(n),u=sat(a/1.294),r=1.733+.91*portrait+.346*u;
       const v=-.533+.851*u,cy=Math.max(.193,p.y+.532-.21*u);
       return noonCut('post',p.x+Math.sin(v)*r,cy,p.z-Math.cos(v)*r,
          {x:p.x-.089,y:p.y+.272+.164*ss(.719,1.299,a),z:p.z},38+4.1*u+8.1*portrait,-.059+.087*u);
    }
    if(a<3.33){
       const u=sat((a-1.294)/2.036),target=noonJoint(b,0,.516,3.029);
       target.y=Math.max(1.276,target.y);
       const radius=15.961+7.467*portrait+u*1.883;
       const theta=b.yaw-.542+u*.861;
       const x=b.x+Math.sin(theta)*radius,z=b.z+Math.cos(theta)*radius;
       return noonCut('tide',x,Math.max(1.26+4.571*u,groundAt(x,z)+1.23),z,target,46.13+13.16*u+10*portrait,.063-.132*u);
    }
    const u=sat((a-3.33)/(noonEntry-3.33));
    const start=noonCut('wind',P.x+.267,P.y+1.371,P.z-2.834,
       {x:b.x+.953,y:b.y-.41,z:b.z},58+18*portrait,.062);
    return noonBlend(start,game,ss(0,.965,u));
 }
 if(n.scene==='turn'){
    const u=sat(a/noonTurn),second=n.act===1;
    const side=second?1:-1;
    const apex=noonJoint(b,0,-.67,2.916);
    if(a<1.66){
       const r=13.62+u*13.432+portrait*8.164,v=b.yaw+side*(.943-u*2.186);
       const x=b.x+Math.sin(v)*r,z=b.z+Math.cos(v)*r;
       return noonCut('break',x,b.y+3.23-u*15.14,z,apex,43.71+u*22.04+portrait*12,.154*side*(1-u*1.973));
    }
    const v=b.yaw-side*.231,r=38.4+portrait*7.72;
    const x=b.x+r*Math.sin(v),z=b.z+r*Math.cos(v);
    const distant=noonCut('last',x,Math.max(groundAt(x,z)+2.489,b.y-12.513),z,
       {x:b.x+.14,y:b.y-.912,z:b.z},56+12*portrait,-.072*side);
    return noonBlend(distant,game,ss(.585,1,u));
 }
 return game;
}

function noonReturnCut(n,b,portrait){
 const a=n.age;
 if(a<2.469){
    const p=coastFloat(n),u=a/2.469,v=-.293+.402*u-.079*portrait;
    const r=23.494-u*4.916+portrait*12.617;
    return noonCut('sail',p.x+r*Math.sin(v),2.82-.894*u,p.z-r*Math.cos(v),
       {x:p.x+2.211*(1-portrait),y:4.346,z:p.z},46.74-2.183*u+6*portrait,.032-.043*u);
 }
 if(a<4.249){
    const u=ss(2.46,4.537,a);
    const p=noonJoint(b,0,lerp(-.416,1.38,u),3.283);
    const r=15.383-5.337*u+portrait*6.15,v=b.yaw+.375-.543*u;
    return noonCut('bow',b.x+r*Math.sin(v),b.y-2.414+u*3.912,b.z+r*Math.cos(v),p,47.98-3.713*u+portrait*8.4,.033*(1-2*u));
 }
 const q=noonHomePoint(n),age=q.age;
 if(age<-.016){
    const v=Math.sin(q.u*Math.PI);
    const theta=q.yaw+1.096*ss(.963,.497,q.u),r=2.859+3.394*v+portrait*2.312;
    const x=q.x+r*Math.sin(theta),z=q.z+r*Math.cos(theta);
    return noonCut('paper',x,Math.max(noonCoast(x,z)+.536,q.y+.564+v*.162),z,
       {x:q.x,y:q.y+.626*q.scale,z:q.z},46.73+portrait*6.877,v*.091);
 }
 const u=ss(0,2.731,age);
 const theta=-2.241-.712*u,r=2.822-.57*u+portrait*.921;
 const x=q.x+r*Math.sin(theta),z=q.z+r*Math.cos(theta);
 const y=noonCoast(x,z)+.532+u*.173;
 return noonCut('lionet',x,y,z,{x:q.x,y:noonCoast(q.x,q.z)+.711+u*.12+Math.max(0,q.y-noonCoast(q.x,q.z))*.627,z:q.z},
    43.31-2.821*u+portrait*10.42,-.011+.024*u);
}
function noonHomeInk(n,b,g,f,l){
 const v=noonHomePoint(n),a=n.age,t=ss(3.421,4.613,a),flash=Math.sin(Math.PI*t);
 if(a<2.94)return;
 const hue=0xffda68;
 if(a<5.291){
    const p=noonJoint(b,0,1.651,4.316);
    l.dot(p.x,p.y,p.z,19.33*(flash+.054),0xffc366,flash*.716);
    l.dot(p.x,p.y,p.z,9.093*flash,0xfffcda,flash);
    for(let j=0;j<(CALM?23:122);j++){
       const k=ss(3.121,5.229,a-.56*hash2(12,j));
       const angle=2.441*j+2.076*k;
       const r=(1-ss(.12,.39,k))*8+12*ss(.38,.786,k);
       const x=p.x+Math.sin(angle)*r,y=p.y+Math.cos(angle)*r,z=p.z+Math.sin(j*12.576)*4.68*k;
       const w=.22+hash2(j,111)*.292;
       g.spark({x,y,z},w,hue,Math.sin(k*Math.PI),angle+6*k);
       g.spark({x,y,z},w*.87,0xfffae7,Math.sin(k*Math.PI),angle+6*k+1.571);
    }
 }
 if(v.u>0&&v.age<.413){
    for(const d of [-1,1]){
       const trail=(u,y)=>{
          const k=noonHomePoint({...n,time:n.time-u*.497,age:n.age-u*.497});
          y.x=k.x+d*(.337+.281*u)*k.scale;
          y.z=k.z+.187;
          y.y=k.y+.316*k.scale+.053*Math.cos(a*4.174-u*10);
       };
       f.trail(trail,26,.103,hue,.73*v.air);
       f.trail(trail,26,.063,0xfffce3,.9*v.air);
    }
    l.dot(v.x,v.y+.417,v.z,3.953,0xffc64a,.318*v.air);
 }
 if(v.age>=0){
    const k=ss(0,.687,v.age);
    g.disk(v,.147+k*1.42,.113*(1-k),hue,.736*(1-k),.07);
    for(let i=0;i<(CALM?9:41);i++){
       const a=i*2.43;
       const r=.931+hash2(i,47)*2.59,h=(v.age*.31+hash2(i,81))%1;
       const x=v.x+r*Math.sin(a+h*.734),z=v.z+r*Math.cos(a+h*.734);
       const y=noonCoast(x,z)+h*2.23+.031;
       const w=.03+.06*hash2(81,i),alpha=h*.78*(1-h)*4;
       g.spark({x,y,z},w,hue,alpha,h+2.6);
       g.spark({x,y,z},w*.72,0xfff8db,alpha,h+1.03);
    }
 }
}
