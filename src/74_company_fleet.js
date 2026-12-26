/* The six packet boats of the lost fleet. A hull runs along +X. The
   firing broadside faces +Z in its local frame, towards the court.
   Roll, pitch and heave are all sampled at the gun's release tick. */
function crewManOfWar(v){
 const S=new CrewClay();
 const black=0x141c32,blue=0x283451,red=0xb32430,pale=0xffdc94,gold=crewGold;
 const sections=[[-6.16,1.267,1.43],[-5.67,1.686,.986],[-4.23,1.947,.537],
    [-1.721,2.142,.026],[1.626,2.133,.031],[3.867,1.874,.163],
    [5.314,1.436,.562],[6.321,.826,1.025],[7.713,.084,2.309]];
 const contour=([x,r,h],d)=>[[x-.247,-1.48+h,0],[x,-.921+h,r*d*.567],
    [x+.07,-.246+h,r*d*.849],[x+.08,-.156+h,r*d*.882],
    [x+.188,.437+h,r*d],[x+.211,.573+h,r*d*1.031],
    [x+.231,1.016+h,r*d],[x+.266,1.182+h,r*d*1.039],[x+.303,1.363+h,r*d]];
 for(let j=1;j<sections.length;j++){
    const [x,r,h]=sections[j];
    for(const d of [-1,1]){
       const l=contour(sections[j-1],d),m=contour(sections[j],d);
       for(let k=1;k<l.length;k++){
          const color=[0,black,blue,crewOld,red,crewGold,black,crewOld,blue][k];
          S.quad(l[k-1],l[k],m[k],m[k-1],color);
       }
       S.rod(l[8],m[8],.062,.058,pale,5);
       S.line(m,.048,crewBronze,5);
       if(j>1&&j<8)S.gilt(2.613).rod(l[5],m[5],.028,.039,0xff9921,4).gilt(0);
    }
    const b=contour(sections[j-1],1),c=contour(sections[j],1),a=contour(sections[j-1],-1),f=contour(sections[j],-1);
    S.quad(b[8],c[8],f[8],a[8],crewBronze);
    if(j===1||j===sections.length-1){
       const h=j===1?b:c,k=j===1?a:f;
       for(let i=1;i<h.length;i++)S.quad(h[i-1],k[i-1],k[i],h[i],blue);
    }
 }
 for(let i=-2;i<=2;i++){
    const x=i*1.587,y=1.007+Math.max(0,-x*.141,x*.071);
    for(const d of [-1,1]){
       S.box(x,y-.128,1.984*d,.856,.679,.321,black,crewOld);
       S.rod([x,y,1.97*d],[x,y,2.543*d],.28,.201,crewBronze,9);
       S.rod([x,y,2.441*d],[x,y,2.584*d],.264,.257,pale,9);
       S.rod([x,y,2.565*d],[x,y,2.592*d],.161,.157,black,9);
       S.gilt(2.221).jewel(x,y,2.603*d,.083,.083,.032,red,7,4).gilt(0);
    }
 }
 // Gilded scrollwork, the signal cabin and lamps on the stern.
 for(const d of [-1,1]){
    const x=-4.873;
    S.hoop([5.645,1.601,d*1.469],[0,0,1],.496,.086,gold,13,4);
    S.hoop([5.645,1.601,d*1.45],[0,0,1],.323,.051,crewOld,13,4);
    S.gilt(2.714).jewel(5.645,1.601,d*1.463,.188,.262,.146,pale,9,5).gilt(0);
    S.box(x,2.527,0,2.606,1.209,2.443,blue);
    for(let k=0;k<6;k++)S.gilt(1.866).box(x-1.066+.413*k,2.552,d*1.228,.238,.458,.031,red);
    S.gilt(0);
    S.box(x,3.134,0,2.917,.207,2.972,crewOld,crewGold);
    S.rod([-6.312,2.293,d*1.332],[-6.612,4.224,d*1.421],.081,.04,black);
    S.gilt(2.308).jewel(-6.612,4.224,d*1.421,.211,.386,.211,red,7,5).gilt(0);
    S.hoop([-4.317,.101,d*1.049],[0,0,1],1.268,.134,crewOld,20,5);
    for(let j=0;j<9;j++){
       const a=TAU*j/9,t=[-4.317+1.409*Math.cos(a),.101+1.409*Math.sin(a),d*1.049];
       S.rod([-4.317,.101,d*1.049],t,.064,.117,j%2?gold:blue,4);
    }
 }
 S.rod([5.317,1.571,0],[9.671,5.126,0],.211,.053,crewOld);
 S.hoop([8.346,4.113,0],[0,0,1],.682,.141,gold,16,5);
 S.gilt(2.92).jewel(8.35,4.111,0,.261,.298,.336,0xf74518,9,5).gilt(0);
 // Full-bellied square sails, cut from six horizontal folds each.
 for(const [x,height,span,angle] of [[-3.165,8.213,2.782,1.013],[.457,10.522,3.691,.928],[4.225,7.473,2.282,.801]]){
    S.rod([x,.283,0],[x-.421,height+.341,0],.127,.038,black,7);
    S.rod([x,1.579,1.156],[x-.421,height-.6,0],.021,.021,crewBronze,4);
    S.rod([x,1.573,-1.156],[x-.421,height-.6,0],.021,.021,crewBronze,4);
    S.gilt(1.722).jewel(x-.421,height+.43,0,.116,.219,.116,gold,8,4).gilt(0);
    S.tri([x-.42,height+.16,0],[x-.42,height-.499,0],[x-3.086,height-.228,.56],red);
    const y0=x<0?3.392:x>2?2.837:1.921;
    const pos=(u,w)=>{
       const y=lerp(y0,height-.707,w);
       const puff=(1-u*u)*Math.sin(w*2.91);
       const r=span*u*(1-.293*w);
       return [x-.421*w+r*Math.sin(angle)+.986*puff,y+.496*u*u+.036*Math.sin(9*w),
          r*Math.cos(angle)+.217*puff];
    };
    for(let j=0;j<8;j++){
       const n=j/8,n1=(j+1)/8;
       for(let k=0;k<6;k++){
          const u=k/3-1,f=(k+1)/3-1;
          const a=pos(u,n),b=pos(f,n),c=pos(f,n1),p=pos(u,n1);
          const border=j===0||j===7||k===0||k===5;
          const reverse=j===2||j===5;
          const color=border?0x88162a:k===1&&reverse||k===4&&reverse?0xff7848:red;
          S.tri(a,b,c,color);S.tri(a,c,p,crewPaint(color,.886));
          if(k===0||k===5)S.rod(k===0?a:b,k===0?p:c,.037,.037,gold,5);
          if(k===3&&j<6&&j>=2||k===2&&j<6&&j>=2){
             S.gilt(1.116).rod(a,c,.028,.029,pale,4).gilt(0);
          }
       }
       if(j%2===0||j===7)S.rod(pos(-1.037,n1),pos(1.037,n1),.056,.038,j===7?gold:crewBronze,4);
    }
    for(const d of [-1,1]){
       S.rod(pos(d,1),[x-1.061,1.49,d*1.657],.026,.026,black,4);
       S.rod(pos(d,1),[x-.411,height+.29,0],.018,.018,black,4);
    }
 }
 for(const [a,b] of [[[-6.413,3.611,0],[-3.523,8.611,0]],[[-3.523,8.611,0],[.111,10.922,0]],
     [[.111,10.922,0],[3.713,7.823,0]],[[3.713,7.823,0],[9.621,5.091,0]]])S.rod(a,b,.027,.031,black);
 const hull=crewStack(v,S,{shadows:false,mat:crewBlockMat(v,0,true)});
 hull.name='The dead letter fleet';return hull;
}

function crewFleetTransform(index,clock,born,preview=0){
 const t=clock*CREW_DT;
 const span=clock-born;
 const rise=preview?ss(0,270,span):ss(7*index,131+index*4,span);
 const angle=.326+TAU*index/6-.053*t;
 const scale=preview?.669:index%3===0?1.267:index%2?.814:1.033;
 const r=32.826+2.918*Math.sin(t*.26+index*1.77);
 const y=lerp(-17.063,(preview?-.94:3.42)+Math.sin(1.086*t+index)*.679,rise);
 return {x:-Math.sin(angle)*r,z:-Math.cos(angle)*r,y,angle,scale,
    pitch:.084*Math.sin(1.09*t+index*2.14),roll:.067*Math.cos(.816*t+index*1.33)+.37*(1-rise)};
}
function crewFleetPoint(v,x,y,z){
 return crewV(x,y,z).multiplyScalar(v.scale).applyEuler(new THREE.Euler(v.pitch,v.angle,v.roll,'YXZ')).add(v);
}
function crewFleet(v,q){
 if(q.field.key!=='court')return;
 const harrow=q.foes.find(o=>o.kind==='harrow'&&o.second&&!o.gone);
 const preview=q.playlist?.type==='page'&&q.playlist.id===5;
 const yes=!!(harrow||preview);
 if(!v.packets&&!yes)return;
 if(!v.packets){
    const ship=crewManOfWar(v);
    v.packets=Array.from({length:6},(_,i)=>{
       const boat=i?ship.clone():ship;
       if(i)v.sc.add(boat);
       return boat;
    });
 }
 const t=harrow?.summons||0;
 for(const [index,b] of v.packets.entries()){
    if(!(b.visible=yes))continue;
    const a=crewFleetTransform(index,q.clock,t,preview);
    b.position.set(a.x,a.y,a.z);
    b.rotation.set(a.pitch,a.angle,a.roll,'YXZ');
    b.scale.setScalar(a.scale);
    b.orbit=a;
 }
}
function crewFleetLight(fx,v,q){
 const {add,paint}=fx;
 for(const b of v.packets){
    if(!b.visible)continue;
    const a=b.orbit;
    if(a.y< -9)continue;
    for(const [x,y,z] of [[8.35,4.111,0],[-6.612,4.224,1.421],[-6.612,4.224,-1.421]]){
       const p=crewFleetPoint(a,x,y,z);
       const factor=x>0?1.91:1.22;
       if(p.y< -2.77)continue;
       add.card(p,factor*1.361,factor,0xff5927,.49);
       add.card(p,factor*1.873,factor*.498,0xffb65a,.61,5);
       add.card(p,.274,.417,0xffb65a,1,2);
    }
    for(let n=0;n<6;n++){
       const p=crewFleetPoint(a,-5.3+2.09*n,-.88,1.44);
       const age=(fx.time*.411+n*.133)%1;
       const under=crewVec(p);
       under.y-=age*6;under.z+=Math.cos(a.angle)*age*.493;under.x+=Math.sin(a.angle)*age*.493;
       add.dash(p,under,.243,0xef5323,.34,0,3,.274);
       add.card(p,.988,.767,0xfa4911,.337);
       if(under.y>v.sea)add.card(under,.09,.141,0xff9012,.81*(1-age),1);
       if(a.y<1.3&&a.y>-6.71){
          p.y=v.sea+.047;
          const w=ss(-6.71,-3.9,a.y)*ss(1.3,-2,a.y);
          add.card(p,2.398,.571,0xffbbaa,w*.516,2);
          for(let k=0;k<5;k++){
             const s=(n*.37+k*.13+fx.time*.577)%1;
             const where=p.clone().add(crewV(Math.cos(k*2.46)*1.73,Math.sin(s*Math.PI)*3.47,Math.sin(k*3.06)));
             add.card(where,.27,.842,0xf4ffff,(1-s)*w,1,s);
          }
       }
    }
 }
 const a=q.foes.find(o=>o.kind==='harrow'&&o.second&&o.plan?.key==='fall');
 const p=a?.plan;if(!p?.locked||p.age>=p.wind+p.hit)return;
 const flight=p.age-p.wind+p.hold,born=a.summons||0;
 const ship=(Math.floor((p.dir+Math.PI-.326+(q.clock-flight)*CREW_DT*.053)/(TAU/6)+.5)+6)%6;
 const f=crewFleetTransform(ship,q.clock-flight,born,0);
 // Fire each shot at the instant the pool stops tracking the pilot.
 for(const d of [-1,0,1]){
    const gun=crewFleetPoint(f,1.587*2*d,1.233,2.592);
    const pos=crewPrintAt(fx,p.mark.x+d*p.reach*2.36*Math.cos(p.dir),p.mark.z-d*p.reach*2.36*Math.sin(p.dir));
    const ball=t=>{
       const k=sat(t/p.hold);
       const pt=gun.clone().lerp(pos,k);
       pt.y+=4*k*(1-k)*(8.79+2.04*d);
       return pt;
    };
    const pt=ball(flight),flash=ss(21,0,flight),impact=ss(-1,3,flight-p.hold)*ss(p.hit,2,flight-p.hold);
    add.card(gun,4,4,0xff4112,flash);
    add.card(gun,5.88,2.765,0xffb120,flash,5);
    add.card(pt,1.072,1.072,0xff3a1b,1);
    add.card(pt,.366,.376,0xffda91,1,1,fx.time*7);
    for(let k=0;k<12;k++){
       const at=flight-k*2.3,end=at-2.3;
       if(at<0||end>p.hold)continue;
       add.dash(ball(at),ball(end),.281-k*.013,0xff6732,1-k/12,1-(k+1)/12,3);
       paint.dash(ball(at),ball(end),.33-k*.014,0x9f120d,.67-k/19,.67-(k+1)/19,3);
    }
    if(impact>0){
       const age=(flight-p.hold)/p.hit;
       const radius=age*p.reach;
       crewArc3D(add,pos,Math.max(0,radius-.417),radius+.228,0xff7124,impact,0,Math.PI,.27,27);
       add.card(pos,3.02,4.67*age+.95,0xff4b11,impact);
    }
 }
}
