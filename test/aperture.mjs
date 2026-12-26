import {boot} from './core.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const w=boot(),near=(x,y,e=1e-9)=>assert(Math.abs(x-y)<e,x+' versus '+y);
test('The photographic plate fits the preview in landscape, square, portrait and panorama',()=>{
 for(const aspect of [16/9,9/16,1,2.4,.5,1.6,375/667,956/834,5,1/8]){
   for(const hd of [false,true]){
      const {width,height}=w.wetDimensions(aspect,hd);
      assert(width>0&&height>0);
      assert(width*height<=(hd?1920*1080:3840*2160));
      assert(Math.max(width,height)<=(hd?1920:3840));
      near(width/height/aspect,1,.003);
   }
 }
 assert.deepEqual(w.wetDimensions(16/9),{width:3840,height:2160});
 assert.deepEqual(w.wetDimensions(9/16,true),{width:1080,height:1920});
 assert.deepEqual(w.wetDimensions(2,false,1648),{width:1648,height:824});
});
test('All rays hold every point on the chosen focal plane to subpixel precision',()=>{
 for(const [mode,n] of [[0,9],[1,17],[1,33],[2,65]]){
    for(const focus of [.37,4.5,12,60,218]){
       for(const aspect of [16/9,.463,1,2.3]){
          const {width:x,height:y}=w.wetDimensions(aspect);
          const py=1/Math.tan(57*Math.PI/360),px=py*y/x;
          for(let j=0;j<n;j++){
             const a=w.wetRay(j,mode,10.9,focus,n);
             const b=w.wetProjection(a,focus,px,py,x,y);
             for(const [u,v] of [[0,0],[.81,.04],[-.39,.46]]){
                const imageX=(u*focus-a.x)*px/focus-b.x;
                const imageY=(v*focus-a.y)*py/focus-b.y;
                near((imageX-u*px)*x/2,-a.sx);
                near((imageY-v*py)*y/2,-a.sy);
             }
             assert(Math.hypot(a.sx,a.sy)<.708);
             if(!mode)assert.equal(Math.hypot(a.x,a.y),0);
          }
       }
    }
 }
});
test('Every exposure is balanced, samples the rim and avoids clustered rays',()=>{
 for(const n of [17,33,65]){
    const disk=Array.from({length:n},(_,j)=>w.wetRay(j,2,10,10,n));
    for(const key of ['x','y','sx','sy'])near(disk.reduce((s,a)=>s+a[key],0),0);
    let rim=0;
    for(const [i,a] of disk.entries()){
       const r=Math.hypot(a.x,a.y)/.168;
       rim=Math.max(rim,r);assert(r<1);
       for(let k=0;k<i;k++){
          const gap=Math.hypot(a.x-disk[k].x,a.y-disk[k].y)/.168;
          assert(gap>1.15/Math.sqrt(n));
       }
    }
    assert(rim>.98);
 }
});
test('Depth samples decode in metres, printed scanlines are right-side up',()=>{
 for(const distance of [.375,1.411,9.25,27.484,103.292,197.346,232]){
    const a=Math.floor(distance),b=Math.floor(256*(distance-a));
    near(w.readProbe([a,b,0,255]),distance,1/256);
 }
 assert.equal(w.readProbe([0,0]),.36);assert.equal(w.readProbe([255,255]),232);
 for(const [x,y] of [[1,1],[2,3],[4,4],[127,30],[28,117]]){
    const a=Uint8Array.from({length:x*y*4},(_,i)=>i%247),b=a.slice();
    assert.equal(w.turnPlate(b,x,y),b);
    for(let r=0;r<y;r++){
       const j=(y-r-1)*x*4;
       assert.deepEqual(b.subarray(r*x*4,(r+1)*x*4),a.subarray(j,j+x*4));
    }
    assert.deepEqual(w.turnPlate(b,x,y),a);
 }
});
