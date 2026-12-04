varying vec3 local;
uniform vec3 observer;
uniform float time,exposure;
float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+1.),f.x),f.y),f.z);}
float clouds(vec3 p){float n=0.,a=.54;for(int i=0;i<4;i++){n+=noise3(p)*a;p=p.yzx*2.1+7.31;a*=.48;}return n;}
void main(){vec3 rd=normalize(local-observer);float b=dot(observer,rd);float h=b*b-dot(observer,observer)+1.;
if(h<=0.)discard;float end=-b+sqrt(h),start=max(0.,-b-sqrt(h)),ds=(end-start)/32.;
vec3 col=vec3(0.);float tr=1.;
for(int i=0;i<32;i++){vec3 p=observer+rd*(start+(float(i)+.5)*ds);vec3 v=p*4.7;v.y+=.54*sin(v.x*1.7+.5*v.z);float n=clouds(v+vec3(0,time*.002,0));
float ridge=p.y+.22*sin(p.x*4.+p.z*1.8)+.9*(n-.5);
float mass=exp(-abs(ridge)*6.)*smoothstep(.25,.61,n)*(1.-smoothstep(.60,1.,length(p)));
float extinction=1.-exp(-mass*ds*9.);float lip=exp(-12.*abs(ridge-.10));
float dust=smoothstep(.41,.66,n)*exp(-14.*abs(ridge+.07));
vec3 radiance=mix(vec3(.11,.21,.38),vec3(.98,.52,.28),lip)*(.35+1.5*n)*(1.-.87*dust);
col+=tr*extinction*radiance;tr*=1.-extinction;}
gl_FragColor=vec4(col/max(.001,1.-tr),(1.-tr)*exposure);}
