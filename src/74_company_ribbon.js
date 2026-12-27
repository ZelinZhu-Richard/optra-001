/* Continuous luminous ink. A dash with a fresh normal each time
   opens dark wedges on the outside of a bend. Share the two edge
   vertices of each station and use the same turn for the broad glow
   and the fine line. This scratch book belongs to a single stage. */
class CrewSilkLine{
 constructor(){
    this.knots=[];this.temp=crewV();this.dir=crewV();
    this.a=crewV();this.b=crewV();this.c=crewV();this.d=crewV();
 }
 start(paint){
    this.n=0;this.w=paint.across;this.up=paint.up;
    this.dir.crossVectors(this.up,this.w);
    this.eye=paint.eye;
    return this;
 }
 put(point,width,alpha){
    const a=this.temp.copy(point).sub(this.eye);
    // Compare projected tangents in an isotropic camera plane, even
    // when the first wing is much nearer than the end of its wake.
    const z=Math.max(.17,this.dir.dot(a));
    const x=this.w.dot(a)/z,y=this.up.dot(a)/z;
    const prev=this.knots[this.n-1];
    let nx=1,ny=0;
    if(prev){
       const u=y-prev.y,v=prev.x-x,len=Math.hypot(u,v);
       if(len<1e-8)return;
       nx=u/len;ny=v/len;
       if(this.n>1){
          const dot=prev.nx*nx+prev.ny*ny;
          const k=1/Math.max(.641,1+dot);
          if(dot>-.91){
             prev.nx=(prev.nx+nx)*k;
             prev.ny=(prev.ny+ny)*k;
          }
       }else{prev.nx=nx;prev.ny=ny;}
    }
    const e=this.knots[this.n]||(this.knots[this.n]={p:crewV()});
    e.p.copy(point);
    e.x=x;e.y=y;e.nx=nx;e.ny=ny;e.width=width;e.alpha=alpha;this.n++;
 }
 draw(ink,h,size,opacity,kind=3){
    let a=this.a,b=this.b,c=this.c,d=this.d,prev;
    for(let i=0;i<this.n;i++){
       const k=this.knots[i];
       const v=this.temp.copy(this.w).multiplyScalar(k.nx).addScaledVector(this.up,k.ny).multiplyScalar(k.width*size);
       c.copy(k.p).add(v);d.copy(k.p).sub(v);
       if(prev)ink.band(a,b,c,d,h,prev.alpha*opacity,kind,k.alpha*opacity);
       let f=a;a=d;d=f;f=b;b=c;c=f;
       prev=k;
    }
 }
}
function crewSilkLine(fx){
 return (fx.silk||(fx.silk=new CrewSilkLine())).start(fx.paint);
}
