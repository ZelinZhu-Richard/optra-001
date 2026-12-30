/* The keeper's sketch, in the colours of Pale Finch. An ink stroke
   runs from each shoulder into the folded pinions. The swallows
   return to their own shapes before the courier reaches the pier. */
function otherBrush(root,s){
 const bird=model(s,{crease:.064,extra:`
    float gilt=smoothstep(.35,.72,c.r)*(1.-smoothstep(.13,.32,c.b));
    glow+=c*.31+gilt*vec3(.274,.099,.019);
 `},root);
 bird.castShadow=bird.receiveShadow=false;
 return bird;
}
function otherCrown(root){
 const gold=0xffb429,ink=0x10244d,ivory=0xfff6d5,jade=0x217b89,red=0xea3216;
 const s=new Sheet(false).at(0,0,0),head=branch(root,0,4.046,-8.64);
 // From the underside of the bill up to the scarlet cap.
 const tip=[0,-.72,-5.443];
 for(const d of [-1,1]){
    const base=[d*.706,.037,-.789],ridge=[0,.19,-1.044],peak=[0,.947,.064];
    const chin=[0,-.871,-.329],jaw=[d*.651,-.631,.187],beak=[0,-.429,-.965];
    const brow=[d*.917,.288,-.31],eye=[d*.996,-.019,.035],rear=[d*.679,.192,1.209];
    s.tri(tip,base,ridge,gold).tri(tip,base,beak,0x9e4621)
       .tri(beak,base,chin,ivory).tri(ridge,base,brow,0xffcd61)
       .tri(ridge,brow,peak,ivory).tri(brow,eye,base,ink).tri(base,eye,jaw,ink)
       .tri(jaw,chin,base,ivory).tri(eye,jaw,rear,0x265077).tri(brow,eye,rear,ink)
       .tri(brow,peak,rear,ivory).tri(rear,peak,[0,.398,1.724],ivory)
       .tri(chin,jaw,[0,-.594,1.148],ivory).tri([0,-.594,1.148],rear,jaw,jade)
       .tri(rear,[0,-.594,1.148],[0,.398,1.724],ink);
    // Unequal trailing nibs and a painted lid.
    s.tri(brow,rear,[d*.627,.662,4.127],ink).tri(eye,rear,[d*1.36,.016,3.613],0x177695);
    s.tri([d*.776,.455,-.521],[d*.801,.412,.716],[d*1.1,.93,1.544],0xffba36);
    for(const [x,r,c] of [[.974,.263,ink],[1.003,.207,gold],[1.029,.149,ink],[1.044,.088,0xffde77]]){
       s.at(d*x,.054,-.168,0,0,-d*Math.PI/2).disc(10,r,0,c);
    }
    s.at(0,0,0);
    const side=[d*.497,.771,-.327];
    s.tri([0,.595,-.779],side,[0,1.167,.129],red)
       .tri(side,[d*.447,.716,.672],[0,1.167,.129],0xff4a16)
       .tri([d*.447,.716,.672],[0,1.167,.129],[0,.97,2.084],0xff6d1d);
 }
 otherBrush(head,s);
 return head;
}
function otherHull(root){
 const cream=0xfff3d1,edge=0xffc454,blue=0x1d405e,dark=0x112240,pale=0x84cdd1;
 const s=new Sheet(false).at(0,0,0);
 function hoop(y,z,w,h,slope){
    return Array.from({length:10},(_,i)=>{
       const a=TAU*(i+.5)/10,c=Math.cos(a);
       return [Math.sin(a)*w,y+h*c*Math.cos(slope),z+h*c*Math.sin(slope)];
    });
 }
 const frame=[
    [-.706,5.724,.082,.064,0],[-.19,3.22,1.223,.83,0],[0,1.31,1.697,1.21,0],
    [.073,-1.334,1.689,1.312,0],[.123,-2.744,1.27,1.135,-.17],
    [.296,-3.953,.931,.933,-.45],[.837,-4.583,.805,.781,-1.12],
    [1.776,-4.293,.693,.691,-1.88],[2.573,-4.054,.592,.667,-1.41],
    [3.341,-4.871,.611,.647,-.659],[3.823,-6.538,.513,.558,-.12],
    [3.843,-8.367,.497,.571,0]
 ].map(row=>hoop(...row));
 for(let i=1;i<frame.length;i++){
    const a=frame[i-1],b=frame[i];
    for(let j=0;j<10;j++){
       const k=(j+1)%10,section=Math.abs(4-j);
       const c=i>4?section===4?dark:section===3?i<7?pale:edge:cream:
          section>=3?blue:section===2?i<=2?dark:pale:cream;
       s.quad(a[j],a[k],b[k],b[j],c);
    }
 }
 for(const d of [-1,1]){
    // A pleated fan, ribbons behind the neck, and two trailing feet.
    for(let i=0;i<5;i++){
       const w=d*i*.247;
       const a=[w,.626,1.092],b=[w+d*.4,.548,1.012];
       const m=[w*1.75+d*.161,.291,4.305],tip=[w*2.57,-.131,8.615-i*.842];
       s.tri(a,b,m,i%2?pale:cream).tri(a,m,tip,dark).tri(m,b,tip,i%2?edge:blue);
    }
    const bend=[d*.462,-1.332,5.29],ankle=[d*.61,-1.513,5.181],foot=[d*.573,-2.04,10.135];
    s.quad([d*.322,-.881,1.89],[d*.62,-.743,1.84],ankle,bend,dark)
      .tri(bend,ankle,foot,0xc88028).tri([d*.511,-1.9,9.162],foot,[d*.892,-2.224,10.819],edge);
    for(let j=0;j<5;j++){
       const p=[d*.647,2.78-.193*j,-4.336-j*.097];
       const a=[d*.526,2.227-j*.144,-4.003];
       const b=[d*(1.23+.126*j),2.43-j*.464,-.184-j*.224];
       s.tri(p,a,b,[edge,cream,blue,pale,dark][j]);
    }
 }
 otherBrush(root,s);
}
function otherSail(root,d){
 const s=new Sheet(false).at(0,0,0),tide=d<0;
 const dark=0x132242,edge=0xffb92e,ice=0xfff5d4;
 const tint=tide?0x079c9f:0xed5021,deep=tide?0x15537a:0x8c1736,lip=tide?0x98f6db:0xffab46;
 const span=(t,u,dy=0)=>{
    const sweep=-2.192-.193*Math.sin(t*Math.PI)+1.573*t+3.693*t*t*t;
    const chord=5.238+.842*Math.sin(t*Math.PI)-t*.65-2.75*t*t*t;
    return [d*(1.07+t*14.571),.858-.325*t+.631*Math.sin(u*Math.PI)-u*.636+dy,sweep+u*chord];
 };
 for(let i=0;i<18;i++){
    const u=i/18,k=(i+1)/18,a=(i+.5)/18;
    const band=(x,y,c)=>s.quad(span(u,x),span(k,x),span(k,y),span(u,y),c);
    band(-.08,0,edge);band(0,.097,deep);band(.097,.147,ice);
    band(.147,.319,i%2?tint:deep);band(.319,.377,edge);
    const h=span(a,.597,.193),l=span(u,.377),r=span(k,.377);
    const tip=span(a+.047+.076*a,.958+.131*(i%2)+.23*a,-.146);
    s.tri(l,h,r,i%2?lip:ice).tri(l,h,tip,i%2?tint:deep).tri(r,h,tip,dark);
    const gild=x=>l.map((p,j)=>lerp(p,tip[j],x)+(j===1?.027:0));
    s.tri(gild(.882),h,tip,i%3?lip:edge);
    const rhombus=span(a,.203,.213);
    s.tri(span(u,.231,.041),span(k,.231,.041),rhombus,ice);
 }
 const mesh=otherBrush(root,s);
 mesh.frustumCulled=false;
 const a=mesh.geometry.attributes;
 return {mesh,xyz:a.position.array.slice(),hues:a.color.array.slice(),d};
}
function otherDrawing(parent){
 const root=branch(parent);
 otherHull(root);
 const head=otherCrown(root);
 return {root,head,wings:[-1,1].map(d=>otherSail(root,d))};
}
function otherPaint(v,q,f){
 const rig=v.rig,t=f.t;
 const appear=ss(1.942,3.171,t)*ss(16.163,14.986,t);
 rig.root.visible=appear>0;
 if(!appear)return 0;
 rig.root.position.copy(f.at);rig.root.quaternion.copy(f.basis);
 rig.root.scale.setScalar(appear*f.size);
 const watch=ss(1.17,3.03,t)*ss(6.456,4.313,t)-ss(9.931,11.226,t)*ss(14.849,13.023,t);
 rig.head.rotation.y=-q.home*watch*.396;
 rig.head.rotation.x=.059-.084*Math.abs(watch)-.061*ss(.013,.38,f.age)*ss(1.076,.466,f.age);
 rig.head.rotation.z=.099*Math.sin(f.phase-.781);
 for(const {mesh,xyz,d,hues} of rig.wings){
    const {position:a,color:c}=mesh.geometry.attributes,j=f.j[+(d>0)];
    let reach=0;
    for(const m of q.marks){
       if(m.grade&&m.side===d)reach+=ss(.25,.968,(q.tick-m.time)*STEP);
    }
    for(let i=0;i<a.count;i++){
       const p=otherPin(xyz[i*3],xyz[i*3+1],xyz[i*3+2],j);
       a.setXYZ(i,p.x,p.y,p.z);
       const x=Math.abs(xyz[i*3]),r=hues[i*3],g=hues[i*3+1],b=hues[i*3+2];
       const left=1+5.84*reach-x;
       const gold=r>.59&&b<.19;
       const u=ss(-1.076,.694,left),spool=reach>0?ss(1.116,0,Math.abs(left)):0;
       const frost=.312*r+.412*g+.36*b;
       const write=v=>.53*frost+.17+.24*v;
       c.setXYZ(i,lerp(write(r),r,u)+spool*1.17,lerp(write(g),g,u)+spool*.69,
          lerp(write(b),b,u)+spool*.119+(gold?.348:0)*(1-u));
    }
    c.needsUpdate=a.needsUpdate=true;mesh.geometry.computeVertexNormals();
 }
 return appear;
}

function otherBanks(root){
 const clouds=[];
 for(let i=0;i<113;i++){
    const a=i*2.39996,r=264+hash2(i,3)*305,weight=.721+.166*hash2(i,57);
    const x=-91+Math.cos(a)*r,z=203+Math.sin(a)*r;
    const y=13+hash2(i,5)*98;
    clouds.push({x,y,z,w:68+62*hash2(i,258),h:13+27*hash2(i,9),g:hash2(43,i),eye:0,weight});
 }
 return sparkCloudSheet(root,clouds);
}
function otherLight(q){
 if(q.boat)return ferryDusk(q);
 if(CALM||!['play','pause','photo'].includes(mode))return;
 const t=q.tick*STEP,k=ss(.079,2.048,t)*ss(18.897,15.414,t);
 const wash=(c,amber,indigo)=>c.lerp(tmpB.setHex(amber).lerp(tmpA.setHex(indigo),night),k);
 const night=ss(4.597,9.014,t)*ss(16.326,13.21,t);
 const angle=2.164+.199*q.home;
 U.uSun.value.lerp(V3.set(-Math.sin(angle),.179,-Math.cos(angle)).normalize(),k).normalize();
 wash(U.uSky0.value,0xffc079,0xfeb0a3);
 wash(U.uSky1.value,0xed825e,0x875b97);
 wash(U.uSky2.value,0x164179,0x10104a);
 wash(scene.fog.color,0xef9968,0x9b6295);
 wash(U.uSunCol.value,0xffcd83,0xffb198);
 wash(hemi.color,0xfff3d4,0xe4d4ff);
 wash(hemi.groundColor,0xce8075,0x9366be);
 wash(sun.color,0xffc678,0xffceb2);
 hemi.intensity=lerp(hemi.intensity,2.565-.379*night,k);
 sun.intensity=lerp(sun.intensity,3.323-.582*night,k);
 scene.fog.far=lerp(scene.fog.far,487,k);
 U.uDusk.value=lerp(U.uDusk.value,.156+.399*night,k);
}
