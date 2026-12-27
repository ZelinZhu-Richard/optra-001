/* Each pearl sits in a flower folded from eight brass leaves. When
   a swimmer touches it, the shell opens and the pearl arcs up into
   the swimmer's hands. A ring rolls out from its old position. */
function crewNacre(fx,p,col,diameter,amount){
 const {add,paint}=fx;
 paint.card(p,diameter,diameter,col,amount,8);
 add.card(p,diameter*3.71,diameter*3.71,col,amount*.079);
 add.card(p,diameter*6.7,diameter*6.7,col,amount*.052);
 const glint=crewVec(p).addScaledVector(add.across,-diameter*.184).addScaledVector(add.up,diameter*.214);
 add.card(glint,diameter*1.432,diameter*1.174,crewFoil,amount*.406,5,.292);
}
function crewPearlLight(fx,q,b,found){
 const {paint,add}=fx;
 const a=crewLead(q),g=q.pleat.pearl,age=found?q.t-g.at:0;
 const u=ss(0,134,age);
 const p=found?g.from:crewPleatPearl(b);
 const range=crewAirDistance(a,p);
 if(range>46||age>297)return;
 const t=q.clock*CREW_DT*2.19+b.i,glow=ss(46,26,range)*(found?1:ss(.477,.884,b.open));
 const col=b.trim,y=q.field.sea+.034;
 const open=ss(14,5,range)+.438*ss(0,47,age);
 const light=ss(175,49,age)*glow;
 const start=crewV(p.x,y,p.z);
 if(light){
    for(let j=0;j<8;j++){
       const phi=j*.785398163+.233*t;
       const r=.831+.64*open;
       const h=.971-.397*open+.09*Math.sin(t+j*.783);
       const tip=crewPolar(start,phi,r,h);
       const left=crewPolar(start,phi-.322,r*.743,h*.317);
       const right=crewPolar(start,phi+.322,r*.743,h*.317);
       const mid=crewPolar(start,phi,.698*r,h*.538);
       paint.face(start,left,mid,b.ink,.938*light);
       paint.face(start,mid,right,crewGold,.917*light);
       paint.face(tip,left,mid,col,.868*light);
       paint.face(tip,mid,right,crewFoil,.821*light);
       paint.dash(mid,tip,.027,crewGold,.94*light);
       add.card(tip,.421,.421,col,.339*light);
    }
    crewArc3D(add,start,1.277+.147*Math.sin(t),1.33+.147*Math.sin(t),col,.52*light,0,Math.PI,0,28);
 }
 if(!found||age<151){
    const scale=1-ss(62,143,age);
    const height=p.y+.19*Math.sin(t);
    const orb=crewV(p.x,height,p.z);
    if(found){
       const hand=crewPoint(a,.531,.986,.173);
       orb.lerp(hand,u);orb.y+=4*u*(1-u)*(CALM?.426:.992);
    }
    crewNacre(fx,orb,col,.849*scale,glow);
    for(let j=0;j<7;j++){
       const theta=t*.967+j*TAU/7,ring=scale*(.981-.231*Math.sin(t*.47+theta));
       const point=crewPolar(orb,theta,ring,scale*.391*Math.sin(2*theta));
       paint.card(point,.097,.214,col,glow*scale,1,theta);
       add.card(point,.421,.421,col,glow*scale*.229);
    }
 }
 if(!found)return;
 const alpha=ss(0,22,age)*ss(291,92,age)*glow;
 for(let n=0;n<2;n++){
    const f=ss(47*n,296,age),r=.236+f*8;
    if(f)crewArc3D(add,start,r,r+.118,col,alpha*.58,0,Math.PI,.023,57);
 }
 for(let j=0;j<32;j+=CALM?4:1){
    const k=age/(123+j%6*23),phase=TAU*j/32+t*.384;
    if(k>=1)continue;
    const c=crewPolar(start,phase,.83+k*(2.712+j%7*.226),4*k*(1-k)*(1.657+.417*(j%5)));
    paint.card(c,.087,.154,j%2?crewFoil:col,alpha*.886,1,t*2.47+j);
    add.card(c,.436,.436,col,alpha*.207);
 }
}
