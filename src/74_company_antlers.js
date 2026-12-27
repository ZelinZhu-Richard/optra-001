/* A votive bell from the evacuation. Four small bells flank a lacquer
   mask. All five are made from the same brass pattern as Aster's. */
function crewAntlerFrame(v){
 const S=new CrewClay(),c=CREW_HART_INK,gold=CREW_HART_GOLD;
 S.gilt(.61).hoop([0,.204,-.11],[0,0,1],.83,.059,crewGold,32,6);
 S.hoop([0,.204,-.104],[0,0,1],.724,.014,crewFoil,32,5);
 for(let i=0;i<16;i++){
    const a=TAU*i/16;
    S.at(.83*Math.sin(a),.204+.83*Math.cos(a),-.105,0,0,-a);
    S.badge(0,0,0,.061,i%2?.094:.17,.078,i%2?c.red:c.lagoon,crewGold);
 }
 S.reset().gilt(.49);
 for(const d of [-1,1]){
    const path=[[.171*d,.522,0],[.343*d,.82,.027],[.794*d,.952,.043],[1.094*d,1.166,.062],
       [1.226*d,1.369,.052],[1.283*d,1.673,.018]];
    S.line(path,[.084,.106,.094,.061,.047,.011],gold,7);
    S.line([path[1],[.416*d,1.232,.074],[.363*d,1.573,.113]],[.08,.049,0],crewFoil,6);
    S.line([path[2],[.887*d,1.183,.068],[.782*d,1.534,.103]],[.071,.049,0],crewGold,6);
    S.line([path[3],[1.387*d,1.222,-.113],[1.608*d,1.409,-.196]],[.048,.039,0],gold,6);
    S.strip([[.16*d,.473,.217],[.438*d,.492,.16],[.719*d,.683,.121]],
       [.046,.109,.001],[.03,.049,0],[0,0,1],c.red,c.wine,crewFoil);
    S.jewel(.169*d,.292,.299,.079,.043,.061,c.lagoon);
    S.at(1.19*d,1.214,.064);crewHartBell(S,1,d>0?0:1);
    S.at(.828*d,.21,-.07);crewHartBell(S,.73,d>0?2:3);
    S.reset().gilt(.49);
 }
 S.satin(.52).lathe([[-.157,.09,.09,0,.183],[-.046,.136,.178,0,.152],[.273,.303,.258,0,.066],
    [.593,.321,.169,0,0],[.804,.081,.069],[.868,0]],9,c.chalk,.154,.12);
 S.badge(0,.55,.245,.09,.181,.071,c.red,gold);
 S.jewel(0,-.074,.299,.116,.076,.087,c.coal);
 const face=crewStack(v,S,{shadows:false});
 const B=new CrewClay();crewHartBell(B,1.731,3);
 const chime=crewStack(v,B,{shadows:false,parent:face});
 chime.position.set(0,-.158,.171);
 return {face,chime};
}
function crewAntlerInk(fx,v,q){
 const p=crewAntlers(q),a=crewLead(q),dist=crewGap(p,a);
 if(dist>93||v.chapter){
    if(v.amulet)v.amulet.face.visible=false;
    return;
 }
 const {face,chime}=v.amulet||(v.amulet=crewAntlerFrame(v));
 const t=fx.time,ring=(q.port||q.carbon).focus?.kind==='antlers';
 const glow=ss(46,17,dist),pulse=.5+.5*Math.sin(t*2.012);
 const color=q.stag?0xffbb50:0xffd166;
 face.visible=dist>.81;
 face.rotation.set(.033*Math.sin(t*2.16),-.692+.116*Math.cos(t*1.763),.036*Math.sin(t));
 const free=q.stag?ss(19,5,dist):0;
 face.scale.setScalar(1-.637*free);
 face.position.set(p.x,p.y+2.467+.148*pulse-1.522*free,p.z);
 chime.rotation.z=Math.sin(t*3.71)*(ring?.311:.124);
 const {add}=fx;
 add.card(face.position,.962*face.scale.x,.962*face.scale.x,color,.37*glow);
 if(dist>49)return;
 crewArc3D(add,p,1.406,1.434,color,.457*glow,0,Math.PI,.21,40);
 for(let i=0;i<8;i++){
    const a=t*.21+i*TAU/8;
    const dot=crewV(p.x+Math.sin(a)*1.415,p.y+.21,p.z+Math.cos(a)*1.415);
    add.card(dot,.064,.152,CREW_ROSTER[i].color,.841*glow,1,.21*Math.sin(t*1.13+i));
    const f=(i/8+t*.179)%1;
    dot.y+=3.9*f*face.scale.x;
    add.card(dot,.041,.078,color,.849*glow*Math.sin(f*Math.PI),1);
 }
 if(ring)crewArc3D(add,p,1.08+pulse,1.143+pulse,color,(1-pulse)*.7,0,Math.PI,.234,48);
}
