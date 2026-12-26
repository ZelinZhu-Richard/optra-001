/* The whole mechanism fits on the inside of the lid. Rendering to the
   same canvas keeps saved adventures independent of the miniature. */
let tinhouse=null;
function makeTinhouse(){
 const hall=new THREE.Scene(),eye=new THREE.PerspectiveCamera(43,1,.067,259);
 hall.background=new THREE.Color(0x071629);
 const key=new THREE.DirectionalLight(0xffe9be,2.22);
 key.position.set(-8,14,8);
 const fill=new THREE.HemisphereLight(0xb7dcff,0x956f63,1.697);
 const edge=new THREE.DirectionalLight(0x7ee9f4,2.09);edge.position.set(2,6,-8);
 const pool=new THREE.PointLight(0xffc054,14,6.1,1.465);
 const deck=new THREE.PointLight(0xffb135,1.65,2.73,1.732);
 hall.add(key,fill,edge,pool,deck);
 const mat=paper({crease:.231,extra:`glow+=c*.138;glow+=vec3(.376,.126,.026)*smoothstep(.72,.968,c.r)*smoothstep(.15,.32,c.g)*(1.-smoothstep(.051,.143,c.b));`});
 function group(parent=null,x=0,y=0,z=0){
    const g=new THREE.Group();g.position.set(x,y,z);(parent||hall).add(g);return g;
 }
 function make(S,parent=null,used=mat){
    const m=new THREE.Mesh(sheetGeo(S),used);(parent||hall).add(m);return m;
 }
 embossTin(make);
 const cover=tinLid(group,make),sea=makeTinWater(hall),hills=tinHeadlands(group,make),boat=littleHull(group,make);
 const props=[tinScope(group,make),tinKite(group,make),tinChimes(group,make)];
 const stars=(()=>{
    const p=[],m=[],R=rng(1301);
    for(let j=0;j<2400;j++){
       const a=R()*TAU,r=17+R()*35,y=-24+R()*66;
       if(r*Math.sin(a)>11&&Math.abs(y)<24)continue;
       p.push(Math.cos(a)*r,y,Math.sin(a)*r);
       const l=R()**4*.72+.13;m.push(.89*l,.932*l,l);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m,3));
    const s=new THREE.Points(g,new THREE.PointsMaterial({vertexColors:true,size:.113,transparent:true,opacity:.62,depthWrite:false}));
    hall.add(s);return s;
 })();
 function present(q){
    const stage=q.stage,t=q.t,calm=q.calm;
    const open=stage<0?calm?1:ss(.574,2.926,t):1;
    const raised=ss(.278,1,open);
    const active=stage===0?ss(0,.694,t):0;
    const dawn=stage>=4?1:stage===3?ss(.302,6.42,t):0;
    cover.rotation.x=-1.696*open;
    stars.rotation.z=.009*q.tide;
    fill.intensity=1.521+dawn*.226;
    key.intensity=1.56+.81*dawn;
    edge.color.setRGB(.271+.696*dawn,.697,.986-dawn*.66);
    pool.position.set(q.pan*tinRange,2.94,tinTrack(q)+1.42);pool.intensity=4.67*active;
    deck.position.set(tinX(q)-.829,q.heave+1.213,tinTrack(q)+.632);deck.intensity=1.5*raised;
    sea(q,raised,active,dawn);hills(q,raised,active);boat(q,raised);
    for(const f of props)f(q,raised,dawn);
    const a=innerWidth/Math.max(1,innerHeight),narrow=1-ss(.54,1.25,a),tt=calm?0:q.tide;
    const travel=stage<0?open:1,play=stage===1?ss(0,1.735,t):stage===2?1-ss(0,1.1,t):0;
    const home=stage===3?ss(.764,7.47,t):stage===4?1:0;
    const prep=stage===0?ss(0,1.49,t):stage===1?1-ss(0,1.56,t):0;
    const lens=stage===0&&q.passed?ss(0,.77,t-q.passed):stage===1?1-ss(0,1.43,t):0;
    const sw=lerp(18.56,16.23,narrow);
    const front=lerp(23.18,sw,travel)+play-.863*prep;
    const magnify=1-.228*lens-.681*home;
    const width=Math.max(front,a*lerp(15.09,11.11+1.19*play,travel))*magnify;
    const h=2.746-play*.52-.417*prep;
    const x=q.pan*.618*prep;
    const cx=lerp(x,tinX(q),Math.max(lens*.886,home*.92));
    const cy=lerp(lerp(.09,h,travel),1.1,home);
    const cz=lerp(0,2.98,home);
    const ex=(calm?0:Math.sin(tt*.417)*.29)+cx*.815;
    const ey=lerp(22.56,8.143+play*4.21+prep*1.93,travel)-home*4.24;
    const ez=lerp(8.71,21.42,travel)-home*10.63;
    const len=Math.hypot(ex-cx,ey-cy,ez-cz);
    eye.position.set(ex,ey,ez);eye.aspect=a;
    eye.fov=2*Math.atan(width/(2*a*len))*180/Math.PI;
    eye.lookAt(cx,cy,cz);eye.updateProjectionMatrix();eye.updateMatrixWorld(true);
    renderer.render(hall,eye);
 }
 return {present,eye,hall};
}
function paintTin(q){
 if(!tinhouse)tinhouse=makeTinhouse();
 tinhouse.present(q);
}
