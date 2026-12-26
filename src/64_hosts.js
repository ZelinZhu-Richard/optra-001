/* The occupants of the six little refuges, built to read in profile.
   Each wears one piece of their work. All dimensions are relative to the doorway. */
function makeHost(post,m,index){
 const colors=[0xbb7858,0xf6b675,0x864b3c,0xffce9a,0xcc8c60,0xe6ac88];
 const hair=[0xe9dcc0,0x5e322d,0x201e26,0x251922,0xe3d5b5,0x434055][index];
 const skin=colors[index],s=new Sheet(false).at(0,0,0),brass=0xffb539;
 const y=groundAt(m.x+1.62,m.z)-m.y;
 for(const d of [-1,1]){
  s.box(d*.137,.22,.04,.178,.43,.258,0x473340);
  s.box(d*.137,.066,.072,.192,.135,.321,0x322838);
 }
 s.ring(10,.409,.28,.28,1.13,m.color,m.color,.15).disc(10,.28,1.13,0xffdc9a);
 s.ring(10,.409,.28,.41,.326,brass,0xedcb72,.15);
 s.ring(10,.37,.628,.353,.718,0x44333a,0x44333a,.15);
 s.box(0,.679,.359,.13,.109,.046,brass);
 s.ring(9,.33,1,.367,1.12,brass).ring(9,.367,1.12,.16,1.22,0xffdf75);
 s.ring(10,.15,1.15,.255,1.32,skin,skin,.1).ring(10,.255,1.32,.227,1.57,skin,skin,.1);
 s.at(0,1.357,-.087).lump(.259,1,53,hair);
 for(const d of [-1,1]){
   s.at(.198*d,1.38,.043).lump(.096,1.38,index*3,hair);
   s.at(.091*d,1.362,.213,.38*d).box(0,0,0,.039,.054,.036,0x241e28);
   s.box(.045*d,-.045,-.002,.044,.016,.041,0xc9684e);
   s.box(0,.052,-.004,.078,.014,.04,hair);
 }
 s.at(0,1.303,.233).lump(.031,.88,index,skin);
 s.at(0,.88,.338,0,Math.PI/2).disc(8,.097,0,0x583728);
 stampWax(s,m.seal,.081,.003);
 s.at(0,0,0);
 if(m.id==='thicket'){
   s.ring(12,.54,1.51,.19,1.716,0xeab553,0xf4ce78).disc(12,.19,1.717,0xffdb94);
   s.ring(12,.372,1.62,.337,1.65,m.color);
   for(let i=-2;i<=2;i++){
     s.at(-.32+i*.065,.86,-.198,0,-.28,-.17+i*.105);
     s.box(0,.39,0,.034,.95,.028,0xa49b45).box(0,.934,0,.076,.29,.062,0x915022);
   }
 }else if(m.id==='parcel'){
   s.ring(10,.32,1.48,.34,1.54,0xffbb48).disc(10,.34,1.54,0xffdf87);
   s.ring(8,.268,1.54,.197,1.78,m.color,0xff9a40).ring(8,.197,1.78,.08,1.86,m.color);
   s.at(0,1.86,0).lump(.091,1,50,brass);
   for(let i=-1;i<=1;i+=2)s.at(i*.272,1.25,0).lump(.076,1.6,10,brass);
 }else if(m.id==='falls'){
   s.ring(12,.534,1.446,.068,1.76,0x378572,0x72b069,.1);
   s.ring(7,.056,1.73,.021,1.89,0x285449);
   for(let i=0;i<5;i++){const a=i/5*TAU;s.at(.275+.063*Math.cos(a),1.565+.071*Math.sin(a),.304).lump(.071,1,i,0xffe7b2);}
   s.at(.275,1.565,.355).lump(.059,1,1,0xf9a029);
 }else if(m.id==='tarn'){
   s.ring(10,.33,1.44,.315,1.51,0xc44a32).disc(10,.322,1.51,0xfff0cc);
   for(const d of [-1,1]){
     s.plate([0,1.48,.24],[d*.6,1.94,-.05],[d*.225,1.496,-.22],.019,0xfff9e5,0xceae84);
     s.plate([0,1.486,.26],[d*.6,1.94,-.05],[d*.28,1.52,.259],.019,0xdac7cb);
   }
   s.at(0,1.59,0).lump(.116,1.2,12,0xbc3021);
 }else if(m.id==='spindle'){
   s.ring(9,.299,1.45,.307,1.57,0xece4ce).ring(9,.312,1.57,.357,1.72,0xfff5e1,0xf6d999);
   s.ring(9,.357,1.72,.18,1.79,0xfff6e3).disc(9,.183,1.792,0xfff8df);
   for(const d of [-1,1])s.at(.078*d,1.26,.246,0,0,d*.13).lump(.091,.55,3,hair);
   s.at(0,.65,.267).box(0,0,0,.365,.67,.206,0xfaf0dc).box(0,-.094,.113,.33,.175,.018,0xd7b471);
 }else{
   s.ring(8,.321,1.44,.32,1.534,0x26223d).ring(8,.333,1.534,.158,1.864,m.color).disc(8,.17,1.864,0x312e47);
   s.at(0,1.847,-.036,-.13,-.12,.997).ring(7,.176,0,.034,.414,m.color);
   s.at(-.393,2.047,0).lump(.085,1,23,brass);
   for(const d of [-1,1]){
    s.at(d*.11,1.362,.218,0,Math.PI/2);
    s.ring(9,.089,0,.088,.027,brass).disc(9,.088,.027,0x422735).disc(9,.063,.03,0xbadad3);
   }
   s.at(0,1.366,.248).box(0,0,0,.08,.014,.02,brass);
 }
 const person=model(s,{crease:.095},post);
 person.position.set(1.62,y,0);person.scale.setScalar([.94,.87,1,1.08,1.14,.91][index]);
 const arms=[];
 for(const d of [-1,1]){
  const sleeve=new Sheet(false).at(0,0,0);
  sleeve.ring(7,.12,-.356,.083,.027,m.color).ring(7,.122,-.379,.122,-.331,brass);
  sleeve.at(0,-.435,.01).lump(.098,1.07,11,skin);
  const a=model(sleeve,{crease:.055},person);a.position.set(d*.3,1.066,.036);arms.push(a);
 }
 contact(post,1.54,1.54).position.set(1.62,y+.031,0);
 return {person,arms};
}
function greet(host,t){
 const {m,person,arms}=host;
 const close=1-ss(2,9,horiz(P,m)),delivering=mode==='delivery'&&waking===m;
 const a=Math.atan2(P.x-(m.x+1.62),P.z-m.z);
 person.rotation.y=delivering?hostFace:a;
 const wave=CALM?0:close*(.058+Math.sin(t*2+m.x)*.045);
 person.rotation.z=wave*.4;
 for(let i=0;i<2;i++){
   const arm=arms[i],d=i?1:-1,reach=delivering?ss(.23,1.2,filmT)*(1-ss(1.5,2.5,filmT)):0;
   const hello=!CALM&&i===1&&!delivering&&completed(m.id)?close:0;
   arm.rotation.z=d*(.19+wave+1.96*hello+Math.sin(t*6)*.24*hello);
   arm.rotation.x=-.15-.29*close-reach*1.07;
 }
}
