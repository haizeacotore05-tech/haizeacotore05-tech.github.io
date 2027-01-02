// Sombreadores GLSL ES 3.00
export const DEPTH_VS = `#version 300 es
layout(location=0) in vec3 aP; uniform mat4 uM,uVP; void main(){ gl_Position=uVP*(uM*vec4(aP,1.)); }`;
export const DEPTH_FS = `#version 300 es
precision mediump float; void main(){}`;

const ROOM = `
// Taller visto en una dirección: pared de yeso, ventana y baldas desenfocadas.
float box(vec2 p, vec2 b, float s){ vec2 d=abs(p)-b; return (1.-smoothstep(-s,s,d.x))*(1.-smoothstep(-s,s,d.y)); }
const vec3 SUN=vec3(-.58,.62,.53);
vec3 windowLight(vec3 d, float s){
  vec3 w=normalize(vec3(-.86,.36,.36)); float k=dot(d,w); if(k<=.05) return vec3(0);
  vec3 r=normalize(cross(vec3(0,1,0),w)), u=cross(w,r); vec2 p=vec2(dot(d,r),dot(d,u))/k;
  float g=box(p,vec2(.52,.62),.02+s); float m=mix(1.,smoothstep(.0,.03,abs(p.x))*smoothstep(.0,.03,abs(p.y-.1)),1.-smoothstep(.05,.3,s));
  return vec3(1.,.95,.86)*g*m;
}
vec3 room(vec3 d, float s){
  float up=d.y; vec3 wall=mix(vec3(.50,.425,.345),vec3(.76,.70,.61),smoothstep(-.25,.75,up));
  float side=.5+.5*dot(normalize(vec3(d.x,0.,d.z)+1e-4),normalize(vec3(.8,0.,-.6))); wall*=mix(.62,1.12,side);
  vec3 floorC=vec3(.23,.165,.115); vec3 c=mix(floorC,wall,smoothstep(-.12-s,.02+s,up));
  return c+windowLight(d,s)*2.6;
}`;

export const BG_VS = `#version 300 es
out vec2 vN; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); vN=p; gl_Position=vec4(p,.99999,1.); }`;
export const BG_FS = `#version 300 es
precision highp float; in vec2 vN; out vec4 o; uniform vec3 uR,uU,uF; uniform float uExp; uniform sampler2D uShelf;
${ROOM}
vec3 tone(vec3 c){ c*=uExp; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5); }
void main(){ vec3 d=normalize(uF+uR*vN.x+uU*vN.y); vec3 c=room(d,.025);
  float az=atan(d.x,-d.z)/6.2831853+.5; vec2 uv=vec2(az*3.,(d.y/max(.2,length(d.xz))+.06)*1.55);
  if(uv.y>0.&&uv.y<1.){ vec4 s=texture(uShelf,vec2(uv.x,1.-uv.y)); c=mix(c,pow(s.rgb,vec3(2.2))*(.55+.6*length(c)),s.a); }
  // Luz de ventana recortada sobre la pared
  vec2 q=vec2((az-.60)*9.,(d.y-.30)*3.2); q.x+=q.y*.5; float pan=box(q,vec2(.75,.8),.1)*smoothstep(.0,.12,abs(q.x))*smoothstep(0.,.12,abs(q.y)); c+=vec3(.34,.27,.18)*pan;
  c+=(h(gl_FragCoord.xy)-.5)*.012; o=vec4(tone(c),1.); }`;

export const VS = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aM; layout(location=3) in vec3 aC;
uniform mat4 uM,uVP,uSun,uTop; uniform float uOff; out vec3 vL,vW,vN,vNL; out vec3 vMat,vCol; out vec4 vS; out vec3 vT;
void main(){ vec4 w=uM*vec4(aP,1.); vL=aP; vW=w.xyz; vNL=aN; vN=mat3(uM)*aN; vMat=aM; vCol=aC; vec3 nn=normalize(vN); float nl=dot(nn,normalize(vec3(-.58,.62,.53))); vS=uSun*vec4(w.xyz+nn*(.05+uOff*sqrt(max(0.,1.-nl*nl))),1.); vec4 t=uTop*w; vT=t.xyz*.5+.5; gl_Position=uVP*w; }`;

export const FS = `#version 300 es
precision highp float; precision highp sampler3D; precision highp sampler2DShadow;
in vec3 vL,vW,vN,vNL; in vec3 vMat,vCol; in vec4 vS; in vec3 vT; out vec4 o;
uniform int uKind; uniform vec3 uEye; uniform float uExp; uniform sampler3D uNoise; uniform sampler2DShadow uShadow; uniform sampler2D uTopD; uniform vec2 uTopR; // tamaño, altura
uniform vec3 uDry,uWet; uniform float uMoist,uGloss,uRings,uStage; uniform vec3 uGlaze; uniform float uGlazeA; uniform mat3 uNM;
uniform vec4 uStamp[20]; uniform vec4 uStampT[20]; uniform int uNS;
uniform vec4 uCut; uniform float uShOn; uniform vec4 uSel; uniform float uTh; uniform vec3 uTint,uGlaze2,uDip; uniform float uSpeck,uCoat,uRough,uDim; uniform vec4 uLamp,uBase,uBase2; uniform float uBaseY,uCrack; uniform int uTex; uniform vec4 uTexC,uTexR; uniform vec4 uGrain;
${ROOM}
vec3 tone(vec3 c){ c*=uExp*uDim; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
vec4 ns(vec3 p){ return texture(uNoise,p)*2.-1.; } // xyz gradiente, w valor
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float shadow(vec3 n, vec3 L){
  vec3 s=vS.xyz/vS.w*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) return 1.;
  float a=ign(gl_FragCoord.xy)*6.283,r=0.; float bias=.0012+.0018*(1.-max(0.,dot(n,L)));
  for(int i=0;i<12;i++){ float q=sqrt((float(i)+.5)/12.)*.0065,t=a+float(i)*2.39996; r+=texture(uShadow,vec3(s.xy+vec2(cos(t),sin(t))*q,s.z-bias)); }
  vec2 ed=smoothstep(vec2(.5),vec2(.42),abs(s.xy-.5)); return mix(1.,r/12.,ed.x*ed.y);
}
// Oclusión: cuánto cielo tapan las paredes vecinas, leyendo el relieve visto desde arriba
float occl(vec3 n){
  float y=vW.y,ao=0.,under=0.,a0=ign(gl_FragCoord.yx)*1.2566;
  for(int i=0;i<10;i++){ float a=a0+float(i)*1.2566*(i<5?1.:1.)+(i<5?0.:.63),r=i<5?.9:3.2; vec2 d=vec2(cos(a),sin(a)); vec2 uv=vT.xy+d*r/uTopR.x;
    float hh=(1.-texture(uTopD,uv).r)*uTopR.y-6.; float dh=hh-y-.08; if(i<5) under+=smoothstep(.2,2.2,hh-y)*.2; float f=.55+.45*dot(n,normalize(vec3(d.x,.6,d.y))); ao+=max(0.,atan(dh/r))/1.5708*f*(i<5?1.:1.25); }
  under*=.45*(1.-.8*max(0.,n.y)); if(uKind==1||uKind==2||uKind==3) under=0.;
  return clamp(1.-ao/10.*1.25-under,.12,1.);
}
vec3 spec(vec3 n, vec3 v, vec3 L, float rough, float f0, float sh, float ao){
  float a=max(.03,rough*rough); vec3 h=normalize(v+L); float nh=max(0.,dot(n,h)),nl=max(0.,dot(n,L)),nv=max(.05,dot(n,v)),vh=max(0.,dot(v,h));
  float D=a*a/(3.1416*pow(nh*nh*(a*a-1.)+1.,2.)); float k=a*.5; float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k))*.25; float F=f0+(1.-f0)*pow(1.-vh,5.);
  vec3 r=reflect(-v,n); float Fe=f0+(max(1.-rough,f0)-f0)*pow(1.-nv,5.);
  return vec3(1.,.93,.82)*min(D*G*F*nl,6.)*sh*2.3+room(r,rough*.75)*Fe*mix(1.,.25,rough)*ao*smoothstep(-.35,.15,r.y+(1.-rough)*.1);
}

// Texturas apretadas contra el barro. Devuelve el relieve: 0 sin tocar, -1 hundido. q en cm.
float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec2 h22(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
// Celda repetida al dar la vuelta, para que no se corte el dibujo
vec2 wrap(vec2 k,float per){ float n=floor(6.2831853*uTexC.z/per+.5); return uTexC.w>.5?k:vec2(mod(k.x,n),k.y); }
float relief(vec2 q){
  if(uTex==1){ vec2 t=q/.17; t+=.10*sin(t.yx*.63+vec2(0.,1.7)); vec2 c=floor(t),f=fract(t)-.5; float od=mod(c.x+c.y,2.); float a=od<.5?f.x:f.y,b=od<.5?f.y:f.x; float th=(.5+.5*cos(a*6.2832))*(1.-1.6*b*b); return -th*(.5+.5*h21(od<.5?vec2(c.x,7.):vec2(3.,c.y)))*(.75+.5*h21(c)); }
  if(uTex==2){ float y=q.y/.46+.06*sin(q.x*.9),r=floor(y),f=fract(y)-.5; float rope=.5+.5*cos(f*6.2832); rope=pow(rope,.7); float s=fract(q.x/.36+f*1.25+h21(vec2(r,2.))); float st=.5-.5*cos(s*6.2832); return -rope*(.55+.45*st)*(.8+.35*sin(q.x*.8+r*2.1)*.5); }
  if(uTex==3){ float x=q.x/.34+.10*sin(q.y*1.1+floor(q.x/1.36)*2.3),g=floor(x),f=abs(fract(x)-.5); float on=smoothstep(.0,.25,.96-h21(vec2(floor(g/4.),5.))*.12); return -smoothstep(.34,.10,f)*(.7+.3*h21(vec2(g,1.)))*on; }
  if(uTex==4){ vec2 t=q/1.25,c=floor(t); float d=0.; for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){ vec2 k=c+vec2(i,j),o=k+.2+.6*h22(wrap(k,1.25))-t; d+=exp(-15.*dot(o,o)); } return -.9-1.2*log(d+1e-5)/15.*-1.*-1.; }
  if(uTex==5){ float m=0.; vec2 t=q/2.15,c=floor(t); for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){ vec2 k0=c+vec2(i,j),k=wrap(k0,2.15); vec2 o=(t-k0-.5-.30*(h22(k)-.5))*2.15; float a=6.28*h21(k+9.); o=mat2(cos(a),sin(a),-sin(a),cos(a))*o; float L=.92+.22*h21(k+4.),x=o.x/L; if(abs(x)>1.) continue; float w=.44*(1.-x*x)*(1.-.28*x); float e=w-abs(o.y); float in_=smoothstep(-.02,.07,e); float mid=smoothstep(.06,.015,abs(o.y)); float v=abs(fract((o.x-abs(o.y)*.9)/.25)-.5); float ve=smoothstep(.15,.04,v)*smoothstep(0.,.12,e); m=max(m,in_*(.42+.58*max(mid,ve*.7))); } return -m; }
  if(uTex==6){ vec2 t=q/vec2(.52,.45); t.x+=.5*mod(floor(t.y),2.); vec2 c=floor(t),f=(fract(t)-.5-.13*(h22(c)-.5))*vec2(.52,.45); return -smoothstep(.135,.075,length(f)); }
  if(uTex==7){ vec2 t=q/1.7,f=(fract(t)-.5)*1.7; float r=length(f),a=atan(f.y,f.x); float pe=.56+.15*cos(a*8.); float m=smoothstep(.055,.02,abs(r-pe)); m=max(m,smoothstep(.05,.02,abs(r-.20))); m=max(m,smoothstep(.16,.05,abs(fract(a/6.2831853*8.)-.5)*r*.8)*step(.2,r)*step(r,pe)*.9); vec2 g=abs(fract(t+.5)-.5)*1.7; m=max(m,smoothstep(.05,.02,abs(length(g)-.19))); m=max(m,smoothstep(.045,.02,min(abs(g.x),abs(g.y)))*step(pe,r)*.8); return -m; }
  return 0.;
}
void main(){
  vec3 V_=normalize(uEye-vW), n=normalize(vN); vec3 L=normalize(SUN);
  if(uKind==0&&uCut.w>-900.){ if(dot(vW,uCut.xyz)>uCut.w) discard; }
  if(uKind==9){ float f=pow(1.-abs(dot(n,V_)),1.6); float ln=smoothstep(.93,1.,sin(vW.y*12.566))*.35; o=vec4(uTint,(f*.55+.07+ln)*uTh); return; }
  if(uKind==0&&!gl_FrontFacing){ float s=.5+.5*sin((vW.x+vW.y+vW.z)*14.); vec3 c=mix(uDry,uWet,.55)*(.78+.1*s)+.02; o=vec4(tone(c*1.05),1.); return; }
  if(!gl_FrontFacing) n=-n;
  vec3 alb; float rough=.7,f0=.04,spk=1.; vec3 g=vec3(0); float ao=1.;
  if(uKind==0){
    float wet=clamp(vMat.x,0.,1.)*uMoist, rg=vMat.y; vec3 p=vL;
    vec4 a=ns(p*.045),b=ns(p*.17+.3),c=ns(p*.71),e=ns(p*1.9+.7);
    // Piel del barro: ondas de los dedos, grano fino, arena y poros. uGrain = poros, arena, motas claras, motas oscuras
    vec4 e2=ns(p*3.7+.13),e3=ns(vec3(p.x*.8+p.z*.6,p.y,p.z*.8-p.x*.6)*6.3+.41); float near=clamp(1.6-.045*distance(uEye,vW),0.,1.);
    g+=a.xyz*(.02+.13*rg)+b.xyz*(.012+.10*rg)+c.xyz*(.008+.05*rg)*(1.-.5*wet)+e.xyz*(.014+.06*rg)*(1.-.55*wet);
    float gr=(.35+.9*rg)*(1.-.72*wet)*near; g+=(e2.xyz*.085+e3.xyz*.075)*gr*(.45+uGrain.y);
    float pit=smoothstep(.50,.64,c.w)*uGrain.x,pin=smoothstep(.47,.60,e2.w)*uGrain.x*near; g+=c.xyz*pit*.30*rg+e2.xyz*pin*.34*(.4+rg);
    if(uRings>0.){ float ph=vL.y*13.+atan(vL.z,vL.x)+a.w*2.; float an=1.-abs(vNL.y); g.y+=cos(ph)*.17*uRings*(.15+rg)*an; g.y+=cos(ph*2.7+b.w*3.)*.07*uRings*rg*an; }
    float inkP=0.;
    for(int i=0;i<uNS;i++){ vec3 d=p-uStamp[i].xyz; float r2=dot(d,d); if(r2>.8) continue; vec3 t=uStampT[i].xyz, bn=normalize(cross(normalize(vNL),t)); vec2 q=vec2(dot(d,t)/.62,dot(d,bn)/.48); float m=(1.-smoothstep(.35,1.,dot(q,q)))*uStamp[i].w; m*=.55+.9*smoothstep(-.3,.3,c.w+b.w*.6); if(m<=0.) continue;
      vec2 w=vec2(q.x*.62,q.y*.48-.22); float R=length(w*vec2(.72,1.))+.035*sin(q.x*5.+uStampT[i].w); float s=cos(R*82.); vec2 dr=w/max(R,.05); g+=(t*dr.x+bn*dr.y)*s*.30*m; g+=(t*q.x+bn*q.y)*-.10*m; inkP+=s*m; }
    float cav=0.;
    if(uTex>0){ vec3 nl0=normalize(vNL),d=p-vec3(uTexC.x,0.,uTexC.y); float rr=max(length(d.xz),.01); vec3 rad=vec3(d.x,0.,d.z)/rr; vec2 q; vec3 T,B; float w_;
      if(uTexC.w>.5){ q=d.xz; T=vec3(1.,0.,0.); B=vec3(0.,0.,1.); w_=smoothstep(.45,.8,nl0.y); }
      else { float P=uTexC.z; q=vec2(atan(d.z,d.x)*P,p.y); T=vec3(-rad.z,0.,rad.x); B=vec3(0.,1.,0.); w_=smoothstep(.15,.5,dot(nl0,rad)); }
      float band=uTexC.w>.5?rr:p.y; w_*=smoothstep(-.04,.04,band-uTexR.x+.05*b.w)*smoothstep(-.04,.04,uTexR.y-band+.05*b.w);
      if(w_>.001){ float px=length(fwidth(p)); float ep=max(.012,px*.7),sz=uTex==1?.17:uTex==4?1.2:uTex==5?.75:.40,am=1.-smoothstep(.35,1.1,px/sz); float h0=relief(q),hx=relief(q+vec2(ep,0.)),hy=relief(q+vec2(0.,ep));
        float soft=(.8+.25*c.w)*w_*am; vec2 gd=vec2(hx-h0,hy-h0)/ep; gd/=1.+.16*length(gd); g*=1.-.35*w_; g+=(T*gd.x+B*gd.y)*uTexR.z*soft; cav=-h0*soft; cav=mix(cav,.22*w_,1.-am); } }
    n=normalize(n+uNM*(-(g-dot(g,normalize(vNL))*normalize(vNL))));
    float patch_=.5+.5*a.w; float wetl=clamp(wet+(.5-patch_)*.55*wet*(1.-wet)*2.,0.,1.); // se seca a corros, no toda a la vez
    float tone_=1.+.055*a.w+.045*b.w+.035*c.w+.05*e.w+.06*e2.w*near; vec3 clay=mix(uDry,uWet,wetl)*tone_; clay*=1.-.30*pit*rg-.38*pin;
    clay=mix(clay,clay*vec3(1.34,1.28,1.20)+.03,smoothstep(.40,.55,ns(p*2.9+.55).w)*uGrain.z); clay=mix(clay,clay*vec3(.42,.38,.36),smoothstep(.44,.56,ns(p*2.3+.81).w)*uGrain.w);
    clay*=1.+inkP*.05; if(uBase.w>0.||uBase2.w>0.){ vec4 br=ns(vec3(p.x*.05,p.y*.62,p.z*.05)+.4); float hi=uBase2.w>0.?smoothstep(-.02,.03,vL.y-uBaseY-.07*a.w-.03*b.w):0.; vec4 q=mix(uBase,uBase2,hi); clay=mix(clay,q.rgb*(1.+.07*br.w+.03*c.w),q.a*.97); }
    clay=mix(clay,mix(mix(vCol,vec3(.55),.22),vCol,uStage)*(1.+.12*b.w),smoothstep(-1.,1.,(vMat.z+.035*b.w-.5)/max(fwidth(vMat.z)*.75,.02))*.96);
    clay*=1.-clamp(cav,0.,1.)*mix(.24,.20,uTexR.w); if(uTexR.w>0.) clay=mix(clay,clay*vec3(.34,.25,.19)+vec3(.012,.008,.005),smoothstep(.14,.62,cav+.16*c.w)*uTexR.w);
    float film=wet*smoothstep(.35,1.,vMat.x)*(1.-.35*rg);
    rough=mix(.86-.18*(1.-rg),.30+.2*rg,film); rough+=.1*b.w; f0=mix(.028,.045,film);
    alb=clay;
    if(uGlazeA>0.||uDip.x>0.){
      // Baño del borde: el segundo esmalte chorrea un poco sobre el primero
      float at=atan(vL.z,vL.x), line=uDip.y+.35*sin(at*3.+1.)+.22*sin(at*7.)+a.w*.6; float dk=uDip.x>0.?smoothstep(-.06,.10,vW.y-line):0.;
      float edge=clamp(1.-abs(a.w)*.2,0.,1.); float th=clamp(.75+.35*a.w+.2*b.w-.35*rg,.35,1.);
      vec3 g1=uGlazeA<.5?clay:uGlazeA<1.5?clay*pow(uGlaze,vec3(1.6*th))*1.25:mix(clay*.8,uGlaze,smoothstep(-.35,.45,th));
      vec3 g2=uDip.x<1.5?clay*pow(uGlaze2,vec3(1.6*th))*1.25:mix(clay*.8,uGlaze2,smoothstep(-.35,.45,th)); alb=mix(g1,g2,dk); alb*=1.-.22*smoothstep(.0,.12,vW.y-line)*(1.-smoothstep(.12,.4,vW.y-line))*step(.5,uDip.x);
      float foot=smoothstep(.12,.4,vW.y), cov=foot*max(step(.5,uGlazeA),dk); alb=mix(clay,alb,cov); rough=mix(.75,mix(uGloss,uDip.z,dk),cov); f0=mix(.03,.055,cov); n=normalize(mix(n,normalize(vN),.72*cov)); }
    if(uSpeck>0.){ vec4 k1=ns(vec3(p.x*.8+p.z*.6,p.y,p.z*.8-p.x*.6)*.41+.21),k2=ns(vec3(p.x*.6-p.y*.8,p.x*.8+p.y*.6,p.z)*.77+.6); float sp=smoothstep(.47,.56,k1.w)*.8+smoothstep(.52,.6,k2.w)*.6; alb=mix(alb,vec3(.09,.05,.03),clamp(sp,0.,1.)*.8*uSpeck); }
    if(uCrack>0.){ float rk=smoothstep(.16,.75,vMat.x); vec4 k1=ns(p*.052+.37),k2=ns(p*.19+.11); float v=abs(k1.w+.34*k2.w+.1*c.w), wd=.012+.05*rk; float cr=(1.-smoothstep(wd*.45,wd,v))*smoothstep(.02,.3,rk); alb*=1.-.88*cr; n=normalize(n+uNM*k1.xyz*cr*.5); }
    if(uCoat>0.){ rough=uCoat; f0=.045; alb*=.86; n=normalize(mix(n,normalize(vN),uTex>0?.12:.45)); }
    ao=occl(n);
    vec3 sel=uSel.xyz; if(uSel.w>0.){ float d=distance(vW,sel); float w=fwidth(d); float ring=1.-smoothstep(w*.8,w*2.4,abs(d-uSel.w)); alb=mix(alb,vec3(1.,.98,.93),ring*.8); }
  } else if(uKind==1){ // mesa de roble
    vec2 p=vW.xz; float pl=floor(p.y/11.5),fr=fract(p.y/11.5); float rnd=fract(sin(pl*91.7)*437.5); vec3 q=vec3(p.x*.012+rnd*7.,rnd*3.,p.y*.10); vec4 a=ns(q),b=ns(vec3(p.x*.045+rnd,.2,p.y*1.1));
    float gr=sin((p.y*1.5+a.w*9.+rnd*20.)*1.6)*.5+.5; alb=mix(vec3(.20,.115,.06),vec3(.36,.215,.115),gr*.55+b.w*.3+.25)*(.86+.25*rnd); alb*=1.-.35*smoothstep(.2,.7,b.w)*.6; float gap=smoothstep(.0,.02,fr)*smoothstep(1.,.98,fr); alb*=.35+.65*gap;
    vec4 st=ns(vec3(p*.02,.6)); alb=mix(alb,vec3(.62,.52,.42),smoothstep(.1,.5,st.w)*.16); n=normalize(n+vec3(b.x*.05,0.,b.z*.09)); rough=.55-.1*b.w; ao=occl(vec3(0,1,0));
  } else if(uKind==2){ // tablero con lona
    vec2 p=vW.xz*17.; float w=sin(p.x)*sin(p.y); vec4 a=ns(vec3(vW.xz*.05,.1)),b=ns(vec3(vW.xz*.23,.5)); alb=vec3(.50,.435,.345)*(1.+.07*a.w+.06*b.w)*(1.+.09*w); alb=mix(alb,uDry*1.05,smoothstep(.05,.55,a.w+b.w*.4)*.2); if(abs(n.y)<.5) alb=vec3(.42,.29,.18); else n=normalize(n+vec3(cos(p.x)*sin(p.y),0.,sin(p.x)*cos(p.y))*.12); rough=.95; f0=.02; ao=occl(vec3(0,1,0));
  } else if(uKind==3){ // cabezal del torno
    float r=length(vL.xz); vec4 a=ns(vec3(vL.xz*.06,.3)); alb=vec3(.40,.385,.36)*(1.+.1*a.w); float gv=smoothstep(.09,.0,abs(fract(r/2.2)-.5)*2.2); alb*=1.-.45*gv; alb=mix(alb,uWet*.9,smoothstep(.0,.6,a.w+.25-r*.012)*.55); n=normalize(n+uNM*vec3(vL.x/r,0.,vL.z/r)*sin(r*40.)*.03); rough=.36+.15*a.w; f0=.32; ao=occl(vec3(0,1,0));
  } else if(uKind==4){ vec4 a=ns(vL*vec3(.05,.35,.35)); alb=mix(vec3(.48,.30,.155),vec3(.70,.50,.30),.5+.5*a.w); rough=.5; }
  else if(uKind==5){ vec4 a=ns(vL*.32),b=ns(vL*.9); alb=vec3(.80,.60,.28)*(1.+.15*a.w); alb*=1.-.6*smoothstep(.15,.5,b.w); n=normalize(n+b.xyz*.35); rough=1.; f0=.02; }
  else if(uKind==6){ vec4 a=ns(vL*.09); alb=uTint*(1.+.12*a.w); alb=mix(alb,vec3(.33,.22,.15),smoothstep(.25,.6,a.w)*.25); rough=.16; f0=.05; }
  else if(uKind==7){ vec4 a=ns(vec3(vL.xz*.05,.4)); alb=vec3(.30,.235,.17); n=normalize(n+vec3(a.x,0.,a.z)*.05); rough=.05; f0=.03; }
  else if(uKind==10){ vec4 a=ns(vL*.6); alb=uTint*.04; rough=uRough+.05*a.w; f0=.92; }
  else if(uKind==11){ alb=vec3(.86,.82,.76); rough=.22; f0=.08; float fr=pow(1.-max(0.,dot(n,V_)),2.); alb=mix(alb,vec3(.86,.70,.72),fr*.6); }
  else if(uKind==12){ vec4 a=ns(vec3(vW.xz*.06,.2)),b=ns(vec3(vW.xz*.33+a.xz*.5,.7)); float cr=smoothstep(-.45,.35,a.w+b.w*.6); alb=mix(vec3(.085,.032,.012),vec3(.36,.19,.085),cr); n=vec3(0,1,0); rough=mix(.06,.28,cr); f0=.03; }
  else if(uKind==13){ vec4 a=ns(vL*.13),b=ns(vL*.7); alb=uTint*(1.+.16*a.w+.14*b.w); n=normalize(n+uNM*b.xyz*.12*uRough); rough=.35+.6*uRough; f0=.035; }
  else if(uKind==14){ vec4 a=ns(vec3(vW.xz*.021,.3)),b=ns(vec3(vW.xz*mat2(.8,.6,-.6,.8)*.19,.13)),c=ns(vec3(vW.zx*mat2(.96,.28,-.28,.96)*.293,.81)); alb=vec3(.56,.52,.46)*(1.+.07*a.w); alb=mix(alb,vec3(.30,.24,.19),smoothstep(.38,.5,b.w)*.7); alb=mix(alb,vec3(.74,.71,.66),smoothstep(.36,.48,c.w)*.6); rough=.34; f0=.045; ao=abs(n.y)>.5?occl(n):1.; }
  else if(uKind==15){ vec2 q=vW.xy/vec2(10.2,10.2); vec2 id=floor(q),fr=fract(q); float r1=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5),r2=fract(r1*57.3),r3=fract(r1*91.7); vec2 e=min(fr,1.-fr); float gt=smoothstep(.012,.03,min(e.x,e.y)); vec4 a=ns(vW*vec3(.03,.03,.03)+r1);
    alb=mix(vec3(.23,.34,.30),vec3(.40,.50,.44),r2)*(1.+.12*a.w); alb=mix(vec3(.50,.47,.41),alb,gt); n=normalize(n+vec3((r2-.5)*.10+a.x*.05,(r3-.5)*.10+a.y*.05,0.)); rough=mix(.9,.13,gt); f0=.05; ao=.55+.45*smoothstep(0.,16.,vW.y); }
  else if(uKind==17){ vec4 a=ns(vW*.011),b=ns(vW*.05); alb=uTint*(1.+.14*a.w+.07*b.w); rough=.9; ao=.5+.5*smoothstep(0.,22.,vW.y); }
  else if(uKind==18){ alb=vec3(.02); rough=.03; f0=.9; }
  else if(uKind==19){ float k=smoothstep(0.,1.,vL.y/3.2); vec3 fl=mix(vec3(1.,.78,.38),vec3(1.,.42,.10),k)*(3.4-1.4*k)/max(uDim,.2); o=vec4(tone(fl),1.); return; }
  else if(uKind==20){ alb=uTint*.35; rough=.04; f0=.16; }
  else { vec4 a=ns(vL*.2); alb=vec3(.52,.5,.47)*(1.+.08*a.w); rough=.28; f0=.5; }
  if((uKind>=4&&uKind<=8)||uKind==10||uKind==11||uKind==13||uKind==20) ao=mix(1.,occl(n),.6);
  float sh=uShOn>0.?shadow(normalize(vN),L):1.; float nl=dot(n,L); float dif=clamp(nl,0.,1.)*smoothstep(-.05,.38,nl)*sh;
  vec3 sky=mix(vec3(.30,.235,.18),vec3(.66,.64,.62),.5+.5*n.y); vec3 fill=vec3(.80,.86,.95)*max(0.,dot(n,normalize(vec3(-.86,.36,.36))))*.42+vec3(.55,.40,.27)*max(0.,dot(n,normalize(vec3(.9,.05,-.2))))*.24;
  vec3 multi=mix(vec3(1.),alb*1.5+.2,1.-ao); // rebote de color dentro del cuenco
  vec3 c=alb*(vec3(1.,.90,.76)*dif*2.3+(sky*.62+fill)*ao*multi); if(uKind==8||uKind==3) c*=.7;
  if(uLamp.w>0.){ vec3 l=uLamp.xyz-vW; float d2=dot(l,l); c+=alb*vec3(1.,.55,.22)*uLamp.w*(.25+.75*max(0.,dot(n,l/sqrt(d2))))/(1.+d2*.035)*mix(.5,1.,ao); }
  vec3 sT=uKind==10?uTint:uKind==20?mix(vec3(1.),uTint*2.,.6):vec3(1.); c+=sT*spec(n,V_,L,clamp(rough,.05,1.),f0,sh*step(0.,nl),ao);
  float fade=1.; if(uKind==1){ fade=1.-smoothstep(46.,82.,length(vW.xz)); }
  o=vec4(tone(c),fade); }`;
