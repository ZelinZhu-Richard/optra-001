/* Map both faces from the same terrain vertices. Under every raised ridge
   is a depression. The straits beyond the mainland use the reef queries.
   Use one edge strip all the way around the two turns. */
function gildPage(stage,back){
 const sheet=new Sheet(false),k=back?-1:1,r=TURN_EDGE;
 const navy=0x243457,wax=0xdd4430,foil=pearlPaint(0xffbf4f,.46),cream=0xffefc6;
 for(const dir of [-1,1]){
    const seg=(x,s,h=0)=>[dir*(r+x),h+TURN_SKIN,s];
    const strip=(a,b,s,t,c,y=0)=>sheet.quad(seg(a,s,y),seg(b,s,y),seg(b,t,y),seg(a,t,y),c);
    const n=224;
    for(let j=0;j<n;j++){
       const s=TURN_SPAN*j/n,t=TURN_SPAN*(j+1)/n;
       strip(-2,13,s,t,cream,.205);
       strip(-2,-.38,s,t,foil,.334);
       strip(11,13,s,t,navy,.337);
       if(!back){
          sheet.quad(seg(13,s,.337),seg(13,s,-2*TURN_SKIN-.337),
             seg(13,t,-2*TURN_SKIN-.337),seg(13,t,.337),j%2?foil:0xae5934);
       }
       if(j%2)continue;
       const a=back?foil:(j%4?navy:wax),d=dir*k*3.6;
       sheet.quad(seg(1,s,.391),seg(9,s+d,.391),seg(9,s+d+7,.391),seg(1,s+7,.391),a);
       strip(-6,-5,s,s+7,back?foil:cream,.19);
    }
 }
 turnMesh(stage,sheet,back?stage.verso:stage.front);
}
function pageTerrain(stage,back){
 const edge=back?-1:1,rock=new Sheet(false),sea=new Sheet(false);
 const bed=(x,z,y)=>[x*edge*TURN_X,TURN_SKIN+y*TURN_H*edge,rectoS(z)];
 const node=(x,y,z)=>{
    const line=Math.max(0,waterAt(x,z));
    return {p:bed(x,z,Math.max(line,y)),d:Math.max(-3.2,y-line)};
 };
 const nodes=Array.from(VX,(x,i)=>node(x,VY[i],VZ[i]));
 const dry=(j,y,ny)=>{
    const i=j>>1,t=i*4;
    if(ny<.67)return y<15?0x534260:y<42?0x755367:y<78?0x976365:y<104?0xb78c7a:0xe3dfdc;
    if(cMat[i]===M_CARD)return 0xffc05b;
    if(cMat[i]===M_NONE||y<.221)return 0xf5c078;
    return (tintData[t]<<16)|(tintData[t+1]<<8)|tintData[t+2];
 };
 const split=(a,b,c,ink)=>{
    const waterInk=0x137490;
    const mask=(a.d>0?1:0)|(b.d>0?2:0)|(c.d>0?4:0);
    if(!mask){sea.tri(a.p,b.p,c.p,waterInk);return;}
    if(mask===7){rock.tri(a.p,b.p,c.p,ink);return;}
    // Exactly intersect each shared edge with the high-water mark. A
    // clipping line replaces a whole row of square blue cell borders.
    const join=(v,u)=>{
       const t=v.d/(v.d-u.d);
       return [lerp(v.p[0],u.p[0],t),v.d<=0?v.p[1]:u.p[1],lerp(v.p[2],u.p[2],t)];
    };
    const [v,u,w]=mask===2||mask===5?[b,c,a]:mask===4||mask===3?[c,a,b]:[a,b,c];
    const d=join(v,u),e=join(v,w),sand=back?ink:0xf5ce83;
    if(v.d>0){rock.tri(v.p,d,e,sand);sea.quad(d,u.p,w.p,e,waterInk);}
    else{sea.tri(v.p,d,e,waterInk);rock.quad(d,u.p,w.p,e,sand);}
 };
 for(let j=0;j<T_A.length;j++){
    const y=cH[j>>1];
    const col=back?y<1.2?0x1b5365:y<28?0x285072:y<72?0x353054:0x272449:dry(j,y,T_NY[j]);
    split(nodes[T_A[j]],nodes[T_B[j]],nodes[T_C[j]],col);
 }
 for(const dir of [1,-1]){
    const n=82,margin=TURN_SPAN*.5/TURN_Z;
    let prev=null;
    for(let j=0;j<=n;j++){
       const z=dir*lerp(240,margin,j/n),line=[];
       for(let i=0;i<=N;i++){
          const x=-HALF+i*CELL;
          line.push(j===0?nodes[(dir>0?N:0)*NV+i]:node(x,reefBed(x,z),z));
          if(i&&prev){
             const a=prev[i-1],b=prev[i],c=line[i],d=line[i-1];
             const m=(a.d+b.d+c.d+d.d)/4;
             const ink=back?(m>1?0x303953:0x1b636c):m<1.4?0xe6b56f:
                 Math.abs(a.d-c.d)>3?0x574762:m<20?0x5e9048:0xf7ddaa;
             split(a,b,c,ink);split(c,d,a,ink);
          }
       }
       prev=line;
    }
 }
 turnMesh(stage,rock,back?stage.verso:stage.front);
 turnMesh(stage,sea,endlessMat(stage,{back,water:true}));
 gildPage(stage,back);
}
