/* Two matches, two different arcs. The thread is a moving mark. Both
   the path drawn in the air and the spark use the same moving end. */
function toyMatch(v){
 const body=toyPart(v,v.floor,s=>{
    s.rod([0,-.301,0],[0,0,0],.032,.027,toyCream,5);
    s.jewel(0,.012,0,.052,.092,.061,toyRed,6,4);
 });
 return (t,aim,launch,hit,goal)=>{
    const fire=ss(aim,aim+.21,t)*ss(hit+.16,hit,t);
    body.visible=t>aim&&t<hit+.172;
    if(!body.visible){
       body.position.set(0,0,0);body.rotation.z=0;body.scale.setScalar(.0001);return;
    }
    const start=crewV(0,-.209,.066);
    v.floor.worldToLocal(v.tuck.arms[1].hand.localToWorld(start));start.y+=.264;
    const u=ss(launch,hit,t);
    const at=h=>crewV().lerpVectors(start,goal,h).add(crewV(0,h*(1-h)*1.36,0));
    const point=at(u);
    body.position.copy(point);body.rotation.z=-u*1.117;body.scale.setScalar(fire);
    for(let j=0;j<13;j++){
       const k=(j+.54)/13;
       if(k<u)continue;
       const p=at(k),m=(j===12?.052:.026)*fire;
       v.lines.star(p.x,p.y,p.z,m,m*2.926,0xffe379,.963,Math.PI*.25);
    }
    v.shine.dot(point.x,point.y+.061,point.z,2.211,0xff8210,1.16*fire);
    v.lines.star(point.x,point.y+.088,point.z,.062*fire,.358*fire,0xffee94,1,.018*t);
    v.spot.position.copy(point);v.spot.intensity=1.571*fire;
 };
}
function toyHedge(v){
 const match=toyMatch(v),bushes=[];
 const cx=.656,cz=-.113;
 for(let j=0;j<14;j++){
    const a=j*TAU/14+.406,x=cx-1.208*Math.cos(a),z=cz+.948*Math.sin(a);
    const bush=toyPart(v,v.floor,s=>{
       const k=.291+.038*Math.sin(14*j);
       s.at(0,.345,0,j*.827);
       s.jewel(0,0,0,.369,.426,.33,j%3?0x747d32:0x9c6230,6,3);
       for(let h=0;h<13;h++){
          const phi=TAU*h/13;
          s.at(0,.146+.031*(h%3),0,phi,.116+.31*(h%2));
          const C=h%3===0?0xda9d32:0x868627;
          s.tri([-.158,.074,k*.67],[.149,.138,k],[0,.697+.17*Math.sin(h+j),k*.536],C);
          s.tri([.149,.138,k],[.046,.543,k*1.361],[0,.697+.17*Math.sin(h+j),k*.536],h%2?0xe4ba3e:0xabb942);
       }
    },x,.038,z);
    const flame=toyPart(v,v.floor,s=>{
       s.wash(1.5).gilt(.241);
       for(let h=0;h<9;h++){
          s.at(.163*Math.cos(h*5),0,.161*Math.sin(h*5),h*2.395,.364*Math.cos(h));
          const y=1.061+.427*Math.sin(h*3.812);
          s.tri([-.242,.02,0],[.183,.026,0],[-.092,y,.051],h%3?0xfc6010:0xffc12a);
          s.tri([.183,.026,0],[.192,.441,-.049],[-.092,y,.051],toyGold);
       }
    },x,.113,z);
    bushes.push({bush,flame,x,z,at:3.483+Math.min(j,14-j)*.359});
 }
 return t=>{
    const push=ss(1.472,1.909,t)*ss(4.014,3.296,t);
    const gaze=ss(7.694,8.37,t);
    const run=ss(5.941,7.754,t);
    toyAct(v.tuck,t,lerp(-1.898,cx,run),.062,.639-.63*run,{
       reach:push*1.18,look:gaze*.471,walk:ss(5.82,6.18,t)*ss(7.836,7.458,t),
       angle:1.623-.869*gaze,lean:-.16*push});
    const a=bushes[0];
    match(t,1.369,2.849,3.483,crewV(a.x,.473,a.z));
    for(let j=0;j<14;j++){
       const b=bushes[j],f=t-b.at,heat=ss(0,.226,f)*ss(1.46,.692,f);
       const {x,z}=b;
       b.bush.scale.setScalar(1-.923*ss(.119,1.072,f));
       b.flame.visible=heat>.007;
       b.flame.scale.set(heat,heat*(.887+.171*Math.sin(18*t+j)),heat);
       b.flame.rotation.z=.192*Math.cos(8*t-j);
       if(!b.flame.visible)continue;
       v.shine.dot(x,.737,z,2.414*heat,0xffa02f,.977*heat);
       for(let k=0;k<4;k++){
          const h=(f*1.461+j*.161+k*.277)%1;
          v.shine.dot(x+.432*Math.sin(j*7+k)+.379*h,.49+h*1.214,z,.313*heat,toyFoil,1-h);
       }
    }
    toyFind(v,t,cx,1.157-.773*ss(4.46,6,t),cz,7.48);
 };
}

function toyArch(v){
 const match=toyMatch(v),x=.682,z=.194;
 toyPart(v,v.floor,s=>{
    // Two leaves tied over the delivery line. Their ribs and kite
    // strings are narrow enough to see the swinging target through.
    s.at(x,0,-.34);
    for(const d of [-1,1]){
       const a=[1.856*d,.04,.364],b=[.893*d,2.584,.183],c=[.516*d,2.33,-.674],e=[1.27*d,.056,-.692];
       const edge=[1.438*d,1.106,.718];
       s.tri(a,b,edge,0xc23015);s.tri(b,c,edge,0xf1641c);
       s.tri(a,edge,e,0xfea329);s.tri(c,e,edge,0xba2318);
       s.tri(e,c,b,0xe4622b);
       s.gilt(.23).rod(a,b,.032,.028,toyGold,5);
       s.rod(a,edge,.019,.014,toyFoil,5);
       s.rod(edge,b,.019,.014,toyFoil,5);
       s.rod(b,[0,2.482,.717],.016,.014,toyCream,5);
       for(let j=0;j<3;j++){
          const u=j/3,h=[d*(1.24+.23*u),1.253-u*.825,.787];
          s.rod(h,[h[0],h[1]-.125,h[2]],.028,.035,toyGold);
       }
    }
    s.box(0,2.362,.024,1.579,.121,1.18,0x9a1c17);
    const l=[-1.056,2.601,.512],r=[1.026,2.601,.512];
    s.tri(l,[0,2.765,-.931],r,toyFoil);
    s.tri(l,[0,2.212,.736],r,toyRed);
    s.tri(l,[-.725,2.226,.544],[0,2.212,.736],0x9c1e10);
    s.gilt(.681).rod(l,r,.024,.024,toyFoil);
    toyDisk(s,0,2.47,.702,.146,.112,0xf47a19,9);
    s.gilt(.819).at(x,2.465,.437,0,Math.PI*.5);
    stampWax(s,'Star',.137,0,toyFoil);
    for(let j=0;j<9;j++){
       const a=.943+j*.416;
       s.at(.166-Math.cos(a)*2.31,.047,-.179-Math.sin(a)*1.071);
       s.gilt(.106).rod([0,0,0],[0,.29,0],.014,.017,0x75372b,6);
       s.gilt(.65).jewel(0,.427,0,.139,.224,.127,0xe43516,6,4);
       s.jewel(0,.43,0,.155,.159,.151,toyGold,6,4);
    }
 });
 const cord=toyPart(v,v.floor,s=>s.gilt(.467).rod([0,0,0],[0,-1,0],.027,.026,toyCream),x,2.361,z);
 const box=toyPart(v,v.floor,s=>{
    s.box(0,0,0,.832,.539,.568,0xa44016,0xe29e49);
    s.box(0,0,0,.123,.551,.582,toyGold);
    s.box(0,0,0,.838,.548,.073,toyFoil);
    s.gilt(.382).box(0,.226,0,.873,.107,.596,0xe3581a);
 });
 return t=>{
    const aim=ss(.946,1.339,t)*ss(3.89,3.1,t),gaze=ss(7.674,8.42,t);
    const run=ss(5.428,7.535,t),swing=.142*Math.cos(t*3.616);
    const burn=ss(3.462,4.217,t),drop=ss(4.026,4.884,t);
    const jolt=ss(4.842,5.091,t)*ss(5.349,5.121,t);
    toyAct(v.tuck,t,lerp(-1.947,x,run),.054,.708-.127*run,{
       reach:1.443*aim,look:.36+.183*aim-.43*drop+.521*gaze,
       walk:ss(5.35,5.621,t)*ss(7.569,7.201,t),angle:1.575-.873*gaze,lean:-.163*aim});
    cord.rotation.z=swing;
    cord.scale.y=1.202-.982*burn;
    const mark=crewV(x+.668*Math.sin(swing),2.361-.668*Math.cos(swing),z);
    match(t,.993,2.605,3.46,mark);
    const f=ss(3.447,3.655,t)*ss(4.462,4.081,t);
    if(f){
       const y=mark.y+.5*burn;
       v.lines.star(mark.x,y,z,.084*f,.723*f,toyFoil,f,t*5.445);
       v.shine.dot(mark.x,y,z,2.715,0xff7034,f*1.774);
       v.spot.position.set(mark.x,y,z+.236);v.spot.intensity=1.311*f;
    }
    box.position.set(x+1.273*Math.sin(swing)*(1-drop),lerp(1.021,.324,drop)+.106*jolt,z);
    box.rotation.set(0,-.144,swing*(1-drop)-.197*jolt+.347*ss(5.664,6.512,t));
    box.scale.setScalar(1-ss(5.716,6.581,t)*.998);
    toyFind(v,t,box.position.x,box.position.y+.078+.288*ss(5.601,6.189,t),z+.364,7.433,.827);
 };
}
