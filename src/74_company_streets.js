/* The shutters have no texture atlas. Each bay has an inset, a lintel,
   two shutters and a different light. Only the close mesh needs all
   the ironwork, hanging signs and tassels. */
function crewShopWindow(S,x,y,w,h,palette,glow,id,close){
 const [plaster,frame,roof,band,stone,flag]=palette;
 const d=close?.127:.039;
 const middle=y+h*.5;
 if(!close){
    S.box(x,middle,.028,w+.189,h+.26,.104,frame);
    S.stock('glass').gilt(glow?1.98:0).box(x,middle,.081,w*.799,h*.841,.031,glow?0xffbc62:0x204562).gilt(0).stock();
    return;
 }
 for(const a of [-1,1]){
    S.box(x+a*(w*.5+.074),middle,.147,.079,h+.184,.212,stone);
    S.box(x+a*(w*.736+.098),middle,d,w*.317,h+.104,.191,band,plaster);
    for(const t of [.189,.777]){
       S.box(x+a*(w*.736+.098),y+t*h,d+.099,w*.316,.091,.046,frame);
    }
 }
 S.box(x,y-.126,.182,w+.383,.205,.553,frame,stone);
 S.box(x,y+h+.132,.146,w+.576,.166,.377,stone,frame);
 S.box(x,middle,d,.076,h,.044,frame);
 S.box(x,y+.674*h,d,w*.929,.074,.044,frame);
 if(id%3===0){
    S.stock('leaf');
    for(let i=0;i<8;i++){
       const u=(i-3.5)/7*w,ly=y-.063+.047*Math.sin(i*7);
       S.tri([x+u-.184,ly,.327],[x+u+.168,ly,.327],[x+u,ly+.123,.686],i%2?palette[6]:0x568a45);
       S.jewel(x+u,ly+.16,.499,.086,.111,.093,i%2?flag:plaster,4,2);
    }
    S.stock();
 }
}
function crewMullion(S,p,side,close){
 const yaw=-p.yaw+side*Math.PI*.5;
 const odd=side%2,depth=(odd?p.w:p.d)*.5,w=odd?p.d:p.w;
 const h=p.y-p.base;
 const [plaster,frame,roof,band,stone,flag]=CREW_PAINTS[p.town];
 const x=p.x+Math.sin(yaw)*depth,z=p.z+Math.cos(yaw)*depth;
 S.at(x,p.base,z,yaw);
 const n=Math.max(2,Math.floor(w/2.518)),levels=Math.max(1,Math.floor((h-.261)/3.16));
 for(let k=0;k<levels;k++){
    const y=k*(h/levels),room=h/levels;
    if(!close){
       S.box(0,y+.112,.087,w+.071,.35,.24,k?frame:band,stone);
       if(k)S.box(0,y+.354,.067,w,.076,.177,crewSalt);
    }
    for(let i=0;i<n;i++){
       const a=w/n,mid=-w*.5+a*(i+.5),id=i*3+side+2*p.id+k*5;
       const door=!side&&!k&&i===Math.floor(n/2);
       if(door){
          if(!close)S.box(mid,1.38,.119,a*.744,2.73,.223,frame);
          else{
             S.box(mid,1.191,.304,a*.557,2.38,.196,band,crewGold);
             for(const d of [-1,1]){
                S.box(mid+a*.343*d,1.23,.241,.128,2.67,.293,stone);
                S.box(mid+a*.19*d,1.2,.404,.19,2.34,.072,roof);
                S.jewel(mid+.156*d,1.1,.446,.052,.07,.084,crewGold,5,3);
             }
             S.box(mid,2.557,.56,a*.949,.149,1.277,frame,roof);
             S.box(mid,.063,.491,a*.881,.168,.841,stone);
             S.box(mid,2.107,.426,a*.439,.39,.066,frame);
             S.gilt(1.248);
             for(let j=-1;j<=1;j++)S.box(mid+.18*j,2.109,.47,.023,j?.204:.286,.02,crewGold);
             S.gilt(0);
          }
       }else{
          crewShopWindow(S,mid,y+room*.353,Math.min(1.269,a*.477),
             Math.min(room*.441,1.764),CREW_PAINTS[p.town],id%5!==1,id,close);
       }
    }
 }
 for(const d of [-1,1]){
    if(!close){
       S.box((w*.5-.073)*d,h*.5,.042,.247,h,.217,frame);
       S.box((w*.5-.282)*d,h*.5,.041,.067,h,.124,roof);
    }
 }
 if(close&&side===0){
    const ux=-w*.5+.617;
    S.box(ux,3.139,.935,.131,.161,1.872,frame);
    S.box(ux+.097,3.076,1.729,.366,.119,.413,crewGold);
    S.rod([ux,3.04,1.71],[ux,2.727,1.71],.043,.036,crewBronze,6,false);
    S.gilt(2.131).jewel(ux,2.636,1.71,.284,.399,.264,flag,7,4).gilt(0);
    S.rod([ux,2.38,1.71],[ux,2.249,1.71],.243,.133,frame,7);
    S.stock('cloth').wash(.517).tri([ux-.087,2.24,1.711],[ux+.086,2.24,1.711],[ux+.037,1.912,1.771],flag);
    S.wash().stock();
 }
 S.reset();
}
function crewCityHouse(S,p,detail){
 for(let k=0;k<4;k++)crewMullion(S,p,k,detail);
 const [plaster,frame,roof,band]=CREW_PAINTS[p.town];
 S.at(p.x,p.y,p.z,-p.yaw);
 const x=p.w*.5,z=p.d*.5,k=p.tip||0;
 if(!detail){
    if(k){
       S.box(0,k+.017,0,p.w+1.252,.218,.322,frame,crewSalt);
       S.box(0,k+.124,0,p.w+1.398,.091,.282,band);
       for(const sign of [-1,1]){
          const side=(x+.556)*sign;
          const color=p.form===2?band:plaster;
          S.tri([side,.003,-z-.42],[side,k,0],[side,.003,z+.42],color);
          S.box(side,.176,0,.13,.212,p.d+.872,frame);
          S.box(side,k*.52,0,.18,k,.172,frame,plaster);
       }
    }
    if(p.palette===0||p.palette===2){
       const y=k*.692,x0=-x*.589,z0=-z*.352;
       S.stock('wall').box(x0,y+.631,z0,.743,2.123,.721,frame);
       S.stock().box(x0,y+1.477,z0,.992,.167,.953,plaster,roof);
       S.box(x0,y+1.687,z0,.762,.128,.732,roof);
    }
 }else if(k){
    for(const d of [-1,1]){
       const sign=(x+.583)*d;
       for(const end of [-1,1]){
          S.rod([sign,.037,(z+.446)*end],[sign,k+.032,0],.143,.137,frame,5);
          S.rod([sign,k+.032,0],[sign,.073,(z+.443)*end],.121,.107,crewOld,5);
       }
       S.jewel(sign,k*.413,0,.267,.293,.298,crewOld,6,3);
    }
 }
 S.reset();
}
