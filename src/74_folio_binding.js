/* All the map models share one varnish. The foil and cut edges are
   attributes of the paper and require no extra outlines or draw. */
function folioStock(){
 const mat=new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,specular:0x181216,shininess:22});
 mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>',
      '#include <common>\nattribute vec3 aFinish,aDist;varying vec3 vDistance,vFinish,vPaper;')
      .replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvDistance=aDist;vFinish=aFinish;vPaper=position;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
     '#include <common>\nvarying vec3 vDistance,vFinish,vPaper;')
     .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 dW=max(fwidth(vDistance),vec3(.0001));
      vec3 rim=vDistance/dW;
      float edge=1.-smoothstep(.0,.687,min(rim.x,min(rim.y,rim.z)));
      float tooth=fract(52.982*fract(.06711*gl_FragCoord.x+.00583*gl_FragCoord.y))-.5;
      diffuseColor.rgb*=1.-.154*edge+.04*tooth;
      diffuseColor.rgb*=max(.3,vFinish.z);`)
     .replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition);
      float fr=1.-max(dot(normal,eye),.0);
      float glint=pow(max(.0,dot(reflect(-eye,normal),normalize(vec3(-.65,.96,.62)))),9.);
      float shine=pow(fr,2.8)*.44+glint*1.9+.037;
      outgoingLight+=vec3(1.,.648,.249)*vFinish.x*shine;
      outgoingLight+=vec3(.97,.621,.298)*edge*.047;
      #include <opaque_fragment>`);
 };
 return mat;
}
function folioSculpt(v,S,host=v.board,shade=true){
 const m=new THREE.Mesh(crewClothGeometry(S,null),v.stock);
 m.castShadow=shade;m.receiveShadow=true;host.add(m);return m;
}
function folioPage(v,s,mobile=false,back=false){
 const g=new THREE.BufferGeometry(),m=new THREE.MeshLambertMaterial({side:THREE.FrontSide});
 const u=[],f=[],p=new Float32Array((FOLIO_X+1)*(FOLIO_Z+1)*3);
 for(let j=0;j<=FOLIO_Z;j++)for(let i=0;i<=FOLIO_X;i++){
   const a=j*(FOLIO_X+1)+i,b=a+FOLIO_X+1;
   u.push(.5+.5*s*i/FOLIO_X,1-j/FOLIO_Z);
   if(i<FOLIO_X&&j<FOLIO_Z){
      if(s===1)f.push(a,b,a+1,b,b+1,a+1);
      else f.push(a,a+1,b,b,a+1,b+1);
   }
 }
 folioBend(p,s,0,0);
 const pos=new THREE.BufferAttribute(p,3);
 if(mobile)pos.setUsage(THREE.DynamicDrawUsage);
 g.setAttribute('position',pos);
 g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));
 g.setIndex(f);g.computeVertexNormals();
 const node=new THREE.Mesh(g,m);
 node.castShadow=mobile&&!back;node.receiveShadow=true;
 node.visible=!mobile;node.frustumCulled=false;
 v.board.add(node);return node;
}
function folioTurnSheet(v,s,frame){
 const {curl,turn:a}=frame;
 const flip=!!a&&curl>0&&curl<1;
 const print=i=>{
   if(!v.prints.has(i)){
      const t=folioPrint(i,v.small);
      v.prints.set(i,t);
      // Two simultaneous plates, including each reverse. Release older
      // canvases and their GPU storage on the next change of spread.
      for(const [n,tex] of v.prints){
        if(v.prints.size<=2)break;
        if(n===i||n===s.page||n===a?.from||n===a?.to)continue;
        tex.dispose();v.prints.delete(n);
      }
   }
   return v.prints.get(i);
 };
 for(const side of [-1,1]){
    const e=v.leaves[(side+1)/2],turn=e.turn;
    turn.visible=flip;
    if(!flip){e.fixed.material.map=print(s.page);continue;}
    e.fixed.material.map=print(side===a.sign?a.to:a.from);
    turn.material.map=print(side===a.sign?a.from:a.to);
    const g=turn.geometry;
    folioBend(g.attributes.position.array,a.sign,curl,.013);
    g.attributes.position.needsUpdate=true;g.computeVertexNormals();
    turn.castShadow=side===a.sign;
 }
}
const folioBlue=0x143a47,folioTan=0xc78142,folioCream=0xffeab8,folioWine=0x951a25;
function folioBinding(v){
 const S=new CrewClay(),gold=crewGold,trim=crewOld;
 for(const s of [-1,1]){
    const x=s*2.812;
    S.box(x,-.571,0,5.627,.182,7.284,0x122633,folioBlue);
    S.box(x,-.632,0,5.588,.077,7.236,0x11252c);
    S.box(x,-.416,0,5.355,.121,7.065,0x225261);
    S.box(2.689*s,-.311,0,5.362,.355,6.761,0xbc8a50,0xe9c486);
    const r=rng(1949);
    for(let i=0;i<13;i++){
       const y=-.129-i*.027,depth=6.674+.111*r(),w=5.357+.021*r();
       S.box(w*.5*s,y,0,w,.023,depth,[0xe9be77,0xe4aa59,0xffd680,0xffe9ac][i%4]);
    }
    for(const h of [-1,1]){
       const z=3.574*h;
       S.box(x,-.473,z,5.55,.026,.034,trim,gold);
       S.box(x,-.539,z+h*.072,5.54,.041,.024,crewBronze,trim);
       // Brass corner guards, flower nails and a stitched lip.
       const a=5.631*s;
       S.gilt().tri([a,-.45,z],[a-s*.658,-.45,z],[a,-.45,z-h*.658],trim);
       S.box(a,-.564,z-h*.306,.044,.229,.702,crewBronze,gold);
       S.box(a-s*.315,-.564,z+h*.057,.679,.229,.052,trim,gold);
       for(let i=0;i<3;i++){
          S.jewel(a-s*(.063+.184*i),-.564,z+h*.086,.04,.04,.025,crewFoil,6,3);
          S.jewel(a+s*.021,-.535,z-h*(.043+.184*i),.025,.04,.04,crewFoil,6,3);
       }
       for(let i=0;i<17;i++)S.box(s*(.45+i*.259),-.447,z-.061*h,.094,.023,.023,crewFoil);
       S.gilt(0);
    }
    S.box(5.552*s,-.473,0,.045,.026,7.112,gold,trim);
 }
 S.rod([0,-.467,-3.645],[0,-.467,3.645],.315,.315,folioBlue,18);
 for(const z of [-3.619,-3.45,-1.617,.629,1.617,3.45,3.619])S.rod([0,-.467,z-.026],[0,-.467,z+.026],.323,.323,trim,18);
 // Silk register, folded over the fore-edge of the book.
 for(let k=0;k<2;k++){
    const a=k?1.86:1.46,L=k?.62:.99,w=k?.115:.176;
    const c=k?0xdf8b2b:0xcf2921;
    const strip=(t,q,dy=0)=>[a+t*w+(q>.28?(q-.28)*.221:0),-.252-.504*ss(.054,.624,q)+dy,3.241+q];
    const pts=[0,.12,.22,.32,.42,.54,.68,L+.31];
    for(let i=1;i<pts.length;i++){
       const u=pts[i-1],j=pts[i];
       for(const [e,b,paint] of [[-1,1,c],[-.869,-.743,gold],[.743,.869,gold]]){
          const y=e===-1?0:.007;
          const next=t=>strip(t,j-(i===pts.length-1?(1-Math.abs(t))*.141:0),y);
          if(e===-1&&i===pts.length-1)for(const s of [-1,1])S.quad(strip(s,u),strip(0,u),next(0),next(s),paint);
          else S.quad(strip(e,u,y),strip(b,u,y),next(b),next(e),paint);
       }
    }
 }
 const binding=folioSculpt(v,S);
 binding.castShadow=true;
 v.leaves=[-1,1].map(s=>({fixed:folioPage(v,s),turn:folioPage(v,s,true,s<0)}));
}
