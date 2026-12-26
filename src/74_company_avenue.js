function crewArcadeAt(S,p,w,h,color,small=false){
 const [ivory,beam,roof,band,stone]=color;
 const span=w*.5,r=w*.425,top=h-r-.39;
 const n=small?6:10;
 S.box(0,top*.481,0,w,top*.962,.171,beam,band);
 for(let i=0;i<n;i++){
    const circle=k=>[Math.cos(k*Math.PI/n)*r,top+Math.sin(k*Math.PI/n)*r];
    const [x,y]=circle(i),[u,v]=circle(i+1);
    const a=[x,y,.089],b=[u,v,.089];
    S.quad([x,0,.089],a,b,[u,0,.089],beam);
    const c=i%3===1?stone:ivory;
    const pt=(x,y)=>[x*1.14,top+(y-top)*1.14,.22];
    S.quad(a,pt(x,y),pt(u,v),b,c);
 }
 for(const d of [-1,1]){
    S.box((span-.062)*d,top*.5,.106,.296,Math.max(.05,top),.31,stone,ivory);
    S.box((span-.071)*d,top-.133,.115,.583,.344,.482,ivory,band);
 }
 if(!small){
    const height=h*.713;
    const lit=p%3!==0;
    S.box(0,height*.5+.075,.128,w*.397,height,.173,band,beam);
    for(const d of [-1,1]){
       S.stock('glass').gilt(lit?1.623:0).box(w*.081*d,height*.521,.234,w*.144,height*.781,.029,
          lit?0xf9be63:0x457481).gilt(0).stock();
    }
    S.box(0,height*.498,.256,w*.379,.084,.074,beam);
 }
}
function crewQuayArcades(S,s,detail){
 const pal=CREW_PAINTS[s.town];
 const [plaster,frame,roof,band,pave]=pal;
 for(const [k,e] of s.edges.entries()){
    const w=Math.hypot(e.ex,e.ez);
    const u=Math.atan2(e.nx,e.nz);
    const x=s.x+e.ax,z=s.z+e.az;
    const n=Math.max(1,Math.round(w/8.93));
    const base=1.72,h=s.y-2.28-base;
    for(let i=0;i<n;i++){
       const t=(i+.5)/n,a=i/n;
       const x0=x+e.ex*a,z0=z+e.ez*a;
       S.at(x0,base,z0,u);
       if(!detail){
          const r=.465+.11*(k%2);
          S.box(0,h*.5-.82,.11,r*2,h+1.946,1.232,frame);
          S.box(0,h-.313,.184,r*2.6,.971,1.619,pave,crewGold);
          if(h>11)S.box(0,h*.53,.136,r*2.12,.46,1.57,plaster);
       }
       S.at(x+e.ex*t,base,z+e.ez*t,u);
       if(detail&&h>3.05){
          const size=Math.min(w/n-1.785,h*.742);
          const tall=Math.min(9.22,h-.164);
          S.at(x+e.ex*t,base+h-tall,z+e.ez*t,u);
          crewArcadeAt(S,i+k,size,tall,pal,false);
       }else if(!detail&&h>5.12){
          S.box(0,h*.591,.025,Math.min(w/n-1.4,4.086),h*.539,.021,frame);
       }
    }
 }
 S.reset();
}
function crewBridgeShape(S,s,road,detail){
 const [plaster,frame,roof,band,pave,flag]=CREW_PAINTS[s.town];
 const L=Math.hypot(s.edges[0].ex,s.edges[0].ez);
 const w=Math.hypot(s.edges[1].ex,s.edges[1].ez)*.5;
 const slope=s.gx*Math.cos(s.yaw)+s.gz*Math.sin(s.yaw);
 const a=-L*.5,b=L*.5;
 S.at(s.x,s.y,s.z,-s.yaw);
 const pt=(x,d,h=0)=>[x,x*slope+h,d];
 const strip=(d,r,h,hue)=>S.quad(pt(a,d-r,h),pt(a,d+r,h),pt(b,d+r,h),pt(b,d-r,h),hue);
 const count=road?.divisions||Math.ceil(L/13.27);
 for(const side of [-1,1]){
    const outer=side*(w-.187);
    if(!detail){
       strip((w-.797)*side,.043,.026,frame);
       strip((w-.672)*side,.072,.026,crewOld);
       strip((w-.464)*side,.127,.026,band);
       if(road){
          // Repeating arch spandrels. Leave the navigation channel
          // below the centre line open at both extremes of the tide.
          for(let i=0;i<count;i++){
             const left=a+i*L/count,right=a+(i+1)*L/count;
             const mid=(left+right)*.5;
             const half=L/count*.5,rise=Math.min(half*.6,Math.max(.22,s.y+slope*mid-6));
             const rim=k=>{
                const ang=Math.PI*k/8,x=mid-Math.cos(ang)*half;
                return pt(x,outer,-.967-rise*(1-Math.sin(ang)));
             };
             const topOf=p=>[p[0],p[0]*slope-.814,outer];
             for(let k=0;k<8;k++){
                const u=rim(k),v=rim(k+1);
                const above=t=>[t[0],t[1]+.367,t[2]+side*.098];
                S.quad(u,v,topOf(v),topOf(u),k%3?band:frame);
                S.quad(u,v,above(v),above(u),k%2===0?pave:plaster);
                S.quad(u,v,[v[0],v[1],outer-side*1.14],[u[0],u[1],outer-side*1.14],frame);
             }
          }
       }
    }
    const n=road?count*2:count;
    for(let i=0;i<=n;i++){
       const x=lerp(a+.377,b-.377,i/n);
       const high=road&&i%2===0;
       const h=high?2.581:.792;
       if(!detail){
          S.box(x,slope*x+h*.5,outer,.23,h,.24,frame,plaster);
          S.box(x,slope*x+.374,outer,.351,.76,.351,band,pave);
          if(high){
             S.gilt(1.894).box(x,slope*x+h,outer,.473,.687,.441,0xffac4e).gilt(0);
             S.box(x,slope*x+h+.346,outer,.697,.127,.696,roof,crewSalt);
          }
       }else{
          S.box(x,slope*x+.757,outer,.428,.121,.423,crewOld,plaster);
          S.box(x,slope*x+.102,outer,.477,.233,.471,pave,band);
          if(high){
             S.rod(pt(x,outer,h+.394),pt(x,outer,h+.946),.306,.041,frame,6,false);
             S.rod(pt(x,outer,h+.796),pt(x,outer,h+1.713),.041,.034,crewGold,5);
             S.stock('cloth').wash(.696);
             S.tri(pt(x,outer,h+1.666),pt(x,outer,h+.933),pt(x+1.457,outer+side*.43,h+1.304),flag);
             S.stock().wash();
          }
       }
       if(i===n||!detail)continue;
       const right=lerp(a+.377,b-.377,(i+1)/n);
       // Low paper ropes between pairs leave alternating escape gaps.
       if((i+Math.max(side,0))%3===0)continue;
       let prev=pt(x,outer,.725);
       for(let j=1;j<=6;j++){
          const t=j/6,next=pt(lerp(x,right,t),outer,.725-.37*4*t*(1-t));
          S.rod(prev,next,.044,.041,crewOld,4,false);
          if(j!==6){
             S.stock('cloth').wash(.746);
             const tip=[next[0],next[1]-.479,outer+side*.338];
             S.tri(prev,next,tip,j%3?flag:plaster);S.wash().stock();
          }
          prev=next;
       }
    }
 }
 S.reset();
}
