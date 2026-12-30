/* During the last approach the sun passes through the sight on the
   Sun Fleet side. Sweep a bank of paper over the sun in world space.
   On the other branch the same bank slips over the opposite shoulder.
   X is the wash, Y the leading edge, Z the wind, W the parting cut. */
function firstCloud(q,quiet,out){
 const t=q.t;
 const close=ss(20.619,23.918,t);
 const open=q.save?ss(.013,.487,q.saveAge):0;
 const weight=close*(1-open);
 if(weight<.001)return out.set(0,0,0,0);
 const advance=quiet?.536:lerp(-.648,.49,ss(20.84,24.061,t))+.157*ss(24.061,27.26,t);
 const drift=quiet?0:clamp(t-21.6,-1,7);
 return out.set(weight,advance,drift,quiet?0:open);
}
const inkCloudShader=`
 if(uInkCloud.x>.0&&r<1.224){
    vec3 across=normalize(cross(uSun,vec3(0.,1.,0.)));
    vec3 rise=cross(across,uSun);
    vec2 ink=vec2(dot(across,d),dot(rise,d));
    float travel=uInkCloud.z;
    float wash=uInkCloud.x*(1.-smoothstep(.69,1.224,r));
    // The deep layer travels more slowly. Cut the nearer, finer
    // paper from a different part of the same grain field.
    for(int layer=0;layer<2;layer++){
       float tier=float(layer);
       vec2 uv=ink*vec2(.47,1.28)+vec2(.317,.381+tier*.397);
       uv.x+=.11*ink.y-.017*travel*(1.+.83*tier);
       uv.y-=.103*sin(3.87*ink.x-.23*travel)+.0073*travel;
       float paper=grain(uv);
       float flakes=grain(uv*vec2(3.,3.7)+vec2(.047,.0063*travel));
       float fibres=grain(uv*vec2(11.14,7.14))-.5;
       float edge=.49*(paper-.5)+.227*(flakes-.5)+.071*fibres;
       float run=uInkCloud.y-ink.x-.35*ink.y-.214*tier;
       float depth=run+edge;
       float height=.306+.061*tier+ink.y+.148*ink.x-.69*edge;
       float rag=min(depth,height);
       float split=r-.796*uInkCloud.w+edge*.214;
       rag=mix(rag,min(rag,split),smoothstep(.0,.13,uInkCloud.w));
       float cloud=smoothstep(-.111,.0,rag)*(.34+.52*smoothstep(-.007,.014,rag));
       float fold=exp(-abs(rag)*84.)+.336*exp(-abs(rag-.054+edge*.23)*161.);
       float backlit=exp(-r*3.89);
       float under=.86*exp(-max(0.,rag)*8.7);
       vec3 dye=mix(vec3(.077,.036,.115),vec3(.148,.106,.253),paper);
       dye*=.787+.42*flakes+.19*fibres;
       vec3 glaze=mix(vec3(.578,.114,.063),vec3(.205,.141,.232),tier);
       vec3 rim=mix(vec3(1.,.42,.147),vec3(.416,.354,.687),tier);
       vec3 shade=dye+glaze*(under+.169*paper)*(.475+backlit);
       shade+=rim*fold*(.49+backlit);
       c=mix(c,shade,cloud*wash);
    }
    float spot=1.-smoothstep(.036,.04,r);
    c+=wash*vec3(1.,.419,.116)*(.122*spot+.126*exp(-17.59*r));
 }
`;
