import {readFileSync} from 'node:fs';
import {duelKit} from './duel-riglib.mjs';
import {boot} from './core.mjs';

const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const source=[
   read('74_edge').match(/function edgeFlex\([\s\S]*?\n\}/)[0],
   read('73_guardians'),read('74_storm_ink'),
   read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],
   `const STEP=1/120,trip={},CAM={want:6.6},P={},featherGear={blade:makeQuill(TK.root)};
    const passage=0,airborneShoal=null,islandCompany=null,STAT={},LAMP={x:0,y:118,z:-45};
    const onSilkLine=()=>false,pickupTarget=()=>null,lookToward=()=>{};
    const heard=[],hillVoices=fn=>fn(),hillQuiet=()=>heard.push(['quiet']),setLoop=()=>{};
    const tuneLine=()=>[7,3,2,4],paperVoice=(...v)=>heard.push(['voice',...v]);
    const noise=(...v)=>heard.push(['noise',...v]),tone=(...v)=>heard.push(['tone',...v]);
    let clock=0;
    const elapse=s=>clock+=s;
    let groundAt,hillStride;
    function useHill(f){groundAt=f;}
    const stage=()=>stairStage,feet=()=>hillStride;
    const starBlocked=()=>!!trip.stair,northName=()=>northSide()<0?'Lune':'Marble';
    const say=()=>{},touchHints=()=>false,key=k=>k;
    for(const id of ['kite','seal','wyrm'])journal.duels[id]={wins:1};
    journal.wick={fall:{side:1},north:{lit:63,rides:1}};`,
   read('52_powers').match(/const islandFlight=.+/)[0],
   read('52_star_flight'),read('52_north'),read('52_stair'),read('52_stair_path'),read('52_stair_post'),
   read('73_bath_light').match(/const pearlPaint=.+/)[0],
   read('73_bath_render').split('function saltPaint')[0],
   read('27_waterway').split('function marbleHead')[0],
   read('75_turn_fish').split('function marbleLive')[0],read('73_first_reply'),
   read('68_watch'),read('68_watch_reply'),read('74_watch_reply'),
   read('71_star_flight').match(/function starBar\([\s\S]*?\n\}/)[0],read('71_stair'),
   read('74_stair_tail'),read('74_stair_rescue'),read('74_north_dragon'),read('74_stair'),read('74_stair_dragon'),read('74_stair_lens'),
   read('74_stair_lights'),read('74_stair_runner'),read('74_stair_shell'),read('81_stair')
 ].join('\n');
export const kit=duelKit(source,['P','CAM','trip','useHill','stage','feet','featherGear','stairPlay',
   'stairLens','stairCrown','stairHorizon','stairSkull','stairTakeOff','stairHint','stairGrow','stairStride',
   'summitReturn','summitLast','summitPromise','summitClapper','summitLens','LAMP','stairChime',
   'stairScore','stairSound','heard','onStair','elapse']);
export const island=boot('2026-12-29');
export const V=(...a)=>new kit.THREE.Vector3(...a);
export function climb(k,style,aspect,each,step=6){
 const {P,CAM,camera}=k,w=island;
 k.useHill(w.groundAt);
 camera.aspect=aspect;
 Object.assign(P,{...w.stairTail,y:w.groundAt(w.stairTail.x,w.stairTail.z),yaw:.11});
 Object.assign(CAM,{yaw:0,pitch:-.19,dist:6.8,fov:58,tx:P.x,ty:P.y+1.41,tz:P.z});
 camera.position.set(P.x,P.y+2.89,P.z+6.3);camera.lookAt(CAM.tx,CAM.ty,CAM.tz);
 const q=k.trip.stair=w.stairNew(P);
 k.stairTakeOff(q);
 const relay=style==='win'||style==='late';
 while(q.s<w.stairHead&&q.tick<16200){
    const g=w.stairCrack(q);
    const x=relay&&g?Math.max(-1,Math.min(1,g.gap*1.17)):style==='left'?-1:style==='right'?1:0;
    const jump=relay&&w.stairSpringAt(q,g)&&g.left<(style==='late'?3.77:6.43);
    w.stairAdvance(q,x,1,!!jump,w.stairWindow(q,g)===2);
    if(q.tick%step)continue;
    Object.assign(P,w.stairSpot(q));
    k.stairLens(q);camera.updateMatrixWorld(true);
    each(k,q);
 }
 return q;
}
