/* The lamp on the face of a letter. The discs are cut from the
   island's own contours. They stack on the wax at the beginning of
   the shot and collapse back into the spark that escapes it. */
function pocketPrint(host,clay){
 const m=flatModel(clay,host),v=m.geometry.attributes;
 m.material.fog=false;
 for(let i=0;i<v.normal.count;i++){
    const x=v.normal.getX(i),y=v.normal.getY(i),z=v.normal.getZ(i);
    const h=.696+.344*Math.abs(y*.84+z*.333-x*.481);
    v.color.setXYZ(i,v.color.getX(i)*h,v.color.getY(i)*h,v.color.getZ(i)*(.76*h+.232));
 }
 return m;
}
function pocketDial(root){
 const s=new CrewClay(),night=0x102847,dawn=0x214d72;
 const dot=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z];
 const band=(a,b,r,w,z,hue)=>s.quad(dot(a,r,z),dot(b,r,z),dot(b,r+w,z),dot(a,r+w,z),hue);
 const n=96;
 for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n;
    s.tri([0,0,0],dot(a,2.83,0),dot(b,2.83,0),i%2?night:0x122f4d);
    band(a,b,1.79,1.108,.008,i%2?0x173955:0x17324e);
    band(a,b,2.761,.242,.016,0x752d22);
    band(a,b,2.82,.102,.024,i%2?crewOld:crewGold);
    band(a,b,2.936,.028,.025,crewFoil);
    band(a,b,2.66,.024,.022,crewGold);
    band(a,b,2.41,.012,.011,dawn);
    s.tri(dot(a-.017,2.785,.029),dot(a+.017,2.785,.029),dot(a,i%4?2.704:2.507,.029),i%2?crewOld:crewGold);
    if(!(i%4)){
       const ray=3.164+.112*Math.cos(4*a);
       const hue=i%8?crewFoil:crewGold;
       s.tri(dot(a-.029,2.851,.033),dot(a+.029,2.851,.033),dot(a,ray,.053),hue);
    }
 }
 const rand=rng(1716);
 for(let i=0;i<79;i++){
    const u=rand()*TAU,r=Math.sqrt(rand())*2.54;
    const x=Math.cos(u)*r,y=Math.sin(u)*r,h=.029+(i%9?0:.084);
    s.tri([x-h*.53,y,.022],[x,y+h,.021],[x+h*.53,y,.022],crewFoil);
    s.tri([x-h*.53,y,.022],[x,y-h,.021],[x+h*.53,y,.022],crewGold);
 }
 const m=pocketPrint(root,s);m.position.set(0,1.409,-2.314);
 return m;
}
/* Each neighbouring facet has its own crease, but shares the ridge
   line with the next fold. The last paper layer has a torn snowline. */
function pocketRidge(S,i,outline,h){
 const n=outline.length,high=i>2;
 const moss=[0,0x47a665,0x338767,0x347477,0x65859b,0xe6f7ee][i];
 const stone=[0,0x3b7f64,0x21565e,0x1d465a,0x28415e,0x44748b][i];
 const sky=[0,0xffc459,0x89cc6b,0x6ab5ac,0xbeebea,0xfffceb][i];
 const foot=i===3?1.34:1.216,peak=i===5?.88:.953;
 const row=(k,level)=>{
    const a=(k%n)/n*TAU,j=outline[k%n];
    const t=.58*Math.sin(7*a+i)+.23*Math.cos(17*a)+.19*Math.cos(13*a-i);
    const R=level===0?foot+.123*t:level===1?1.061+.119*t:peak+.075*t;
    const y=level===0?-.097:level===1?h*(.46+.34*t):h;
    return [R*j[0],y,R*j[1]];
 };
 for(let k=0;k<n;k++){
    const a=row(k,0),b=row(k+1,0),d=row(k,1),e=row(k+1,1),p=row(k,2),z=row(k+1,2);
    const light=.651+.512*Math.cos(k*TAU/n+1.92);
    const ice=i===5||i===4&&Math.cos(19*k-.88)>.4;
    S.tri(a,b,e,crewPaint(stone,.87+.163*light));
    S.tri(a,e,d,crewPaint(k%4?stone:moss,.796+.41*light));
    S.tri(d,e,p,crewPaint(ice?0xb5d8e9:moss,.881+.246*light));
    S.tri(p,e,z,ice?0xfff5df:crewPaint(k%5?moss:sky,.769+.313*light));
    S.tri([0,h,0],z,p,high?sky:moss);
 }
}
function pocketValley(s,i,h,r,w,lights){
 const areas=[
    [[.79,.53],[.846,.39],[1.01,.36],[1.26,.35],[1.44,.29],[1.69,.43],[1.97,.41],[2.43,.53],[2.59,.49],[2.74,.33],[2.94,.32],[.029,.52],[-.34,.57],[-.91,.54],[-1.367,.521],[-2.074,.52],[-2.44,.37],[-2.66,.5]],
    [[.13,.56],[.31,.496],[.54,.47],[1.93,.54],[2.11,.447],[2.32,.327],[2.73,.39],[3.11,.58],[-.37,.57],[-1.3,.53],[-1.81,.58],[-2.911,.33]],
    [[-.14,.461],[.381,.32],[.677,.41],[1.318,.28],[2.577,.476],[2.81,.33],[-.91,.434],[-1.39,.53],[-2.63,.58]],
    [[.06,.315],[.42,.418],[2.72,.261],[-.719,.417],[-2.182,.512]],
    [[2.963,.258],[.253,.236]]
 ][i];
 if(!areas)return;
 for(const [j,[a,size]] of areas.entries()){
    const radius=ringAt(r,a)*w*(i?.923:.869);
    s.at(radius*Math.cos(a),h-.037,.716*radius*Math.sin(a),.72*a);
    const home=i===0&&[0,5,7,8,14].includes(j)||i===1&&[1,3,6].includes(j)||i===2&&j===2;
    if(home){
       folioHouse(s,size,0xfff0c9,j%3?0xca2e27:0x88212b);
       // Start in the nearer of the two front windows.
       const at=i===0?({0:2,5:5,7:4,8:0})[j]:i===1?({1:3,3:1})[j]:null;
       if(at!=null)lights.push({site:crewV(...s.T([0,size*.446,size*(Math.cos(.72*a)<0?-.44:.44)])),at});
    }
    else folioTree(s,size*(i>2?1.19:1.6),[0xe7411d,0xff9924,0xb52431,0x013c45,0x095054][(j+i)%5],i<2&&!!(j%2));
 }
}
function pocketHill(parent){
 const levels=[],windows=[];
 const heights=[.206,.442,.526,.742,.548,.374];
 for(let i=0;i<heights.length;i++){
    const s=new CrewClay(),h=heights[i],outline=i?TIERS[i-1].r:COAST;
    const w=[.0177,.0232,.0237,.0296,.031,.0322][i];
    const points=folioContour(outline,w,w*.716,48);
    if(!i){
       s.lathe([[-.837,.818,.588],[-.717,1.739,1.14],[-.408,2.941,1.951],
          [-.271,3.48,2.49],[-.185,3.567,2.576],[-.124,3.691,2.68],[.01,3.747,2.723]],
          64,(a,b)=>[0,0xe89431,0x9b2d27,0x183550,crewOld,crewGold,a%2?0x1d83a7:0x2b9eb5][b]);
       folioBank(s,points,0,h,0xf9d982,0xe4a356,true);
    }else pocketRidge(s,i,points,h);
    const lights=[];
    pocketValley(s,i,h,outline,w,lights);
    const node=pocketPrint(parent,s);
    levels.push({node,h});
    for(const mark of lights)windows.push({...mark,frame:node});
 }
 const house=new CrewClay();
 folioLantern(house);
 const lamp=pocketPrint(parent,house);
 return {levels,lamp,windows};
}
function pocketModel(cover){
 const root=branch(cover),hill=branch(root),dial=pocketDial(root);
 const m=pocketHill(hill);
 return {root,hill,dial,...m,roads:pocketRoads(cover),
    lines:chaseInk(root,11,658),shine:chaseGlows(root,12,48),
    stamp:crewV(),wick:crewV(),spot:crewV(),tip:crewV()};
}

function pocketLamp(v,q,age){
 const {lines,shine,root,lamp,wick,tip,spot}=v;
 const t=q.t+sparkLaunch,lit=ss(.013,.176,age),bang=ss(0,.116,age)*ss(.56,.142,age);
 // Sprite diameter is in world units even after the lens moves in.
 const glow=(x,y,z,radius,hue,level)=>shine.dot(x,y,z,root.scale.x*radius,hue,level);
 lines.clear();shine.clear();
 root.worldToLocal(lamp.localToWorld(wick.set(0,.417,0)));
 const warm=ss(1.163,1.632,t);
 const power=lit+.113*warm;
 lamp.material.color.setRGB(.52+.74*power,.53+.57*power,.77+.226*power);
 for(const {node} of v.levels)node.material.color.setRGB(.389+.693*power,.61+.416*power,.856+.117*power);
 const c=0xffc829,leaf=0xfff2ad;
 const y=1.409,z=-2.17;
 const out=2.558*lit;
 for(let j=0;j<2;j++){
    const side=j*2-1;
    lines.circle(0,y,z,2.639,.061,0xff9914,.92*lit,Math.PI*.5,Math.PI*.5+side*3.142*lit,41);
    lines.circle(0,y,z,2.635,.021,leaf,.93*lit,Math.PI*.5,Math.PI*.5+side*3.142*lit,41);
    const angle=Math.PI*.5+side*Math.PI*lit;
    const px=Math.cos(angle)*out,py=Math.sin(angle)*out+y;
    glow(px,py,z,1.35,0xffaf31,bang);
    if(lit>0)lines.star(px,py,z,.056,.32,leaf,bang,age);
 }
 const shineAt=.391+.083*Math.sin(11*t);
 glow(wick.x,wick.y,wick.z+.19,.868+1.554*lit+2.14*bang,0xff9228,(shineAt+.428*lit+.26*bang)*power);
 glow(wick.x,wick.y,wick.z+.268,.496+1.326*lit,0xffe969,.136+.946*lit);
 lines.star(wick.x,wick.y,wick.z+.3,.033+.061*lit,.224+.416*lit+.443*bang,0xfff6c9,.271+.672*lit,.108*t);
 if(lit){
    // Send a wave of light through the contour cuts, then to the sky.
    for(let i=0;i<6;i++){
       const a=i*TAU/6+.194+t*.168;
       const u=1-(1-ss(.016+i*.056,.551+i*.056,age))**2;
       const end=2.634;
       tip.set(end*Math.cos(a),y+end*Math.sin(a),z);
       spot.lerpVectors(wick,tip,u);
       spot.y+=Math.sin(u*Math.PI)*.622;
       const hue=i%2?0xffca4a:0xffecd3;
       lines.star(spot.x,spot.y,spot.z,.069,.346,hue,u,a);
       glow(spot.x,spot.y,spot.z,1.261,c,.781*u);
       lines.line(wick.x,wick.y,wick.z,spot.x,spot.y,spot.z,.034,.018,c,.62*(1-u),.8*(1-u));
    }
    for(let i=0;i<33;i++){
       const u=(i*.371+age*.88)%1,a=i*12.2761;
       const d=(1.53+1.885*lit)*Math.sqrt(u);
       const x=wick.x+Math.cos(a)*d,h=wick.y+Math.sin(a)*d*.73,z0=wick.z+u*.61;
       const alpha=Math.sin(Math.PI*u)*lit;
       lines.star(x,h,z0,.022,.069+.058*bang,i%2?leaf:c,alpha,a+u);
       glow(x,h,z0,.394,0xffbc32,.93*alpha);
    }
 }
 lines.finish();shine.finish();
}
function pocketOpen(f){
 return !CALM&&!f.race&&!f.drill&&!f.board&&f.q.t<-.876;
}
function pocketRise(r,f,lens){
 if(r.toy)r.toy.root.visible=r.toy.roads.root.visible=false;
 if(!f||CALM||f.race||f.drill||f.board)return;
 const {q}=f,clock=q.t+sparkLaunch;
 if(clock<0||clock>=1.862)return;
 const cover=r.letters[5],v=r.toy||(r.toy=pocketModel(cover));
 const {root,hill,stamp,spot,dial,levels,lamp}=v;
 root.visible=true;
 const age=f.stamp==null?-1:q.t-f.stamp;
 const up=ss(.041,.615,clock),away=ss(1.197,1.862,clock);
 const lift=up*(1-away),pop=ss(.013,.176,age)*ss(.534,.167,age);
 const narrow=ss(1.14,.433,lens.aspect);
 cover.localToWorld(stamp.set(.008,-.014,.081)).applyMatrix4(lens.matrixWorldInverse);
 const d=-stamp.z*(1-.364*lift);
 const half=d*Math.tan(lens.fov*.5*DEG);
 // The hinge remains on the actual moon. Once the letters part,
 // lean out of their way, then fold back along the same sightline.
 const size=Math.max(.0001,(.001+.176*lift+.007*pop)*Math.min(1,lens.aspect*1.021));
 const width=half*size;
 spot.copy(stamp);spot.z=-d;
 spot.x=lerp(stamp.x*(1-.364*lift),.018*half,lift*.92);
 spot.y=lerp(stamp.y*(1-.364*lift),(.076-.02*narrow)*half,lift)-1.196*width;
 cover.worldToLocal(spot.applyMatrix4(lens.matrixWorld));
 root.position.copy(spot);
 root.quaternion.copy(cover.quaternion).invert().multiply(lens.quaternion);
 root.scale.setScalar(width);
 const unfold=ss(.04,.576,clock)*(1-ss(1.313,1.858,clock));
 dial.rotation.z=.098*clock-.721*(1-up)+.35*away;
 dial.scale.setScalar(.001+.999*unfold);
 hill.rotation.set(.293+.097*(1-ss(0,1.2,clock)),.527-.941*ss(0,1.813,clock)+.379*(f.wrist||0)*lift,-.067+.078*up,'YXZ');
 let rise=0;
 for(let i=0;i<levels.length;i++){
    const {node,h}=levels[i];
    const k=ss(.068+i*.043,.514+i*.052,clock)*ss(1.844-i*.044,1.47-i*.051,clock);
    node.position.y=rise;
    node.scale.set(.047+.953*k,.021+.979*k,.047+.953*k);
    rise+=h*node.scale.y;
 }
 const house=ss(.21,.738,clock)*ss(1.59,1.244,clock);
 lamp.scale.setScalar(.001+1.473*house);
 lamp.position.y=rise;
 v.focus=d-.29*width;v.raised=ss(.117,.484,lift);
 pocketLamp(v,q,age);
 pocketLetters(v,r,lens,clock,age);
}

/* Six windows in the little town light up in sequence. The sparks
   leave the actual buildings and end at the matching wax seals. */
function pocketRoads(cover){
 const root=branch(cover);
 return {root,lines:chaseInk(root,10,612),shine:chaseGlows(root,11,29),
    start:crewV(),end:crewV(),now:crewV(),last:crewV()};
}
function pocketLetters(v,r,lens,t,age){
 const {root,lines,shine,start,end,now,last}=v.roads;
 root.visible=false;
 if(age<0||t<.419||t>1.861)return;
 root.visible=true;
 root.position.copy(v.root.position);
 root.quaternion.copy(v.root.quaternion);
 lines.clear();shine.clear();
 const half=Math.tan(.5*lens.fov*DEG);
 const h=half*root.worldToLocal(lens.position.clone()).z;
 const width=h*Math.min(1.17,lens.aspect);
 const gold=0xffb332,flare=0xfff7b2;
 for(let i=0;i<6;i++){
    const {frame,site,at}=v.windows[i];
    root.worldToLocal(frame.localToWorld(start.copy(site)));
    root.worldToLocal(r.letters[at].localToWorld(end.set(0,-.018,.064)));
    const tick=Math.min(age,t-.438);
    const awaken=ss(.079+i*.03,.194+i*.031,tick);
    const depart=ss(.059,.192,age)*ss(1.858,1.429,t);
    const alpha=awaken*depart;
    shine.dot(start.x,start.y,start.z,h*.223,gold,1.624*alpha);
    lines.star(start.x,start.y,start.z,h*.016,h*.069,flare,alpha,0);
    const delay=Math.max(.746,t-age+.062);
    // Give a late launch a shorter arc. All six seals are free of
    // the rig before the swallow crosses the lamp.
    const window=Math.max(.15,1.725-delay);
    const phase=(t-delay)/window-.036*i;
    const u=ss(0,.628,phase);
    if(!u)continue;
    const show=ss(1.862,1.691,t);
    const a=.156+.656*(1-u);
    const across=(at===0||at===1||at===4?-1:1);
    const swing=at===5?.313:at===2?.221:at===3?.347:.243;
    const d=at===1||at===2||at===0?1:-1;
    const spread=ss(.17,.45,window);
    let w0=0,f0=0;
    for(let j=0;j<=19;j++){
       const k=j/19,y=Math.max(0,u-.51*(1-.764*ss(.699,1.079,phase))*(1-k));
       const arch=Math.sin(y*Math.PI);
       now.lerpVectors(start,end,y);
       now.x+=width*across*swing*arch*spread;
       now.y+=h*arch*(.12+d*.187+.109*Math.sin(6*y+i)*spread);
       now.z+=h*arch*(.31+.474*spread);
       const depth=Math.max(.07,h-now.z*half);
       const w=depth*(.0034+.0031*k);
       const fade=show*k*ss(1.09,.684,phase);
       if(j){
          lines.line(last.x,last.y,last.z,now.x,now.y,now.z,w0*2.73,w*2.73,0xfe6e15,f0*.569,fade*.569);
          lines.line(last.x,last.y,last.z,now.x,now.y,now.z,w0,w,flare,f0,fade);
       }
       w0=w;f0=fade;last.copy(now);
    }
    const flareSize=(h-now.z*half)*(.051+.023*a)*ss(0,.109,phase);
    lines.star(now.x,now.y,now.z,.187*flareSize,1.636*flareSize,0xfff7b4,.98*show,t+i);
    shine.dot(now.x,now.y,now.z,flareSize*5.11,gold,show);
 }
 lines.finish();shine.finish();
}
