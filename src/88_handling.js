/* The camera is the movement reference. Following ground velocity here would
   feed the wind and collisions back into steering every frame, so a player
   holding forward could turn in circles without moving the camera. Only
   deliberate lateral input gently turns the shoulder camera. */
function shoulderTurn(right,forward,speed,dt){
 if(Math.abs(right)<=.17||forward<-.12||speed<=1.5)return 0;
 const lateral=(Math.abs(right)-.17)/.83;
 const lean=Math.abs(Math.atan2(right,Math.max(forward,.08)));
 return -Math.sign(right)*Math.min(1.12,lean*.81)*Math.min(1,lateral*1.65)*dt;
}
