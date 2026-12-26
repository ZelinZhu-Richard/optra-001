/* Local coordinates in metres, repeated at the front and back of each
   house. A small fold at the edge casts a line beneath every row of tiles. */
const cottagePalette=[
 [0x773a25,0xd38542,0x327660,0xf3b342,0xef6430],
 [0x5b3427,0xc16c49,0x38626a,0xe36d31,0xf8bc51],
 [0x723334,0xc46d46,0x80516b,0xef9348,0xffcba8],
 [0x653c2b,0xc5855f,0x708347,0xe68b21,0xfef2c3],
 [0x522841,0xba614c,0xa53921,0xffd270,0xeb583a],
 [0x522b2e,0x964328,0x68546d,0xf88853,0xe94532]
];
const eaveLamps=[];
function pigment(hex,f){
 const r=Math.min(255,Math.round(((hex>>>16)&255)*f)),g=Math.min(255,Math.round(((hex>>>8)&255)*f)),b=Math.min(255,Math.round((hex&255)*f));
 return r<<16|g<<8|b;
}
function bindRoof(s,home){
 const {d,h,w,peak,roof,scale,seed}=home;
 const edge=w+.47,drop=peak-h+.49,deep=d+.5;
 const rows=seed%3===1?7:9;
 for(const side of [-1,1]){
    const xyz=(t,z,up)=>[side*edge*t,peak+.15-drop*t+up,z];
    for(let i=0;i<rows;i++){
       const a=i/rows,b=(i+1)/rows;
       const c=pigment(roof,.94+hash2(seed+side,i+5)*.14);
       const raised=.04+scale*.04;
       s.quad(xyz(a,-deep,.02),xyz(b,-deep,raised),xyz(b,deep,raised),xyz(a,deep,.02),c);
       s.quad(xyz(b,-deep,raised),xyz(b,-deep,.01),xyz(b,deep,.01),xyz(b,deep,raised),pigment(roof,.67));
       if(i%3===0){
          const z=(hash2(i,seed)*1.42-.71)*deep;
          s.quad(xyz(a,z,.036),xyz(b,z,raised+.01),xyz(b,z+.49,raised+.01),xyz(a,z+.49,.036),pigment(c,1.071));
       }
    }
    // Typical V-shaped folded ridge cap with a small upturned lip.
    const x=w+.45,z=side*(d+.51);
    for(const sign of [-1,1]){
       const u=sign*x;
       s.tri([u*.86,h+.16,z],[u*1.06,h-.38,z],[u*1.07,h-.095,z+.11*side],0xbc6e37);
    }
 }
 s.box(.57*w,peak+.83,-d*.31,.89,.059,.91,0xd7a461);
 s.box(.57*w,peak+.2,-d*.31,.72,.094,.77,0x57403e);
}
function herbBox(s,xx,wy,z,r,scale,style,seed){
 const y=wy-.73*scale,wood=style[0];
 s.box(xx,y+.036*scale,z+.33*r,1.27*scale,.246*scale,.33,wood,0x58382a);
 s.box(xx,y+.138*scale,z+.501*r,1.34*scale,.064*scale,.083,style[1],0xecac56);
 for(let j=0;j<5;j++){
   const px=xx+(.234*j-.464)*scale,h=(.32+hash2(j,seed)*.18)*scale,pz=z+(.27+.10*(j%2))*r;
   const u=scale*.115;
   const A=[px,y+.12*scale,pz],B=[px-u,y+h*.93,pz+r*u*.35],C=[px,y+h,pz+r*u*.44],D=[px+u,y+h*.83,pz+r*u*.55];
   s.tri(A,C,B,0x386441).tri(A,D,C,0x7d973f);
   if(j%3===1)continue;
   const a=j+seed;
   for(let k=0;k<5;k++){
     const theta=a+TAU*k/5,v=theta+1.08;
     s.tri([px,y+h,pz+.099*r],
       [px+Math.cos(theta)*u,y+h+Math.sin(theta)*u,pz+.134*r],
       [px+Math.cos(v)*u,y+h+Math.sin(v)*u,pz+.144*r],k%2?style[4]:style[3]);
   }
   s.tri([px-u*.42,y+h-u*.23,pz+.132*r],[px,y+h+u*.43,pz+.134*r],[px+u*.51,y+h-u*.3,pz+.139*r],0xffdd86);
 }
}
function dressDoor(s,home,door,style){
 const {w,d,h,peak,scale:a,seed}=home;
 const {sill:y,side:r,color}=door;
 const z=d*r,wall=(u,v,b)=>[u,v,z+b*r];
 const strip=(cx,cy,width,height,b,tint)=>{
    const x=cx-width*.5,y=cy-height*.5;
    s.quad(wall(x,y,b),wall(x+width,y,b),wall(x+width,y+height,b),wall(x,y+height,b),tint);
 };
 for(const sign of [-1,1]){
    s.box(sign*.625*a,y+1.14*a,z+.1*r,.124*a,2.36*a,.18,style[0]);
    s.box(sign*.57*a,y+.17*a,z+.12*r,.235*a,.33*a,.24,style[1]);
    const edge=sign*(w-.08);
    // Diagonal timber brace nestled just under the eaves.
    s.quad(wall(edge,h-.3,.089),wall(edge,h-.55,.089),wall(edge*.49,h-1.61*a,.089),wall(edge*.43,h-1.53*a,.089),style[0]);
 }
 s.box(0,y+2.35*a,z+.15*r,1.58*a,.18*a,.38,style[0],style[1]);
 // The threshold follows the actual terrain at this doorway.
 s.box(0,y-.112,z+.24*r,1.52*a,.219,.46,0x59403a,0xb68863);
 for(let j=-2;j<=2;j++)strip(j*.203*a,y+1.13*a,.014*a,2.18*a,.133,pigment(color,.71));
 for(const v of [.28,1.36,2.056])strip(0,y+v*a,1.128*a,.093*a,.139,pigment(color,1.25));
 strip(0,y+1.694*a,.55*a,.44*a,.14,0x462730);
 strip(0,y+1.69*a,.47*a,.34*a,.147,0xffb659);
 strip(0,y+1.68*a,.064*a,.41*a,.15,0x462730);
 strip(0,y+1.69*a,.48*a,.047*a,.15,0x462730);
 s.box(0,y+1.163*a,z+.159*r,.45*a,.112*a,.081,0xcf8432,0xffc957);
 strip(0,y+1.16*a,.37*a,.041*a,.202,0x321f20);
 s.box(.388*a,y+.94*a,z+.18*r,.087*a,.149*a,.105,0xffb637,0xffdb9c);
 // Eave lamp in a flared metal shade.
 const x=-.819*a,v=y+2.16*a,t=z+r*.48;
 s.box(x,v+a*.028,z+r*.196,.085,.122,.69,0x453335);
 s.box(x,v-a*.159,t,.04,.371*a,.04,0x432c29);
 s.box(x,v-a*.453,t,.232*a,.293*a,.243*a,0xf98c23,0xffbe4d);
 s.box(x,v-a*.29,t,.32*a,.075*a,.32*a,0x502f2c,0xae6030);
 s.box(x,v-a*.617,t,.27*a,.071*a,.27*a,0x492726);
 strip(x,v-a*.45,.103*a,.198*a,.49+.124*a,0xffe38b);
 eaveLamps.push(s.T([x,v-a*.45,t+.22*r]));
 // Patches of a different stock make each closed shutter visible.
 for(const {xx,wy,wySide,k,j} of door.panes){
   strip(xx,wy+.184*a,1.016*a,.07*a,.207,0x3c2726);
   strip(xx,wy+.71*a,1.21*a,.068*a,.197,style[1]);
   for(const side of [-1,1]){
     const cx=xx+side*.665*a;
     strip(cx,wy,.256*a,1.275*a,.116,style[2]);
     for(let t=-1;t<=1;t++)strip(cx,wy+.36*a*t,.25*a,.056,.126,pigment(style[2],1.47));
   }
   s.box((w+.195)*r,wySide,k*d*.54,.063,.996*a,.062,style[0]);
   s.box((w+.195)*r,wySide+.22*a,k*d*.54,.07,.054*a,.83*a,style[0]);
   s.box((w+.155)*r,wySide-.685*a,k*d*.54,.29,.085,1.09*a,style[1]);
   if(!j&&(k===1||seed%3!==0))herbBox(s,xx,wy,z,r,a,style,seed+13*r+k);
 }
 // Plaster banding and the cinnamon-coloured timbers of the attic.
 s.box(0,h+.908*a,z+.178*r,.054,.69*a,.051,0x552d2b);
 s.box(0,h+.914*a,z+.178*r,.72*a,.055,.052,0x552d2b);
 strip(0,h+.207*a,1.18*a,.111*a,.17,style[1]);
 strip(0,(peak+h+1.52*a)/2,.115*a,peak-h-1.52*a,.066,style[0]);
 if(h/a>5)s.box(0,h-2.98*a,z+.07*r,2*w,.114,.154,style[0]);
 // Some lanes have a striped canvas, others an old folding wooden hood.
 const awning=seed%3!==0;
 const y0=Math.min(y+2.75*a,h-.12),extent=.847*a;
 for(let i=0;i<7;i++){
   const a0=lerp(-extent,extent,i/7),a1=lerp(-extent,extent,(i+1)/7);
   const hue=awning?(i%2?0xffefc1:style[2]):pigment(home.roof,1.06);
   const u=y0-.26*a;
   s.quad(wall(a0,y0,.075),wall(a0,u,.673),wall(a1,u,.673),wall(a1,y0,.075),hue);
   s.quad(wall(a0,u,.673),wall(a0,u-.133,.69),wall(a1,u-.133,.69),wall(a1,u,.673),pigment(hue,.85));
   if(awning)s.tri(wall(a0,u-.13,.69),wall((a0+a1)*.5,u-.21,.704),wall(a1,u-.13,.69),hue);
 }
}
function dressHome(s,q){
 s.at(q.x,q.y,q.z,q.yaw);
 bindRoof(s,q);
 const style=cottagePalette[q.seed%cottagePalette.length];
 for(const door of q.doors)dressDoor(s,q,door,style);
}
