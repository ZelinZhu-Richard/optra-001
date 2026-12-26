/* A wind study is disposable. Even the pressure and velocity arrays are
   private to the experiment, so closing it also restores the exact fold. */
function newWindStudy(c){
 const sheet=structuredClone(c);
 return {sheet,still:c,wet:c.wet>.5,active:false,time:0,tip:[0,0],peak:0,
       jets:new Map(),origin:new Float64Array(c.air),field:new Float64Array(leafCount)};
}
function studyRain(s){
 s.wet=!s.wet;s.sheet.wet=s.wet?1:0;s.active=true;
}
function pushWind(s,id,x,z,force){
 if(!force){s.jets.delete(id);return;}
 if(!s.jets.has(id)&&s.jets.size>=4)return;
 const v=s.jets.get(id)||{};
 v.x=clamp(x,-1,1);v.z=clamp(z,-1,1);
 v.power=clamp(force,-1,1);
 s.jets.set(id,v);s.active=true;
}
function studyJet(s){
 s.field.fill(0);
 const {uv,air}=s.sheet;
 for(const tap of s.jets.values()){
    for(let i=0,k=0;i<leafCount;i++,k+=3){
       const x=(uv[k]-tap.x)*1.65,z=(uv[k+1]-tap.z)*1.175;
       // A soft pencil of air, 0.54 m from centre to half power.
       s.field[i]+=tap.power*15*Math.exp(-2.377*(x*x+z*z));
    }
 }
 for(let i=0,k=1;i<leafCount;i++,k+=3)air[k]=clamp(s.origin[k]+s.field[i],-34,34);
}
function advanceStudy(s,dt){
 if(!s.active)return;
 const h=clamp(dt,0,.1);
 s.time+=h;
 studyJet(s);
 advanceCanopy(s.sheet,h);
 const {q}=s.sheet,old=s.still.q;
 for(let d=0;d<2;d++){
    const k=3*(4*leafCols+d*leafNX)+1;
    s.tip[d]=q[k]-old[k];
 }
 for(let i=1;i<q.length;i+=3)s.peak=Math.max(s.peak,Math.abs(q[i]-old[i]));
}
