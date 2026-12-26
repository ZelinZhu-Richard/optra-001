/* Standard Gamepad layout. The input reducer has no browser or world state.
   Keep face buttons aligned with A/B/X/Y by physical position. */
const PAD={a:1,b:2,x:4,y:8,lb:16,rb:32,lt:64,rt:128,view:256,menu:512,
 ls:1024,rs:2048,up:4096,down:8192,left:16384,right:32768};
function padVector(x,y,zone){
 if(!Number.isFinite(x)||!Number.isFinite(y))return {x:0,y:0};
 const r=Math.hypot(x,y);
 if(r<=zone)return {x:0,y:0};
 const k=Math.min(1,(r-zone)/(1-zone))/r;
 return {x:x*k,y:y*k};
}
function freshPad(){
 return {held:0,tap:0,lift:0,x:0,y:0,sx:0,sy:0,rx:0,ry:0,dir:'',repeat:0,nav:'',used:false,run:false};
}
function padFrame(last,pad,now){
 if(!pad||!pad.connected||pad.mapping!=='standard'||!pad.buttons||!pad.axes)return null;
 const left=padVector(pad.axes[0],-pad.axes[1],.18);
 const right=padVector(pad.axes[2],pad.axes[3],.19);
 let held=0;
 for(let i=0;i<16;i++){
   const b=pad.buttons[i];
   if(b&&(b.pressed||b.value>=.55))held|=1<<i;
 }
 const tap=held&~last.held,lift=last.held&~held;
 const ax=+!!(held&PAD.right)-!!(held&PAD.left),ay=+!!(held&PAD.up)-!!(held&PAD.down);
 const x=ax||ay?ax:left.x,y=ax||ay?ay:left.y;
 const dir=Math.max(Math.abs(x),Math.abs(y))<.48?'':Math.abs(x)>Math.abs(y)?x>0?'right':'left':y>0?'up':'down';
 const nav=dir&&(dir!==last.dir||now>=last.repeat)?dir:'';
 const repeat=nav?now+(dir===last.dir?142:388):last.repeat;
 return {held,tap,lift,x,y,sx:left.x,sy:left.y,rx:right.x,ry:right.y,dir,nav,repeat,
   used:!!(tap||dir||Math.abs(right.x)>.54||Math.abs(right.y)>.54),
   run:!!(held&PAD.rt)};
}
function padAim(value){
 return value*(.54+.46*Math.abs(value));
}
/* Prefer the closest item whose centre falls in the current row/column.
   When buttons differ in size (full width followed by two columns), use
   overlapping spans instead of their absolute centre distance. */
function padTarget(rects,index,dir){
 if(!rects.length)return -1;
 const src=rects[index];if(!src)return 0;
 const horizontal=dir==='left'||dir==='right',sign=dir==='up'||dir==='left'?-1:1;
 const project=r=>horizontal?[r.x+r.width*.5,r.y+r.height*.5,r.height*.5]:
                           [r.y+r.height*.5,r.x+r.width*.5,r.width*.5];
 const [a,b,span]=project(src);
 let best=Infinity,choice=index;
 for(let i=0;i<rects.length;i++){
    if(i===index)continue;
    const [along,across,half]=project(rects[i]),d=(along-a)*sign;
    if(d<=3)continue;
    const offset=Math.abs(across-b),gap=Math.max(0,offset-span-half);
    if(horizontal&&gap>2)continue;
    const score=d+offset*.42+gap*3;
    if(score<best){best=score;choice=i;}
 }
 return choice;
}
const PAD_WORDS={'W A S D':'Left stick','WASD':'Left stick','W A D':'Left stick','A D':'Steer',
 'A and D':'Left and right','W and S':'Up and down',W:'Up',S:'Down',E:'Y',F:'X',Q:'B',G:'LS',Z:'B',J:'LB',R:'LB',X:'RB',
 Shift:'RT',Space:'A',M:'View',V:'RS',mouse:'right stick'};
function padPrompt(s){
 if(PAD_WORDS[s])return PAD_WORDS[s];
 if(s==='Let go of the keys to ride the wind')return 'Release the stick to ride the wind';
 if(s.startsWith('Click a mirror   '))return 'Walk to a mirror and press Y';
 return s.replace('Click a mirror or walk over with WASD and turn it with E.','Walk to a mirror with the left stick. Turn it with Y.').replace('Click a mirror or walk to it','Walk to a mirror').replace('mouse or arrows','right stick')
  .replace(/\b(?:W A S D|WASD|W A D|A D|A and D|W and S|W|S|E|F|Q|J|R|X|Z|Shift|Space|M|V|mouse)\b/g,w=>PAD_WORDS[w]);
}
const PAD_LIST=[
 ['Left stick','move, sail or climb'],['Right stick','turn the camera'],['A','jump, then open or fold the letter'],
 ['X','strike a match, throw'],['Y','pick up, deliver or launch the skiff'],['B','let go, put out fire, roll in flight or ring Bellstep'],
 ['B · A','after the Typesetter, ring on foot and jump on gold'],['RT','sprint, dive or reel in · release on green to swoop off land'],['RB','catch a kite · A releases into a glide'],['LB','earned gift · Tailwind or Quillcut'],
 ['X · RT + X','Waxwing during a rescue · throw outside a rescue'],['LT','wind sight'],['Press LS','look toward the marker'],['RT + LS','place a facing page · put both away on the map'],['View','map, flights and trials'],['Menu','pause or resume'],['Press RS','photo mode · LT in a gliding photo opens the Wind Table'],['RT + RS','hold to rewind after the hidden page of Dear Yesterday'],
 ['Menus','D-pad to move, A to choose, B to return. LB / RB turn pages. Right stick scrolls.']
];
const PAD_COMBAT=[['Left stick','Move and circle'],['A','Roll through a hit'],['X','Hold for a combo'],['Y','Heavy cut'],['LB','Gust at full blue bar'],['B','Use a patch']];
