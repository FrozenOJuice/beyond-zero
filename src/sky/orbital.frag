// View rays and the geocentric eye share Earth-radius units on the CPU/GPU boundary.
uniform vec3 geoEye;
uniform sampler2D continents, weatherMap, nightMap, regionalMap;
uniform float regionalReady;
uniform float travel,activity;
float weather(vec2 p){
 float sum=0.,amp=.53;
 for(int i=0;i<5;i++){sum+=amp*noise(p);p=mat2(1.71,-1.13,1.13,1.71)*p+7.1;amp*=.48;}
 return sum;
}
vec3 firmament(vec3 ray){
 vec3 a=abs(ray);
 // Estimate coverage from the continuous ray before choosing a cube face.
 // Differentiating face UVs across an axis change inflated stars into a flashing seam.
 float footprint=max(length(dFdx(ray)),length(dFdy(ray)))/pow(max(a.x,max(a.y,a.z)),2.);
 vec2 uv=a.x>max(a.y,a.z)?ray.yz/a.x:(a.y>a.z?ray.xz/a.y:ray.xy/a.z);
 vec3 col=vec3(.006,.009,.019);
 for(int i=0;i<2;i++){
 float scale=i==0?130.:48.;vec2 p=uv*scale;vec2 id=floor(p);float n=hash(id+6.31);
 vec2 center=vec2(hash(id+13.),hash(id-7.))*.74+.13;
 float size=max(.055,footprint*scale*.65);
 float star=exp(-dot(fract(p)-center,fract(p)-center)/(size*size));
 col+=mix(vec3(.58,.74,1.),vec3(1.,.80,.61),hash(id+5.))*star*smoothstep(.966,.999,n)*(.45+.48*n);
 }return col;
}
vec2 globeUV(vec3 n) {
 vec3 g=vec3(n.y,n.z*.97014+n.x*.24254,-n.x*.97014+n.z*.24254);
 // Departure over the Coral Sea, with the Australian coastline to the west.
 g.xy=mat2(.97437,-.22495,.22495,.97437)*g.xy;
 return vec2(atan(g.z,g.x)/6.283185+.906,asin(clamp(g.y,-1.,1.))/3.14159+.5);
}
vec3 orbitalSky(vec3 ray,vec3 sea){
 vec3 bg=firmament(ray);
 float r=length(geoEye);
 if(r>6000.)return bg;
 float b=dot(geoEye,ray), impact=length(cross(geoEye,ray)),alt=r-1.;
 float air=exp(-max(0.,alt)*260.);
 vec3 L=normalize(vec3(.85,.29,.38));
 float forward=pow(max(0.,dot(ray,L)),9.);
 vec3 haze=mix(vec3(.21,.42,.68),vec3(.98,.63,.40),.3+forward*.66);
 float rim=b<0.?exp(-max(0.,impact-1.)*520.):0.;
 vec3 sky=mix(bg,daylight(ray),air);sky=mix(sky,haze,rim*.76); sky=mix(sea,sky,smoothstep(10.,11.8,travel));
 vec3 aurora=vec3(0.);
 if(travel>16. && travel<35.){
 for(int i=0;i<7;i++){
 float shell=1.015+.0024*float(i),disc=shell*shell-impact*impact;
 if(disc<=0.)continue;
 float t=-b-sqrt(disc);if(t<0.)t=-b+sqrt(disc);
 if(t<=0.||(impact<1.&&b<0.&&t>-b-sqrt(1.-impact*impact)))continue;
 vec3 n=normalize(geoEye+t*ray);float arc=n.z+.14+.037*sin(n.x*23.+clock*.035)+.018*sin(n.x*51.);
 float curtain=exp(-abs(arc)*240.)*(.25+.75*weather(vec2(n.x*108.,clock*.035)));
 aurora+=curtain*mix(vec3(.045,.36,.21),vec3(.20,.045,.12),float(i)/6.)*(.48+activity)*.73;
 }}
 sky+=aurora;
 if(b>=0.||impact>=1.)return sky+vec3(.95,.79,.57)*(1.-smoothstep(.003,.005,length(ray-L)))*(1.-smoothstep(27.,34.,travel));
 float chord=sqrt(max(0.,1.-impact*impact));
 vec3 n=normalize(geoEye+ray*(-b-chord));
 vec2 uv=globeUV(n);
 vec2 du=dFdx(uv),dv=dFdy(uv);
 du.x-=floor(du.x+.5);dv.x-=floor(dv.x+.5);
 vec3 land=textureGrad(continents,uv,du,dv).rgb;
 vec2 region=(vec2(fract(uv.x),uv.y)-vec2(.8125,.21875))/vec2(.171875,.34375);
 vec2 border=min(region,1.-region);
 vec2 crop=vec2(.171875,.34375);
 land=mix(land,textureGrad(regionalMap,clamp(region,0.,1.),du/crop,dv/crop).rgb,regionalReady*smoothstep(0.,.015,min(border.x,border.y)));

 float cloudHit=max(0.,-b-sqrt(max(0.,1.0022-impact*impact)));
 vec2 skyUV=globeUV(normalize(geoEye+ray*cloudHit));
 vec2 flow=vec2(clock*.000008,.00034*sin(clock*.028+skyUV.x*17.));
 vec2 cuv=skyUV+flow;
 float coverage=texture2D(weatherMap,cuv).r;
 float detail=weather(cuv*vec2(1800.,900.)+coverage*2.);
 float broken=coverage+(detail-.49)*.80*smoothstep(.05,.32,coverage);
 float clouds=smoothstep(.055,.74,broken);
 float shadow=texture2D(weatherMap,cuv+vec2(.00055,.00036)).r;
 land*=1.-.23*shadow;
 float day=smoothstep(-.17,.56,dot(n,L));
 vec3 surface=mix(land,vec3(.95,.955,.93),clouds)*(.046+.94*day);
 float grazing=pow(1.-chord,4.);
 surface=mix(surface,haze,(.08+.67*grazing)*(.48+.52*day));
 vec3 cities=texture2D(nightMap,uv).rgb;
 surface+=cities*(1.-day)*(1.-clouds)*.82;
 float footprint=max(0.,-b-chord)*max(.0,alt-.00016)*350000.;
 return mix(sea,surface,travel>=18.?1.:smoothstep(0.,1.,footprint)+ (1.-smoothstep(0.,1.,footprint))*smoothstep(15.,18.,travel))+aurora;
}
