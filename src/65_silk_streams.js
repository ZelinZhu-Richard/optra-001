/* At each launch the binding is a printed cloth diamond laid over the
   real folds of the ground. Wind fish follow arc length along the field
   so their separation stays constant on the climb above the north inlet. */
function printSilkStart(sheet,r){
 const {x,z,ink}=silkPoints[r],f=skyfish[3*r];
 const heading=Math.atan2(f.x-x,f.z-z),a=Math.cos(heading),b=Math.sin(heading);
 const point=(u,v,h)=>{
    const sx=x+a*u+b*v,sz=z-b*u+a*v;
    return [sx,groundAt(sx,sz)+.081+h,sz];
 };
 const diamond=(u,v,w,h)=>{
    const k=Math.abs(v)*w;
    return point(u*(w-k),v*w,h);
 };
 const strips=7;
 for(let j=-strips;j<strips;j++){
   const u=j/strips,v=(j+1)/strips;
   for(let i=-3;i<3;i++){
      const d=i/3,e=(i+1)/3;
      sheet.quad(diamond(d,u,1.73,0),diamond(d,v,1.73,0),diamond(e,v,1.73,0),diamond(e,u,1.73,0),parseInt(ink.slice(1),16));
   }
   for(const s of [-1,1]){
      sheet.quad(diamond(s,u,1.74,.045),diamond(s,v,1.74,.045),diamond(s,v,1.56,.045),diamond(s,u,1.56,.045),j%4?0xffc658:0xffecb9);
   }
 }
 for(const s of [-1,1]){
    sheet.tri(point(0,1.04,.154),point(.61*s,-.28,.154),point(0,-.08,.182),s<0?0xfff4ca:0xffc247);
    sheet.tri(point(.54*s,-.82,.131),point(.086*s,-.13,.142),point(0,-.6,.128),s<0?0xffefa0:0xffb310);
 }
}
function minnowSheet(){
 const s=new Sheet(false);
 const nose=[.73,0,0],tail=[-.336,0,0],base=[-.864,.25,0];
 for(const sign of [-1,1]){
   const mid=[.11,.008,.144*sign],top=[0,.213,0];
   s.tri(nose,mid,top,0xffbc36).tri(mid,top,tail,0xff924e).tri(tail,nose,mid,0xffebac);
   s.tri(tail,mid,[-.186,-.111,.51*sign],0xfff4c0);
   s.tri([-.117,0,.003],[-.75,-.22,0],[-.61,.01,.03*sign],0xffc451);
   s.tri([-.183,0,0],base,[-.61,.01,.03*sign],0xffe5ab);
 }
 return s;
}
const drawSilkStreams=(()=>{
 const a=new Sheet(false);
 for(let i=0;i<3;i++)printSilkStart(a,i);
 const foot=model(a,{crease:.33});foot.castShadow=false;
 const count=56,m=flock(minnowSheet(),count*3,{
    shadow:false,crease:.18,
    wave:`transformed.z+=smoothstep(.09,.89,-position.x)*.219*sin(uTime*7.28+vFx.w+position.x*2.);`,
    extra:`glow+=vec3(.326,.146,.037);`
 });
 const turn=new THREE.Quaternion(),long=new THREE.Vector3(1,0,0),forward=new THREE.Vector3();
 const pos=new THREE.Vector3(),col=silkRuns.map(r=>new THREE.Color(r.rim));
 return function(){
    const open=mode!=='title'&&mode!=='dispatch'&&mode!=='route'&&mode!=='ferry'&&!isFilm()&&canUseSilk();
    foot.visible=!!open;
    m.visible=false;
    if(!open||!journal.silk)return;
    const t=clock;
    let n=0;
    for(let r=0;r<3;r++){
       if(!(journal.silk&1<<r))continue;
       const {segments,length}=silkPaths[r];
       const speed=CALM?7.1:18.6;
       for(let i=0;i<count;i++){
          const h=hash2(i,1),phase=i*2.38+r*1.48;
          const d=(length*(i+.47*h)/count+speed*t)%length;
          let k=Math.min(31,Math.floor(d/length*32));
          while(k>0&&segments[k].start>d)k--;
          while(k<31&&segments[k].start+segments[k].d<d)k++;
          const s=segments[k],u=d-s.start;
          const a=phase+t*1.03+d*.027,w=1.4+h*2.45;
          const side=Math.sin(a)*w;
          pos.set(s.x+s.tx*u+s.tz*side,s.y+s.ty*u+Math.cos(a)*w*.46,s.z+s.tz*u-s.tx*side);
          const far=pos.distanceToSquared(camera.position);
          if(far>144*144||far<5)continue;
          const size=(.254+.355*hash2(i,r*81))*ss(0,9,d)*ss(0,9,length-d)*ss(5,26,far)*(1-ss(11664,20736,far));
          if(size<.023)continue;
          forward.set(s.tx+.154*s.tz*Math.cos(a),s.ty-.101*Math.sin(a),s.tz-.154*s.tx*Math.cos(a)).normalize();
          turn.setFromUnitVectors(long,forward);
          setInst(m,n,pos.x,pos.y,pos.z,turn,size);
          m.fx.setXYZW(n,0,0,i%4?.189:.617,phase);
          m.setColorAt(n,col[r]);n++;
       }
    }
    if(n){
       m.count=n;m.visible=true;
       m.instanceMatrix.needsUpdate=m.fx.needsUpdate=m.instanceColor.needsUpdate=true;
    }
 };
})();
