/* The flagship trails a length of uncut paper astern. It sails nose
   down local -Z. Each of its six port and starboard guns has an open
   brass bore, with a muzzle exactly at the game's firing coordinate.
   Planks, railings and rigging share a mesh. The wing spars articulate
   at the gunwales. */
function crewMorningHull(S){
 const ink=crewRuskInk,blue=crewRuskNavy,rose=crewRuskRose,plum=crewRuskPlum;
 const sections=[[-18,.12,4.17],[-14,1.996,2.061],[-10,3.652,.649],[-7,4.068,.082],
    [-2.63,4.304,0],[2.71,4.315,0],[6.94,4.12,.168],[10.517,3.682,.878],[13.671,2.874,2.074]];
 const rib=([z,w,y],d)=>[
    [0,y-5.16,z],[d*w*.275,y-4.813,z],[d*w*.803,y-3.46,z],
    [d*w*.883,y-3.027,z],[d*w*.873,y-2.832,z],[d*w*.954,y-.734,z],
    [d*w*1.017,y-.369,z],[d*w*1.021,y-.206,z],[d*w*1.028,y+.353,z],
    [d*w*1.061,y+.538,z],[0,y+.429,z]
 ];
 const paint=[crewOld,ink,blue,crewGold,plum,ink,crewGold,blue,rose,crewRuskPlum];
 for(const d of [-1,1]){
    for(let i=1;i<sections.length;i++){
       const a=rib(sections[i-1],d),b=rib(sections[i],d);
       for(let k=0;k<10;k++){
          S.quad(a[k],b[k],b[k+1],a[k+1],paint[k]);
          if(i===sections.length-1)S.tri(b[k],b[k+1],[0,1,b[k][2]],blue);
       }
       S.rod(a[9],b[9],.104,.103,crewGold,5);
       S.line([b[1],b[3],b[5],b[9]],[.106,.156,.129,.088],i%2?crewOld:crewGold,5);
       const at=(u,v)=>crewLerp3(crewLerp3(a[4],a[5],v),crewLerp3(b[4],b[5],v),u);
       for(let j=0;j<3;j++){
          const x=(j+.34)/3;
          S.quad(at(x,.314),at(x+.146,.314),at(x+.136,.756),at(x,.756),ink);
          const m=at(x+.07,.523);
          S.gilt(1.83).jewel(m[0],m[1],m[2],.099,.351,.172,0xffac50,5,3).gilt(0);
          const s=crewLerp3(a[9],b[9],j/3),p=[s[0],s[1]+.862,s[2]];
          S.rod(s,p,.059,.037,crewGold,4);
          const t=crewLerp3(a[9],b[9],(j+1)/3);
          S.rod(p,[t[0],t[1]+.862,t[2]],.068,.055,crewOld,4);
       }
    }
    for(let i=-1;i<=1;i++){
       const point=x=>[x*d,-1.64,5.16*i];
       S.rod(point(3.48),point(4.19),.884,.646,ink,8);
       S.rod(point(4.19),point(4.87),.555,.414,crewBronze,10);
       S.hoop(point(4.874),[1,0,0],.441,.114,crewGold,12,5);
       S.rod(point(4.792),point(4.918),.32,.362,crewCoal,9);
       S.gilt(1.86).jewel(...point(4.925),.044,.138,.138,rose,6,3).gilt(0);
    }
    for(let i=0;i<8;i++){
       const z=-8+2.061*i;
       S.plate([3.49*d,-3.081,z],[.414*d,-4.931,z+2.154],[.066*d,-6.286,z+.149],.133,i%2?ink:blue,crewBronze);
    }
    const span=[[.054*d,3.936,-17.89],[1.663*d,3.16,-14.78],[3.719*d,1.448,-10.711]];
    S.line(span,[.04,.197,.108],crewGold,6);
    for(let j=0;j<5;j++){
       const t=j*.32;
       S.plate([.833*d,2.586-t,-16.226+t],[1.627*d,3.47-t,-14.513+t],
          [d*(4.43+t),6.152-t*2.47,-11.921+t],.126,j%2?crewGold:crewOld,crewFoil);
    }
 }
 S.rod([0,1.451,-8.05],[0,6.974,-24.287],.302,.059,crewOld,8);
 S.rod([0,-2.419,-11.63],[0,6.774,-24.01],.103,.051,crewGold,5);
 crewGem(S,0,4.137,-18.067,.671,rose,crewShine);
}
function crewMorningRigs(S){
 const ink=crewRuskInk,rose=crewRuskRose;
 let prior=[0,6.912,-24.29];
 for(const [z,h,r] of [[-9.37,14.813,5.911],[.734,20.713,8.354],[9.531,13.255,4.099]]){
    const tip=[0,h,z];
    S.rod([0,.27,z],tip,.256,.084,crewBronze,8);
    S.rod(prior,tip,.054,.037,ink,5);
    S.rod([0,h-.982,z],tip,.106,.083,crewGold,6);
    S.gilt(1.369).jewel(0,h,z,.236,.296,.236,crewFoil,6,3).gilt(0);
    prior=tip;
    for(const d of [-1,1]){
       const line=[d*3.769,.71,z+1.664];
       S.rod(line,tip,.047,.023,ink,4);
       S.rod([d*3.72,.459,z-1.271],tip,.034,.018,ink,4);
       for(let j=1;j<12;j++){
          const k=j/13;
          S.rod(crewLerp3(line,tip,k),crewLerp3([d*3.72,.459,z-1.271],tip,k),.022,.019,ink,4);
       }
    }
    S.rod([0,h*.637,z],[0,h*.699,z],.61,.879,ink,9);
    S.hoop([0,h*.693,z],[0,1,0],.828,.077,crewGold,10,4);
    for(let row=0;row<2;row++){
       const top=h*(row?.892:.619),low=row?h*.651:2.677;
       const wx=r*(row?.734:1.047);
       const at=(x,k,t=0)=>[x*wx*(1-.173*k),lerp(low,top,k)+x*x*.719*(1-k),
          z-.212-1.631*(.974-x*x*.812)*Math.sin(k*Math.PI)+x*1.144+t];
       for(const k of [0,1])S.rod(at(-1.055,k),at(1.055,k),.099,.118,crewBronze,6);
       const paint=row?0xf4dfae:ink,edge=row?0xeacc99:crewRuskNavy;
       for(let j=0;j<13;j++){
          const a=j/13,b=(j+1)/13;
          for(let l=0;l<14;l++){
             const left=(l-7)/7,right=(l-6)/7;
             S.quad(at(left,a),at(right,a),at(right,b),at(left,b),
                j===0||j===12?crewGold:l===0||l===13?rose:l%3===2?edge:paint);
          }
          for(const l of [-.689,.689])S.rod(at(l,a),at(l,b),.021,.023,crewOld,4);
          for(const d of [-1,1]){
             const o=.033*d,k0=(a-.5)*2,k1=(b-.5)*2;
             const g=(t)=>.291*(1-Math.abs(t));
             const lo=g(k0),hi=g(k1);
             S.quad(at(-lo,a,o),at(lo,a,o),at(hi,b,o),at(-hi,b,o),row?ink:rose);
             if(j>=3&&j<=9){
                const w=.167;
                S.quad(at(-w*lo,a,o*2),at(w*lo,a,o*2),at(w*hi,b,o*2),at(-w*hi,b,o*2),crewFoil);
             }
          }
       }
    }
    // Two tails of the same standard cut to different lengths.
    for(const d of [-1,1])S.strip([[0,h-.59,z],[.18,h-.66,z+2.013],[.537,h-.26,z+4.138],
       [-.164,h-.745,z+6.473],[.274,h-.37+d*.839,z+9.604+d]],
        [.506,.459,.411,.377,0],[.043,.034,.028,.023,0],[0,1,0],d>0?rose:0x961b4b,crewWine,crewOld);
 }
 S.rod(prior,[0,2.612,13.661],.044,.037,ink,4);
 S.rod([0,2.857,-16.013],[0,14.121,-9.31],.074,.038,ink,4);
 S.plate([0,6.453,-22.744],[0,14.21,-9.643],[0,5.121,-11.697],.149,rose,crewWine);
}
function crewMorningWing(i){
 const S=new CrewClay(),col=CREW_COLOURS[i][1],n=10.317-(i%3)*1.523;
 S.rod([0,0,0],[n,.564,4.591],.188,.061,crewGold,6);
 S.hoop([.622,-.047,.314],[0,0,1],.828,.119,crewOld,12,5);
 for(let j=0;j<5;j++){
    const l=j/5,r=(j+1)/5;
    const at=(t,h=0)=>[n*(1-t*.841)-.516*h,.36*t+.174*h,4.61-t*3.973+h*(4.71-t*2.472)];
    S.plate(at(l),at(r),at(l*1.02,1),.117,crewRuskNavy,crewRuskInk);
    S.plate(at(l),at(r,.512),at(r),.096,j%2?crewGold:crewOld,crewBronze);
    S.gilt(1.427).rod(at(r),at(l,.997),.063,.017,col,4).gilt(0);
    if(j!==4)S.plate(at(r),at(r,.98),at(l,.747),.057,crewRuskPlum,crewRuskInk);
 }
 return S;
}
function crewMorningBuild(v){
 const s=new CrewClay();
 crewMorningHull(s);crewMorningRigs(s);
 const body=crewStack(v,s,{shadows:false});
 body.name='The Second Morning';
 const wings=[];
 for(let i=0;i<6;i++){
    const wing=crewStack(v,crewMorningWing(i),{parent:body,shadows:false});
    const d=i<3?-1:1;wing.scale.x=d;
    wing.position.set(d*3.29,.763,-8.33+i%3*5.239);
    wings.push(wing);
 }
 v.morning={body,wings};
 return v.morning;
}
function crewMorningTick(v,q){
 if(!q.carbon)return;
 const h=crewLead(q),c=q.carbon,p=c.ledger,f=q.field,g=f.nests[CREW_LEADER];
 const end=crewFlagship(p);
 const visible=!end||q.t-(c.victory??-500)<385||c.dialog?.kind==='dusk'||c.dialog?.kind==='dawn'||c.dialog?.memory;
 if(!visible){if(v.morning)v.morning.body.visible=false;return;}
 const {body,wings}=v.morning||crewMorningBuild(v);
 const time=v.reel??(q.clock/120),a=crewMorningAt(q,time);
 const k=crewCarbonSeals(p),dawn=c.dialog?.kind==='dawn';
 const dying=end&&!dawn?ss(0,379,q.t-(c.victory??q.t)):0;
 body.visible=true;
 const lift=ss(4,0,k)*27.26;
 const turn=(c.boss?.signal||0),wave=Math.sin(time*2.726);
 body.position.set(a.x,a.y+lift+dying*14.73,a.z);
 body.rotation.set(a.pitch+dying*.069,a.yaw,a.roll+dying*.49,'YXZ');
 for(const [i,r] of wings.entries()){
    const d=i<3?-1:1;
    const spread=ss(0,1,(k+1)/5);
    r.rotation.z=d*(.154+.129*Math.sin(2.22*time-.43*(i%3))-.382*turn+.56*(1-spread));
    r.rotation.y=-d*(.243*(1-spread)-.079*wave+.163*turn);
 }
 if(!v.escorts){
    const ship=crewManOfWar(v);
    v.escorts=Array.from({length:6},(_,i)=>{
       if(!i)return ship;
       const m=ship.clone();v.sc.add(m);return m;
    });
 }
 for(const [i,o] of v.escorts.entries()){
    const j=f.nests[i+1];
    const sent=crewBit(p.won,i+1),angle=time*(.136+i*.005)+i;
    const x=j.x+Math.sin(angle)*18,z=j.z+Math.cos(angle)*18;
    const y=j.y+32.04+Math.sin(angle*2.214)*1.247+4.6*(i%3);
    o.visible=!sent&&crewGap(j,h)<246;
    o.position.set(x,y,z);o.scale.setScalar(.883+i*.053);
    o.rotation.set(.05*Math.cos(angle*1.147),angle,-.076,'YXZ');
 }
}
