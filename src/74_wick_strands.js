/* Each star is hanging from a length of gilt thread. Two small brown
   notches on the leading folds bound the perfect catch. The two wings
   end at the reach of the swallow. */
function wickBrooch(root){
 const seal=branch(root),s=new Sheet(false),g=new Sheet(false),c=new Sheet(false);
 const p=(r,i,z)=>[Math.sin(i)*r,Math.cos(i)*r,z];
 for(let i=0;i<72;i++){
    const a=i*TAU/72,b=(i+1)*TAU/72;
    s.quad(p(1.67,a,0),p(1.977,a,0),p(1.977,b,0),p(1.67,b,0),0x36112c);
    s.quad(p(1.737,a,.034),p(1.893,a,.034),p(1.893,b,.034),p(1.737,b,.034),i%9===4?0xa23216:0xffbb21);
    if(i%6<4)s.quad(p(2.109,a,-.03),p(2.159,a,-.03),p(2.159,b,-.03),p(2.109,b,-.03),0xffea95);
    if(i%9)continue;
    const j=i/9,n=j%2?.748:1.454;
    const l=p(.511,a-.431,.097),r=p(.511,a+.431,.097);
    const w=p(n,a,.246);
    c.tri(p(.659,a-.587,.063),p(.659,a+.587,.063),p(n*1.138,a,.093),0x8b2615);
    c.tri(l,[0,0,.412],w,0xfff7a2).tri([0,0,.412],r,w,0xffa41a);
    c.tri(l,r,[0,0,.414],0xfff0ac);
    c.tri(l,r,p(.71,a,.134),0xff8612);
 }
 for(const d of [-1,1]){
    for(let j=0;j<3;j++){
       const far=4.72-.526*j,h=.746-.543*j;
       const l=[1.74*d,h*.45,.027],b=[(2.391-.11*j)*d,h-.392,.082],r=[far*d,h+.601,.019];
       g.tri(l,b,r,0xa72e22);
       g.tri([l[0],l[1]+.027,.087],[b[0],b[1]+.126,.11],r,j===1?0xff9115:0xffcc3f);
       g.tri(l,[b[0],b[1]+.332,.19],r,0xfffabc);
    }
    g.tri([1.635*d,0,.158],[1.892*d,.176,.128],[1.892*d,-.176,.128],0x672032);
 }
 const ring=flatModel(s,seal),star=flatModel(c,seal),wings=flatModel(g,seal);
 for(const m of [ring,star,wings]){m.material.transparent=true;m.material.forceSinglePass=true;}
 return {seal,ring,star,wings};
}
function wickLineOfStars(q){
 const strings=[];
 for(const k of q.knots){
    if(k.cut)continue;
    const prior=q.knots[k.index-1];
    const x=prior&&!prior.cut?prior.x:0;
    const string=strings[k.index]=[];
    for(let j=0;j<=55;j++){
       const t=k.at/120-2.76*(1-j/55);
       const b=wickBasis(q.names,t);
       const p=sparkPoint(b,lerp(x,k.x,ss(.006,.647,j/55)),.541,0);
       string.push({p,t});
    }
 }
 return strings;
}
function wickGoldLine(v,q,k){
 const c=wickVoice(q.names[k.i]).color;
 let last=null,width=0,alpha=0;
 for(const [i,{p,t}] of v.strings[k.index].entries()){
    const u=t-q.time;
    if(u<-.226)continue;
    const w=ss(-.226,.35,u)*ss(4.16,2.658,u)*(k.index?1:ss(.047,1.471,q.time));
    if(!w)continue;
    const pulse=.5+.5*Math.sin(u*9.34);
    const s=(.027+.024*pulse)*w;
    if(last){
       wickStitch(v,last,p,width*1.95,s*1.95,0x82142d,alpha*.714,w*.714);
       wickStitch(v,last,p,width,s,0xffd24b,alpha,w);
    }
    if(i%5===3){
       const n=w*(.419+.352*pulse);
       v.shine.dot(p.x,p.y,p.z,1.68*n,c,.693);
       const a=crewV(p.x,p.y+n*.331,p.z);
       wickStitch(v,a,p,0,n*.134,0xffffbe,w);
       a.y=p.y-n*.325;
       wickStitch(v,a,p,0,n*.134,0xffbd26,w);
    }
    last=p;width=s;alpha=w;
 }
}
function wickStrands(v,q,p){
 for(const a of v.seeds)a.seal.visible=false;
 let n=0;
 for(let i=Math.max(0,q.next-1);i<Math.min(q.next+2,18);i++){
    const k=q.knots[i],left=(k.at-q.tick)/120;
    if(k.cut||left>4.138||left<-.288||(i>q.next&&q.knots[q.next].cut))continue;
    const a=v.seeds[n++],t=q.time;
    const f=ss(4.138,3.241,left)*(q.knots[i-1]?.cut?ss(-.057,.471,(q.tick-q.last)/120):1);
    const caught=q.next>i&&q.marks[i]>0;
    const gone=ss(caught?.079:.023,-.273,left);
    for(const m of [a.ring,a.star,a.wings])m.material.opacity=ss(-.288,-.066,left);
    a.seal.visible=true;
    sparkFloat(a.seal,k.p);
    a.seal.position.y+=.581;
    a.seal.rotation.set(Math.atan(k.b.slope),k.b.yaw,0,'YXZ');
    const swell=f*(1+.029*Math.cos(t*4))+gone*(caught?1.638:-.89);
    a.seal.scale.setScalar(Math.max(.012,swell));
    a.star.scale.setScalar(1-ss(.366,.047,left));
    a.star.rotation.z=.097*Math.sin(t*3.02)+.914*ss(.961,0,left);
    a.ring.rotation.z=.586*t+gone*1.03;
    a.wings.rotation.x=.47*Math.sin(t*4);
    const light=a.seal.position;
    v.shine.dot(light.x,light.y,light.z,7.936,0xffb331,f*(1-gone)*.752);
    if(i===q.next)wickGoldLine(v,q,k);
 }
 const last=q.knots[q.next-1],age=(q.tick-q.last)/120;
 if(last&&!last.cut&&age<.621&&q.marks[last.index]){
    const pt=sparkPoint(p,.426,.924+p.slope*1.871,1.871);
    edgeBlow(v,pt.x,pt.y,pt.z,age,q.marks[last.index]===2?1.27:.824,edgeGold,.972,false);
 }
}
