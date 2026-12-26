/* The Typesetter's gift. An impulse crosses the paper and folds back.
   The visible gold rim and the actual jump sample the same triangle.
   Only the origin and clock travel with a save. */
const bellSide=49,bellPitch=.64,bellCentre=bellSide>>1,bellN=bellSide*bellSide;
const bellSpeed=23,bellReturn=144,bellLate=26,bellEarly=19,bellWait=440,bellPrice=9;
const bellEdges=[];
for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){
 const n=x*x+z*z;
 if(n!==1&&n!==2&&n!==5)continue;
 const a=Math.sign(x),b=Math.sign(z);
 const mid=n===5?(Math.abs(x)===2?a:b*bellSide):0;
 bellEdges.push({x,z,off:z*bellSide+x,base:n*bellPitch*bellPitch,mid});
}
const bellSite=(x,y,z)=>({x,y,z});
function surveyBell(x,y,z){
 const bed=Math.max(groundAt(x,z),waterAt(x,z));
 // If the first note is on a pier, roof or step, follow the wood below
 // the strike plane until it drops away. Low notes pass under bridges.
 if(y<=bed+.235)return bed;
 const top=y+.97,drop=Math.min(5.4,top-bed);
 const t=rayHit(x,top,z,0,-1,0,drop);
 return t>=drop?bed:top-t;
}
function soundLand(origin,sample=surveyBell){
 const height=new Float32Array(bellN),distance=new Float32Array(bellN);
 for(let j=0,i=0;j<bellSide;j++)for(let k=0;k<bellSide;k++,i++){
    const x=origin.x+(k-bellCentre)*bellPitch,z=origin.z+(j-bellCentre)*bellPitch;
    height[i]=sample(x,origin.y,z);
 }
 const first=bellCentre*(bellSide+1);
 height[first]=origin.y;
 distance.fill(Infinity);distance[first]=0;
 const closed=new Uint8Array(bellN),heap=nearestQueue();
 heap.put(first,0);
 while(heap.length){
    const i=heap.take();
    if(closed[i])continue;
    closed[i]=1;
    const x=i%bellSide,z=(i/bellSide)|0;
    for(const e of bellEdges){
       if(x+e.x<0||x+e.x>=bellSide||z+e.z<0||z+e.z>=bellSide)continue;
       const j=i+e.off;
       if(closed[j])continue;
       let cost;
       if(e.mid){
          // A long edge crosses the shared side between two cells. Include
          // that midpoint so short ledges cannot be skipped by a diagonal.
          const h=(height[i+e.mid]+height[j-e.mid])*.5;
          cost=Math.sqrt(e.base*.25+(height[i]-h)**2)+Math.sqrt(e.base*.25+(height[j]-h)**2);
       }else cost=Math.sqrt(e.base+(height[i]-height[j])**2);
       const d=distance[i]+cost;
       if(d>=distance[j])continue;
       distance[j]=d;heap.put(j,d);
    }
 }
 return {height,distance};
}
function echoTravel(field,x,z){
 const u=x/bellPitch+bellCentre,v=z/bellPitch+bellCentre;
 if(u<0||v<0||u>=bellSide-1||v>=bellSide-1)return Infinity;
 const a=u|0,b=v|0,s=u-a,t=v-b,i=a+b*bellSide,h=field.distance;
 return t+s<1?h[i]*(1-s-t)+h[i+1]*s+h[i+bellSide]*t:
    h[i+1+bellSide]*(s+t-1)+h[i+1]*(1-t)+h[i+bellSide]*(1-s);
}
const knowsBell=()=>canUseGifts()&&!!journal.deep?.q.clear&&!passage&&!airborneShoal&&!isHeronZone();
const bellFooting=()=>!caravan.rider&&!caravan.call&&knowsBell()&&P.state==='ground'&&!P.on&&!P.carry&&!P.fade&&!P.burning&&
 P.match<=0&&P.stun<=0&&P.tumble<=0&&!trip.cut&&!isSailing()&&!onSilkLine();
const canRingBell=()=>bellFooting()&&!P.tired&&P.stam>=bellPrice+2;
function bellPhase(b=trip.chord){
 if(!b||b.spent||!b.field||b.tick>bellReturn+bellLate)return -Infinity;
 const d=echoTravel(b.field,P.x-b.x,P.z-b.z);
 return d>bellSpeed*bellReturn/240?-Infinity:bellReturn-b.tick-d*120/bellSpeed;
}
const bellInTune=phase=>phase<=bellEarly&&phase>=-bellLate;
function readChord(b){
 if(!b||!validOutpost([b.x,b.y,b.z])||!Number.isInteger(b.tick)||b.tick<0||b.tick>=bellWait||
    typeof b.spent!=='boolean')return null;
 const hit=b.spent&&Number.isInteger(b.hit)&&b.hit>=1&&b.hit<=Math.min(b.tick,bellReturn+bellLate)?b.hit:0;
 return {...bellSite(b.x,b.y,b.z),tick:b.tick,spent:b.spent,hit};
}
function bellHands(){
 const b=trip.chord;
 if(b){
    if(++b.tick>=bellWait){trip.chord=null;return;}
    if(b.tick>bellReturn+bellLate)b.field=null;
    if(!b.cue&&bellInTune(bellPhase(b))&&bellFooting()){
       b.cue=true;onGift('chime');
    }
    return;
 }
 if(!IN.drop||IN.grab||IN.use||IN.jump||!canRingBell())return;
 IN.drop=0;
 const origin=bellSite(P.x,P.y,P.z);
 trip.chord={...origin,tick:0,spent:false,field:soundLand(origin)};
 onGift('bell');
}
function bellSpring(){
 const b=trip.chord;
 if(!b||!canRingBell())return 7.1;
 const phase=bellPhase(b);
 if(phase< -bellLate)return 7.1;
 b.spent=true;b.hit=b.tick;
 const timed=bellInTune(phase);
 spend(timed?bellPrice:bellPrice*.5);
 onGift(timed?'resound':'hop');
 return timed?19.32:10.56;
}
