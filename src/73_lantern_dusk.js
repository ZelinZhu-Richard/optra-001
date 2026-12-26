/* Catch blue hour inside the moth's shadow. Keep the island clock
   and the day's actual wind, tide and rain running under the chase. */
function burningBanks(){
 const d=caravan.duty;
 if(!d)return journal.line.lights||0;
 return (1<<(d.stage+(d.hits>=lineNeed(d)?1:0)))-1;
}
let blueHour=0;
function lanternHour(f,dt){
 const d=caravan.duty;
 if(d){
    const a=ss(.6,3.13,d.tick*STEP);
    blueHour=a*(d.phase==='finish'?ss(0,2.36,d.cue*STEP):1);
 }else if(mode==='play'&&dt>0)blueHour=Math.max(0,blueHour-dt*.62);
 else if(mode!=='pause'&&mode!=='photo')blueHour=0;
 return lerp(f,.962,blueHour);
}
function lanternLight(){
 const d=caravan.duty;
 if(!d)return;
 const f=blueHour,flash=ss(2,62,d.flash)*(CALM?.11:.41);
 const sky=U.uSky0.value;
 sky.lerp(tmpA.setHex(0xff8764),f*.39+flash*.52);
 U.uSky1.value.lerp(tmpA.setHex(0x574d9a),f*.444);
 U.uSky2.value.lerp(tmpA.setHex(0x131040),f*.55);
 hemi.color.lerp(tmpA.setHex(0x99e7ff),f*.435);
 hemi.groundColor.lerp(tmpA.setHex(0xf68069),f*.407);
 hemi.intensity*=1+f*.15+flash;
 sun.color.lerp(tmpA.setHex(0xffb970),f*.581);
 sun.intensity+=.954*f+flash*1.38;
 scene.fog.color.lerp(tmpA.setHex(0x8d70ae),f*.447);
}
