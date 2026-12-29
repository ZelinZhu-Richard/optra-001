/* The marks are cut once in 48 units of paper. The envelope, the pressed
   buttons and the hand-lit panes use these exact same outlines. */
const wickCuts={
 dawn:'M6 34h36M13 39h22M12 29a12 12 0 0 1 24 0H12Zm12-18V5M6 18l4 2m32-2-4 2M12 9l3 5m21-5-3 5M6 29h2m32 0h2',
 post:'M6 13h36v25H6zM6 13l18 14 18-14M6 38l13-14m23 14L29 24M14 9h20',
 hawk:'M39 6C24 6 11 20 13 34L39 6ZM13 34 6 42M37 10l-1 9-11 4 9 1-7 5-8 1 5 3-12 3M21 15l1 8',
 train:'M12 10Q24 3 36 10l2 22-7 4H17l-7-4zM14 23l1-10h18l1 10H14ZM22 13v10M13 42l5-7m17 7-5-7M9 42h30M16 29h2m12 0h2M23 29a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 fox:'M6 8l13 8 5-1 5 1L42 8l-4 17 2 3-16 13-16-13 2-3zM10 25l8 1 6 10 6-10 8-1M16 30l-2-1m18 1 2-1M22 36h4',
 wing:'M6 15l14 5 3-15 7 16 8-7 4 2-8 3-4 10-10 5L9 42l6-12-9-15ZM20 20l10 9-15 1M6 15l13 14M23 5l2 19',
 surf:'M5 27Q10 27 15 19C25 3 40 9 40 21q-6-5-10 0c-4 5 3 9 10 7M6 33q5 5 10 0c5-5 11 6 16 0q4-4 10 0M19 29q-2-4 3-9M13 39h23',
 ink:'M10 42 18 6m0 3q7-5 14 0l9 3-5 17-9-3q-6-5-13 0L18 9Zm7 1-4 13M33 10l-4 16M17 17l8-1 13 5',
 sun:'M24 5l5 9 9-1-2 8 7 6-9 3-2 9-8-4-8 4-2-9-9-3 7-6-2-8 9 1 5-9ZM16 25a8 8 0 1 0 16 0 8 8 0 1 0-16 0M24 25v-5m4 7-4-2',
 rose:'M24 19C11-7 1 21 15 23 0 40 19 43 24 29 29 43 48 40 33 23 47 21 37-7 24 19Zm0 0v10M14 24h19M20 6l4 7 4-7',
 deep:'M7 25Q24 6 41 25l-8 10H15L7 25ZM21 15V8h8v3M12 24h24M19 29h1m9 0h-1M10 40q6-4 14 0 6 3 14 0M10 13h1m4-5h1',
 city:'M13 20a11 11 0 0 1 22 0c0 9 6 9 6 13H7c0-4 6-4 6-13ZM24 9V5M12 28h24m-16 9q4 8 8 0M8 13l-3 6m35-6 3 6',
 crew:'M10 8l8 3 17 23-3 2-21-20-1-8ZM34 35l6 6M27 39l11-10M29 16l7-6 4-1-2 6-7 8M21 28l-6 8-3-3 6-8M13 35l-6 6m2-12 11 11',
 stag:'M8 6v9l10 6 6-1 6 1 10-6V6M17 9v6l-9-3m10 3 2 6M31 9v6l9-3m-10 3-2 6M19 21l-9 2 6 4 5 12h6l5-12 6-4-9-2M21 29h1m5 0h1M22 36h4',
 sky:'M6 23l15-6 1-9 2-3 2 3 1 9 15 6v4l-15-2-1 10 5 4v2l-7-1-7 1v-2l5-4-1-10-15 2zM14 12h20M24 19v6',
 fold:'M5 15l12-7 14 7 12-7v26l-12 7-14-7-12 7ZM17 8v26m14-19v26m-22-17 4-3m27 4-5 4M22 24l5 3',
 rain:'M23 6C22 13 13 20 13 29a11 11 0 1 0 22 0C35 20 26 13 23 6ZM18 28q0 6 6 7M10 10l-4 7m33-7-4 7',
 crane:'M6 27a18 18 0 0 1 36 0H6Zm6 0q12-24 24 0M24 10V5m0 22v9q-1 9-8 2M10 7l-4 6m32-6 4 6',
 blank:'M24 6c-1 12-6 17-16 18 10 1 15 6 16 18 1-12 6-17 16-18C30 23 25 18 24 6Z'
};
function wickSeal(v,open=true){
 const ink=v?new THREE.Color(v.color).lerp(new THREE.Color(0x1d2b3d),.82):null;
 const paint=v&&open?'#'+ink.getHexString():'#f0e2c7';
 const pale=v&&open?'#fff4c3':'#8a6745',trim=v&&open?'#ffdda2':'#c2a17a';
 const cut=wickCuts[v?.id||'blank'];
 let edge='M2 2';
 for(const [x,y] of [[1,0],[0,1],[-1,0],[0,-1]]){
    for(let i=0;i<8;i++)edge+=' l'+2*x+' '+2*y+' a2 2 0 0 0 '+4*x+' '+4*y+' l'+2*x+' '+2*y;
 }
 return `<svg viewBox="0 0 68 68" aria-hidden="true"><path fill="${paint}" stroke="${trim}" stroke-width="1" d="${edge}Z"/>
  <path stroke="${trim}" stroke-width="1.4" d="M8 8h52v52H8z"/>
  <path stroke="${pale}" stroke-width="3.1" d="${cut}" transform="translate(10 10)"/></svg>`;
}
