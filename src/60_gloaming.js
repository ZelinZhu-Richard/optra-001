/* The Reply · a second sky on the water. Branches of turquoise ink
   drift through deeper indigo. The foot of each star belongs to a
   patch of sea so the points of light hold still through the orbit. */
const tideStars=`
 if(uPostLight>.001){
    vec2 p=vW.xz*vec2(.00081,.00133);
    vec2 curl=texture2D(uNoise,p*.54+vec2(.22,.00085*uTime)).ga-.5;
    vec2 uv=p+curl*.54;
    float vein=texture2D(uNoise,uv).g;
    float paper=texture2D(uNoise,uv*3.93).a;
    float thin=texture2D(uNoise,p*6.23).g;
    float swirl=.49*vein+.22*thin+.29*paper;
    vec3 velvet=mix(vec3(.005,.009,.049),vec3(.049,.027,.135),swirl);
    float surf=1.-smoothstep(.012,.142,abs(swirl-.662));
    float mist=smoothstep(.431,.786,swirl);
    vec3 band=mix(vec3(.0,.094,.165),vec3(.012,.348,.334),paper);
    vec3 sky=velvet+band*(mist*.61+surf*surf*.111);
    sky+=vec3(.105,.029,.121)*smoothstep(.49,.73,thin)*(.21+.45*curl.x);
    vec2 grid=.039*vW.xz;
    vec2 cell=floor(grid),dd=fract(grid)-.5;
    vec3 rand=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973));
    rand+=dot(rand,rand.yzx+33.33);
    rand=fract((rand.xxy+rand.yxx)*rand.zyx);
    vec2 d=dd-.72*(rand.xy-.5);
    float farLight=clamp(px*.024,.01,.183);
    float point=1.-smoothstep(.004,.033+farLight,length(d));
    float bloom=1.-smoothstep(.021,.151+farLight,length(d));
    float fire=smoothstep(.782,.971,rand.z)*(.69+.31*sin(rand.z*134.+uTime*2.7));
    sky+=vec3(.729,.779,1.)*fire*(point*.87+bloom*bloom*.089);
    float show=uPostLight*(1.-smoothstep(1090.,1320.,fd));
    // Leave the shallows and the paper shore bright.
    float deep=smoothstep(2.5,11.,dep);
    vec3 shade=mix(water*vec3(.4,.53,.735),sky,.84*deep);
    vec3 tint=mix(shade,sky,smoothstep(336.,768.,fd));
    colour=mix(colour,tint,show);
 }`;
