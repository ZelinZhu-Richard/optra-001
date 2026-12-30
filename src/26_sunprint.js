/* Sun prints. The subject is posed exactly once at the chosen tick.
   Keep the courier's camera for the shot. Crop its projection, never
   the pixels of the on-screen preview. Coordinates start at top left. */
function sunPrintFrame(aspect,hd=false,limit=4096){
 const landscape=aspect>=1,target=landscape?16/9:9/16;
 const size=wetDimensions(target,hd||limit<3840,limit);
 return {...size,w:Math.min(1,target/aspect),h:Math.min(1,aspect/target)};
}
function sunPrintAim(p,x,y,z){
 const {w,h}=p.box;
 p.z=clamp(z,1,3.5);
 const a=.5*w/p.z,b=.5*h/p.z;
 p.x=clamp(x,a,1-a);p.y=clamp(y,b,1-b);
}
function sunPrintPull(p,x,y,z){
 const r=1/p.z-1/clamp(z,1,3.5);
 sunPrintAim(p,p.x+r*(x-.5),p.y+r*(y-.5),z);
}
function sunPrintMatrix(p,a,print,ray){
 const x=p.z/(print?p.box.w:1),y=p.z/(print?p.box.h:1);
 a[0]*=x;a[5]*=y;
 a[8]=(a[8]+2*p.x-1)*x;
 a[9]=(a[9]+1-2*p.y)*y;
 if(ray){
    const {focus,width,height}=p.plate;
    const shift=wetProjection(ray,focus,a[0],a[5],width,height);
    a[8]+=shift.x;a[9]+=shift.y;
 }
}
// Expose both halves of every pair. A preview is allowed fewer rays
// but never a different pupil or focal plane.
function sunPrintRays(mode,print,hd){
 return mode===1?(print?hd?33:65:17):(print?hd?5:9:1);
}
function sunPrintSeal(image,tape,run,tick){
 if(!tape||image.length+12+tape.length>cardPngLimit)return null;
 const bytes=stampPng(image,tape);
 const record=readPaperPng(bytes,morrowBytes,readPressTape)?.dawn;
 return record&&record.shutter===tick&&record.score===run.score&&record.time===run.time?bytes:null;
}

// The courier can be a hand's length from the glass in a reverse.
// Bound the blur diameter on the nearest figure and at infinity in
// the final crop, regardless of zoom or screen orientation.
function sunPrintStop(focus,near,scale){
 const spread=Math.max(1/focus,1/Math.max(.18,near)-1/focus);
 const radius=.0127/(scale*spread);
 return Math.min(5.2,focus,radius/.0069);
}
