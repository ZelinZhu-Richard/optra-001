/* Four toe cuts and a heart pad. Stamp each corner onto the triangle
   beneath it instead of scattering horizontal cards over the slope. */
const wildTracks=[
 [[-6.3,186.1],[-13.7,186.9],[-21.7,186.1],[-29.3,181.8],[-37,176.2],[-43.4,173.1]],
 [[-122,-31],[-128,-29],[-134,-26],[-139,-22],[-141,-17],[-145,-12],[-150,-9]],
 [[-15,-124],[-12.7,-128],[-8,-133],[-6.61,-138.7],[-7.2,-142.23]]
];
function foxTrail(index){
 const s=new Sheet(false),trail=wildTracks[index];
 const dark=[0xb9380f,0x16708a,0x5a327d][index],light=[0xff952a,0x32d7cf,0xe897d7][index];
 const pads=[];let j=0,advance=.02;
 for(let i=1;i<trail.length;i++){
    const [x,z]=trail[i-1],dx=trail[i][0]-x,dz=trail[i][1]-z,d=Math.hypot(dx,dz);
    const u=dx/d,v=dz/d;
    for(;advance<d;advance+=1.37){
       const sign=j++%2?1:-1;
       const x0=x+u*advance+v*sign*.233,z0=z+v*advance-u*sign*.233;
       const place=(a,b)=>{
          const tx=x0+a*v+u*b,tz=z0-a*u+v*b;
          return [tx,groundAt(tx,tz)+.036,tz];
       };
       const stamp=(cx,cz,rx,rz,n)=>{
          const p=k=>place(cx+rx*Math.sin(k*TAU/n),cz+rz*Math.cos(k*TAU/n));
          for(let k=0;k<n;k++)s.tri(p(k),p(k+1),place(cx,cz),k<2?light:dark,6);
       };
       stamp(0,-.074,.174,.154,7);
       for(const side of [-1,1]){
          stamp(side*.077,.16,.067,.1,6);stamp(side*.211,.072,.057,.083,6);
       }
       pads.push(atLand(x0,z0,.136));
    }
    advance-=d;
 }
 const mesh=model(s,{crease:.046,extra:'glow+=c*(.16+.91*uDusk);'});
 mesh.castShadow=false;mesh.visible=false;
 return {mesh,pads,light};
}
const foxPaths=[];
function showFoxPath(g,w){
 const i=w.den.index,way=foxPaths[i]??=foxTrail(i);
 way.mesh.visible=true;
 if(wildBusy(w)||!w.left||CALM)return;
 const line=way.pads;
 const q=(w.t*4.3)%line.length;
 for(let j=0;j<line.length;j++){
    const u=(q+line.length-j)%line.length;
    if(u>3.5)continue;
    const p=line[j],t=ss(.01,.27,u)*(1-ss(.81,3.5,u));
    g.spark(wildPoint(p.x,p.y+.32*t,p.z),.173*t,0xffdc64,t*.94,j*.38);
 }
}
