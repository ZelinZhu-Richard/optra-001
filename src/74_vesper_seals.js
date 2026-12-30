/* A seal on the end of a gold thread. The page at the bottom is
   the very same letter (or door) that Tuck can reach on foot. */
function hawkKite(){
 const s=new Sheet(false).at(0,0,0);
 const p=(u,v,z=0)=>[u,v,z];
 for(const d of [-1,1]){
    const lip=p(d*1.45,.88),base=p(d*1.45,-.84),centre=p(0,-.172,.182);
    const middle=p(0,.88,.042);
    s.tri(lip,centre,middle,d<0?0xfffbdd:0xffe8a9)
     .tri(lip,base,centre,d<0?0xf2a93e:0xd47128)
     .tri(base,p(0,-.84),centre,d<0?0xffcb4d:0xffdd85)
     .tri(lip,p(d*1.45,.69,.077),p(0,-.292,.19),0xc33822);
    for(let j=0;j<3;j++){
       const a=p(d*1.401,.704-.439*j,-.09),b=p(d*(2.763-.312*j),1.473-.763*j,-.261);
       const tip=p(d*(2.267-.297*j),.461-.537*j,.051);
       s.tri(a,tip,b,j===1?0xf85518:0xffb21d)
        .tri(a,tip,p(d*1.403,.38-.43*j),j===1?0xad2727:0xf67d17);
       s.tri(a,p(d*(2.423-.309*j),.928-.712*j,.013),b,0xffef9c);
    }
    s.tri(p(0,.174,.263),p(d*.367,-.118,.279),p(0,-.514,.261),d<0?0xff3611:0x9a2225)
     .tri(p(0,.012,.292),p(.137*d,-.14,.289),p(0,-.31,.293),0xffdc4a);
 }
 return s;
}
// The seventh postmark. Two folded tails, a crimped edge and a
// compass pressed into the hot face. Share the kite's unlit paper.
function hawkWax(){
 const s=new Sheet(false).at(0,0,0);
 for(const d of [-1,1]){
    const a=[d*.13,-.31,-.12],b=[d*.74,-.41,-.14],c=[d*.993,-1.494,.037];
    const m=[d*.584,-1.296,.146];
    s.tri(a,b,m,0x971128).tri(b,c,m,0xf74117).tri(a,m,[d*.317,-1.76,.042],0xca1b19);
 }
 const at=(i,r,z)=>[r*Math.cos(i*TAU/24),r*Math.sin(i*TAU/24),z];
 for(let j=0;j<24;j++){
    const edge=i=>at(i,i%2?.973:1.033,0);
    const point=i=>at(i,i%6===0?.621:i%3===0?.315:.191,.202);
    const gold=j>=2&&j<11;
    const tip=at(j,.791,.124),next=at(j+1,.791,.124);
    s.tri(edge(j),edge(j+1),tip,gold?0xff9642:0x761426)
     .tri(edge(j+1),next,tip,gold?0xffbc5d:0xa81616)
     .tri(tip,next,[0,0,.174],j<12?0xe92914:0xba1221)
     .tri(point(j),point(j+1),[0,0,.28],j%6<3?0xfff8b5:0xffbd35);
 }
 return s;
}
function hawkSeals(v){
 const root=branch(v.root);
 const birds=[0,2].map(i=>kindredFlight(root,1,126,otherPaper(i)));
 const geo=sheetGeo(hawkKite()),paper=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false});
 const seal=new THREE.Mesh(geo,paper),wax=new THREE.Mesh(sheetGeo(hawkWax()),paper);
 root.add(seal,wax);
 return {root,birds,seal,wax};
}
function hawkThread(v,q,i,chosen,t){
 const a=hawkTarget(i),field=i===hawkField;
 const d=horiz(P,a);
 if(!chosen&&d>74)return;
 const floor=(a.y??groundAt(a.x,a.z))+.86;
 const weight=chosen?1:.31;
 const alt=Math.max(floor,waterAt(a.x,a.z));
 const near=q.inside===i,gold=d<=hawkReach(i)*.5;
 const color=gold?0xffebb1:near?0xffd851:chosen?0xffb627:0xffedbb;
 const draw=ss(2.376,8.248,d),far=ss(12,128,d);
 const width=.033+.203*far;
 const h=lerp(Math.max(alt+7,P.y+2.53+far*3.57),alt+39,ss(35,171,d));
 const height=h-floor;
 const x=a.x,z=a.z;
 const foil=crewV(x,h,z),base=crewV(x,floor,z);
 wickStitch(v,base,foil,width*.856,width*1.488,color,weight*.84);
 wickStitch(v,base,foil,width*.561,width*.722,0xffffcd,weight);
 v.shine.dot(x,h,z,lerp(3.783,13,far),color,weight*.634*draw);
 if(!chosen)return;
 const yaw=Math.atan2(camera.position.x-x,camera.position.z-z);
 const c=Math.cos(yaw),s=Math.sin(yaw),anchor=alt+.896;
 const scale=(.776+1.713*far)*draw;
 const {seal}=v.post;
 seal.position.copy(foil);seal.rotation.set(0,yaw,.094*Math.sin(t*2.1),'YXZ');
 seal.scale.setScalar(scale);
 seal.visible=draw>.013;
 if(draw>.01){
    const point=(u,y,p)=>crewV(x+c*u+s*p,h+y,z-s*u+c*p);
    const ring=(a,r)=>point(scale*Math.cos(a)*r,scale*Math.sin(a)*r,-.379*scale);
    for(let j=0;j<40;j++){
       const a=TAU*j/40,w=scale*(j%5===0?.213:.083);
       const p=ring(a,3.165),b=ring(a+.134,3.165);
       wickStitch(v,p,b,w,w,j%5?color:0xfffbd1,draw);
       if(j%5===0){
          v.shine.dot(...p,1.234*scale,color,.56*draw);
          wickStitch(v,ring(a,3.25),ring(a,3.84),.084*scale,0,0xfff0a4,draw);
       }
    }
    for(let j=0;j<7;j++){
       const u=(t*.214+j/7)%1,r=.159+.511*far;
       const centre=point(r*Math.sin(t*1.713+j),-height*(1-u),0);
       v.shine.dot(...centre,1.051+r*3.711,color,.347*draw);
    }
 }
 if(d>75)return;
 // A horizontal footprint shows the whole sweep and the smaller
 // gold centre. Every point is placed on this side of the terrain.
 const visible=ss(75,44,d);
 for(const k of [1,.5]){
    const r=hawkReach(i)*k;
    const ink=k>.5?0x71f4ff:0xffc135;
    const dot=a=>{
       const u=x+r*Math.cos(a),w=z+r*Math.sin(a);
       return crewV(u,Math.max(anchor,groundAt(u,w)+.851,waterAt(u,w)+.91),w);
    };
    let prev=dot(0);
    for(let j=1;j<=40;j++){
       const p=dot(j*TAU/40);
       const w=near?.181:.117;
       if(!field||k===1)wickStitch(v,p,prev,w,w,ink,visible*.83);
       if(j%5===0)v.shine.dot(...p,1.94,ink,.44*visible);
       prev=p;
    }
 }
 if(field)hawkChalk(v,visible);
}
function hawkChalk(v,u){
 const {x,z,w,h,a}=GLYPH;
 const c=Math.cos(a),s=Math.sin(a);
 const point=(b,d)=>{
    const X=x+c*b*w-s*d*h,Z=z+s*b*w+c*d*h;
    return crewV(X,groundAt(X,Z)+.266,Z);
 };
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1],[0,.25],[1,-1]];
 for(let i=1;i<corners.length;i++){
    const [a,b]=corners[i-1],[c,d]=corners[i];
    let p=point(a,b);
    for(let j=1;j<=24;j++){
       const at=point(lerp(a,c,j/24),lerp(b,d,j/24));
       wickStitch(v,p,at,.36,.36,0xffce43,u);
       if(j%4===0)v.shine.dot(...p,3.6,0xffc534,.59*u);
       p=at;
    }
 }
}
