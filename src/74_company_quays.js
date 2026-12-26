/* Sections are in world coordinates. For sloping piers top and
   soffit remain parallel, even where the inset changes at an end. */
const crewOchre=0xcb843c;
const crewSalt=0xffe4b5;
const crewMidnight=0x17283c;
function crewRim(s,h=0,pad=0,bottom=false){
 return s.poly.map(([u,v])=>{
    const len=Math.hypot(u,v)||1;
    const x=s.x+u+pad*u/len,z=s.z+v+pad*v/len;
    return [x,(bottom?crewBase:crewStratum)(s,x,z)+h,z];
 });
}
function crewBand(S,low,high,col){
 for(let i=0;i<low.length;i++){
    const k=(i+1)%low.length;
    const paint=typeof col==='function'?col(i):col;
    S.quad(low[i],high[i],high[k],low[k],paint);
 }
}
function crewLid(S,s,points,h,bottom=false,w=0){
 const y=(bottom?crewBase:crewStratum)(s,s.x,s.z)+w;
 const mid=[s.x,y,s.z];
 for(let i=0;i<points.length;i++){
    const j=(i+1)%points.length;
    S.tri(mid,points[bottom?i:j],points[bottom?j:i],typeof h==='function'?h(i):h,6);
 }
}
function crewMasonCourse(S,s,rings,bottom=false){
 let last;
 for(const [y,pad,paint,kind=0,gleam=0] of rings){
    const pts=crewRim(s,y,pad,bottom);
    if(last)crewBand(S.stock(kind).gilt(gleam),last,pts,paint);
    last=pts;
 }
 S.stock().gilt(0);
}
function crewRoadTrim(S,s,pal,top,form){
 const ratio=Math.min(s.w,s.h);
 if(ratio<1.18)return;
 const m=1-clamp((form===1?1.3:.206)/ratio,.041,.164);
 const row=k=>top.map(([x,y,z])=>[s.x+(x-s.x)*k,s.y+(y-s.y)*k+.013,s.z+(z-s.z)*k]);
 const edge=row(.9993);
 crewBand(S,edge,row(m),pal[1]);crewBand(S,row(m+.002),row(m-.006),crewSalt);
 if(form===1){
    const d=.0047;
    crewBand(S.gilt(.86),row(m+.014),row(m+.008),crewGold);
    crewBand(S.gilt(.61),row(m-d*3),row(m-d*4),pal[3]);
    crewBand(S.gilt(.1),row(m-d*6),row(m-d*10),pal[3]);S.gilt(0);
 }
}
function crewQuayBase(S,s,far){
 const pal=CREW_PAINTS[s.town],kind=s.kind;
 const [plaster,frame,roof,band,pave]=pal;
 const plaza=kind==='plaza',island=kind==='island',pier=kind==='pier',stone=kind==='stone';
 const moss=kind==='shoal'||island;
 const deck=kind==='bridge'||kind==='viaduct'||kind==='gallery'||kind==='boardwalk';
 const low=crewRim(s,0,0,true),top=crewRim(s);
 const jet=kind==='jetty'||kind==='lift';
 let material=0,paint=pave,wallStock=0,wall=frame;
 if(plaza||deck||island||stone){
    material=kind==='boardwalk'?5:island&&s.extra.type==='copse'?6:1;
    paint=material===5?0xaa6843:material===6?0x89b455:crewPaint(pave,.917);
    wallStock=2;wall=island?0x345b5b:deck?frame:band;
 }else if(kind==='pond'||kind==='garden'){
    material=kind==='pond'?9:6;paint=kind==='pond'?0x227288:0x639e43;
 }else if(kind==='tiles'||kind==='awning'){
    material=4;paint=kind==='tiles'?roof:crewPaint(band,1.18);wall=frame;
 }else if(kind==='house'){
    wall=plaster;wallStock=3;paint=s.extra.form?frame:plaster;material=1;
 }else if(kind==='tower'){
    wall=plaster;wallStock=2;paint=band;
 }else if(kind==='crown'||kind==='mast'){
    wall=roof;paint=kind==='crown'?plaster:crewGold;
 }else if(jet){
    wall=0x643835;paint=0xbe8258;material=5;wallStock=5;
 }else if(kind==='mill'||kind==='tray'){
    wallStock=kind==='mill'?2:0;wall=kind==='mill'?band:crewRose;
    paint=kind==='mill'?pave:crewSalt;material=1;
 }else if(kind==='seal'){
    paint=frame;wall=crewOld;
 }else if(kind==='shoal'){
    paint=0xe4b67d;wallStock=2;wall=0x2f615f;
 }else if(kind==='column'||pier){
    wall=crewPaint(band,.843);wallStock=2;
 }
 crewLid(S.stock(material),s,top,paint);
 if(s.deep!=null)crewLid(S.stock(),s,low,crewPaint(wall,.733),true);
 const tint=i=>crewPaint(wall,.936+hash2(i,s.id)*.11);
 if(moss&&!far){
    const toe=crewRim(s,.08,.22,true);
    const chin=crewRim(s,-.617,-.07);
    const mid=toe.map((a,i)=>{
       const r=hash2(s.id,i);
       const p=crewLerp3(a,chin[i],.28+.427*r);
       const k=.017+.038*r;
       return [p[0]+(p[0]-s.x)*k,p[1],p[2]+(p[2]-s.z)*k];
    });
    for(let i=0;i<toe.length;i++){
       const j=(i+1)%toe.length;
       const c=tint(i),h=tint(j);
       S.stock(2).tri(toe[i],mid[i],mid[j],c).tri(toe[i],mid[j],toe[j],crewPaint(h,.883));
       S.tri(mid[j],mid[i],chin[i],h).tri(mid[j],chin[i],chin[j],crewPaint(c,1.149));
    }
    crewBand(S.stock(),chin,top,pave);
 }else crewBand(S.stock(wallStock),low,top,tint);
 S.stock();
 if(plaza){
    crewMasonCourse(S,s,[[-3.23,0],[-2.442,.15,frame],[-2.21,.23,crewSalt],[-1.854,.16,frame],
       [-1.176,.273,plaster],[-.763,.497,frame],[-.561,.485,crewOld],[-.237,.091,plaster],[0,0,frame]]);
 }else if(deck||pier||kind==='tower'||kind==='crown'){
    const k=deck||kind==='crown'?.517:1;
    crewMasonCourse(S,s,[[-1.03*k,0],[-.78*k,.217,plaster],[-.351*k,.236,band],[-.19*k,.193,crewSalt],[0,0,frame]]);
 }else if(kind==='house'){
    crewMasonCourse(S,s,[[-.604,0],[-.517,.117,frame],[-.317,.114,roof],[-.181,.31,frame],[0,.129,plaster]]);
    crewMasonCourse(S,s,[[.006,.084],[.484,.075,frame],[.636,.192,band],[.811,.052,pave]],true);
 }else if(kind==='tiles'||kind==='awning'){
    crewMasonCourse(S,s,[[-.324,0],[-.182,.228,crewOld],[-.096,.228,frame],[0,0,crewSalt]]);
 }else if(kind==='mill'){
    crewMasonCourse(S,s,[[-.81,0],[-.52,.13,crewGold],[-.411,.22,roof],[-.18,.35,frame],[-.011,.34,crewSalt]]);
 }else if(kind==='tray'){
    crewMasonCourse(S,s,[[-.379,0],[-.307,.046,crewOld],[-.134,.061,roof],[-.004,.066,crewGold]]);
 }else if(kind==='column'||jet){
    crewMasonCourse(S,s,[[-.436,0],[-.193,.121,crewOld],[0,.041,pave]]);
 }
 if(plaza||deck||jet||island||kind==='crown'||kind==='tray'||kind==='mill'){
    crewRoadTrim(S,s,pal,top,plaza||island?1:0);
 }
 S.reset();
}
function crewCompassTile(S,p,rad,col,town=0,far=false){
 S.at(p.x,p.y+.024,p.z);
 const n=far?28:56;
 const disc=(inner,outer,c,alt=c,k=0)=>{
    const pt=(a,r)=>[Math.sin(a)*rad*r,.005+rad*.00027*r,Math.cos(a)*rad*r];
    for(let i=0;i<n;i++){
       const a=i*TAU/n,b=(i+1)*TAU/n;
       S.quad(pt(a,inner),pt(a,outer),pt(b,outer),pt(b,inner),i%2?alt:c);
    }
 };
 const ink=CREW_PAINTS[town][1];
 disc(.961,1,ink);disc(.922,.961,crewOld,crewSalt);
 disc(.895,.923,ink);disc(.861,.891,col,ink);
 disc(.264,.297,ink);disc(.237,.266,crewSalt);
 for(let i=0;i<8;i++){
    const a=i*Math.PI/4,q=i%2?.536:.826;
    const p=(r,d)=>[(Math.sin(a)*r+Math.cos(a)*d)*rad,.013,(Math.cos(a)*r-Math.sin(a)*d)*rad];
    S.tri(p(.294,0),p(.386,.077),p(q,0),col);
    S.tri(p(.294,0),p(.386,-.077),p(q,0),ink);
 }
 S.reset();
}
