/* The slip in the bottle is a real rolled sheet, bound with red silk.
   A glass rim gathers sky light by angle, leaving the wax seal legible. */
let lateBottle=null;
function bottleFrame(n){
 const t=n.age,a=ss(1.08,2.27,t);
 const x=noonDial.x+2.36+Math.cos(1.116*t)*.183,z=noonDial.z+17.066-t*.27;
 const w={};
 seaLevel(x,z,w);
 const y=.075+w.y+.061*Math.sin(t*2.16)-a*.63;
 return {x,y,z,yaw:Math.PI+.116*Math.cos(t*1.212),
    pitch:.195-Math.atan(w.dz)*.87+.041*Math.sin(2.442*t),
    roll:.327+Math.atan(w.dx)*.76+.196*Math.sin(2.778*t)};
}
function makeLateBottle(){
 const root=branch(scene),s=new Sheet(false),G=new Sheet(false),c=clockInk;
 const profile=[[-.342,.187],[-.282,.265],[.289,.275],[.351,.25],[.441,.119],[.624,.091],
    [.637,.127],[.68,.127],[.704,.115],[.707,.075],[.682,.071],[.628,.073]];
 for(let i=1;i<profile.length;i++){
    const [a,r]=profile[i-1],[b,k]=profile[i];
    G.ring(18,r,a,k,b,c.ice);
 }
 G.disc(18,.187,-.341,c.sea,-1);
 const enamel=inject(LAMB({side:THREE.DoubleSide,transparent:true,depthWrite:false}),
    'varying vec3 vBowl,vShell;', 'vBowl=position;vShell=normalMatrix*normalize(vec3(position.x,.001,position.z));', 'varying vec3 vBowl,vShell;',`
    float lip=smoothstep(.605,.693,vBowl.y);
    vec3 shell=normalize(vShell);
    vec3 gaze=normalize(vViewPosition);
    float edge=pow(1.-abs(dot(shell,gaze)),1.52);
    float gleamLine=pow(max(0.,dot(normalize(vec3(.47,.28,1.)),reflect(-gaze,shell))),33.);
    float bead=pow(max(0.,dot(normalize(vec3(-.57,.16,1.)),reflect(-gaze,shell))),46.);
    float lightBand=pow(max(0.,cos(1.71+vBowl.y*8.)),14.);
    float glint=gleamLine*.96+bead*.51+lightBand*.27;
    diffuseColor.rgb=mix(vec3(.05,.46,.57),vec3(.78,1.,.956),min(1.,edge+glint));
    diffuseColor.a=clamp(.067+edge*.815+glint*.87+lip*.27,0.,1.);`,`
    totalEmissiveRadiance+=vec3(.61,.94,1.)*(edge*.528+glint);
    `);
 const body=new THREE.Mesh(sheetGeo(G),enamel);root.add(body);body.renderOrder=3;
 s.ring(12,.072,.568,.107,.803,c.bronze,c.leaf).disc(12,.107,.803,c.honey);
 for(let i=0;i<17;i++){
    const x=Math.sin(i*2.414)*.066,z=Math.cos(i*2.414)*.066;
    jewel(s,x,.805,z,.013,.002,.009,c.bronze,c.shade,4);
 }
 for(let i=0;i<4;i++){
    const h=.583+.025*i,r=.116-i*.002;
    s.ring(18,r-.005,h-.014,r,h,c.gilt,c.honey).ring(18,r,h,r-.005,h+.014,c.shade,c.linen);
 }
 // The letter. The edge of each pass is visible in the open end.
 const spiral=(u,y)=>{
    const r=.164-.127*u;return [Math.sin(17.4*u)*r,y,Math.cos(17.4*u)*r];
 };
 for(let i=0;i<72;i++){
    const u=i/72,v=(i+1)/72;
    s.quad(spiral(u,-.23),spiral(v,-.23),spiral(v,.312),spiral(u,.312),i<3?c.snow:c.linen);
    spar(s,spiral(u,.313),spiral(v,.313),.002,c.snow);
 }
 for(const side of [-1,1]){
    s.ring(18,.168,.078+side*.016,.169,.078+side*.044,c.red,c.rose);
    s.ring(18,.167,.076+side*.036,.169,.076+side*.046,c.honey,c.gilt);
 }
 s.ring(18,.169,.052,.167,.096,c.wine,c.red);
 jewel(s,0,.075,.178,.118,.117,.052,c.red,c.rose,14);
 jewel(s,0,.077,.198,.077,.078,.038,c.wine,c.red,12);
 s.at(0,.082,.232,0,Math.PI/2);
 clockStar(s,0,0,0,.067,c.honey,8);
 s.at(0,0,0);
 for(let i=0;i<6;i++){
    const length=.054+.034*Math.sin(i*1.57),y=.288-i*.0215;
    spar(s,[.014,y,.166],[.014+length,y,.151],.003,i%3?c.night:c.wine);
 }
 const twill=[[-.101,.59,.003],[-.212,.578,.043],[-.421,.536,.134],[-.67,.586,.006],[-.813,.56,-.083]];
 const up=(p,k=.101)=>[p[0],p[1]+k,p[2]+.017];
 for(let i=1;i<twill.length;i++){
    const l=twill[i-1],r=twill[i];
    s.quad(l,r,up(r),up(l),i%2?c.red:c.wine);
    spar(s,up(l,.021),up(r,.021),.006,c.honey);
 }
 s.tri(twill[4],up(twill[4],.06),[-.943,.508,-.088],c.rose)
  .tri(up(twill[4],.06),up(twill[4]),[-.982,.641,-.113],c.red);
 model(s,{crease:.043},root);
 return root;
}
function lateMail(n){
 if(lateBottle)lateBottle.visible=false;
 if(!n||n.scene!=='entry'||n.age>2.68||mode!=='play'&&mode!=='photo')return;
 const q=bottleFrame(n),root=lateBottle??=makeLateBottle();
 root.visible=true;root.position.set(q.x,q.y,q.z);root.rotation.set(q.pitch,q.yaw,q.roll,'YXZ');
}
function bottleWake(n,g,l){
 const p=bottleFrame(n),t=n.age;
 for(let i=0;i<4;i++){
    const u=(.43*t+i/4)%1,d=.271+u*.794;
    let a,b;
    for(let j=0;j<=36;j++){
       const v=j*TAU/36,w=k=>{
          const x=p.x+k*Math.cos(v),z=p.z+k*Math.sin(v);
          return {x,y:seaLevel(x,z)+.022,z};
       };
       const c=w(d),e=w(d+.045*(1-u));
       if(j)g.quad(a,b,e,c,0xd6ffef,.846*(1-u));
       a=c;b=e;
    }
 }
 for(let i=0;i<15;i++){
    const x=p.x+Math.sin(i*3.417+t*.319)*.95,z=p.z+Math.cos(i*4.438+t*.331)*.73;
    const r=Math.max(0,Math.sin(t*5+i*.729))**3;
    g.spark({x,y:seaLevel(x,z)+.073,z},.062*r,0xffed97,.94);
 }
 l.dot(p.x,p.y+.38,p.z,.96,0xffbd58,.226);
}
