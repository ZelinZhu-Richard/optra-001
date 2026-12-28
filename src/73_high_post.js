/* The high offices. The deck, roofs, trunks and towers come from the
   collision sheets. Ink, stitching, canopies and rigging are separate
   paper, built once when the seven flowers have been collected. */
const highInk={
 indigo:0x192243,velvet:0x36203d,nut:0x732d38,wine:0xa32e3b,
 terra:0xc94423,coral:0xf56d37,melon:0xffaa73,cherry:0xdc3143,
 sea:0x12736f,seaDark:0x143d52,mint:0x64cdbb,eau:0xd0ffe6,
 sun:0xffcb47,gilt:0xe28924,straw:0xffe18e,cream:0xffedc4,snow:0xfff9e5
};
function highInlay(s,n,r,y,d,ink){
 for(let i=0;i<n;i++){
    const pt=(j,l)=>[l*Math.sin(j*TAU/n),y,l*Math.cos(j*TAU/n)];
    s.quad(pt(i,r),pt(i+1,r),pt(i+1,r-d),pt(i,r-d),ink);
 }
}
function highCompass(s,w){
 const c=highInk,r=w.r,n=32;
 // Radiating cut-outs, a ruled border and a scallop of inverted pages.
 for(let i=0;i<n;i++){
    const a=TAU*i/n,d=i%4===0,h=i%2===0;
    s.at(0,0,0,a);
    const tick=r-(d?2.76:h?2.153:1.61);
    const col=i%4?w.shade:c.indigo;
    s.tri([-.243,.024,r-.815],[.243,.024,r-.815],[0,.024,tick],col);
    s.tri([-.234,.032,3.48],[.234,.032,3.48],[0,.032,d?6.14:h?4.29:3.825],h?w.shade:c.gilt);
    if(d){
       s.tri([-.234,.041,3.48],[0,.041,3.12],[0,.041,6.14],w.light);
       s.tri([0,.041,6.14],[0,.041,3.12],[.234,.041,3.48],w.shade);
       s.tri([0,.019,6.48],[.142,.019,7.231],[0,.019,r-3.48],w.shade);
       s.tri([0,.019,6.48],[-.142,.019,7.231],[0,.019,r-3.48],w.light);
    }
    const p=(x,y,g)=>[x,y,r*g];
    const end=p(0,h?-5.73:-3.94,.69);
    const left=p(-.939,-1.49,.94),right=p(.939,-1.49,.94);
    s.tri(left,p(0,-2.86,.943),end,h?w.shade:c.velvet);
    s.tri(right,p(0,-2.86,.943),end,h?w.light:c.nut);
    if(h){
       s.tri(p(-.33,-3.01,.936),p(0,-3.67,.886),p(.33,-3.01,.936),c.straw);
       s.tri(p(-.33,-3.01,.936),p(0,-2.77,.957),p(.33,-3.01,.936),c.sun);
    }
    if(i%4===2){
       spar(s,end,p(0,-8.31,.429),.051,c.gilt,c.straw);
       jewel(s,0,-8.36,r*.429,.39,.84,.43,w.light,c.gilt,5);
    }
 }
 s.at(0,0,0);
 highInlay(s,n,r-.162,.019,.398,w.shade);
 highInlay(s,n,r-.629,.017,.084,c.nut);
 highInlay(s,n,r-3.187,.015,.084,w.shade);
 highInlay(s,n,3.18,.021,.25,c.nut);
 highInlay(s,n,2.847,.022,.081,c.gilt);
 highInlay(s,n,1.51,.015,.119,w.shade);
 highInlay(s,n,1.358,.013,1.358,c.cream);
 s.ring(n,r+.043,.012,r-.085,-.281,c.sun,c.straw);
 s.ring(n,r*.956,-1.274,r*.934,-1.67,c.indigo,c.velvet);
 s.ring(n,r*.939,-1.592,r*.929,-1.827,c.straw,c.gilt);
 s.ring(16,6.2,-5.97,3.94,-7.45,w.light,w.shade,.038);
 s.ring(16,3.98,-7.428,2.69,-9.33,c.indigo,w.shade,.115);
 s.ring(16,2.71,-9.29,1.91,-9.73,c.gilt,c.sun,.115);
 jewel(s,0,-10.39,0,1.98,3.51,1.98,c.straw,w.light,8);
 for(let i=0;i<8;i++){
    s.at(0,0,0,TAU*i/8);
    vane(s,[0,-8.317,2.72],[0,-13.93,.12],.849,-.134,w.shade,c.indigo,c.gilt);
    const seat=TAU*(i+.5)/8;
    s.at(Math.sin(seat)*(r-.669),0,Math.cos(seat)*(r-.669),seat);
    s.ring(6,.33,.021,.251,.63,w.shade,c.indigo);
    s.ring(6,.399,.632,.326,.761,c.sun,c.gilt);
    jewel(s,0,.983,0,.3,.46,.3,c.snow,c.straw,6);
    s.ring(6,.397,1.161,.02,1.541,w.shade,w.light);
 }
}
function highCounter(s){
 const c=highInk;
 s.box(0,2.373,1.756,5.46,1.968,.092,c.indigo);
 for(let j=-3;j<=3;j++){
    const x=j*.724;
    for(let i=0;i<3;i++){
       const y=1.55+i*.575;
       s.box(x,y,1.815,.632,.496,.174,(i+j)%2?c.nut:c.wine);
       if((j-i)%3!==0)s.box(x,y,1.931,.451,.213,.087,c.cream);
       else s.box(x,y,1.923,.496,.223,.054,c.indigo).box(x,y-.043,1.993,.367,.08,.13,c.sun);
    }
 }
 for(const d of [-1,1]){
    s.box(3.111*d,1.86,.014,.373,3.72,3.97,c.nut);
    s.box(d*2.683,2.52,2.387,.263,2.97,.263,c.sun);
    s.box(d*2.693,.673,2.73,.33,1.13,.092,c.gilt);
    for(let i=0;i<3;i++)s.box(d*3.328,2.16,(i-1)*.863,.115,1.364,.691,c.straw);
    spar(s,[d*3.831,3.799,2.75],[d*3.831,6.712,0],.122,c.sun,c.gilt);
    spar(s,[d*3.831,3.799,-2.75],[d*3.831,6.712,0],.122,c.sun,c.gilt);
    for(let i=0;i<8;i++){
       const x=(i-3.5)*.932;
       const l=[x-.467,3.911,2.764*d],r=[x+.467,3.911,2.764*d];
       s.quad(l,r,[x+.467,3.43,2.764*d],[x-.467,3.43,2.764*d],i%2?c.cherry:c.cream);
       s.tri([x-.467,3.432,2.764*d],[x+.467,3.432,2.764*d],[x,3.111,2.764*d],i%2?c.terra:c.straw);
       spar(s,[x,3.938,2.695*d],[x,6.69,0],.058,0x527fa0,0x355875);
    }
    s.box(0,3.891,2.761*d,8.08,.162,.16,c.sun);
 }
 s.box(0,6.622,0,8.19,.32,.312,c.sun);
 s.box(0,1.175,2.29,6,.132,1.274,c.cream);
 s.box(0,.593,2.751,4.73,.82,.157,c.terra);
 for(const j of [-1,0,1]){
    s.box(1.43*j,.613,2.837,1.232,.635,.099,c.nut);
    s.box(1.43*j,.612,2.893,1.16,.58,.06,c.sun);
    s.box(1.43*j,.613,2.934,.861,.16,.061,c.indigo);
 }
}
function highClock(s){
 const c=highInk;
 s.disc(24,1.52,0,c.indigo);
 highInlay(s,24,1.506,.013,.153,c.gilt);
 highInlay(s,24,1.321,.016,.088,c.straw);
 for(let i=0;i<12;i++){
    const a=i*TAU/12,x=Math.cos(a),z=Math.sin(a);
    spar(s,[.964*x,.037,.964*z],[1.16*x,.037,1.16*z],i%3?.032:.066,c.cream);
 }
 spar(s,[0,.055,0],[-.79,.055,-.53],.043,c.straw);
 spar(s,[0,.093,0],[.521,.093,-.369],.068,c.sun);
 jewel(s,0,.143,0,.164,.16,.169,c.cherry,c.coral);
}

function highPeach(s,k){
 const c=highInk;
 for(let j=0;j<7;j++){
    const a=j*2.399+.862*k,l=k*(2+(j%3)*.529),x=Math.sin(a)*l,z=Math.cos(a)*l;
    const y=(3.5+(j%3)*.819)*k;
    spar(s,[0,k*(1.14+.26*j),0],[x*.71,y-.418,z*.71],.216*k,c.nut,c.velvet);
    spar(s,[x*.71,y-.418,z*.71],[x,y,z],.086*k,c.wine,c.terra);
    const tip=[x,y+.91*k,z];
    const color=[c.melon,c.cherry,c.coral,0xe63947,c.melon,c.wine,c.coral][j];
    jewel(s,x,y+.669*k,z,1.979*k,.997*k,1.88*k,color,j%2?c.coral:0xf66554,6);
    for(let h=0;h<8;h++){
       const angle=a+h*TAU/8,n=Math.sin(angle),m=Math.cos(angle);
       const u=x+n*1.696*k,v=y+.913*k,b=z+m*1.65*k;
       vane(s,tip,[u+.63*n,v+(h%2?.4:-.59),b+.61*m],.739*k,.71*k,h%3?color:c.melon,h%2?c.wine:c.cherry,h%2?c.straw:c.melon);
       if(h%2)continue;
       vane(s,[u,v,b],[u+.693*m,v-.732,b-.683*n],.297*k,.21*k,0xcf5944,0xff9462,c.melon);
       spar(s,[u,v,b],[u,v-.846,b],.018,c.terra);
       jewel(s,u,v-1.074,b,.279*k,.333*k,.272*k,c.straw,c.sun,5);
    }
 }
 s.ring(9,k*.93,.032,k*.72,.82,c.wine,c.coral);
 s.ring(9,k*.81,.788,k*.872,.962,c.sun,c.gilt);
 for(let i=0;i<8;i++){
    const x=Math.sin(i*TAU/8),z=Math.cos(i*TAU/8);
    vane(s,[x*.581,.7,z*.551],[x*1.682,.663+(i%3)*.31,z*1.736],.432,.56,c.sea,c.mint,c.straw);
 }
}
function highSails(s,k){
 const c=highInk;
 const p=(x,y,z=0)=>[x*k,y*k,z*k];
 for(const [h,l,w,d] of [[11.782,3.492,3.941,-1],[10.015,1.832,3.647,1]]){
    // Concave folds run up to a shared taper. A sliver of sky remains
    // between one cut and the next so it reads as cloth from both sides.
    const low=p(d*.31,l,.281),tip=p(d*.286,h,.024);
    for(let j=0;j<6;j++){
       const v=j/6,u=(j+1)/6;
       const pt=q=>p((q*w+.31)*d,l+q*q*2.39,Math.sin(q*2.531)*2.195+.35);
       const a=pt(v),b=pt(u);
       s.tri(a,b,tip,j%2?c.eau:c.mint);
       spar(s,a,b,.054*k,c.sun,c.gilt);
       if(j===5)spar(s,b,tip,.063*k,c.sun,c.gilt);
    }
    spar(s,low,tip,.046*k,c.cream,c.gilt);
    const base=p(d*.161,1.16,-.52),wing=p(d*4,h*.56,-1.109);
    s.tri(base,wing,p(0,8,-.768),c.sea).tri(base,wing,p(d*3.063,2.552,-.58),c.mint);
 }
 s.box(0,1.14*k,0,5.49*k,.158*k,3.567*k,c.sun);
 s.box(0,.611*k,1.691*k,4.8*k,.196*k,.158*k,c.gilt);
 for(let i=-2;i<=2;i++)jewel(s,i*k,.621*k,1.78*k,.382*k,.382*k,.261*k,c.sea,c.eau,7);
 jewel(s,0,12.46*k,0,.339*k,.72*k,.339*k,c.sun,c.straw,5);
 s.tri(p(0,12),p(0,10.8),p(3.8,12.369,-.881),c.cherry);
}
function highChapel(s,k){
 const c=highInk;
 for(const d of [-1,1]){
    s.box(1.701*d*k,4.793*k,1.522*k,.326*k,9.462*k,.192*k,c.nut);
    for(const y of [1.05,3.986,5.432,8.986]){
       s.box(d*1.714*k,y*k,1.336*k,.498*k,.193*k,.677*k,c.sun);
    }
    s.box(.89*k*d,2.692*k,1.599*k,.632*k,2.091*k,.142*k,c.indigo);
    s.box(.89*k*d,2.692*k,1.681*k,.178*k,2.091*k,.116*k,c.straw);
    s.box(.89*k*d,2.692*k,1.683*k,.621*k,.186*k,.116*k,c.straw);
    spar(s,[1.712*k*d,7.512*k,1.32*k],[0,9.764*k,1.325*k],.134*k,c.sun,c.gilt);
    spar(s,[1.732*k*d,7.978*k,-1.41*k],[0,9.764*k,-1.41*k],.098*k,c.gilt,c.sun);
 }
 for(const [y,h] of [[.312,.621],[4.864,.357],[9.591,.336]]){
    s.box(0,k*y,0,k*4.387,k*h,k*3.43,c.nut,c.straw);
    s.box(0,k*(y+h*.41),0,k*4.62,k*.137,k*3.51,c.gilt,c.sun);
 }
 for(let i=0;i<8;i++)spar(s,[2.917*k*Math.sin(TAU*i/8),10.308*k,2.917*k*Math.cos(TAU*i/8)],
     [0,14.733*k,0],.077*k,c.sun,c.gilt);
 jewel(s,0,14.96*k,0,.441*k,.892*k,.443*k,c.sun,c.straw,6);
}
function highChime(s,k){
 const c=highInk;
 for(const [r,y,R,Y,a,b] of [
    [.267,0,.268,-.455,c.velvet,c.nut],[.32,-.45,.842,-.951,c.sun,c.gilt],
    [.84,-.951,1.04,-2.24,c.gilt,c.sun],[1.044,-2.24,1.44,-2.582,c.straw,c.sun],
    [1.457,-2.582,1.457,-2.84,c.gilt,c.sun],[1.452,-2.84,.87,-2.44,c.velvet,c.nut]
 ])s.ring(12,r*k,y*k,R*k,Y*k,a,b);
 jewel(s,0,-2.88*k,0,.37*k,.628*k,.37*k,c.wine,c.cherry);
}
