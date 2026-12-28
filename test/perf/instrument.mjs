import fs from 'node:fs';
import path from 'node:path';

// Instrument disposable copies only. All latency clocks are relative
// to the child navigation's time origin, including HTTP transfer.
export function instrument(html,tests,root,ref){
 const put=(at,value)=>{
    if(!html.includes(at))throw Error('Missing benchmark hook in '+ref+' at '+at);
    html=html.replace(at,()=>value);
 };
 put('<head>','<head><script>window.__bench=parent.attach(window)</script>');
 put('id="firstPrint"','id="firstPrint" elementtiming="deckle-cover"');
 put('try{startIsland();}','try{__bench.start=performance.now();startIsland();__bench.end=performance.now();}');
 put('function frame(now) {','function frame(now) {\n  const __start=performance.now();');
 put('  if(timed){try{tickFrame',`  __bench.before?.(mode);
  if(timed){try{tickFrame`);
 put('  if(printedCover)liftFirstSheet();',`  __bench.after?.(mode,now,__start,performance.now());
  if(printedCover)liftFirstSheet();`);
 put('function runFirstSheet(now){','function runFirstSheet(now){\n __bench.first=performance.now();');
 put('  const before=performance.now();\n  if(!startPress()',`  __bench.context=performance.now();
  const before=performance.now();
  if(!startPress()`);
 put('  await warmIsland(firstMail);',`  __bench.warm=performance.now();
  await warmIsland(firstMail);
  __bench.warmed=performance.now();`);
 const stamp='applySettings();readWeather(0);setTouch(touchUI);refreshTitle();';
 const capture=tests.some(t=>['shots','hash'].includes(t));
 put(stamp,`__bench.api={
    canvas,Q,HOLD,frame,tickFrame,draw,coverCamera,moveCamera,
    ${tests.includes('flight')?'turn,get state(){return P.state},get calm(){return CALM},':''}
    release(){HOLD.on=true;if(AC&&AC.state!=='closed')AC.close().catch(()=>{});},
    get clock(){return clock}, get mode(){return mode},get part(){return companyDesk?.part},
    get renderer(){return renderer},get cost(){return dawnCost},
    get scene(){return scene},get grass(){return grassChunks},get body(){return [P.x,P.y,P.z,P.yaw]},
    ${capture?'arrays(){return {VX,VY,VZ,T_A,T_B,T_C,T_NX,T_NY,T_NZ,SX,SG,SFlag,SNX,SNY,SNZ,SLO,SHI,groupOn,cMat,cH,cNY,cFuel,cWet,cWetMin,cFire,cHot,cChar,cHeat,cRest,cCover,cConf,cCap,cReach,cTree,solidCells,reefs:Array.from(reefCells),LEE,GRX,GRZ,SMOOTH,reef:U.uReef.value.image.data,depth:depthTex.image.data,noise:noiseTex.image.data,state:stateTex.image.data,tint:tintTex.image.data};},':''}
  };
  ${stamp}`);
 if(tests.includes('beach-profile')){
    const keys='draw drawLantern drawWild drawMeadow drawPlants drawThings drawLetters drawBirds drawWheels drawVillages drawEmbers lineDeck renderWorld moveCamera tickFrame guidance poseTuck advance drawLights drawSails stepThings drawMail drawRibbons drawNight placeTrees placeIsles sightSelect throughDaybreak paintState lightIsland aimSun castLee'.split(' ');
    const wrap=keys.map(name=>`${name}=__bench.wrap('${name}',${name});`).join('\n');
    put(stamp,wrap+`\n__bench.views=()=>{
   const byMesh=new Map();
   function label(m){
      if(byMesh.has(m))return byMesh.get(m);
      let key='other';
      if(m===tideSheet)key='sea';
      else if(grassChunks.includes(m))key='grass';
      else if(tufts.includes(m))key='side leaves';
      else if(woodland.some(t=>t.trees===m||t.tips===m||t.shadow===m))key='trees';
      else if(m.geometry?.attributes?.aOcc)key='terrain';
      else if(sightSheets.some(s=>s.g===m.geometry))key='paper';
      else if(m.material?.map===spotTex)key='contact shadows';
      for(let p=m;p;p=p.parent){
         if(p===TK.root)key='courier';
         if(p===lanternArt?.root)key='lantern';
      }
      byMesh.set(m,key);
      return key;
   }
   function stage(view){
      if(view===scene)return 'world';
      const shader=view.children[0]?.material?.fragmentShader;
      if(shader===dayVolume)return 'air';
      if(shader===dayFilter)return 'filter';
      if(shader===dayPrint)return 'print';
      return 'other';
   }
   return {label,stage};
};\n`+stamp);
 }
 if(tests.includes('profile')){
    put(' renderer.compile(subject,camera,scene);',` __bench.linkTimes=[];
 const compileAt=performance.now();
 renderer.compile(subject,camera,scene);
 __bench.compile=performance.now()-compileAt;`);
    put('    entries[i].getUniforms();',`    const linkAt=performance.now();
    entries[i].getUniforms();
    __bench.linkTimes.push(performance.now()-linkAt);`);
    put('  const before=performance.now();\n  if(!startPress()',`  __bench.calls={};
  const before=performance.now();
  if(!startPress()`);
    put('  attachRuntime();fit();',`  const gl=renderer.getContext();
  for(const method of ['getUniformLocation','getActiveUniform','getActiveAttrib','getAttribLocation','getProgramParameter','linkProgram','compileShader','bufferData','texImage2D','texSubImage2D','texStorage2D','drawElements','drawArrays']){
     const orig=gl[method];
     const tally=__bench.calls[method]=[0,0,0];
     gl[method]=function(...args){
        if(!printedCover)return orig.apply(this,args);
        const start=performance.now();
        const result=orig.apply(this,args);
        const dt=performance.now()-start;
        tally[0]++;tally[1]+=dt;tally[2]=Math.max(tally[2],dt);
        return result;
     };
  }
  attachRuntime();fit();`);
    // Individual file timings are diagnostic. Never include these marks
    // in a comparative startup, frame or hash run.
    const files=fs.readdirSync(path.join(root,'src')).filter(f=>/^\d\d_.*\.js$/.test(f)).sort();
    let from=html.indexOf('function startIsland(){'),marks=[];
    for(const file of files){
       const code=fs.readFileSync(path.join(root,'src',file),'utf8').trimEnd();
       if(!code.trim())continue;
       const at=html.indexOf(code,from);
       // An older build has other text here. Its time would silently go
       // to the file before it.
       if(at<0){console.warn('Not timed separately in '+ref+':',file);continue;}
       marks.push([at,file]);from=at+code.length;
    }
    const a=html.indexOf('const noiseTex = (');
    for(const [anchor,tag] of [
       ['const noiseTex = (','noise'],
       ['const stateData = new','state/depth'],
       ['{ const srgb = v =>','ground tint'],
       ['  const T = N * N * 2, pos','occlusion'],
       ['  const edge = new ','edges'],
       ['  for (let t = 0; t < T; t++) {','facets'],
       ['  const g = new THREE.BufferGeometry(); for (const [n, a, k] of','ground mesh'],
       ['U.uReef=','reef'],
       ['const WATERF =','water'],
       ['const grassChunks=','grass'],
       ['  for(const isle of ISLES){\n    const b=','islet blades'],
       ['  buckets.forEach((b, i) => {','pack blades']
    ]){
       const at=html.indexOf(anchor,a);
       if(at>=a&&at<html.indexOf('function drawMeadow(',a))marks.push([at,'60/'+tag]);
    }
    for(const [pos,file] of marks.sort((a,b)=>b[0]-a[0])){
       html=html.slice(0,pos)+';__bench.mark('+JSON.stringify(file)+',performance.now());\n'+html.slice(pos);
    }
 }
 return html;
}
