/* Each street has a different binding cloth. Low lights and gold foil
   survive the blue shift, even on the far side of a tower. */
const bedPigment=[
 [0x86c6aa,0x72baa1,0x75bfab,0x94ccb0,0xa3cfb2],
 [0xb8ad84,0xccc698,0xbecaa1,0xd0c198,0xbcc3a2],
 [0x467980,0x4e8383,0x6b9990,0x547e7e,0x355b69],
 [0x435973,0x544f6b,0x32445c,0x5b6a80,0x454361]
];
const houseInk=[
 [0xdd9667,0xf1ce8d,0x9e5253,0xb75e4c],
 [0x7cc4ae,0xd1daa2,0x347583,0x2e5e6b],
 [0xce745f,0xf8b873,0x854b65,0x874568],
 [0xb5a278,0xcdc899,0x514869,0x473b5c]
];
const seaGilt=0xe5a453,seaFillet=0xffce75,seaBasalt=0x223147,seaWine=0x872f49;
const seaCandle=pearlPaint(0xffc258,.94),seaGlint=pearlPaint(0xffef96,1),seaLagoon=pearlPaint(0x41f5cf,.88);
function drawSeaBed(s){
 const {map}=s,days=rng(457);
 const pigment=(x,z,depth,slope)=>{
    const sand=Math.abs(Math.sin(x*.047-z*.071+fbm(x*.058,z*.058)*5));
    const dyes=slope>3.9||depth< -76?3:slope>1.45?2:sand>.863?1:0;
    return bedPigment[dyes][Math.floor(days()*5)];
 };
 for(let v=0;v<160;v+=40)for(let u=0;u<160;u+=40){
    const page=new Sheet(false);
    for(let j=v;j<v+40;j++)for(let i=u;i<u+40;i++){
       const x=pressCoord(i),z=pressCoord(j);
       const k=cellarIndex(i,j),r=PRESS_STEP,n=PRESS_SIDE,h=map.bottom;
       const a=[x,h[k],z],b=[x+r,h[k+1],z],c=[x,h[k+n],z+r],d=[x+r,h[k+n+1],z+r];
       const slope=Math.max(a[1],b[1],c[1],d[1])-Math.min(a[1],b[1],c[1],d[1]);
       if(Math.min(a[1],b[1],c[1],d[1])>-.31)continue;
       page.tri(a,c,b,pigment(x,z,a[1],slope));
       page.tri(b,c,d,pigment(x+1,z+1,d[1],slope));
    }
    bathMesh(s,page);
 }
}
function crownWindow(S,x,y,z,w,h,frame,glass){
 const a=w*.5,t=h*.6;
 S.quad([x-a,y,z],[x+a,y,z],[x+a,y+t,z],[x-a,y+t,z],frame);
 S.tri([x-a,y+t,z],[x+a,y+t,z],[x,y+h,z],frame);
 const u=a*.74;
 z+=.037;
 S.quad([x-u,y+.13,z],[x+u,y+.13,z],[x+u,y+t,z],[x-u,y+t,z],glass);
 S.tri([x-u,y+t,z],[x+u,y+t,z],[x,y+h-.193,z],glass);
}
function foldedHouse(S,o){
 const {x,y,z,u,v,w,yaw}=o;
 const [red,white,tile,shade]=houseInk[o.theme];
 const t=v-o.roof;
 const ink=o.variant%3?red:white;
 S.at(x,y,z,yaw);
 S.box(0,(t-v)/2,0,u*2,t+v,w*2,ink,tile);
 S.box(0,t-.2,0,2*u+.46,.42,2*w+.42,shade,seaGilt);
 const a=u+.63,b=w+.45;
 S.quad([-a,t,-b],[0,v+.36,-b],[0,v+.36,b],[-a,t,b],tile);
 S.quad([a,t,b],[0,v+.36,b],[0,v+.36,-b],[a,t,-b],shade);
 S.box(0,v+.33,0,.32,.27,2*b+.18,seaGilt);
 const storeys=Math.max(1,Math.floor((t+v-4.6)/3.377));
 for(const sign of [-1,1]){
    S.at(x,y,z,yaw+(sign===1?0:Math.PI));
    S.tri([-a,t,w],[0,v+.36,w],[a,t,w],white);
    const lit=o.variant%2===1;
    S.quad([-.52,t+1.17,w+.046],[0,t+.56,w+.046],[.52,t+1.17,w+.046],[0,t+1.83,w+.046],lit?seaCandle:seaBasalt);
    const n=u<3.53?2:3;
    for(let j=0;j<storeys;j++){
       const h=t-3-j*3.377;
       for(let i=0;i<n;i++){
          const x0=u*((i+.5)*2/n-1);
          const fire=hash2(o.id*2+sign,j*4+i);
          const glass=fire<.42?0x255064:fire<.66?0x9cae92:fire<.88?seaCandle:seaGlint;
          crownWindow(S,x0,h,w+.042,1.28,2.16,seaBasalt,glass);
       }
       if((j+o.variant)%3===0){
          S.box(0,h-.03,w,.97*u*2,.19,.83,shade,seaFillet);
       }
    }
    S.at(x,y,z,yaw+sign*Math.PI*.5);
    for(let j=0;j<storeys;j++){
       const h=t-3.072-j*3.377;
       for(const side of [-1,1]){
          const glass=hash2(100+o.id+side,j*17+sign)>.74?seaCandle:seaBasalt;
          const x0=side*w*.477;
          S.quad([x0-.666,h,u+.025],[x0+.666,h,u+.025],[x0+.666,h+1.79,u+.025],[x0-.666,h+1.79,u+.025],glass);
       }
    }
 }
}
function wetPillar(S,o){
 const {x,y,z,u:r,v}=o;
 const ink=houseInk[o.theme||0],wide=['watch','foundry','carillon','stand'].includes(o.kind);
 S.at(x,y,z);
 const n=wide?10:7;
 S.ring(n,r*1.046,-v,r*.9,v,ink[0],ink[2],.064);
 S.ring(n,r*1.06,v-1.19,r*1.11,v-.33,ink[3],ink[0]);
 S.ring(n,r*1.11,v-.33,r*1.14,v,seaFillet,seaGilt);
 S.disc(n*2,r*1.14,v,ink[1]);
 if(!wide)return;
 S.ring(n,r*1.024,v-5.47,r*1.036,v-4.91,ink[3]);
 for(let i=0;i<n;i++){
    S.at(x,y,z,TAU*i/n);
    const shade=o.kind==='foundry'||o.kind==='stand'?seaCandle:o.kind==='carillon'?seaLagoon:i%3?seaGilt:seaCandle;
    crownWindow(S,0,v-4.675,.95*r,1.61,3.26,seaBasalt,shade);
 }
 if(o.kind==='watch'){
    S.at(x,y,z);
    S.ring(10,r*1.16,v,r*.05,v+2.6,ink[2],ink[3],.16);
 }
}
function hangingArch(S,o){
 const {half:w,y}=o;
 S.at(o.x,y,o.z,o.yaw);
 for(const sign of [-1,1]){
    const foot=sign*w;
    S.box(foot,-.41,0,2.31,1.34,3.25,seaGilt,seaFillet);
    for(let j=0;j<9;j++){
       const a=1.571*(j/9),b=1.571*((j+1)/9);
       const point=(t,R,h)=>[sign*R*Math.sin(t),-1.15-.439*w*(1-Math.cos(t))+(R-w),h];
       for(const side of [-1,1]){
          const h=side*1.24;
          S.quad(point(a,w,h),point(a,w+1,h),point(b,w+1,h),point(b,w,h),j%2?seaGilt:seaFillet);
       }
       S.quad(point(a,w,-1.24),point(a,w,1.24),point(b,w,1.24),point(b,w,-1.24),seaBasalt);
    }
 }
 const n=2*Math.round(w/2.85)+1;
 for(let i=0;i<n;i++){
    const x=w*(i/(n-1)*2-1);
    S.box(x,1.95,0,.43,.94,2.36,seaFillet);
    if(i%2===0)S.box(x,2.71,0,.314,.68,.314,seaCandle);
 }
 S.box(0,2.16,0,w*2+.35,.175,2.49,seaGilt);
}
function drawQuays(s){
 const tiles=new Map(),map=s.map;
 const layer=o=>{
    const key=Math.floor(o.x/64)+Math.floor(o.z/64)*32;
    if(!tiles.has(key))tiles.set(key,new Sheet(false));
    return tiles.get(key);
 };
 for(const o of map.walls){
    const sheet=layer(o);
    if(o.kind==='house')foldedHouse(sheet,o);
    else if(o.kind==='bridge'){
       sheet.at(o.x,o.y,o.z,o.yaw).box(0,0,0,o.u*2,o.v*2,o.w*2,houseInk[o.theme][2],seaFillet);
       for(const sign of [-1,1])sheet.box(0,0,sign*o.w,o.u*2.02,.19,.136,seaGilt);
    }else wetPillar(sheet,o);
 }
 for(const o of map.beds)hangingArch(layer(o),o);
 for(const sheet of tiles.values())bathMesh(s,sheet);
}
