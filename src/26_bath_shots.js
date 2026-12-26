/* Four small films, filmed from inside the play space. No pre-rendered
   frames are needed. The courier's last stroke remains in every take. */
const lowerFilms={
 dawn:[
    {span:3.76,from:[-12,-26,121],to:[-9,-19,129],start:[-2,-9,145],end:[-5,-14,146],
     fov:53,zoom:57,roll:.124,line:'Every letter leaves a mark on the sheet beneath it.'},
    {span:3.48,from:[-2.787,-9.14,182.5],to:[-2.36,-7.75,187.44],start:[-6,-8.63,186],end:[-6,-9,186],
     fov:44,zoom:61,roll:-.161,line:'And every town leaves another town.'},
    {span:4.67,from:[-16.1,-6.772,193.7],to:[-3.94,-4.63,197.496],start:[-6,-14,163],end:[-3.97,-7.64,181],
     fov:62,zoom:60,label:'The Underprint',line:'Flyleaf · The far side of the page'}
 ],
 press:[
    {span:2.96,from:[-16,-106,-34],to:[-11,-103,-27],start:[3,-101,-42],end:[5,-101,-42],
     fov:47,zoom:42,line:'He used to set the names on our letters.'},
    {span:3.27,from:[13,-91,-26],to:[9,-90,-15],start:[4,-95,-42],end:[4,-98,-42],
     fov:55,zoom:63,roll:.168,line:'Now six pieces of brass hold him fast.'},
    {span:2.65,from:[-.5,-96,-16],to:[6.4,-91,-14],start:[4,-97,-43],end:[4,-96,-37],
     fov:66,label:'The Typesetter',line:'Cut the locks with your winch'}
 ],
 unbound:[
    {span:3.75,from:[-20,-93,-58],to:[-25,-100,-38],start:[1,-100,-43],end:[3,-105,-42],
     fov:61,zoom:68,roll:-.14,line:'For the first time in years, the press was quiet.'},
    {span:4.21,from:[-38,-72,-68],to:[-37,-77,-59],start:[0,-90,-45],end:[0,-97,-45],
     fov:68,zoom:61,line:'Through the ink, a second lighthouse came into view.'},
    {span:3.817,from:[18,-109,-32],to:[7,-115,-22],start:[0,-113,-45],end:[0,-115,-45],
     fov:53,zoom:44,line:'Its lamp was waiting for six names.'}
 ],
 reply:[
    {span:4.492,from:[-14,-111,-51],to:[-10,-117,-59],start:[0,-115,-45],fov:56,zoom:42,
     line:'The last address had never been written in ink.'},
    {span:4.25,from:[-8,-103,-63],to:[15,-92,-49],start:[0,-129,-46],end:[0,-126,-46],fov:71,
     line:'It was pressed into the paper by the soles of your shoes.'},
    {span:4.57,from:[24,-98,-43],to:[14,-102,-23],start:[0,-95,-45],end:[0,-111,-45],roll:.186,fov:62,zoom:74,
     line:'To the courier who always took the long way home.'},
    {span:5.01,from:[61,-86,-32],to:[62,-79,-51],start:[0,-103,-45],end:[0,-104,-45],fov:64,zoom:59,fit:.598,
     label:'Dear Tuck',line:'We kept a light for you, too.'}
 ]
};
function sceneBelow(name,t,calm=false){
 const list=lowerFilms[name];
 let o=0;
 for(const [i,take] of list.entries()){
    if(t<o+take.span){
       const age=t-o;
       return {take,index:i,age,shade:1-ss(0,i===0?.71:.248,age)*ss(take.span,take.span-(i===list.length-1?.54:.126),age),
          show:ss(.055,.443,age)*ss(take.span,take.span-.35,age),calm};
    }
    o+=take.span;
 }
 return null;
}
