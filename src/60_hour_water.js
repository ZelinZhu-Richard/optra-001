/* The salt-water program has a second variant, compiled only at the
   sundial. Project the reversed lion onto the mean plane, perturb that
   position with the actual wave gradients, then put the foam on top. */
const glassOfHours=`
 #ifdef NOON_SEA
 if(uSunGlass.w>.001){
    vec2 fromLion=vW.xz-uSunGlass.xz;
    float fall=dot(fromLion,fromLion);
    float shade=(1.-smoothstep(23.,279.,fall))*uSunGlass.w;
    lit*=1.-vec3(.39,.416,.267)*shade;
    vec2 shear=vSwell.xy*.069+grainSlope*.057;
    vec4 clip=uReversed*vec4(vW.x,0.,vW.z,1.);
    vec2 glass=.5+.5*clip.xy/max(.0001,clip.w);
    float edge=1.-smoothstep(.424,.5,max(abs(glass.x-.5),abs(glass.y-.5)));
    vec2 flow=glass+shear+vec2((rip-.5)*.018,(streak-.5)*.027);
    vec4 shadeA=texture2D(uMoonSea,flow);
    vec4 shadeB=texture2D(uMoonSea,flow+vec2(.0012,.0041)*(1.+vSwell.y));
    vec4 imprint=.617*shadeA+.383*shadeB;
    float thin=(1.-.61*lace)*(1.-.71*tip)*(1.-.41*foam);
    float cover=uSunGlass.w*edge*thin*(.291+.343*wash+.117*facets)*step(.0,clip.w);
    vec3 pigment=imprint.rgb*mix(vec3(1.03,.91,.839),vec3(.551,.865,1.116),uDusk);
    lit=lit*(1.-cover*imprint.a)+pigment*cover;
    float scatter=pow(max(.0,1.-abs(fromLion.x)*.123),2.)*(.17+.43*tip+.27*facets);
    lit+=uHourGold*scatter*shade*.37;
 }
 #endif
`;
