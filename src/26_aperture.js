/* A thin lens. Parallel camera axes avoid keystone distortion. The
   asymmetric frustum shifts by the opposite amount so every point on
   the focus plane is stationary. Samples come in diametrical pairs. */
const wetLenses=['Clear','Portrait','Miniature'];
function wetDimensions(aspect,hd=false,limit=4096){
 const axis=Math.min(hd?1920:3840,limit);
 const pixels=(hd?1920*1080:3840*2160);
 const ratio=clamp(aspect,.125,8);
 const w=Math.min(axis,ratio*axis,Math.sqrt(pixels*ratio));
 return {width:Math.floor(w+.00001),height:Math.floor(w/ratio+.00001)};
}
function wetRay(index,mode,reach,focus,total=65){
 if(!index)return {x:0,y:0,sx:0,sy:0};
 const i=(index+1)>>1,sign=index%2?1:-1;
 // Equal-area rings with an antipodal pair at each golden angle.
 // Permute the power-of-two pair count so the first few rays reach
 // the rim too. Pixel jitter has an independent, two-dimensional phase.
 const pairs=(total-1)>>1;
 const j=1+((i-1)*13)%pairs;
 const turn=j*1.9416110387254666;
 const r=Math.sqrt((j-.25)/pairs);
 const scale=mode===1?.0069:mode===2?.0168:0;
 const pupil=sign*scale*r*clamp(Math.min(reach,focus),.2,10.3);
 return {x:pupil*Math.cos(turn),y:pupil*Math.sin(turn),
    sx:sign*((i*.7548776662467)%1-.5),sy:sign*((i*.569840290998)%1-.5)};
}
function wetProjection(ray,focus,px,py,w,h){
 return {x:-ray.x*px/focus+ray.sx*2/w,y:-ray.y*py/focus+ray.sy*2/h};
}
// The depth probe quantises metres to 1/256 on the way back to the JS side.
function readProbe(bytes){
 const d=bytes[0]+bytes[1]/256;
 return clamp(d,.36,232);
}
function turnPlate(data,w,h){
 const pitch=w*4,line=new Uint8Array(pitch);
 for(let i=0;i<(h>>1);i++){
    const a=i*pitch,b=(h-i-1)*pitch;
    line.set(data.subarray(a,a+pitch));data.copyWithin(a,b,b+pitch);data.set(line,b);
 }
 return data;
}
