/* The shoreline is three offset pop-ups on scored hinges. Houses,
   windows, the lantern room and the weather vane travel with the hills. */
function tinHeadlands(group,make){
 const regions=[],R=rng(48793);
 const ecru=0xffe2ab,slate=0x23364a;
 for(let j=0;j<3;j++){
    const hills=group(null,0,-.244,-5.55+j*.802);
    const S=new Sheet(false),faces=[0x335079,0x1b5665,0x216867],edge=[0x5574a0,0x237180,0x38847a];
    for(let k=0;k<12;k++){
       const x=k*1.624-8.923;
       const h=1+(2-j)*1.32+R()*2.33+Math.abs(x)*.165;
       const y=j===2&&Math.abs(x)<4?h*.45:h;
       const a=[x-1.723,-.083,0],b=[x+1.773,-.162,0],pt=[x-.34+R()*.681,y,-.46],peak=[x+.331+R()*.4,y*.69,.124],valley=[x-.17,.109,.32];
       S.at(0,0,.08*k);
       S.tri(a,pt,valley,faces[j]).tri(valley,pt,peak,edge[j])
        .tri(peak,pt,b,faces[j]).tri(valley,peak,b,faces[j]);
       if(j<1){
          const small=(v,l)=>pt.map((p,i)=>lerp(p,v[i],l)+(i===2?.014:0));
          S.tri(small(pt,0),small(a,.19),small(valley,.155),0xd9cab6)
           .tri(small(pt,0),small(valley,.155),small(peak,.713),0xf9e6c7)
           .tri(small(pt,0),small(peak,.713),small(b,.11),0xb7c1cb);
       }
    }
    if(j===2)for(let i=0;i<53;i++){
       const x=R()*18.84-9.42,y=.45+Math.abs(x)*.16+R()*.78;
       S.at(x,.02,.476+R()*.556,R()*TAU);
       S.ring(4,.55,0,.018,y,0x113d40,0x2c7668,.263);
       S.ring(4,.409,y*.41,.013,y*1.284,0x194751,0x327969,.173);
    }
    make(S,hills);regions.push(hills);
 }
 const town=group(null,0,-.203,-2.896),street=new Sheet(false);
 for(const d of [-1,1]){
    for(let j=0;j<5;j++){
       const x=d*(2.28+1.44*j),y=.12+.205*j,z=.03+.415*R();
       const col=[0xd49753,0x487681,0xe6b678,0xb54f3d,0x739789][(j+(d<0?2:0))%5];
       street.at(x,y,z,-d*.081);
       street.box(0,.408,0,1.243,1.254,.957,col);
       street.slab([[-.621,1.01],[.623,1.01],[0,1.776]],.945,col);
       street.box(.311,1.613,0,.17,.818,.21,0xa95b49);
       street.box(0,.322,.491,.232,.68,.074,slate);
       street.box(0,.486,.54,.123,.19,.041,0xffab38);
       for(const k of [-1,1]){
          street.at(x,y,z,-d*.081);
          for(let m=0;m<2;m++){
             street.box(k*.365,.416+m*.342,.505,.273,.237,.034,slate);
             street.box(k*.365,.413+m*.342,.533,.214,.193,.025,0xffb431);
             street.box(k*.365,.419+m*.342,.563,.026,.201,.018,0xa14725);
          }
          street.at(x+k*.346,y+1.377,z,-d*.082,0,-k*.846)
           .box(0,0,0,1.167,.148,1.204,0x492434,j%2?0x8a3636:0x183449);
       }
       street.at(x,y,z,0,Math.PI/2).disc(9,.113,.543,0xe6863a);
       street.at(x,.25*j-.13,z-.063).lump(1.24,.656,43+j,0x213844,0x243554);
    }
 }
 make(street,town);
 const lighthouse=group(null,0,-.16,-1.496);
 const S=new Sheet(false);
 S.at(0,0,0).lump(1.46,.937,55,slate,0x3e505b);
 S.at(0,0,0).ring(9,1.041,.248,.964,1.247,0x2d4855,slate);
 for(let j=0;j<7;j++){
    const p=j*.587+.971,a=.912-.057*j,c=j%2?0xc53322:0xffebbd;
    S.ring(8,a,p,a-.057,p+.59,c,j%2?0xac3023:0xffe1a6,.016);
    if(!(j%2))S.at(0,p+.321,a).box(0,0,0,.211,.365,.081,0x352537)
     .box(0,0,.04,.129,.276,.022,0xffae32);
    S.at(0,0,0);
 }
 S.ring(10,.61,5.014,.92,5.273,0x263749).disc(20,.918,5.277,0xe99f3e);
 S.ring(10,.642,5.293,.629,5.526,slate).ring(9,.578,5.526,.578,6.146,0xffac27,0xffbf39);
 for(let i=0;i<8;i++){
    const a=i*TAU/8;
    S.at(.581*Math.sin(a),5.857,.581*Math.cos(a),a).box(0,0,0,.065,.78,.074,slate);
    S.at(.868*Math.sin(a),5.527,.868*Math.cos(a),a).box(0,0,0,.035,.527,.046,slate);
 }
 S.at(0,0,0).ring(8,.869,5.746,.871,5.791,slate)
  .ring(8,.79,6.139,.792,6.288,slate)
  .ring(8,.791,6.288,.096,6.969,0xc8452b,0x972633,.113)
  .ring(5,.042,6.88,.036,7.638,slate)
  .plate([0,7.642,0],[.886,7.411,.075],[0,7.16,0],.054,0xffb433);
 make(S,lighthouse);
 const glow=gleam(0xffc864,4.1,.83,lighthouse);glow.position.set(0,5.863,.694);
 const ball=gleam(0xffdf8e,1.99,.72,lighthouse);ball.position.set(0,5.852,.687);
 const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.071,1.873,1,28,1,true),
    new THREE.MeshBasicMaterial({color:0xffd983,transparent:true,depthWrite:false,opacity:.087,blending:THREE.AdditiveBlending}));
 lighthouse.add(shaft);
 const o=new THREE.Vector3(0,5.842,0),tip=new THREE.Vector3(),d=new THREE.Vector3();
 return (q,k,weight)=>{
    for(let i=0;i<3;i++){
      const i0=.012+i*.073;
      regions[i].rotation.x=(1-ss(i0,.839+i0,k))*Math.PI*.49;
      regions[i].visible=k>i0;
    }
    const raise=ss(.24,1,k);
    town.visible=lighthouse.visible=k>.24;
    town.rotation.x=Math.PI*.46*(1-raise);lighthouse.rotation.x=Math.PI*.49*(1-raise);
    lighthouse.position.x=q.start>0?-7.18:7.18;
    const at=q.stage===0?weight:0;
    glow.material.opacity=.43+at*.39;
    const phase=CALM?0:Math.sin(q.tide*.746);
    tip.set(lerp(phase*5.414-lighthouse.position.x,q.pan*tinRange-lighthouse.position.x,at),lerp(4.61,.16,at),lerp(2.56+phase*1.754,tinTrack(q)+1.496,at));
    shaft.position.copy(o).lerp(tip,.5);
    shaft.scale.y=d.copy(o).sub(tip).length();
    shaft.quaternion.setFromUnitVectors(UPV,d.normalize());
    shaft.material.opacity=raise*(.046+.082*at);
 };

}
