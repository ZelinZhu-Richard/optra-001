/* A travel copy made from the same panes. It hangs on either mailbag.
   Fold all eight sides into one strip, so the four printed faces only
   need a single piece of glass. The island and its input tape don't
   need to know that Tuck is wearing anything. */
let wickPack=null;
function wickOnBag(){
 const sent=journal?.wick?.sent;
 if(sent?.worn&&canUseGifts()&&STAT.done&&(mode==='play'||mode==='photo'||mode==='pause')&&
    !isHeronZone()&&!wingGlass.active)return sent;
}
function wickTravelGlass(root){
 const p=[],uv=[];
 for(let i=0;i<8;i++){
    const x=i%4;
    for(const j of [0,1,3,1,2,3]){
       const h=j===1||j===2,u=j>=2;
       const a=(i+(h?-.5:-1.5))*TAU/8;
       p.push(.959*Math.sin(a),u?.84:-.85,.959*Math.cos(a));
       uv.push((x+(h?.996:.004))/4,u?1:0);
    }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 const page=document.createElement('canvas');
 page.width=512;page.height=256;
 const map=new THREE.CanvasTexture(page);
 map.colorSpace=THREE.SRGBColorSpace;
 const glass=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map}));
 root.add(glass);
 return map;
}
function wickCase(){
 const clip=new THREE.Group(),hinge=branch(clip,-.057,-.073,.076);
 const root=branch(hinge,0,-.155,0);
 root.scale.setScalar(.112);
 const s=new CrewClay(),gold=wickGold,red=wickLacquer,bronze=wickBrass;
 s.hoop([0,1.398,0],[0,0,1],.216,.043,gold,11,5);
 s.lathe([[-1.432,.073],[-1.097,.259],[-.971,1.06],[-.908,1.061],[-.821,.979],[-.804,.903]],
    8,(i,j)=>[0,red,bronze,gold,wickNavy,gold][j],Math.PI/8);
 s.lathe([[.77,.966],[.846,1.08],[.934,1.079],[1.139,.364],[1.249,.217]],
    8,(i,j)=>[0,red,gold,wickNavy,bronze][j],Math.PI/8);
 for(let i=0;i<8;i++){
    s.at(0,0,0,(i+.5)*TAU/8);
    s.box(0,0,.965,.108,1.793,.088,bronze);
    s.rod([0,.913,1.132],[0,1.218,.22],.048,.042,gold,4);
    for(const d of [-1,1])s.jewel(0,d*.731,.987,.109,.121,.091,gold,4,2);
 }
 s.reset().rod([0,-1.239,0],[.083,-1.735,0],.045,.05,gold,5);
 s.jewel(.092,-1.79,0,.137,.146,.088,red,6,3);
 for(const d of [-1,1])s.tri([0,-1.756,.053],[.274*d,-2.322,0],[.03,-2.219,.106],0xff4926);
 const m=model(s,{},root);m.material.userData.u.uFx.value.z=.171;
 const link=new CrewClay();
 link.line([[0,0,0],[-.078,.026,.022],[-.09,-.036,.071],[-.057,-.073,.076]],.011,gold,5);
 model(link,{},clip);
 const atlas=wickTravelGlass(root);
 const light=gleam(0xffba47,.94,.584,clip);
 return {clip,hinge,root,atlas,light,key:''};
}
function wickPrintCase(b,sent){
 const v={prints:new Map()},c=b.atlas.image.getContext('2d');
 for(let i=0;i<4;i++){
    const tex=wickGlassTexture(v,wickVoice(sent.names[i]),true);
    c.drawImage(tex.image,128*i,0,128,256);tex.dispose();
 }
 b.atlas.needsUpdate=true;
 b.key=sent.names.join('/');
}
function wickKeepsake(t){
 const sent=wickOnBag();
 if(!sent||!TK.root.visible){if(wickPack)wickPack.clip.visible=false;return;}
 const b=wickPack||(wickPack=wickCase());
 if(b.key!==sent.names.join('/'))wickPrintCase(b,sent);
 const hook=hillRig?.worn?hillRig.j.pack:TK.j.bag;
 if(b.clip.parent!==hook){
    hook.add(b.clip);
    b.clip.position.set(-.182,.071,.093);
 }
 b.clip.visible=true;
 const swing=CALM?0:clamp(P.speed*.084,0,.91);
 const a=CALM?0:Math.sin(t*4.71);
 const lift=P.state==='glide'?.44:P.state==='climb'?.39:0;
 b.hinge.rotation.set(-.321-lift-swing*.374+a*.064,-.18+Math.sin(CALM?0:t*3.245)*.238,
    -.184+.081*a+.258*swing*Math.sin(t*10.61),'ZXY');
 b.light.position.copy(b.root.position).applyQuaternion(b.hinge.quaternion).add(b.hinge.position);
 b.light.position.z+=.113;b.light.material.opacity=.49+.129*U.uDusk.value+.056*a;
}
