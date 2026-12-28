/* Two apparent discs in the local frame of the sun. The dark one
   crosses during the second turning, revealing a thin aureole. */
const noonCorona=`
 if(uOriel.x>.001&&r<.68){
    vec3 tangent=normalize(cross(uSun,vec3(0.,1.,0.)));
    vec3 vertical=cross(tangent,uSun);
    vec2 pos=vec2(dot(d,tangent),dot(d,vertical));
    float radius=.103+.014*uOriel.y;
    float rho=length(pos),angle=atan(pos.y,pos.x);
    float orbit=(1.-uOriel.y)*.161;
    float moon=length(pos-vec2(orbit,.27*orbit));
    float stroke=.0011+max(fwidth(moon),.0006);
    float rim=rho-radius;
    float phase=uOriel.z;
    float ink=grain(vec2(.95492966*angle+phase*.013,2.54*rho-.036*phase));
    float fringe=grain(vec2(7.0028175*angle,.229*rho+.008*phase));
    float mask=1.-smoothstep(-stroke,stroke,rim);
    float disc=1.-smoothstep(radius-stroke-.0043,radius+stroke-.0043,moon);
    float flare=exp(-abs(rim)*26.)*(.036+.71*ink+.36*fringe);
    float crack=exp(-abs(rim)*286.)*(.87+ink);
    float points=pow(.5+.5*cos(angle*24.),12.)*.32;
    points+=pow(.5+.5*cos(angle*8.),31.)*.73;
    float rays=exp(-abs(rim)*19.)*points*ink;
    vec3 fire=mix(vec3(1.53,.38,.094),vec3(1.06,.534,.182),uOriel.y);
    vec3 tint=c+fire*(flare+crack+rays);
    tint=mix(tint,vec3(1.596,1.12,.676),mask);
    vec3 shadow=vec3(.007,.003,.031)+vec3(.072,.01,.096)*pow(1.-smoothstep(.0,.166,radius-moon),3.);
    tint=mix(tint,shadow,disc);
    tint+=vec3(.362,.681,1.071)*exp(-abs(radius-.0043-moon)*234.)*mask;
    c=mix(c,tint,uOriel.x*(1.-smoothstep(.51,.678,r)));
 }
`;
