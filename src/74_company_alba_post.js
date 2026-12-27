/* A letter that sank. The original letter still belongs to the
   island. This impression takes its words directly from the journal. */
function crewAlbaStationery(){
 const sheet=document.createElement('canvas'),a=sheet.getContext('2d');
 sheet.width=1296;sheet.height=944;
 const rnd=rng(93347);
 const cream=a.createLinearGradient(0,0,1114,837);
 cream.addColorStop(0,'#fffbdb');cream.addColorStop(.58,'#ffe8b3');cream.addColorStop(1,'#ffd996');
 a.fillStyle=cream;a.fillRect(0,0,1296,944);
 for(let i=0;i<33;i++){
    const x=rnd()*1296,y=rnd()*978,r=9+132*rnd();
    const wash=a.createRadialGradient(x,y,0,x,y,r);
    wash.addColorStop(0,'#67739c09');wash.addColorStop(.823,'#b7957617');
    wash.addColorStop(.924,'#b6695121');wash.addColorStop(1,'#ac7f5c00');
    a.fillStyle=wash;a.fillRect(x-r,y-r,2*r,2*r);
 }
 for(let i=0;i<22900;i++){
    a.fillStyle=i%2?'#69283b19':'#fffce044';
    a.fillRect(rnd()*1296,rnd()*944,.76+2.2*rnd(),.48+1.74*rnd());
 }
 a.strokeStyle='#a14836';a.lineWidth=3;a.strokeRect(27,27,1242,890);
 a.strokeStyle='#ba705a';a.lineWidth=1.2;a.strokeRect(37,37,1222,870);
 for(let i=0;i<45;i++)for(const y of [16,927]){
    a.fillStyle=i%3?'#b2563c':'#8a735c';
    a.fillRect(30+i*27.67,y,16,5);
 }
 const path=(line,color,width=0)=>{
    const p=new Path2D(line);
    if(width){a.strokeStyle=color;a.lineWidth=width;a.stroke(p);}
    else{a.fillStyle=color;a.fill(p);}
 };
 a.lineJoin=a.lineCap='round';
 a.textAlign='left';
 const ink='#33273d',seal='#ae3429',honey='#d38040';
 a.save();a.translate(99,153);a.rotate(-.022);
 a.fillStyle=seal;a.font='italic 62px Georgia,serif';
 a.fillText('To the keeper at Sitting Crane,',0,0,836);
 const words=MAIL.find(m=>m.id==='tarn').note.split(' ');
 const rows=[[],[],[],[]];
 const ends=['bird','left','I’d'];
 let row=0;
 for(const word of words){
    rows[row].push(word);
    if(word===ends[row])row++;
 }
 a.font='italic 72px Georgia,serif';a.fillStyle=ink;
 for(let i=0;i<rows.length;i++){
    const top=176+i*116;
    a.save();a.translate(14+7*rnd(),top);a.rotate(-.011+rnd()*.021);
    a.fillText(rows[i].join(' '),0,0,1067);
    a.fillStyle='#96564f57';a.fillRect(-4,21,1069,1.6);
    a.restore();
 }
 a.restore();
 // Old cancellation, from before the ink ran.
 a.save();a.translate(1094,159);a.rotate(-.163);
 for(const r of [109,101,86]){
    a.beginPath();a.arc(0,0,r,0,TAU);a.lineWidth=r===109?6:3;
    a.strokeStyle='#993032ae';a.stroke();
 }
 path('M -82 -14 L -40 -52 L -31 -46 L -46 -44 L -37 -4 L -19 0 L 9 -64 L 15 -17 L 64 -36 L 22 10 L 63 19 L 3 31 L -46 6 L -51 -36 Z',seal);
 path('M -19 0 L -8 14 L 61 -33 L 5 -15 Z',honey);
 a.fillStyle=seal;a.textAlign='center';a.font='bold 26px Georgia,serif';a.fillText('W I N G',0,63);
 a.restore();
 // Two little wool mittens joined by their string.
 a.save();a.translate(156,749);a.rotate(-.211);
 path('M 1 9 C -13 -31 13 -56 51 -25 C 103 20 164 -43 171 15',seal,6);
 for(const d of [-1,1]){
    a.save();a.translate(d<0?8:167,d<0?0:14);a.scale(-d,1);a.rotate(-.176);
    path('M -37 3 L 27 0 L 34 22 C 64 10 77 39 38 62 L 36 92 C 36 135 -40 129 -41 96 Z',seal);
    path('M -43 0 L 31 -4 L 35 18 L -43 23 Z','#c74838');
    path('M -26 59 l 19 -20 l 22 19 l -18 23 Z','#ffcc85');
    path('M -15 59 l 9 -10 l 10 10 l -9 11 Z',seal);
    a.restore();
 }
 a.restore();
 a.save();a.translate(789,732);a.rotate(-.084);
 path('M -22 39 Q -6 -51 4 2 T 27 98 L 62 -6 Q 62 84 89 90 Q 139 -2 109 -7 M 116 89 L 135 44 L 128 68 Q 167 25 166 54 M 165 75 Q 218 46 198 41 C 161 38 137 128 227 60 M 215 89 L 235 44 L 223 77 Q 274 13 263 69 Q 263 106 298 57',ink,7);
 path('M -14 132 Q 111 90 356 111',seal,4);
 a.restore();
 for(const y of [296,641]){
    const fold=a.createLinearGradient(0,y-43,0,y+22);
    for(const [key,c] of [[0,'#c0845400'],[.58,'#92493339'],[.68,'#ffffcf86'],[1,'#fffed800']])fold.addColorStop(key,c);
    a.fillStyle=fold;a.fillRect(0,y-43,1296,65);
 }
 const map=new THREE.CanvasTexture(sheet);map.colorSpace=THREE.SRGBColorSpace;
 map.anisotropy=4;
 return map;
}

// Two scored hinges across the short edge. Each strip keeps its
// material length as the lips open, even near the curl at the end.
function crewAlbaLeaf(){
 const cols=38,rows=32,count=(cols+1)*(rows+1);
 const pos=new THREE.BufferAttribute(new Float32Array(count*3),3);
 const uv=new THREE.BufferAttribute(new Float32Array(count*2),2);
 const dye=new THREE.BufferAttribute(new Float32Array(count*3),3);
 const faces=[];
 const g=new THREE.BufferGeometry();
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const k=i*(cols+1)+j;
    uv.setXY(k,j/cols,i/rows);
    if(i&&j)faces.push(k-cols-2,k-cols-1,k-1,k-1,k-cols-1,k);
 }
 g.setIndex(faces);g.setAttribute('position',pos);g.setAttribute('uv',uv);g.setAttribute('color',dye);
 pos.setUsage(THREE.DynamicDrawUsage);dye.setUsage(THREE.DynamicDrawUsage);
 return {g,pos,dye,cols,rows};
}
function crewAlbaUnseal(leaf,k,t){
 const {pos,dye,cols,rows}=leaf;
 const lower=1-ss(.323,.976,k),upper=1-ss(.011,.69,k);
 const width=.437,height=width*(944/1296);
 const crease=height*6/rows;
 for(let i=0;i<=rows;i++){
    const y=(i/rows-.5)*height,d=i<10?-1:i>22?1:0;
    const fold=d<0?lower:upper;
    const lip=d*(Math.abs(y)-crease);
    const roll=d?(d>0?2.851:3.041)*fold+.082+.077*Math.sin(t*4+i*.067):0;
    const angle=d*roll;
    const flat=d?d*(crease+Math.abs(lip)*Math.cos(roll)):y;
    const bend=d?lip*Math.sin(angle):0;
    const light=.926+.067*Math.cos(angle)-.098*Math.sin(angle);
    for(let j=0;j<=cols;j++){
       const u=j/cols;
       const curl=.237*(u-.5)+.173*u*Math.sin(2.973*t+u*3.377);
       const x=width*(u-.5)*(1-.084*curl*curl);
       const tear=j===0||j===cols||i===0||i===rows;
       const rough=tear?.00082*Math.cos(i*3.421+j*7.161):0;
       const wave=.0063*u*Math.sin(u*3.4+t*4+i*.093);
       const z=bend+wave-curl*x*.29+rough;
       const n=i*(cols+1)+j;
       pos.setXYZ(n,x+rough,flat+wave*.122-rough,z);
       dye.setXYZ(n,light,light,light-.036);
    }
 }
 pos.needsUpdate=dye.needsUpdate=true;
 return leaf;
}
function crewAlbaLetter(v,q){
 const w=q.alba,o=w?.keeper,p=o?.iro?.film;
 let card=v.cranePost;
 if(card)card.mesh.visible=false;
 if(!(p?.present>0))return;
 if(!card){
    card=v.cranePost=crewAlbaLeaf();
    const map=typeof document==='undefined'?null:crewAlbaStationery();
    const material=new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,vertexColors:true});
    if(map){
       v.live.push(()=>map.dispose());
       material.onBeforeCompile=s=>{
          s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
           if(!gl_FrontFacing){
              vec2 v=vMapUv;
              float ink=smoothstep(.12,.57,diffuseColor.r);
              vec3 back=vec3(1.,.792,.459);
              float wave=abs(fract(v.y*5.+.15*sin(v.x*15.))-.5);
              back-=vec3(.267,.236,.109)*(1.-smoothstep(.004,.013,wave))*.54;
              float dotmark=length((v-.5)*vec2(1.372,1.));
              back=mix(back,vec3(.553,.064,.049),1.-smoothstep(.097,.102,dotmark));
              diffuseColor.rgb=mix(back,diffuseColor.rgb,.09*(1.-ink));
           }`);
       };
       material.customProgramCacheKey=()=>'SittingCranePost';
    }
    const mesh=card.mesh=new THREE.Mesh(card.g,material);
    mesh.frustumCulled=false;mesh.name='A letter that sank';v.sc.add(mesh);
 }
 const t=w.t*CREW_DT;
 const seen=w.mode==='home',age=w.moment;
 crewAlbaUnseal(card,seen?ss(22,371,age):0,t);
 const m=card.mesh;
 const hand=crewAlbaFollowJoint(v.foes.get(o),'hand-1',crewAlbaFrameOf(o,-.15,1.435,.523));
 m.visible=true;
 m.rotation.set(-.426+.091*Math.sin(2.78*t)+.154*p.offer,o.yaw+.159-.038*Math.cos(t*3.16),
    -.099+.047*Math.sin(4.29*t),'YXZ');
 const drift=seen?ss(956,1062,age):ss(878,714,age);
 const delta=crewV(.237,.048+drift*.137,-.043-drift*1.671).applyQuaternion(m.quaternion);
 m.position.copy(hand).add(delta);
 m.scale.setScalar(seen?1-ss(929,1034,age):ss(718,797,age));
}
function crewAlbaMacro(post,center,cam,u,aspect){
 const m=post.mesh;
 const local=(x,y,z)=>crewV(x,y,z).applyQuaternion(m.quaternion).add(m.position);
 const z=lerp(.324,.289,u);
 const zoom=Math.max(.24,.293/aspect);
 center.copy(local(-.008+.034*u,.019-.057*u,0));
 cam.copy(local(.083+.016*u,.056-.083*u,z));
 return Math.atan2(zoom,.314)*360/Math.PI;
}
