/* Palimpsest asks for a light on the north road. Keep the unbroken
   view from the spark to the constellation. Only a completed climb
   brings the dragon back to see it. */
function summitReturn(book){
 const a=book.wick?.stair;
 return a?.runs?a:null;
}
const summitLast=14.29;
const summitFireAt=i=>9.257+i*.242;
function summitPromise(calm){
 if(calm)return [[8.935,11.37,'The dragon lowers an antler to the lamp.'],[11.42,14.252,'“You left one on for me.”']];
 return [[8.947,10.978,'“That one’s yours.”'],[11.188,14.252,'“You left one on for me.”']];
}
function summitApproach(t,aspect,d){
 const narrow=ss(1.42,.34,aspect);
 const close=ss(7.561,10.255,t),breath=ss(9.21,10.457,t)*ss(11.786,10.566,t);
 const bow=ss(10.047,11.228,t)*ss(13.826,11.551,t);
 const warm=ss(10.61,11.654,t),hold=ss(11.47,13.457,t);
 const size=(3.76-1.073*narrow)*ss(7.176,9.54,t);
 const x=d*((17.72-7.54*narrow)+(51.44-28*narrow)*(1-close)+.651*Math.cos(t*1.923)-.291*bow-2.85*hold);
 const y=15.829+11.121*(1-close)+.621*Math.sin(1.967*t)-2.716*bow+hold*.955;
 const z=-3.115-36.138*(1-close)+4.814*bow+4.015*hold;
 const yaw=d*(2.281-.689*(1-close)+.604*hold-.133*bow);
 const pitch=-.176-.162*bow+.232*hold;
 const bank=d*(.235-.205*close+.192*bow+.116*Math.cos(t*1.155));
 return {x,y,z,yaw,pitch,bank,size,breath,close,bow,warm,narrow};
}
