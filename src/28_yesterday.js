/* Dear Yesterday. Distances are in metres on the open book. A datum
   names the sheet, then a right and forward offset on that sheet.
   Switches, stamps, collisions and illustration all use these datums. */
const YDAY_HZ=120,YDAY_END=30*YDAY_HZ,YDAY_MAX=2;
const yesterdaySite={x:24,z:187};
const yesterdayPoint={id:'yesterday',type:'clock',title:'Dear Yesterday',icon:'◷',
   ...yesterdaySite,y:groundAt(yesterdaySite.x,yesterdaySite.z),hint:'Turn the clock east of the beach flags.'};
const yesterdayBay={x:72,y:36,z:251};
function clockSpread(id,title,chapter,line,instruction,tips,build){
 const parts=[],notes=[],wires=[];
 const page={id,title,chapter,line,instruction,tips,parts,notes,wires};
 const deck=(x,z,w,d,h=0,kind='deck',spec={})=>{
    const i=parts.length;
    parts.push({i,kind,x,z,w,d,h,mask:0,seconds:1,latched:false,angle:0,...spec});return i;
 };
 const at=(i,u=0,v=0)=>({i,u,v});
 const start=(i,u=0,v=0)=>page.start=at(i,u,v);
 const end=(i,u=0,v=0)=>page.end=at(i,u,v);
 const stamp=(i,u=0,v=0)=>page.stamp=at(i,u,v);
 const key=(i,u,v,kind='foot',mask=0)=>{
    const bit=1<<notes.length;
    notes.push({...at(i,u,v),kind,mask,bit});return bit;
 };
 const lift=(x,z,w,d,h,height,mask,seconds=1.46,latched=false)=>
   deck(x,z,w,d,h,'lift',{height,mask,seconds,latched});
 const ferry=(x,z,w,d,h,dx,dz,mask,seconds=2.5,latched=false)=>
   deck(x,z,w,d,h,'ferry',{dx,dz,mask,seconds,latched});
 const bridge=(x,z,w,span,h,mask,seconds=1.14,latched=false,angle=Math.PI)=>
   deck(x,z,w,span,h,'bridge',{mask,seconds,latched,angle,count:2*Math.max(2,Math.round(span/3.58))});
 const hand=(x,z,r,w,d,h,startAngle,delta,mask,seconds=2.21,latched=false)=>
   deck(x,z,w,d,h,'hand',{r,angle:startAngle,delta,mask,seconds,latched});
 build({deck,start,end,stamp,key,lift,ferry,bridge,hand});
 for(const p of parts)if(p.mask)for(const n of notes)if(p.mask&n.bit)wires.push([n,p]);
 page.token=(1<<id);page.complete=(1<<notes.length)-1;
 return page;
}
const yesterdayPages=[
 clockSpread(0,'A second hand','The letter I kept',
  'I put a clock in your pocket. You used it to stop recess ending.',
  'Stand on the blue key. Make a copy of that walk.',
  ['The copy will do what you did, then wait.','Stay on the key when you make the copy.','Cross while your copy keeps the key down.'],
  ({deck,start,end,stamp,key,bridge})=>{
     const beach=deck(0,10,18.6,7.2),hall=deck(0,-10,12,7.2);
     start(beach);stamp(beach,6.68);end(hall);
     bridge(0,6.47,5.36,12.94,0,key(beach,-6.62,0),1.09);
  }),
 clockSpread(1,'In duplicate','A pair of postmarks',
  'The first time you went to sea, you wrote every letter twice.',
  'One copy can make a path for the next.',
  ['Hold the left key, then copy your walk.','Take the right bridge and copy a second walk on the far key.','Follow the gold edge up the left bridge.'],
  ({deck,start,end,stamp,key,bridge})=>{
     const home=deck(0,11,22.6,6.6),station=deck(7,-4.46,8.84,6.72);
     start(home);end(deck(-4.05,-11,9.8,6.61));stamp(station,3.22,-.78);
     const a=key(home,-8.43,0),b=key(station,0,0);
     bridge(7,7.77,4.12,8.94,0,a);
     bridge(-4.05,7.77,4.16,15.59,0,a|b,1.38);
  }),
 clockSpread(2,'Postage due','A floor above',
  'You sent one to the gulls, just in case the postman lost his way.',
  'Raise your earlier self to the high bell.',
  ['First walk onto the low lift at the left.','Make a copy on the lift, then stand on the key at the right.','Wait for the bell at the top. The bridge will stay open.'],
  ({deck,start,end,stamp,key,lift,bridge})=>{
     const base=deck(0,11,22.8,6.44);start(base);
     const a=key(base,8.32,0);
     const elevator=lift(-7.61,4.94,5.38,5.88,0,5.71,a,1.78);
     const b=key(elevator,0,0,'high');
     bridge(.84,7.87,4.24,15.74,0,b,1.19,true);
     const loft=deck(.84,-11,15.9,6.46);stamp(loft,-5.89);end(loft,1.69);
  }),
 clockSpread(3,'Northbound','Across the channel',
  'Your father and I used to wave from opposite shores.',
  'Send your copy to the ferry bell. Ride north.',
  ['Jump across the stepped path on your left.','Make a copy on the blue key. The ferry starts at the right.','Board before your copy reaches the bell. Jump to the post office.'],
  ({deck,start,end,stamp,key,ferry})=>{
     const pier=deck(0,11.18,22.2,6.53);start(pier);stamp(deck(-8.1,3.7,5.8,4.17,.3),-1.43,.33);
     const jetty=deck(-8.1,-3.96,5.81,5.12,.45);
     const a=key(jetty,0,0);
     ferry(6.5,5.04,5.83,6.02,0,0,-10.4,a,2.61);
     end(deck(4.61,-12.13,11.76,5.37,.41),-.27);
  }),
 clockSpread(4,'The clockmaker','The hand that points home',
  'Sometimes I stayed until the hands went all the way around.',
  'Ride the minute hand. Send a copy ahead to turn it.',
  ['Find the key on the little roof at the right.','Give yourself time to step onto the hand at the left.','Stay on the moving hand until it points north.'],
  ({deck,start,end,stamp,key,hand})=>{
     const base=deck(0,11.66,22,5.66);start(base);
     const side=deck(8.04,5.97,4.97,5.84,.12);
     stamp(deck(8.04,-.94,4.97,4.43,.42));
     const keyhouse=deck(8.04,-7.8,5.12,5.02,.71);
     const a=key(keyhouse,0,0);
     hand(-5.91,0,6.04,5.71,5.94,0,0,-Math.PI,a,3.12);
     end(deck(-4.88,-12,10.61,5.19,.25));
  }),
 clockSpread(5,'A return address','The high and low bells',
  'I heard you call my name before the boat was in sight.',
  'Strike both bells and ride the middle lift.',
  ['Make one copy on the lift at the left.','Make a second on the right key. Your first copy must reach the lift before it rises.','The two bells raise the middle lift. Cross the high span.'],
  ({deck,start,end,stamp,key,lift,bridge})=>{
     const home=deck(0,11.41,23.31,6.16);start(home);
     const a=key(home,9.01,0);
     const bass=lift(-8.71,5.45,5.62,5.99,0,4.39,a,2.07);
     const b=key(bass,0,0,'high');
     const treble=lift(.23,5.44,5.66,6.04,0,6.65,a|b,2.18);
     const c=key(treble,0,0,'high');
     bridge(.23,2.53,4.2,10.65,6.65,c,1.24,true);
     const sky=deck(.23,-11.17,16.64,6.34,6.65);end(sky,-2.07);stamp(sky,6.26);
  }),
 clockSpread(6,'Low tide','Where the bells meet',
  'The day the sea went quiet, I wrote one more letter.',
  'Hold the near and far keys together.',
  ['The right key opens a path at the left.','Follow it with a second copy. Jump the gap and hold the far key.','Board the little ferry before the second copy arrives.'],
  ({deck,start,end,stamp,key,bridge,ferry})=>{
     const home=deck(0,11.36,22.74,6.03);start(home);
     const a=key(home,8.52,0);
     bridge(-7.48,8.43,4.48,9.84,0,a);
     const ledge=deck(-7.48,-3.26,5.68,4.0);stamp(ledge,-1.57,-.33);
     const dock=deck(-7.48,-10.61,5.68,5.6,.34);
     const b=key(dock,0,0);
     ferry(3.9,5.55,5.22,5.75,0,2.05,-11.21,a|b,2.73);
     end(deck(6.36,-12.19,10.58,5.33,.32));
  }),
 clockSpread(7,'Dear Tomorrow','The undelivered letter',
  'I never found an address for the person you would be.',
  'Bring the two hands of the clock together.',
  ['Climb the short path at the right and record a walk to the key.','Your second copy needs to ride the brass hand to the far key.','Wait on the middle lift. The keys will raise it to the last span.'],
  ({deck,start,end,stamp,key,bridge,lift,hand})=>{
     const home=deck(0,11.61,24.64,6.03);start(home);
     stamp(deck(9.12,4.96,5.28,4.86,.33),1.12,0);
     const tower=deck(9.12,-1.73,5.68,4.82,.54);const a=key(tower,0,0);
     hand(-8.07,0,5.97,5.33,5.5,0,0,-Math.PI,a,3.2);
     const dock=deck(-8.07,-12,6.41,5.72,.17);const b=key(dock,0,0);
     const step=lift(.981,5.99,4.94,5.45,0,5.73,a|b,1.87);
     const c=key(step,0,0,'high');
     bridge(.981,3.31,3.78,11.37,5.73,c,1.07,true);
     end(deck(2.89,-11.25,9.22,6.42,5.73));
  }),
 clockSpread(8,'Inside the envelope','A place for a name',
  'You found one for me. Put the clock away now. We have time.',
  'One last crossing, together.',
  ['Leave one copy on each side of the spine.','The two keys open the road between them.','Walk the centre fold to read the last line.'],
  ({deck,start,end,stamp,key,bridge})=>{
     const home=deck(0,11,21.94,7.1);start(home);
     const a=key(home,-8.09,0),b=key(home,8.09,0);
     bridge(0,7.54,5.11,15.18,0,a|b,2.24);
     const place=deck(0,-11,15.11,6.9);end(place);stamp(place,5.6,-.22);
  })
];
const yesterdayAt=(q,p)=>q.floors[p.i];
