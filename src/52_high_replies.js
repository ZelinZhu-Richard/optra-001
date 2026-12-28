/* Each sibling sends a reply to a different corner of Quire. These
   lamps have world positions. Wind and solid paper affect the shots
   exactly as they did on the way up. A white arrow opens a shutter
   even when its lit face has turned away. */
const nightLamps=[
 ['Pomme','Rain Garden',132,62,-19,933,1468,0xff8756,'I kept the stone. Plant this one for me.'],
 ['Keel','East Ferry',124,61,98,1781,2274,0x6bead5,'The tide turns. Come home with it.'],
 ['Oriel','The sundial',51,28,176,2531,2992,0xffc346,'I give you back all the hours I took.'],
 ['Mora','The summit',-16,143,-31,4349,4801,0xdd9dff,'You may put the lamp out. We can see you from here.']
].map(([who,title,x,y,z,begin,end,col,line],i)=>({who,title,x,y,z,begin,end,col,line,i}));
function nightAim(r){
 if(!r?.back||!highLog()?.supper?.home)return null;
 return nightLamps.find(a=>r.tick>=a.begin&&r.tick<=a.end&&!(r.sent&1<<a.i))||null;
}
function nightLamp(a,t){
 const u=t/120*.931+a.i*1.387;
 return {x:a.x+Math.sin(u)*3.643,y:a.y+1.854*Math.sin(u*1.416),z:a.z+Math.cos(u)*3.643};
}
const nightLit=(a,t)=>Math.cos((t-a.begin-142)*TAU/219)>.033;
function nightReady(r,a){
 if(!r.held&&!r.shot)return nightLit(a,r.tick);
 const b=r.shot||r.aim;
 return b.perfect||nightLit(a,r.tick+Math.ceil((b.span-b.tip)*120));
}
const nightString=()=>({bow:0,aim:null,held:false,white:false});
const nightBow=()=>({...nightString(),sent:0,whitePost:0,stamp:-1,shot:null,kick:0,last:-1,flash:0});
function nightArrow(r,a,bow){
 // The long crossings need a half draw to reach. A tap still sends
 // an ordinary shot. Only the actual white interval earns a seal.
 const b=solarShot(Math.max(.512,bow),IN.cam,IN.pitch,-1,t=>nightLamp(a,r.tick+t*120));
 b.id=1;
 return b;
}
function nightPost(r){
 const a=nightAim(r),down=!!IN.sunbow,tap=!!IN.sunTap;
 IN.sunTap=0;
 if(r.flash>0)r.flash--;
 if(r.kick>0)r.kick=Math.max(0,r.kick-STEP);
 const b=r.shot;
 if(b){
    if(b.tip<b.span){
       solarFly(b,STEP);
       if(b.tip===b.span){
          const lamp=nightLamps[r.stamp],t=r.tick;
          const hit=!b.blocked&&(b.perfect||nightLit(lamp,t))&&distanceTo(solarArc(b,b.tip),nightLamp(lamp,t))<1.473;
          let pin=false;
          if(hit){
             const book=supperBook();
             pin=book.post!==15&&(book.post|1<<lamp.i)===15;
             r.sent|=1<<lamp.i;book.post|=1<<lamp.i;
             if(b.perfect){r.whitePost|=1<<lamp.i;book.white|=1<<lamp.i;}
          }
          r.last=lamp.i;r.flash=hit?162:93;
          onHigh(hit?'reply':'shade-post',lamp,r);
          if(pin)onHigh('pin',lamp,r);
       }
    }else if((b.age+=STEP)-b.span>.212){r.shot=null;r.stamp=-1;}
    return;
 }
 if(!a){
    if(r.held)Object.assign(r,nightString());
    return;
 }
 if(down||tap){
    r.held=true;r.bow=Math.min(3,r.bow+STEP);
    if(solarWhite(r.bow)&&!r.white)onRoad('white',r);
    r.white=solarWhite(r.bow);
    r.aim=nightArrow(r,a,r.bow);
 }
 if(r.held&&!down){
    r.stamp=a.i;r.shot=nightArrow(r,a,r.bow);r.kick=.276;
    Object.assign(r,nightString());
    onRoad('fire',r.shot);
 }
}
