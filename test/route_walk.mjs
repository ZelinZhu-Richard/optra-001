import {Bot,light} from './bot.mjs';
export function walk(day){const b=new Bot(day),W=b.W,P=b.P;
  b.go(7,172);b.say('matchbook '+P.matches);
  b.path(W.LOWPATH.slice(1));b.say('bridge W');
  const A=W.LOWPATH.at(-1),B=W.MIDPATH[0],L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L;
  b.rest();b.go(A[0]+ux*1,A[1]+uz*1,{tol:.6});
  // sprint and jump at the end of the deck
  b.face(B[0]+ux*8,B[1]+uz*8);b.IN.y=1;b.IN.sprint=true;let jumped=false;for(let i=0;i<600;i++){b.tick(1);const s=(P.x-A[0])*ux+(P.z-A[1])*uz;if(!jumped&&s>6.0){b.jump();jumped=true;b.sx=[P.x,P.z];}if(jumped&&P.state==='ground')break;}
  b.IN.sprint=false;b.IN.y=0;b.say('jumped gutter '+Math.hypot(P.x-b.sx[0],P.z-b.sx[1]).toFixed(1)+'m');
  if(!b.path(W.MIDPATH.slice(1)))return b;b.say('NE foot');
  const H=W.HIGHPATH;if(!b.path(H.slice(0,10)))return b;b.say('ramp');
  // gate
  {const q=W.pol(332,92.6);b.go(q[0],q[1],{tol:.8});}b.say('gate');b.face(W.GATE.x,W.GATE.z);
  // stay back, throw a match
  const t0=b.S.t;while(b.S.t-t0<200){ if(P.match<=0&&P.matches>0&&!W.PLANTS.some(p=>p.kind==='thicket'&&Math.hypot(p.x-W.GATE.x,p.z-W.GATE.z)<4&&(p.burning||p.gone))){b.face(W.GATE.x,W.GATE.z);b.use();} if(P.match>0){b.face(W.GATE.x,W.GATE.z);b.IN.pitch=-.05;b.use();} b.tick(60); if(W.PLANTS.filter(p=>p.kind==='thicket'&&Math.hypot(p.x-W.GATE.x,p.z-W.GATE.z)<4).every(p=>p.gone))break; }
  b.say('gate open? '+W.PLANTS.filter(p=>p.kind==='thicket'&&Math.hypot(p.x-W.GATE.x,p.z-W.GATE.z)<4).map(p=>p.gone));b.idle(3);
  if(!b.path(H.slice(11,17)))return b;b.go(H[17][0]-1,H[17][1]);b.say('flue ledge E');b.rest();
  // plank to plank
  b.face(-30,-94.7);b.IN.y=1;b.IN.sprint=true;jumped=false;for(let i=0;i<900;i++){b.tick(1);if(!jumped&&P.x<-1.0&&P.state==='ground'){b.jump();jumped=true;b.sx=[P.x,P.z];}if(jumped&&P.state==='ground')break;}
  b.IN.sprint=false;b.IN.y=0;b.say('jumped flue '+Math.hypot(P.x-b.sx[0],P.z-b.sx[1]).toFixed(1)+'m');
  if(P.y<58)return b;if(!b.path(H.slice(18)))return b;b.say('summit');
  b.ok=light(b);b.say('LAMP '+b.ok);return b;}
if(process.argv[1]?.endsWith('route_walk.mjs')){const b=walk(process.argv[2]||'2026-12-25');console.log(b.log.join('\n'));console.log(b.W.LOG.join(','),JSON.stringify(b.S.up),b.S.regions.join(' > '));}
