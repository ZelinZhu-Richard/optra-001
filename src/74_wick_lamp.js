/* Eight panes, three memories and a wind vane. The lamp can be lifted
   straight out of the writing desk for the last flight. All sizes are
   measured from the centre of the flame. */
const wickGold=0xffb42c,wickBrass=0xb66019,wickLacquer=0x972927,wickNavy=0x132437;
function wickCopper(){
 const s=new CrewClay(),dark=wickNavy,gold=wickGold,red=wickLacquer,brass=wickBrass;
 const lathe=(a,c=gold,n=8)=>s.lathe(a,n,c,Math.PI/n);
 s.gilt(.62);
 lathe([[-1.06,.064],[-.994,.265],[-.961,.267],[-.867,.68],[-.836,.876]],red);
 lathe([[-.952,.272],[-.883,.567],[-.829,.687]],brass);
 lathe([[-.871,.765],[-.846,.857],[-.811,.957],[-.772,.957]],gold);
 lathe([[-.775,.941],[-.716,.878],[-.672,.888]],dark);
 lathe([[-.693,.907],[-.664,.91],[-.642,.861]]);
 lathe([[.624,.875],[.668,.916],[.701,.916]],gold);
 lathe([[.694,.887],[.76,.9],[.841,.99]],red);
 lathe([[.765,.916],[.813,1.022],[.866,1.067]],dark);
 lathe([[.861,1.073],[.89,1.074],[.902,1.036]]);
 s.gilt(.22);
 lathe([[.89,1.036],[.955,.735],[1.092,.436],[1.211,.268]],dark);
 s.gilt(.72);
 lathe([[1.18,.274],[1.213,.303],[1.258,.268],[1.298,.11]],gold);
 s.hoop([0,1.444,0],[0,0,1],.195,.035,brass,26,6);
 s.hoop([0,1.444,.022],[0,0,1],.194,.012,gold,26,5);
 for(let i=0;i<8;i++){
    const a=i*TAU/8;
    s.at(0,0,0,a+Math.PI/8);
    s.gilt(.61);
    s.box(0,-.008,.835,.123,1.446,.133,red);
    s.box(0,0,.91,.061,1.374,.037,gold);
    s.box(0,0,.932,.019,1.349,.012,brass);
    for(const d of [-1,1]){
       s.box(0,d*.617,.876,.176,.124,.153,dark);
       s.box(0,d*.569,.887,.191,.03,.181,gold);
       s.jewel(0,d*.621,.956,.052,.052,.047,gold);
    }
    s.line([[0,1.212,.246],[0,1.108,.441],[0,.978,.736],[0,.941,.907],[0,.949,1.116]],
       [.021,.021,.025,.031,.015],gold);
    s.jewel(0,.952,1.114,.039,.047,.039,gold);
    s.at(0,0,0,a);
    s.box(0,.736,.849,.658,.037,.04,gold);
    for(const d of [-1,1]){
       const k=d*.193;
       s.gilt(.63).box(k,-.736,.858,.158,.046,.054,red);
       // Corner pieces and scallops frame the translucent paper.
       for(const y of [-1,1]){
          s.line([[d*.317,y*.297,.813],[d*.264,y*.39,.821],[d*.272,y*.497,.826],
             [d*.159,y*.496,.831],[d*.081,y*.621,.831]],.016,gold,4);
          s.tri([d*.289,y*.57,.817],[d*.154,y*.633,.817],[d*.3,y*.376,.817],brass);
       }
    }
    s.jewel(0,-.74,.888,.058,.056,.036,gold,6,4);
    s.line([[0,-.962,.24],[0,-.867,.687],[0,-.832,.803]],.017,gold);
 }
 s.reset().gilt(.8);s.jewel(0,-1.048,0,.108,.123,.108,gold,8,5);
 return s;
}
function wickKnot(){
 const s=new CrewClay(),gold=wickGold;
 s.gilt(.714).rod([0,.08,0],[0,-.18,0],.022,.02,gold);
 for(const d of [-1,1])s.line([[0,0,0],[.171*d,-.085,0],[.078*d,-.228,0],[0,-.143,0]],.024,0xff5321);
 s.gilt(.36).lathe([[-.39,.081],[-.329,.052],[-.219,.047],[-.175,.034]],10,0xff3216);
 s.lathe([[-.286,.059],[-.248,.059]],10,gold);
 for(let i=0;i<11;i++){
    const x=Math.cos(i*TAU/11),z=Math.sin(i*TAU/11);
    s.rod([x*.037,-.31,z*.037],[x*.131,-.604-.023*(i%3),z*.131],.021,.037,i%2?0xee3019:0xff8816,4);
 }
 return s;
}
function wickGlassTexture(v,item,gold){
 const name=(item?.id||'blank')+Number(gold);
 if(v.prints.has(name))return v.prints.get(name);
 const c=document.createElement('canvas');
 c.width=256;c.height=512;
 const g=c.getContext('2d'),tone=new THREE.Color(item?.color||0xffca54),on=!!item||gold;
 const shade=k=>tone.clone().lerp(new THREE.Color(0x090b2b),k).getStyle();
 const grad=g.createRadialGradient(128,251,4,128,254,298);
 if(on){
    grad.addColorStop(0,'#fffef0');grad.addColorStop(.353,gold?'#ffe9a5':shade(.16));
    grad.addColorStop(.737,shade(.47));grad.addColorStop(1,shade(.947));
 }else{
    grad.addColorStop(0,'#538794');grad.addColorStop(.462,'#335263');grad.addColorStop(1,'#112339');
 }
 g.fillStyle=grad;g.fillRect(0,0,256,512);
 const dice=rng(812);
 for(let j=0;j<1824;j++){
    g.fillStyle=dice()<.5?'#fffbd722':'#2d0b291c';
    g.fillRect(dice()*260,dice()*514,dice()*8,1);
 }
 for(let y=0;y<512;y+=13){
    g.fillStyle='#78552622';g.fillRect(0,y,256,2);
    g.fillStyle='#fffbe531';g.fillRect(0,y+2,256,1);
 }
 g.strokeStyle=on?'#9a4e1a':'#bdaf7d';g.lineWidth=4;
 g.strokeRect(13,17,230,478);
 for(let i=0;i<2;i++){
    g.beginPath();g.arc(128,256,104-i*10,0,TAU);g.lineWidth=5-i*3;g.stroke();
 }
 g.save();g.translate(128,256);g.rotate(Math.PI*.25);
 g.strokeStyle=on?'#a45218':'#c6a272';g.strokeRect(-92,-92,184,184);g.restore();
 g.lineJoin='round';g.lineCap='round';
 for(const y of [93,419]){
    g.translate(128,y);g.beginPath();g.moveTo(0,-31);g.lineTo(13,0);g.lineTo(0,31);g.lineTo(-13,0);g.closePath();
    g.fillStyle=on?'#fff5bd':'#c7a86c';g.fill();g.stroke();g.translate(-128,-y);
 }
 g.translate(32,160);g.scale(4,4);g.lineWidth=2.853;
 g.strokeStyle=on?'#4b2421':'#a3c7c6';
 g.stroke(new Path2D(wickCuts[item?.id||'blank']));
 const tex=new THREE.CanvasTexture(c);
 tex.colorSpace=THREE.SRGBColorSpace;
 v.prints.set(name,tex);
 return tex;
}
function wickLamp(v,host){
 const root=new THREE.Group();host.add(root);
 const copper=folioSculpt(v,wickCopper(),root),knot=folioSculpt(v,wickKnot(),root);
 knot.position.y=-1.113;
 const panes=[],plane=new THREE.PlaneGeometry(.666,1.35);
 for(let i=0;i<8;i++){
    const p=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({map:wickGlassTexture(v,null,false)}));
    const a=(i-1)*TAU/8;
    p.position.set(.78*Math.sin(a),0,.78*Math.cos(a));p.rotation.y=a;
    root.add(p);panes.push(p);
 }
 return {root,copper,knot,panes};
}
function wickLightPanes(v,lamp,names,fire){
 // Repeat on the reverse for anyone looking from below or turning it around.
 for(const [i,p] of lamp.panes.entries()){
    const a=i%4;
    const id=a===3?null:names[a];
    p.material.map=wickGlassTexture(v,wickVoice(id),fire);
 }
}
