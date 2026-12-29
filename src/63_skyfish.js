/* Windsocks sewn from paper scales. The mouth is open, with a dark throat
   and two rolled edges. Each gill, fin, pupil and gold border is cut from
   the same sheet. The lower ring at (0,0,0) is the physical cable socket. */
function fishPaper(r){
 const S=new Sheet(false);
 const [deep,ink,mid,sun]=[
   [0x761f2b,0xd83519,0xff7024,0xffbf48],
   [0x073455,0x017872,0x19c2a4,0xb1e36f],
   [0x211e4a,0x51389d,0x687be2,0x85e6ff]
 ][r];
 const rice=0xffefd1,gold=0xffbf42,light=0xffed92,shadow=0x944220,black=0x181a30;
 const H=2.65;
 const at=(x,y,z)=>[x,y+H,z];
 const ribs=[[-2.65,.31,.12],[-2.29,.42,.07],[-1.78,.63,0],[-1.17,.81,-.01],
   [-.54,.94,0],[.09,1.02,0],[.74,1.04,.01],[1,.98,.02],[1.53,.89,.09],
   [2.03,.75,.09],[2.33,.575,.047],[2.42,.6,.047]];
 const rib=(j,k,s=0)=>{
    const i=Math.floor(j),a=k*TAU/12;
    const [x,h,y]=i===j?ribs[i]:ribs[i].map((v,k)=>lerp(v,ribs[i+1][k],j-i));
    return at(x,y+(h+s)*Math.cos(a),(.79*h+s)*Math.sin(a));
 };
 for(let j=1;j<ribs.length;j++)for(let k=0;k<12;k++){
    const a=rib(j,k),b=rib(j,k+1),c=rib(j-1,k+1),d=rib(j-1,k);
    const m=Math.min(k,11-k);
    const base=m===5?rice:m===4?sun:m===0?deep:m===1?ink:mid;
    if(j<7){
       const fold=rib(j-1,k+.5,.045);
       S.tri(a,b,fold,m===0?ink:m>=4?rice:(j+k)%2?mid:sun);
       S.tri(b,c,fold,m<3?ink:base);
       S.tri(a,fold,d,base).tri(c,d,fold,ink);
       // Shingles catch a slim gold rim along the back of every other scale.
       const lip=rib(j-1,k+.5,.069),u=rib(j-1,k+.04,.033),v=rib(j-1,k+.96,.033);
       const tip=rib(j-.8,k+.5,.08);
       S.tri(lip,u,tip,m===5?sun:gold).tri(v,lip,tip,m===5?sun:light);
    }else S.quad(a,b,c,d,j===7||j===11?gold:j===8?m>3?rice:ink:m>3?rice:mid);
 }
 for(let i=0;i<12;i++){
    const throat=at(1.71,.047,0);
    S.tri(throat,rib(11,i),rib(11,i+1),i%2?deep:black);
 }
 for(const side of [-1,1]){
   // The disks conform to the taper of the cheek.
   function eye(x,y,z,w,col,n=14){
      const p=a=>at(x+w*Math.cos(a),y+w*Math.sin(a),side*(z-w*Math.cos(a)*.21-w*Math.sin(a)*.16));
      for(let i=0;i<n;i++)S.tri(at(x,y,side*(z+.004)),p(i*TAU/n),p((i+1)*TAU/n),col);
   }
   eye(1.575,.21,.724,.417,deep);eye(1.575,.21,.738,.365,rice);
   eye(1.6,.21,.75,.262,gold);eye(1.65,.21,.77,.209,black);
   eye(1.72,.283,.792,.073,0xfffff4,8);
   const a=at(.5,.05,side*.72),b=at(-.21,-.42,side*.61),tip=at(-1.67,-.91,side*2.13);
   const peak=at(-.44,-.26,side*1.97),bend=at(-.78,-.62,side*1.52);
   S.tri(a,peak,bend,sun).tri(peak,tip,bend,ink).tri(bend,tip,b,mid).tri(a,b,bend,deep);
   S.tri(a,peak,at(-.68,-.37,side*2.034),light);
   const jaw=at(2.4,-.21,side*.403),whisk=at(2.82,-.49,side*.942);
   S.tri(jaw,at(2.31,-.28,side*.41),whisk,light);
   S.tri(whisk,at(2.76,-.58,side*.911),at(1.61,-.97,side*1.411),gold);
   // Split tail, accordion folds and two long silk streamers.
   const root=at(-2.3,.01,.04*side),crimp=at(-3.63,.41*side,-.135);
   const point=at(-5.14,1.53*side,.31),notch=at(-4.09,.02,.03);
   S.tri(root,at(-2.49,.36*side,.038),point,ink);
   S.tri(root,point,crimp,mid).tri(root,crimp,notch,sun).tri(crimp,notch,point,rice);
   S.tri(at(-2.49,.36*side,.038),at(-3.93,1.22*side,.19),point,light);
   for(let i=0;i<14;i++){
      const tail=(j,k)=>at(-3.5-j*.377,side*(.26+.056*j)+k*(.12-.006*j),side*.15+.036*j);
      S.quad(tail(i,1),tail(i,-1),tail(i+1,-1),tail(i+1,1),i===10||i===12?light:side>0?ink:sun);
   }
 }
 for(let i=0;i<4;i++){
    const a=at(.87-i*.61,.81-i*.069,0),b=at(-.19-i*.64,1.64-i*.125,0);
    const c=at(-.04-i*.63,.79-i*.07,.171),d=at(-.66-i*.62,1.3-i*.149,-.098);
    S.tri(a,b,c,ink).tri(c,b,d,mid).tri(a,c,d,deep);
 }
 // Brass fittings. Thick facets distinguish the hoop even at low resolution.
 const ring=(i,h,z)=>[Math.cos(TAU*i/20)*h,Math.sin(TAU*i/20)*h,z];
 for(let i=0;i<20;i++){
    for(const s of [-1,1]){
       S.quad(ring(i,.69,.09*s),ring(i+1,.69,.09*s),ring(i+1,.526,.102*s),ring(i,.526,.102*s),i%4===0?light:gold);
       S.quad(ring(i,.75,0),ring(i+1,.75,0),ring(i+1,.69,.09*s),ring(i,.69,.09*s),i%3?shadow:gold);
    }
    S.quad(ring(i,.526,.102),ring(i,.526,-.102),ring(i+1,.526,-.102),ring(i+1,.526,.102),shadow);
 }
 // The central catch is a brass toggle through the eye. The line
 // terminates on its pin, which remains fixed when the cloth flexes.
 S.box(0,0,0,.061,1.16,.061,0xd78e25).box(0,0,0,.19,.19,.18,0xb73214,light);
 S.box(0,.782,0,.31,.26,.295,shadow,gold).box(0,1.03,0,.137,.46,.145,gold);
 for(const s of [-1,1])S.quad([-.033,1.08,0],[.033,1.08,0],at(s*1.49+.041,-.62,0),at(s*1.49-.041,-.62,0),s>0?light:gold);
 return S;
}

const fishArt=(()=>{
 const shoals=silkRuns.map((run,r)=>flock(fishPaper(r),3,{
   shadow:false,crease:.29,scale:1.8,
   wave:`
     float strand=max(0.,-position.x+.76);
     float bend=smoothstep(0.,3.61,strand);
     float fin=smoothstep(.79,2.08,abs(position.z));
     float phase=position.x*1.26+uTime*(2.43+uWind.z*.083)+vFx.w*4.22;
     float tail=max(0.,strand-2.);
     float sail=(.13*bend+.178*tail)*sin(phase);
     transformed.z+=sail+sin(phase*.73+1.)*.24*tail;
     transformed.y+=.068*tail*sin(phase*1.61+position.y)+fin*sin(phase)*.469;
     transformed.x+=.112*tail*(.95+sin(phase*.83));
   `,
   extra:`
     float sunEdge=max(0.,c.r*1.08-c.b)*smoothstep(.2,.65,c.g);
     float gild=sunEdge*pow(.51+.49*sin(5.*vL.x+1.29*vL.y+uTime*3.+vFx.w),5.);
     glow+=vec3(1.2,.73,.29)*(gild*.9+(.041+.12*uDusk)*sunEdge);
     if(vL.y<1.37)glow+=vec3(1.,.48,.05)*(.13+1.4*vFx.z);
   `
 }));
 const eye={};
 return function(target){
   const show=mode!=='title'&&mode!=='dispatch'&&mode!=='route'&&mode!=='ferry'&&!isFilm()&&canUseSilk();
   const q=lineRide,t=clock;
   saffronDraw(target);
   for(let r=0;r<3;r++){
      const m=shoals[r];m.visible=false;
      if(!show)continue;
      const done=!!(journal.silk&1<<r);
      let n=0;
      for(let i=0;i<3;i++){
         const f=skyfish[3*r+i];
         const e=eyeAt(f,t,eye),range=camera.position.distanceTo(e);
         if(range>217||range<1.68)continue;
         const active=f.key===q.id,ring=q.group===r&&q.mask&1<<i;
         const key=t*.71+f.key*2.11;
         const sway=Math.sin(key)*.233+.207*Math.sin(key*1.7);
         const roll=.128*Math.sin(key*1.5+2)*(!CALM?1:.3);
         const fall=active?ss(0,.2,q.age)*(1-ss(.2,.69,q.age))*.273:0;
         const yaw=f.heading+sway+.11*Math.sin(SKY.a);
         const size=1.18*(1-ss(163,217,range))*ss(1.68,4.47,range);
         setInst(m,n,e.x,e.y,e.z,Q4.setFromEuler(E3.set(roll,yaw,.09+roll*.69-fall,'YXZ')),size);
         const glow=ring?.157:done?.088:.018;
         m.fx.setXYZW(n,0,0,active?.315+q.flash*.691:f===target?.182+.09*Math.cos(t*5):glow,f.key+.79);
         n++;
      }
      if(n){m.visible=true;m.count=n;m.instanceMatrix.needsUpdate=m.fx.needsUpdate=true;}
   }
 };
})();
