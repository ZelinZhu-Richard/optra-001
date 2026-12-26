/* Cast the shadows on the unrolled map before curling it. The sun has the
   same grazing angle in each local frame. Two scans propagate the upper
   silhouette, first from the right, then from the right as seen in reverse.
   A short distance transform finds the foam line on the printed coast. */
function letterShadows(){
 const w=272,h=1120,dx=2*TURN_EDGE/w,ds=TURN_SPAN/h,n=w*h;
 const front=new Float32Array(n),back=new Float32Array(n);
 const distance=new Uint8Array(n),field=new Uint8Array(4*n);
 for(let j=0;j<h;j++){
    const z=(TURN_SPAN*.5-(j+.5)*ds)/TURN_Z;
    for(let i=0;i<w;i++){
       const k=i+j*w,x=((i+.5)*dx-TURN_EDGE)/TURN_X;
       const sea=Math.max(0,waterAt(x,z)),m=groundAt(x,z);
       const q=Math.max(m,sea)*TURN_H;
       front[k]=TURN_SKIN+q;back[k]=TURN_SKIN-q;
       distance[k]=m>sea?0:250;
       field[k*4+3]=Math.min(255,q*3);
    }
 }
 function roof(x,s,y,r,under=false){
    const a=((under?-x:x)+TURN_EDGE)/dx-.5,b=s/ds-.5;
    const out=under?back:front;
    for(let j=Math.max(0,Math.floor(b-r/ds));j<=Math.min(h-1,Math.ceil(b+r/ds));j++){
       for(let i=Math.max(0,Math.floor(a-r/dx));i<=Math.min(w-1,Math.ceil(a+r/dx));i++){
          const t=((i-a)*dx)**2+((j-b)*ds)**2;
          if(t>r*r)continue;
          const u=i+j*w;
          out[u]=Math.max(out[u],y-t*.24/r);
       }
    }
 }
 const grow=(i,j,dir)=>{
   const a=i+j*w;
   distance[a]=Math.min(distance[a],distance[a-dir]+8,distance[a-dir*w]+8,
      distance[a-dir*(w+1)]+11,distance[a-dir*(w-1)]+11);
 };
 const across=()=>{
    for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++)grow(i,j,1);
    for(let j=h-2;j>0;j--)for(let i=w-2;i>0;i--)grow(i,j,-1);
    for(let k=0;k<n;k++)field[4*k+2]=distance[k];
    for(const side of [0,1]){
       const cells=side?back:front,d=side?-1:1;
       for(let m=0;m<w;m++){
          const i=side?m:w-1-m;
          for(let j=0;j<h;j++){
             const u=i+j*w;
             const sky=m&&j?lerp(cells[u+d],cells[u+d-w],.55)-1.12*dx:-82;
             const y=cells[u]=Math.max(cells[u],sky);
             field[4*u+side]=Math.round(clamp(127.5+y*1.29,0,255));
          }
       }
    }
    const map=new THREE.DataTexture(field,w,h,THREE.RGBAFormat);
    map.minFilter=map.magFilter=THREE.LinearFilter;
    map.needsUpdate=true;return map;
 };
 return {roof,across};
}
