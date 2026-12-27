/* Three young letter rays. The marks, eyes, gills and folds are
   printed on both sides of one skin. Coordinates here describe
   the unfolded sheet, with the mouth facing local -Z. */
const CREW_RAY_INK=[
 [0x462551,0x893450,0xdc4930,0xff9252,0xffd772,0xffead1],
 [0x161d4c,0x333677,0x555ada,0x9489ff,0x82fff2,0xe9eeff],
 [0x09294c,0x0a5262,0x138779,0x75c876,0xffdc68,0xffebbc],
 [0x192245,0x243b64,0x205c80,0x32d6cb,0xffc246,0xffedbe],
 [0x161433,0x482059,0xc01c4c,0xff7554,0x6ffff3,0xfff3db],
 [0x1a1736,0x202963,0x205795,0xff9328,0xffea8b,0xfff7cc]
];
const CREW_RAY_FOLDS=[
 // Span, leading and trailing edges, camber, thickness
 [0,-6.98,8.44,.14,2.13],[1.36,-7.02,8.1,.14,2.02],[2.79,-6.78,7.47,.25,1.54],
 [3.82,-5.872,6.94,.258,1.084],[5.391,-5.19,6.08,.345,.894],
 [7.268,-4.266,5.763,.391,.716],[9.859,-3.131,5.516,.396,.567],
 [12.349,-1.88,5.38,.464,.412],[14.911,-.62,5.33,.53,.348],
 [17.017,.642,5.069,.67,.282],[18.735,1.921,4.743,.976,.17],
 [20.298,3.146,4.227,1.418,.087],[21.24,3.88,3.91,1.761,.018]
];
function crewRayPoint(side,i,u,face=1,lift=0){
 const k=Math.floor(i),rows=CREW_RAY_FOLDS;
 const [x,fore,aft,rise,p]=rows[k].map((a,j)=>lerp(a,(rows[k+1]||rows[k])[j],i-k));
 const v=Math.sin(Math.PI*Math.sqrt(u));
 const fat=Math.pow(Math.max(0,v),.692);
 const y=rise+p*((face===1?1:-.781)*fat+.19*Math.cos(u*3.784));
 return [x*side,y+lift*face,lerp(fore,aft,u)];
}
function crewRaySheet(S,id){
 const [dark,deep,blue,rim,light,silk]=CREW_RAY_INK[id];
 const r=CREW_RAY_FOLDS;
 const chord=[0,.014,.071,.146,.271,.423,.61,.745,.837,.889,.94,.975,1];
 for(const side of [-1,1]){
    for(const face of [-1,1]){
       const at=(i,u,h)=>crewRayPoint(side,i,u,face,h);
       for(let i=0;i<r.length-1;i++)for(let k=1;k<chord.length;k++){
          const a=at(i,chord[k-1]),b=at(i+1,chord[k-1]),c=at(i+1,chord[k]),d=at(i,chord[k]);
          const band=i>2&&k===9||k===1||k===12;
          const skin=i<=2?k>6?deep:dark:i<6?k>6?dark:deep:i<9?deep:blue;
          const tone=face===1?skin:i<2?silk:i<5?crewPaint(silk,.87):i<8?blue:deep;
          const col=band?k===9?rim:light:k===2?blue:k===11?dark:tone;
          const second=i>3&&k===6?blue:k===4&&i>5?rim:crewPaint(col,.885+.12*hash2(k,id+i));
          S.gilt(band?1.32:0).satin(.182).tri(a,b,c,col).tri(a,c,d,second);
       }
       S.satin(0);
       // The paths are inset so the foreshortened spangles retain
       // their width when viewed along the leading edge.
       for(let i=3;i<11;i++){
          const base=i%2?.234:.168;
          const w=i<9?.636:.522;
          const h=face===1?.057:.082;
          const a=at(i+.146,base,h),b=at(i+w,.445,h),c=at(i+.491,.601,h),d=at(i,.354,h);
          S.gilt(.37).tri(a,b,c,rim).tri(c,d,a,blue);
          const tip=at(i+.462,.776,h);
          S.gilt(1.27).tri(c,tip,at(i+.56,.554,h),crewGold);
          S.gilt(2.03).tri(at(i+.164,.62,h),at(i+.291,.707,h),at(i+.405,.62,h),light);
       }
       for(let i=0;i<15;i++){
          const k=.868+hash2(i,77)*8.682;
          const u=i<8?.326+.129*Math.sin(i*2.471):.789;
          const h=.151-.009*k;
          const a=at(k,u,h),w=.11+.161*hash2(i+771,id);
          const n=i%3===0?8:4;
          for(let j=0;j<n;j++){
             const p=m=>at(k+Math.sin(m*TAU/n)*w*(m%2?.267:1),u+Math.cos(m*TAU/n)*.061*(m%2?.346:1),h);
             S.gilt(1.691).tri(a,p(j),p(j+1),j%3?light:crewPaper);
          }
       }
    }
    // Five fan-shaped gills under each shoulder.
    for(let i=0;i<5;i++){
       const v=.224+i*.059;
       const at=(a,u)=>crewRayPoint(side,a,u,-1,.051);
       S.gilt(0).tri(at(.86,v),at(1.619,v+.054),at(2.24,v+.036),deep)
          .tri(at(.91,v+.017),at(1.619,v+.054),at(.86,v),deep);
       S.gilt(.794).tri(at(1.54,v+.061),at(2.24,v+.036),at(2.37,v+.028),crewGold);
    }
 }
 S.reset();
}
function crewRayEyes(S,id){
 const [dark,deep,blue,rim,light,silk]=CREW_RAY_INK[id];
 for(const d of [-1,1]){
    S.at(2.943*d,.164,-5.783,-d*.923,-.141);
    S.satin(.35).jewel(0,0,0,1.101,1.016,1.319,dark,14,7);
    S.gilt(.831).hoop([0,0,-1.019],[0,0,1],.631,.086,crewGold,20,5);
    S.satin(.769).gilt(.131).jewel(0,0,-1.053,.539,.546,.212,0x081c36,14,7);
    S.gilt(1.381).hoop([0,0,-1.176],[0,0,1],.39,.077,light,16,4);
    S.gilt(1.581).jewel(-.146,.089,-1.279,.143,.158,.039,crewShine,8,4);
    S.gilt(.291).rod([-.014,.734,-.838],[1.147*d,.712,-.158],.171,.034,rim,8);
    S.reset();
    const normal=(m,u)=>[m*d,.598-.058*m*m+u,-7.005+.026*m*m];
    for(let k=0;k<8;k++){
       const a=k*.346,b=a+.346;
       S.gilt(.04).quad(normal(a,0),normal(b,0),normal(b,-.534),normal(a,-.554),dark);
       S.gilt(1.225).quad(normal(a,0),normal(b,0),normal(b,.087),normal(a,.089),light);
       S.gilt(0).quad(normal(a,-.454),normal(b,-.423),normal(b,-.558),normal(a,-.583),silk);
    }
 }
 // A folded spine and a perforated brass ring on the back.
 const fin=[0,3.434,6.739],tip=[0,4.009,7.293];
 for(const d of [-1,1]){
    const fore=[d*.473,1.42,2.171],aft=[d*.208,.26,7.766];
    S.gilt(.054).tri(fore,fin,aft,deep).tri(fin,tip,aft,blue);
    S.gilt(.944).tri(fore,fin,tip,crewGold);
 }
 S.gilt(1.511).hoop([0,2.261,-2.392],[0,1,.139],1.48,.094,crewGold,24,4);
 S.gilt(.421).jewel(0,2.413,-2.441,.798,.316,.882,rim,8,3);
 S.gilt(2.403).jewel(0,2.761,-2.441,.264,.317,.468,light,6,3);
 S.reset();
}
function crewRayHorn(S,id,d){
 const [dark,deep,blue,rim,light,silk]=CREW_RAY_INK[id];
 let last;
 for(let j=0;j<10;j++){
    const t=j/9,u=t*3.374,r=.478+.349*Math.sin(Math.PI*t)-.353*t;
    const x=d*(2.211+.404*Math.sin(u)-.493*t);
    const z=-5.421-4.081*t+.346*Math.sin(t*TAU);
    const y=.195+1.343*t*t-.312*Math.sin(t*5.426);
    const row=[];
    for(let i=0;i<=10;i++){
       const h=i/10*4.727+u*.231;
       const p=[x+d*Math.cos(h)*r,y+Math.sin(h)*r,z+.143*Math.cos(h)];
       row.push(p);
       if(i&&last)S.gilt(i===10?1.3:.18).quad(last[i-1],last[i],p,row[i-1],
          j>7?light:i===10?crewGold:i<4?rim:i>7?dark:blue);
    }
    last=row;
 }
 S.reset();
}
function crewRayRibbon(S,id){
 const [dark,deep,blue,rim,light]=CREW_RAY_INK[id];
 for(let i=0;i<13;i++){
    const z=6.53+i*1.697,w=1.039/(1+i*.711),r=1.039/(1+(i+1)*.711);
    const y=i===0?.3:0;
    S.gilt(i%3===2?1.661:.213).rod([0,y,z],[0,0,z+1.697],w,r,
       k=>k===1||k===3?crewFoil:i%3===2?light:deep,6,false);
    if(i%3!==1)continue;
    for(const d of [-1,1]){
       S.gilt(.822).tri([0,0,z],[d*.742,.172,z+.914],[0,0,z+1.622],rim);
    }
 }
 for(const d of [-1,1]){
    const a=[0,0,25.96],b=[d*1.826,.181,28.93],c=[d*2.717,.114,31.46],p=[0,.276,29.614];
    S.gilt(.072).tri(a,b,p,blue).tri(c,b,p,rim);
    S.gilt(1.63).tri([d*.121,0,26.119],b,c,light);
    S.gilt(1.873).tri(a,[d*.497,.393,28.277],p,crewFoil);
 }
 S.reset();
}
const CREW_RAY_SPANS=12,CREW_RAY_TAIL=14;
function crewRayPattern(g,id,parent=null,body='root'){
 g.joint(parent,body,0,0,0,S=>{crewRaySheet(S,id);crewRayEyes(S,id);});
 for(const d of [-1,1]){
    for(let i=1;i<=CREW_RAY_SPANS;i++)g.joint(body,'fin'+d+'.'+i);
    g.joint(body,'horn'+d,0,0,0,S=>crewRayHorn(S,id,d));
 }
 for(let i=1;i<=CREW_RAY_TAIL;i++)g.joint(body,'tail'+i,0,0,0,i===1?S=>crewRayRibbon(S,id):null);
}
function crewBindManta(r,base=0){
 const geo=r.mesh.geometry;
 if(geo.userData.laced)return;
 const {position:p,skinIndex:j,skinWeight:w}=geo.attributes;
 const ids=new Map(r.spec.map(b=>[b.name,b.id]));
 // Two neighbouring frames share a vertex. Store weights as two
 // integers adding to exactly 255, including both seam duplicates.
 for(let i=0;i<p.count;i++){
    const tail=j.getX(i)===ids.get('tail1');
    if(!tail&&j.getX(i)!==base)continue;
    const n=tail?CREW_RAY_TAIL:CREW_RAY_SPANS;
    const x=p.getX(i),axis=tail?(p.getZ(i)-6.53)/24.93:(Math.abs(x)-3.984)/17.256;
    const sample=clamp(axis,0,1)*n,k=Math.min(n-1,Math.floor(sample));
    const b=Math.round(255*(sample-k));
    const prefix=tail?'tail':'fin'+Math.sign(x||1)+'.';
    j.setXYZW(i,k?ids.get(prefix+k):base,ids.get(prefix+(k+1)),0,0);
    w.array[i*4]=255-b;w.array[i*4+1]=b;
 }
 geo.userData.laced=true;
}
function crewManta(id){
 const r=crewTailor('Starling '+id,g=>crewRayPattern(g,id),CREW_RAY_INK[id][4]);
 r.id=id;
 crewBindManta(r);
 return r;
}
