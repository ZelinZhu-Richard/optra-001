/* Fifteen rooms, one for each lost star. Their windows share a mesh.
   The bookbinder built the reading rooms around a moving armillary. */
function bindLibrary(root,draw=model,glint=gleam){
 const boards=new Sheet(false),windows=new Sheet(false),lit=new Sheet(false),flags=new Sheet(false);
 const beam=0x513148,cedar=0x95493a,wise=0x242443,gilt=0xe89436;
 const lamp=0xffbd45,pages=0xffedc8;
 const veer=(a,b,t,h=0)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-h*t*(1-t)*4,lerp(a[2],b[2],t)];
 function string(a,b,h,n,cloth=false){
    for(let i=0;i<n;i++){
       const u=veer(a,b,i/n,h),v=veer(a,b,(i+1)/n,h);
       spar(boards,u,v,.042,gilt);
       if(cloth&&i>0&&i<n-1){
          const o=veer(u,v,.5);
          flags.tri(u,v,[o[0],o[1]-(1+.238*Math.sin(i*2.7)),o[2]-.56],i%3>0?i%2?0xe32e1b:0xff912b:0x6de1cf);
       }
    }
 }
 function dais(x,y,z,w,d,base){
    boards.at(x,y,z);
    boards.box(0,-.211,0,w,.422,d,cedar,0xc27842);
    for(const s of [-1,1]){
       spar(boards,[s*w/2,0,-d/2],[s*w/2,0,d/2],.113,gilt);
       spar(boards,[-w/2,0,s*d/2],[w/2,0,s*d/2],.119,gilt);
       for(const side of [-1,1]){
          const a=[s*(w*.43),-.08,side*d*.412];
          spar(boards,a,[s*w*.31,-base,side*d*.381],.171,beam,cedar);
          spar(boards,a,[s*w*.06,-base+.58,side*d*.134],.082,beam);
       }
    }
    boards.m=null;
 }
 dais(0,10.83,.341,15.32,24.78,6.61);
 dais(0,10.04,-15.93,10.892,7.422,6.49);
 dais(0,10.285,15.27,11.75,6.17,5.642);
 const plan=[
 // x, z, width, height, floor, roof, tower?
   [0,15.3,3.81,3.67,10.285,0],[5.37,9.32,3.81,4.62,10.83,1],[-5.53,9.64,3.5,3.73,10.83,0],
   [0,8.53,5.04,6.93,10.83,2,1],[-5.21,4.81,4.156,5.67,10.83,0],[5.19,3.755,3.82,6.98,10.83,2],
   [-5.057,-.45,4.05,3.93,10.83,3],[5.267,-1.129,3.92,4.65,10.83,0],
   [0,-.46,5.314,10.31,10.83,3,1],
   [-5.25,-6.14,3.775,6.79,10.83,1,1],[5.21,-6.258,3.931,5.66,10.83,0],
   [-4.74,-10.433,3.131,4.2,10.83,0],[4.772,-10.31,3.136,3.74,10.83,2],
   [0,-9.341,5.174,7.583,10.83,0,1],[0,-15.901,4.918,4.67,10.04,3]
 ];
 const bounds=[];
 for(const [i,[x,z,w,h,y,style,turret]] of plan.entries()){
    boards.at(x,y,z);windows.at(x,y,z);lit.at(x,y,z);
    const col=[0xbf2f24,0x233c75,0x218186,0xcd571e][style];
    const shade=[0x81243d,0x362753,0x17506b,0xa63434][style];
    const wall=i%3===1?0xeb9d61:i%2?0xebc998:0xffe0b8;
    const r=w*.5;
    boards.box(0,h*.5,0,w,h,w,wall);
    boards.box(0,.262,0,w+.22,.456,w+.22,cedar);
    for(const s of [-1,1])for(const g of [-1,1])boards.box(s*r,h*.5,g*r,.203,h+.15,.203,beam);
    // Windows have a turned-over lip and a narrow bar of brass in the sash.
    const levels=Math.max(1,Math.floor(h/1.83));
    const start=windows.p.length/3;
    for(let k=0;k<levels;k++){
       const a=.4+k*(h-.4)/levels,b=.4+(k+1)*(h-.4)/levels,mid=(a+b)/2;
       boards.box(0,b-.079,0,w+.198,.16,w+.198,i%2?beam:cedar);
       const half=(b-a)*.251,l=w*.077;
       for(const d of [-1,1])for(const t of [-1,0,1]){
          for(const side of [false,true]){
             const p=(u,v,e)=>side?[d*(r+e),mid+v,t*w*.286+u]:[t*w*.286+u,mid+v,d*(r+e)];
             const quad=(s,rx,ry,e,c)=>s.quad(p(-rx,-ry,e),p(rx,-ry,e),p(rx,ry,e),p(-rx,ry,e),c);
             quad(boards,l+.079,half+.082,.019,wise);
             quad(windows,l,half,.046,0xffc05e);
             if(k===levels-1)boards.tri(p(-l-.131,half+.044,.036),p(0,half+.289,.012),p(l+.131,half+.044,.036),col);
             boards.quad(p(-l,-.023,.068),p(l,-.023,.068),p(l,.023,.068),p(-l,.023,.068),cedar);
          }
       }
    }
    bounds.push({start,end:windows.p.length/3,gain:-1,x,y:y+h*.57,z});
    const top=h+.23;
    boards.box(0,h+.114,0,w+.793,.272,w+.793,beam,gilt);
    if(turret){
       boards.ring(8,r*1.392,h+.28,r*.837,h+1.433,col,shade,.031);
       boards.ring(8,r*.836,h+1.36,r*.836,h+2.84,beam,cedar);
       for(let k=0;k<8;k++){
          const p=(v,h0)=>[Math.sin(v*TAU/8)*r*.85,h+h0,Math.cos(v*TAU/8)*r*.85];
          lit.quad(p(k+.171,1.432),p(k+.819,1.432),p(k+.819,2.676),p(k+.171,2.676),lamp);
       }
       boards.ring(8,r*1.012,h+2.77,r*1.012,h+2.984,gilt);
       boards.ring(8,r*1.04,h+2.983,r*.531,h+4.44,col,shade,.17);
       boards.ring(8,r*.531,h+4.44,.086,h+6.32,col,shade,.11);
       boards.ring(8,.24,h+6.13,.093,h+6.942,gilt);
       lit.ring(6,.069,h+6.48,.274,h+6.734,pages).ring(6,.274,h+6.734,.01,h+7.07,lamp);
    }else{
       const tall=h+w*.453;
       for(const s of [-1,1]){
         const a=(r+.49)*s,b=r+.45;
         boards.quad([a,top,-b],[a,top,b],[0,tall,b],[0,tall,-b],s>0?shade:col);
         boards.tri([-b,top,a],[0,tall,a],[b,top,a],cedar);
         spar(boards,[-b,top,a],[0,tall,a],.076,gilt);
         spar(boards,[b,top,a],[0,tall,a],.076,gilt);
         boards.box(0,top+.42,a,.648,.523,.1,beam);
         lit.box(0,top+.42,a,.426,.341,.119,lamp);
       }
       spar(boards,[0,tall,-r-.544],[0,tall,r+.544],.083,gilt);
       boards.box(r*.64,top+.9,.631,.53,2.68,.552,beam);
       boards.box(r*.64,top+2.25,.631,.79,.273,.772,gilt);
    }
 }
 for(const s of [boards,lit,windows])s.m=null;
 for(const d of [-1,1]){
   const high=[d*.663,26.12,-.651];
   const bow=[d*6.67,15.83,17.336],aft=[d*5.291,15.672,-19.443];
   for(const t of [bow,aft]){
      spar(boards,[t[0]*.762,6.161,t[2]*.84],t,.094,beam,gilt);
      watchLantern(lit,t[0],t[1],t[2],1.412);
      string(high,t,2.689,18,true);
   }
   string(bow,[d*3.7,10.86,26],.49,6);
   string(aft,[d*1.38,5.04,-25.61],.52,6);
 }
 // Tuck rides on a brass compass set into the whale's brow.
 boards.at(0,10.62,22.37);lit.at(0,10.62,22.37);
 boards.ring(12,1.79,-3.628,3.879,-.271,beam,cedar);
 boards.ring(12,3.879,-.271,3.923,0,gilt,cedar);
 boards.disc(12,3.923,0,0x194263);
 for(let j=0;j<16;j++){
   const u=j*TAU/16,p=(t,r)=>[Math.sin(t)*r,.031,Math.cos(t)*r];
   boards.tri(p(u-.168,1.02),p(u+.168,1.02),p(u,j%2?2.25:3.111),j%2?gilt:lamp);
   if(j%4===2)watchLantern(lit,...p(u,3.37),1.34);
 }
 boards.m=lit.m=null;
 for(const d of [-1,1]){
   spar(boards,[d*3.4,10.62,22.37],[d*2.424,6.655,30.5],.117,gilt);
   string([d*2.424,6.655,30.5],[0,16.21,32.7],.347,10);
 }
 // The suspended sextant at the bow is the point that touches the stars.
 const sextant=branch(root,...libraryLamp);
 const dial=new Sheet(false);
 formHoop(dial,24,2.235,0,.18,.114,lamp,gilt);
 for(let j=0;j<8;j++){
   const a=j*TAU/8,p=(u,r)=>[Math.cos(a+u)*r,.17,Math.sin(a+u)*r];
   dial.tri(p(-.113,2.01),p(.113,2.01),p(0,j%2?2.63:3.36),j%2?0x52e2dc:lamp);
 }
 const needle=draw(dial,{crease:.084,extra:'glow+=c*1.01;'},sextant);
 needle.rotation.x=Math.PI*.5;
 const crystal=glint(0xffce53,9.61,.68,sextant);
 draw(boards,{crease:.163,extra:'glow+=c*.229;'},root);
 draw(lit,{crease:.022,extra:'glow+=c*1.95;'},root);
 draw(flags,{crease:.067,extra:'glow+=c*.338;',wave:'transformed.x+=sin(uTime*4.79+position.z*2.21)*.282;'},root);
 const panes=draw(windows,{crease:.011,extra:'glow+=c*1.793;'},root);
 panes.castShadow=false;
 const v=panes.geometry.attributes.color;
 v.setUsage(THREE.DynamicDrawUsage);
 const leds=bounds.map(q=>{
    const m=glint(0xff8e1b,10.53,.471,root);m.position.set(q.x,q.y,q.z);return m;
 });
 return (t,mask,ready,echo)=>{
    if(!CALM)needle.rotation.y=t*.327;
    crystal.material.opacity=.39+(ready?.23:0)+.193*echo;
    let changed=false;
    for(let n=0;n<bounds.length;n++){
       const range=bounds[n],on=!!(mask&(1<<n));
       const k=on?1:.018;
       leds[n].visible=on;
       if(on)leds[n].material.opacity=.437+(CALM?0:.077*Math.sin(n+t*3));
       if(range.gain===k)continue;
       range.gain=k;changed=true;
       for(let i=range.start;i<range.end;i++){
          const f=.8+.2*hash2(Math.floor(i/6),37);
          if(on)v.setXYZ(i,f,.412*f,.059*f);
          else v.setXYZ(i,.006,.013,.021);
       }
    }
    if(changed)v.needsUpdate=true;
 };
}
