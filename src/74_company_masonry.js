/* Bellwater. Three bytes for the normal, three for colour and four
   for the metal, paper pattern, wash and free corner. Flat-faced houses,
   paving, cloth and planting share a material across the whole ward. */
const CREW_PAINTS=[
 // plaster, dark beams, roof, band, sunlit stone, flags, foliage, flowers
 [0xffdb99,0x2c455d,0x177d87,0x205166,0xffce87,0xe83f27,0x568d52,0xff995a],
 [0xfcd6a1,0x3f3e52,0xb53a32,0x156870,0xf2cc99,0xffb52f,0x479967,0xffb323],
 [0xffc38a,0x583349,0x9e2632,0xa54531,0xf2a672,0xff7d19,0x908241,0xf55423],
 [0xffebd7,0x352c54,0x3b3c88,0x7f4c86,0xd9b6ab,0xde5ba5,0x377d71,0xf99ec2],
 [0xffebbe,0x265364,0x179688,0x236c78,0xd3cc9b,0x57ddb4,0x80aa48,0xffeb71],
 [0xf5bb7e,0x222c4a,0x1c4760,0x96552a,0xe3a473,0xe97126,0x53886c,0xf6a54e],
 [0xf8dab5,0x173f58,0x137680,0x244868,0xffcf92,0xc52126,0x539965,0xe77045],
 [0xe9c7a4,0x292e45,0x872633,0x373e68,0xdbad81,0xe62429,0x347563,0xf06d56]
];
const CREW_PAPER={paving:1,wall:2,clay:3,tiles:4,wood:5,grass:6,cloth:7,leaf:8,pool:9,glass:10};
class CrewMason extends CrewClay{
 constructor(){super();this.pattern=0;this.stamp=[];}
 stock(kind=0){this.pattern=typeof kind==='string'?CREW_PAPER[kind]:kind;return this;}
 tri(a,b,c,h,hide=0){
    const i=this.c.length;
    super.tri(a,b,c,h,hide);if(this.c.length!==i)this.stamp.push(this.pattern);
    return this;
 }
 reset(){super.reset();this.pattern=0;return this;}
}
function crewTownGeometry(s){
 const n=s.c.length,g=new THREE.BufferGeometry();
 const p=new Float32Array(s.p),norm=new Int8Array(n*9);
 const color=new Uint8Array(n*9),ink=new Uint8Array(n*12);
 const cache=new Map();
 for(let i=0;i<n;i++){
    const k=i*9;
    const ux=p[k+3]-p[k],uy=p[k+4]-p[k+1],uz=p[k+5]-p[k+2];
    const vx=p[k+6]-p[k],vy=p[k+7]-p[k+1],vz=p[k+8]-p[k+2];
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,scale=127/(Math.hypot(x,y,z)||1);
    const h=s.c[i];
    let dye=cache.get(h);
    if(!dye){dye=lin(h).map(q=>Math.round(q*255));cache.set(h,dye);}
    const a=s.kind[3*i],b=s.stamp[i],c=s.kind[3*i+2];
    for(let j=0;j<3;j++){
       const l=k+j*3,w=(i*3+j)*4;
       norm[l]=Math.round(x*scale);norm[l+1]=Math.round(y*scale);norm[l+2]=Math.round(z*scale);
       color[l]=dye[0];color[l+1]=dye[1];color[l+2]=dye[2];
       ink[w]=Math.round(clamp(a*56,0,255));ink[w+1]=b;
       ink[w+2]=Math.round(clamp(c*128,0,255));ink[w+3]=s.h[i];
    }
 }
 g.setAttribute('position',new THREE.BufferAttribute(p,3));
 g.setAttribute('normal',new THREE.BufferAttribute(norm,3,true));
 g.setAttribute('color',new THREE.BufferAttribute(color,3,true));
 g.setAttribute('aPaper',new THREE.BufferAttribute(ink,4));
 g.computeBoundingSphere();
 return g;
}
function crewTownMaterial(v){
 const mat=LAMB({side:THREE.DoubleSide,shadowSide:THREE.DoubleSide});
 const print=crewBlockPrint(v.field);
 v.live.push(()=>print.dispose());
 mat.userData.u={wharf:{value:0},sight:{value:new THREE.Vector4()},contactMap:{value:print},tc:v.sky.tick,night:v.sky.night,storm:v.sky.storm,
    tide:v.tide,windward:v.windward,reply:{value:new THREE.Vector2(-100,0)},litWard:{value:new THREE.Vector4()}};
 const laid=!!v.field.pleat;
 const shared=`varying vec3 wp,bary,wallN;
    ${laid?'varying vec4 leaf;uniform float wharf;':''}
    varying vec4 marks;uniform float tc,storm,tide,night;uniform vec4 sight;
    uniform vec2 windward,reply; uniform vec4 litWard; uniform sampler2D contactMap;`;
 return inject(mat,shared+`attribute vec4 aPaper;`,`
    marks=vec4(aPaper.x/56.,aPaper.y,aPaper.z/128.,aPaper.w);
    int k=gl_VertexID%3;
    bary=vec3(k==0?1.:0.,k==1?1.:0.,k==2?1.:0.);
    bary+=mod(floor(aPaper.w/vec3(1.,2.,4.)),2.);
    wallN=mat3(modelMatrix)*normal;
    wp=(modelMatrix*vec4(position,1.)).xyz;
    ${laid?`// Paint rides with an articulated leaf or street. Only
    // the wide horizontal slabs belong to a moving market square.
    vec3 side=abs(normal);
    bool market=abs(modelMatrix[3].y-4.35)<.006&&length(modelMatrix[3].xz-vec2(-306.,-270.))>61.;
    leaf=vec4(side.y>.631?position.xz:side.x>.689?position.zy:position.xy,position.y,market?1.:0.);`:''}
    if(aPaper.y>6.5&&aPaper.y<8.5){
       float freeEdge=clamp(2.-2.*marks.z,0.,1.);
       float wave=sin(tc*3.21+wp.x*2.15+wp.y*1.94+wp.z*1.128);
       float drift=aPaper.y<7.5?.36*freeEdge:.078;
       transformed.xz+=drift*(windward*.166+vec2(wave,cos(2.184*wp.z+tc*3.14)));
       transformed.y+=drift*.42*wave;
    }
 `,shared+`
    float rule(float p,float size,float blur){
       return 1.-smoothstep(size,size+blur,abs(p));
    }
    vec3 bwMasonry(vec3 rgb,vec2 p,float k,float age,float px){
       vec2 axis=vec2(1.,.5);
       float w=.027,odd=.5;
       if(k<1.5){axis=vec2(.951,1.247);w=.014;odd=.25;}
       else if(k<2.5){axis=vec2(.72,1.85);w=.023;}
       else if(k<3.5){axis=vec2(.86,.527);w=.011;odd=.5;}
       else if(k<4.5){axis=vec2(1.986,2.831);w=.041;}
       else{axis=vec2(.382,2.63);w=.021;odd=.473;}
       vec2 u=p*axis;
       u.x+=floor(u.y)*odd;
       vec2 id=floor(u);
       float val=fract(37.213*fract(dot(id,vec2(.0298471,.05721))));
       vec2 d=fract(u)-.5;
       float layer=.5-abs(d.y);
       if(k>3.5&&k<4.5){
          d.y=fract(u.y+abs(d.x)*.156)-.5;
          layer=.5-abs(d.y);
          rgb*=.847+.23*(.5-d.y)+.134*cos(d.x*6.);
       }
       float gap=min(.5-abs(d.x),layer);
       float cut=rule(gap,w,px*1.27+.002);
       float gloss=rule(gap-w-px*.84,w*.62,px+.001);
       float shade=1.-.264*cut+.096*gloss+.164*(val-.43);
       if(k>4.5)shade+=.06*sin(33.*u.y+2.86*age+sin(7.*u.x));
       if(k>2.5&&k<3.5)shade=mix(1.,shade,.226);
       return rgb*shade;
    }`,`
    vec3 normalSide=abs(wallN);
    vec2 p=${laid?'leaf.xy':'normalSide.y>.631?wp.xz:normalSide.x>.689?wp.zy:wp.xy'};
    vec3 width=max(fwidth(bary),vec3(.00001));
    vec3 l=1.-smoothstep(vec3(.001),width*.949+vec3(.001),bary);
    float line=max(l.x,max(l.y,l.z));
    float px=clamp(length(fwidth(p)),.0001,1.);
    vec4 fibre=texture2D(uNoise,p*vec2(.282,.189));
    vec4 tooth=texture2D(uNoise,p*.031+fibre.r*.01);
    vec3 ink=diffuseColor.rgb;
    float k=marks.y;
    // Railings, lamp-posts and fabric can cross the lens without
    // stopping the camera. Feather only the part on top of a player.
    ${laid?`// On the fighting pier the roof cloth ahead of the lens
    // folds away. The rails and every walkable rectangle remain.
    if(wharf>.5&&leaf.w>.5&&leaf.z>.431&&sight.w>0.){
       float a=smoothstep(.56,.91,vViewPosition.z/max(1.,sight.z));
       if(a<1.&&a<=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
    }`:''}
    if(sight.w>0.&&(normalSide.y<.82${laid?'||wp.y>4.87':''})&&vViewPosition.z<sight.z-.16){
       float z=max(.001,vViewPosition.z);
       vec2 diff=(-vViewPosition.xy/z-sight.xy)*sight.z;
       float gap=length(diff*vec2(1.,.656))/sight.w;
       float veil=(1.-smoothstep(.694,1.478,gap))*smoothstep(.16,.432,sight.z-z);
       float inkDrop=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
       if(inkDrop<.954*veil)discard;
    }
    if(k>6.5&&k<8.5){
       float opacity=smoothstep(1.181,4.377,length(vViewPosition));
       if(opacity<1.&&opacity<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
    }
    if(k>.5&&k<5.5){
       vec3 tile=bwMasonry(ink,p,k,fibre.g,px);
       ink=mix(tile,ink,smoothstep(.061,.49,px));
    }
    if(k>5.5&&k<6.5){
       ink=mix(ink*vec3(.446,.891,.541),ink*vec3(1.31,1.183,.778),
          smoothstep(.294,.654,tooth.g*.55+fibre.g*.45));
    }
    vec3 contact=texture2D(contactMap,clamp(.5+wp.xz/608.,.001,.999)).rgb;
    float landing=abs(wp.y-contact.b*127.5);
    float soft=1.-smoothstep(.092,1.84,landing);
    float under=1.-smoothstep(.223,3.64,landing);
    float remote=smoothstep(7.,27.,length(vViewPosition));
    float flank=.32+.68*normalSide.y;
    float tree=contact.g*(.334+.341*remote)*flank*(1.-.574*storm-.393*night);
    float shade=clamp(.58*contact.r*under+soft*tree,0.,.78);
    ${laid?`if(leaf.w>.99&&normalSide.y>.99&&abs(leaf.z)<.14){
       vec2 q=vec2(p.x,abs(p.y));
       float tower=length(max(abs(q-vec2(9.45,0.))-vec2(5.06,5.476),vec2(0.)));
       float shop=length(max(abs(q-vec2(3.4,9.1))-vec2(4.52,2.53),vec2(0.)));
       float dock=length(max(abs(q-vec2(-4.4,10.6))-vec2(3.07,3.11),vec2(0.)));
       float d=min(tower,min(dock,shop));
       shade=max(shade,.61-.37*smoothstep(.01,.96,d)-.24*smoothstep(.184,4.8,d));
       float glow=1.-smoothstep(.9,5.,length(q-vec2(4.3,3.)));
       ink+=vec3(.38,.236,.074)*glow*night;
    }`:''}
    ink*=mix(vec3(1.),vec3(.212,.373,.589),shade);
    float gilt=marks.x;
    float wet=clamp(1.-smoothstep(tide-.13,tide+.596+tooth.b,wp.y)+.56*storm,0.,1.);
    vec3 V=normalize(vViewPosition),N=normalize(vNormal);
    float flash=pow(abs(dot(normalize(V+vec3(.442,.56,.6)),N)),27.);
    ink*=.899+.142*fibre.r+.16*(tooth.a-.391)-.109*line;
    ink*=k>6.5&&k<7.5?1.:marks.z;
    if(k>8.5&&k<9.5){
       ink+=vec3(.057,.227,.27)*step(.716,texture2D(uNoise,p*.085+.023*tc).g);
    }
    diffuseColor.rgb=ink*mix(vec3(1.),vec3(.61,.748,.939),wet)+wet*flash*.086;
 `,`
    float lamp=max(0.,gilt-1.);
    if(k>9.5){
       // Light travels from the little round window, house by house.
       // Addresses on the same facade come on at slightly different times.
       vec2 cell=floor(${laid?'p':'wp.xz'}*.264);
       float lag=fract(.362*cell.x+.621*cell.y+.124*floor(wp.y*.317));
       float dist=length(wp.xz+vec2(0.,288.77));
       float flare=dist+7.8*lag;
       float ans=smoothstep(flare-9.,flare+1.,reply.x);
       float glow=ans*(1.-smoothstep(flare+6.,flare+45.,reply.x));
       float ward=wp.x<0.?(wp.z>0.?litWard.x:litWard.y):(wp.z>0.?litWard.z:litWard.w);
       if(abs(wp.x)<62.||wp.z< -237.)ward=0.;
       lamp=max(lamp,ward*.913)*(.144+1.131*night)*(1.-reply.y);
       lamp=max(lamp,ans*(.73+night*1.671+lag*.283)+glow*4.328);
    }
    totalEmissiveRadiance+=vec3(1.,.572,.138)*(min(1.,gilt)*.51*flash+lamp);
 `);
}
