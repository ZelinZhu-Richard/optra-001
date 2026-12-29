/* Above the Dog-Ear the post office is still working after sunset.
   The lane between two eaves is a loaded cable. Lamps hang at regular
   intervals along the sag and drift with the paper that supports them. */
function courtRoof(s,y,w,h){
 const deep=0x122344,gold=0xffb03e,dark=0x803320;
 for(let j=0;j<4;j++){
    s.at(0,y,0,j*Math.PI/2);
    const pt=(x,u,b=0)=>{
       const r=w*u;
       return [x*r,h*(1-u)**2+.242*h*(1-u)+.268*h*(x*u)**4+b,r];
    };
    for(let i=-3;i<3;i++){
       const a=i/3,b=(i+1)/3;
       for(let k=0;k<3;k++){
          const u=k/3,v=(k+1)/3;
          const tile=i%2?0x21455c:0x176671;
          if(k)s.quad(pt(a,u),pt(a,v),pt(b,v),pt(b,u),tile);
          else s.tri(pt(a,0),pt(a,v),pt(b,v),tile);
       }
       s.quad(pt(a,1),pt(b,1),pt(b,1,-.207),pt(a,1,-.207),gold);
       s.quad(pt(a,1,-.207),pt(b,1,-.207),[b*w*.67,-.614,w*.67],[a*w*.67,-.614,w*.67],deep);
       s.quad([a*w*.67,-.614,w*.67],[b*w*.67,-.614,w*.67],
          [b*w*.67,-.739,w*.67],[a*w*.67,-.739,w*.67],dark);
    }
    for(let i=0;i<4;i++)spar(s,pt(1,i/4,.058),pt(1,(i+1)/4,.058),.081,gold,dark);
    const tip=pt(1,1);
    vane(s,tip,[tip[0]*1.124,tip[1]+1.243,tip[2]*1.124],.261,.143,deep,gold,gold);
    const x=w*.904,top=.12*h;
    s.box(x,top-.527,x,.074,1.272,.074,deep);
    jewel(s,x,top-1.369,x,.306,.521,.306,0xffc14f,0xf53614,5);
 }
}
function courtPressHouse(tall){
 const s=new Sheet(false).at(0,0,0);
 const brass=0xed9b2d,bright=0xffc562,wood=0x912f23,shade=0x301d34;
 steppedSpire(s,10,[[.175,-13],[2.517,-10,brass,wood,.14],[4.213,-6,wood,shade,.09],
    [5.42,-1.213,0xb5341f,wood,.031],[6.23,-.793,brass,wood],[6.23,-.227,wood],[6.011,.084,brass,bright]]);
 s.disc(10,6.016,.082,0x623139);
 const count=tall?3:1;
 for(let f=0;f<count;f++){
    const y=4.917*f,r=3.92-.749*f,w=r+2.16,h=tall&&f===2?5.11:3.47;
    const open=f===count-1;
    s.at(0,y,0);
    s.box(0,1.841,0,2*r,3.706,2*r,shade);
    for(let j=0;j<4;j++){
       s.at(0,y,0,j*Math.PI/2);
       s.box(0,.734,r+.138,2*r,.51,.49,wood,brass);
       s.box(0,2.172,r,2*r*.887,1.704,.236,open?0xffad32:0xf37726);
       for(let k=-3;k<=3;k++){
          const x=k*r/3;
          s.box(x,1.896,r+.15,k%3?.143:.319,3.776,.338,k%3?shade:wood);
       }
       s.box(0,2.567,r+.319,2*r,.099,.176,wood);
       s.box(0,3.287,r+.185,2*r,.262,.446,brass);
       s.box(0,.483,r+.497,2*r+1.093,.24,1.182,wood,brass);
    }
    courtRoof(s,y+3.976,w,h);
    if(open){
       const tip=y+3.976+1.242*h;
       s.at(0,tip,0);
       steppedSpire(s,6,[[.688,-.512],[.324,.321,brass],[.363,.657,bright],[.143,1.43,wood],[.036,2.87,brass]]);
       jewel(s,0,1.33,0,.45,.51,.45,bright,brass,6);
    }
 }
 return s;
}
function courtBeacon(){
 const s=new Sheet(false).at(0,0,0);
 steppedSpire(s,6,[[.067,-1.44],[.103,-.9,0xb42716],[.47,-.84,0x6d2416],[.47,-.679,0x48162b],
    [.692,-.359,0xff3513,0xe7451c],[.692,.35,0xffc253,0xffad34,.106],
    [.47,.68,0xff5821],[.487,.85,0xffae3d],[.086,.906,0x451631]]);
 return s;
}
function courtRoofs(parent){
 const halls=courtCopies(parent,courtPressHouse(true),9,0x4f2e59);
 halls.material.color.setHex(0xbaceed);
 const stalls=courtCopies(parent,courtPressHouse(false),13,0x714162);
 stalls.material.color.setHex(0xc2cde7);
 const lights=courtCopies(parent,courtBeacon(),144,0xff5005);
 const lines=chaseInk(parent,-2,165),shine=chaseGlows(parent,-1,150);
 return {halls,stalls,lights,lines,shine};
}
function courtEave(i,t,phase){
 const az=TAU/9*(i+.04)+.228;
 const r=72.7+10*Math.sin(i*2.613);
 const w=1.13+Math.cos(i*2.714)*.189;
 const y=-12.1+5.641*Math.cos(2.813*i)+1.119*Math.sin(t*.47+i)+4.814*phase;
 return {x:r*Math.sin(az),z:r*Math.cos(az),y,top:y+21.3*w,az,w};
}
function courtCable(a,b,f,t){
 const bow=Math.cosh(1.184)-Math.cosh((f-.5)*2.368);
 const gust=Math.cos(t*1.64-3.52*f+a.az);
 return {x:lerp(a.x,b.x,f)+bow*(1.21+.416*gust),y:lerp(a.top,b.top,f)-bow*(12.46+.24*gust),
    z:lerp(a.z,b.z,f)+bow*.936*gust};
}
function courtRoofStep(v,t,phase,clear){
 const {lights,lines,shine,halls,stalls}=v;
 lines.clear();shine.clear();
 let n=0;
 function light(p,k,sw,fly){
    const y=p.y-.96*k;
    setInst(lights,n++,p.x,y,p.z,Q4.setFromEuler(E3.set(.152*sw,p.x,-sw*.231,'YXZ')),k);
    shine.dot(p.x,y,p.z,k*(fly?11.12:8.436),fly?0xffab2a:0xff7e1a,.774);
 }
 for(let i=0;i<9;i++){
    const a=courtEave(i,t,phase),b=courtEave((i+1)%9,t,phase);
    setInst(halls,i,a.x,a.y,a.z,Q4.setFromEuler(E3.set(0,a.az+.293,0)),a.w);
    let p=courtCable(a,b,0,t);
    for(let j=1;j<=16;j++){
       const q=courtCable(a,b,j/16,t);
       lines.line(p.x,p.y,p.z,q.x,q.y,q.z,.071,.071,0x581726,.96);
       if(!(j%2)&&j<16)light(q,j===8?1.341:.971,Math.cos(t*1.21+1.46*i-j*.54),false);
       p=q;
    }
 }
 for(let i=0;i<13;i++){
    const az=TAU/13*i,r=104+13*Math.sin(i*7.334);
    setInst(stalls,i,Math.sin(az)*r,-7.7-6.91*Math.cos(az*5)+.573*Math.cos(i*1.34+t),Math.cos(az)*r,
       Q4.setFromEuler(E3.set(0,az-.251,0)),1.36);
 }
 for(let i=0;i<81;i++){
    const a=i*2.39996,r=42.36+hash2(i,314)*61.1;
    const h=(hash2(14,i)+t*.01761+phase*.099+clear*.061)%1;
    const w=ss(.046,.248,h)*ss(.93,.79,h);
    if(w<.001)continue;
    const f=a+.036*Math.sin(t*.311+i);
    const p={x:r*Math.sin(f),z:r*Math.cos(f),y:lerp(-29,28,h)};
    light(p,w*(.536+.746*hash2(21,i)),Math.sin(t*1.241+i),true);
 }
 lights.count=n;
 for(const mesh of [lights,halls,stalls])mesh.instanceMatrix.needsUpdate=true;
 lines.finish();shine.finish();
}
