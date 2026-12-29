/* The first scale washed ashore, pointing into the wind. A small
   rosette shows the open rim if a loose sheet drifts over the step. */
let stairPorch=null;
function stairTailFan(){
 const root=branch(scene),s=new Sheet(false).at(0,0,0);
 const gilt=0xffbb2f,pale=0xfff9b2,red=0xb02a19,ink=0x092746;
 const jade=0x099c92,deep=0x0c4f6e;
 s.ring(14,2.53,-.841,2.063,-.048,ink,deep,.154)
   .ring(14,2.16,-.044,1.968,.078,gilt,red)
   .ring(14,1.968,.078,1.793,.104,pale,gilt)
   .ring(14,1.794,.104,1.614,.126,red,gilt)
   .ring(14,1.614,.126,1.294,.132,deep,jade)
   .ring(14,1.302,.132,1.221,.149,gilt,pale).disc(14,1.232,.149,ink);
 stampWax(s,'Moon',1.144,.156,pale);
 for(let j=-4;j<=4;j++){
    const edge=1-Math.abs(j)/5;
    s.at(0,0,0,j*.327);
    const r=3.216+edge*2.31;
    const core=[0,.235,-2.089],top=[0,.77+edge*1.292,-r],tip=[0,.836+edge*1.397,-r-.512];
    for(const d of [-1,1]){
       const side=[d*.669,.217,-3.18];
       const glint=[d*.351,.725+edge*.823,-r+.681];
       s.tri(core,[d*.404,-.231,-2.09],side,ink);
       s.tri(core,side,top,d>0?gilt:0xff8223);
       s.tri(side,glint,top,d<0?red:0xbe5808).tri(glint,tip,top,pale);
       const base=[d*.394,-.387,-3.616];
       s.tri(side,base,tip,j%2?jade:deep).tri(side,glint,tip,d>0?jade:deep);
       s.tri(base,tip,[0,.33,-r-.36],ink);
    }
 }
 const fan=jointModel(root,s,0,0,0,0x271503);
 fan.castShadow=false;
 const mark=branch(root);
 const scale=new Sheet(false).at(0,0,0);
 for(const d of [-1,1]){
    const top=[0,1.04,0],bottom=[0,-.481,0],point=[.397*d,.266,.136];
    scale.tri(top,point,bottom,d<0?pale:gilt);
    scale.tri(top,point,[.531*d,.492,-.12],red);
    scale.tri([.531*d,.492,-.12],point,bottom,d<0?gilt:0xd94211);
    scale.tri(bottom,[.532*d,.713,-.111],[1.023*d,.99,-.26],jade);
    scale.tri([.213*d,.07,-.14],[1.023*d,.99,-.26],[.802*d,.394,.114],pale);
 }
 flatModel(scale,mark);
 return {root,fan,mark,glow:chaseGlows(root,6,37),lines:chaseInk(root,7,117)};
}
function stairPorchDraw(live,active){
 const ready=live&&!active&&stairKnown(journal)&&!starBlocked()&&!passage&&
    !onSilkLine()&&!airborneShoal&&!islandCompany;
 if(!ready){if(stairPorch)stairPorch.root.visible=false;return;}
 const dx=stairTail.x-P.x,dz=stairTail.z-P.z;
 const y=groundAt(stairTail.x,stairTail.z),d=Math.hypot(dx,dz,P.y-y);
 if(d>56){if(stairPorch)stairPorch.root.visible=false;return;}
 const v=stairPorch??=stairTailFan();
 const f=CALM?0:clock,a=stairAxis(0,0);
 v.root.visible=true;
 v.glow.clear();v.lines.clear();
 const fade=ss(56,35,d);
 v.fan.position.set(stairTail.x,y+.089,stairTail.z);
 v.fan.rotation.set(.015,a.yaw,.018,'YXZ');
 v.fan.scale.setScalar(fade);
 const spot=stairRim(d<4&&pickupTarget());
 const mark=v.mark,scale=fade*(.55+.45*ss(1.5,7,d));
 mark.position.set(spot.x,(spot.y??y)+1.941+.24*Math.sin(f*2.37),spot.z);
 mark.rotation.set(0,CAM.yaw,.095*Math.sin(3.63*f),'YXZ');
 mark.scale.setScalar(scale);
 const color=0xffc734;
 v.glow.dot(spot.x,mark.position.y+.18,spot.z,5.14*scale,color,.741);
 // Falling embers lead back to the spot even from the far side of the shrine.
 for(let i=0;i<24;i++){
    const p=(f*.318+i/24)%1,angle=i*2.379+f*.568,r=1.896*(1.26-p*.85);
    const x=spot.x+r*Math.sin(angle),z=spot.z+r*Math.cos(angle);
    const h=y+.636+p*2.271,k=fade*Math.sin(p*Math.PI);
    v.lines.star(x,h,z,.106*k,.029*k,0xfffacc,k,angle);
    v.glow.dot(x,h,z,.731*k,color,k*.67);
 }
 v.glow.finish();v.lines.finish();
}
