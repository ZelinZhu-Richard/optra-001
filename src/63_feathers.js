/* Slip-fold feathers and cheek panels. The leading edge is a single dark
   crease. The trailing edge opens into successively longer cut feathers. */
function edgeOfHeron(sheet,p){
 const ivory=0xfff1d0,cream=0xefd9ad,ink=0x173549,lapis=0x284b68,crimson=0xbc3324,
       saffron=0xffbb41,copper=0xc9712d,blue=0x3a8b98,green=0x8ccec4;
 const side=p.sector==='port'?-1:p.sector==='starboard'?1:0;
 const block=(f,h,z)=>[f*p.span,h,p.sweep*f+lerp(p.b0,p.b1,f)*z];
 const wingEdge=(k,t,w,out,drop,sweep,light,shadow)=>{
    const l=block(t-w,-.082,k),r=block(t+w,-.083,k);
    const root=block(t,-.123,k*.95);
    const middle=[root[0]+sweep*.54,-drop*.36,root[2]+k*out*.61];
    const tip=[root[0]+sweep,-drop,root[2]+k*out];
    const a=[l[0]+sweep*.6,-drop*.56-.43,l[2]+k*out*.62];
    const b=[r[0]+sweep*.71,-drop*.60-.19,r[2]+k*out*.64];
    sheet.tri(l,r,middle,light);
    sheet.tri(l,middle,a,shadow);sheet.tri(a,middle,tip,light);
    sheet.tri(middle,r,b,light);sheet.tri(middle,b,tip,shadow);
    sheet.tri(l,a,tip,ink);sheet.tri(r,tip,b,lapis);
    sheet.tri(l,tip,r,shadow);
    const q=[lerp(tip[0],middle[0],.65),lerp(tip[1],middle[1],.65)+.063,lerp(tip[2],middle[2],.65)];
    sheet.tri(q,[lerp(tip[0],a[0],.33),lerp(tip[1],a[1],.33)+.084,lerp(tip[2],a[2],.33)],tip,saffron);
 };
 if(side){
   const jade=side<0;
   const tint=jade?blue:crimson,glaze=jade?0x86ccb4:0xff8a4e,dark=jade?0x1a5060:0x753245;
   const id=Number(p.name.at(-1));
   const n=id===1?6:id===2?7:5;
   for(let i=0;i<n;i++){
      const t=(i+.5)/n,w=.567/n;
      const value=(id-1+t)/3;
      const r=(1.2+13.6*Math.sin(Math.PI*value*.9))*Math.min(1,value*6);
      wingEdge(side,t,w,r,2.76+r*.223,2.73+value*3.81,i%3?ivory:glaze,i%2?tint:dark);
      wingEdge(side,t,w*.92,r*.72,1.09+r*.194,1.311+value*2.96,i%2?glaze:cream,tint);
      // Short scallops on the leading edge catch the low sun.
      wingEdge(-side,t,w,1.9+.75*value,1.37+.41*value,.98,i%2?ink:tint,jade?0x7dcfc4:0xeea353);
      if(t>.16&&id<3){
         const a=block(t-.041,.022,-side*.95),b=block(t+.041,.024,-side*.95);
         const h=[a[0]+1.01,.84,a[2]-side*.243],c=block(t,-.54,-side*1.13);
         sheet.tri(a,b,h,saffron);sheet.tri(b,c,h,dark);sheet.tri(h,c,a,ivory);
      }
   }
   if(id===3){
     for(let i=0;i<5;i++){
        const a=-1+2*i/5,b=-1+2*(i+1)/5;
        const left=block(1,-.11,a),right=block(1,-.11,b);
        const extra=6.48+4.06*Math.sin((i+.4)*.54);
        const tip=[p.span+extra,-1.8-.51*i,p.sweep+(i-2)*3.93+side*extra*.5];
        const ridge=[p.span+extra*.43,-.35,lerp(left[2],tip[2],.43)];
        sheet.tri(left,ridge,tip,i%2?ivory:tint);sheet.tri(left,right,ridge,glaze);sheet.tri(right,tip,ridge,dark);
     }
   }
 }else if(p.name==='crown'){
   for(const k of [-1,1]){
     const a=block(0,-.16,k),b=block(1,-.12,k);
     const brow=block(.52,.471,k*1.17),tail=block(-.38,2.79,k*1.71);
     const bottom=block(.66,-4.26,k*.853),chin=block(1,-1.26,k*.72);
     const crest=block(.23,-.72,k*1.45);
     sheet.tri(a,brow,b,ivory);sheet.tri(a,tail,brow,ink);sheet.tri(a,tail,crest,crimson);
     sheet.tri(a,crest,brow,ink);sheet.tri(crest,tail,brow,lapis);
     sheet.tri(a,crest,bottom,blue);sheet.tri(crest,brow,bottom,ivory);
     sheet.tri(brow,b,bottom,cream);sheet.tri(bottom,b,chin,ink);
     sheet.tri(chin,bottom,block(.67,-4.28,0),ivory);
     const x=p.span*.631,y=-1.04;
     // Ringed sun eyes seen in profile, with a second paper highlight.
     const point=(a,r,z)=>[x+Math.cos(a)*r*1.24,y+Math.sin(a)*r,k*(5.68+z)];
     for(let i=0;i<16;i++){
        const u=i*TAU/16,v=(i+1)*TAU/16;
        for(const [r,s,c,z] of [[1.65,1.31,ink,.00],[1.31,1.04,copper,.23],[1.04,.76,saffron,.45],[.76,0,ink,.61]]){
           if(s===0)sheet.tri(point(u,r,z),point(v,r,z),point(0,0,z+.35),c);
           else sheet.quad(point(u,r,z),point(v,r,z),point(v,s,z+.23),point(u,s,z+.23),c);
        }
     }
     sheet.tri(point(.83,.51,.98),point(.23,.43,1.01),point(1.1,.12,1),ivory);
     const rail=block(.08,1.1,k*1.21),end=block(-.61,4.34,k*1.43);
     sheet.tri(a,rail,end,crimson);sheet.tri(rail,brow,a,saffron);sheet.tri(end,rail,tail,copper);
   }
 }else if(p.name==='bill'){
   const ridge=[[0,-1.74,0],[p.span*.62,-1.45,0],[p.span,-.11,0]];
   for(const d of [-1,1]){
      const a=block(0,-.17,d),b=block(1,-.15,d);
      sheet.tri(a,b,ridge[1],copper);sheet.tri(a,ridge[1],ridge[0],ink);
      sheet.tri(ridge[1],b,ridge[2],ink);
   }
 }else if(p.name==='throat'||p.name==='ruff'){
    for(const k of [-1,1]){
      for(let j=0;j<5;j++)wingEdge(k,(j+.5)/5,.115,2.17+j*.24,2.28+j*.24,-4.5-j*.58,j%2?cream:ivory,lapis);
    }
 }else if(p.name==='fan'||p.name==='heel'){
    for(const d of [-1,1]){
       for(let i=0;i<4;i++)wingEdge(d,(i+.5)/4,.132,2.61+i*.83,2.11+i*.41,-7.22,i%2?blue:ivory,ink);
    }
 }else if(p.name==='breast'){
   for(const k of [-1,1]){
      const a=block(.071,-.22,k),b=block(.82,-.21,k);
      const c=block(.56,-8.9,k*.6),d=block(.71,-6,k*1.2);
      sheet.tri(a,b,d,k>0?crimson:blue);sheet.tri(a,c,d,ink);sheet.tri(b,d,c,ivory);
   }
 }
}
