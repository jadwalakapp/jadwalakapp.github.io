/* Lights each nail as a real curved surface: lacquer, metal, flakes and stones reflecting a photographed room.
   Rooms: Poly Haven HDRIs (CC0), packed as log-encoded JPGs in light/. Needs WebGL2; nails.js has a plain fallback. */
const GLN = (() => {
  const { clamp, mix, ss } = NAIL, TH = .98, R0 = .5 / Math.sin(TH), HW = R0 * TH;
  let gl, cvs, prog, u = {}, tex = {}, rooms = {}, room, pho = { w: 1, h: 1 }, dead = false, busy = false, roomK, shown, gen = 0;
  const VS = `#version 300 es
const vec2 v[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));void main(){gl_Position=vec4(v[gl_VertexID],0,1);}`;
  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
out vec4 O;
uniform float uH,uPx,uPhi,uR,uMid,uYA,uB,uL,uK,uGloss,uCov,uRel,uFoil,uSeed,uCa,uWt,uEm,uNl,uGrain,uPw,uBl,uBedOk,uTipOp;
uniform vec2 uOrg,uA,uQ,uU,uPS,uLn;uniform vec4 uPose,uFb,uAb;uniform vec3 uCv[33];
uniform vec3 uSkin,uBase,uC2,uTint,uHc,uBed,uSh[9],uEk;uniform mat3 uE;uniform int uFin,uNb;uniform vec4 uBd[48];
uniform sampler2D uArt,uMet,uSdf,uEnv,uPho,uOri,uLow;
const float PI=3.14159265;
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h3(vec2 p,float s){return vec3(pcg(uvec3(ivec3(ivec2(floor(p))+ivec2(4096),int(s)+77))))/4294967295.;}
float vn(vec2 p,float s){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h3(i,s).x,h3(i+vec2(1,0),s).x,f.x),mix(h3(i+vec2(0,1),s).x,h3(i+vec2(1,1),s).x,f.x),f.y);}
float fbm(vec2 p,float s){return .5*vn(p,s)+.25*vn(p*2.1,s+1.)+.125*vn(p*4.3,s+2.)+.0625*vn(p*8.7,s+3.);}
vec3 cur(float y){float t=clamp(y/uL*32.,0.,32.);int i=int(min(t,31.));return mix(uCv[i],uCv[i+1],t-float(i));}
float SD(vec2 f){return texture(uSdf,(f-uFb.xy)*uFb.zw).r;}
vec4 ART(vec2 f){return texture(uArt,(f-uAb.xy)*uAb.zw);}
vec4 MET(vec2 f){return texture(uMet,(f-uAb.xy)*uAb.zw);}
/* the room behind the camera */
vec3 envL(vec3 r,float lod){vec3 d=uE*r;return textureLod(uEnv,vec2(atan(d.z,d.x)/(2.*PI)+.5,acos(clamp(d.y,-1.,1.))/PI),lod).rgb*uEk;}
vec3 irr(vec3 n){vec3 d=uE*n;float x=d.x,y=d.y,z=d.z;return max((uSh[0]*.282095+uSh[1]*.488603*y+uSh[2]*.488603*z+uSh[3]*.488603*x+uSh[4]*1.092548*x*y+uSh[5]*1.092548*y*z+uSh[6]*.315392*(3.*z*z-1.)+uSh[7]*1.092548*x*z+uSh[8]*.546274*(x*x-y*y))*uEk,vec3(.05));}
/* what lies beside the finger comes from her own photo, so chrome and edges pick up her skin and table */
vec3 near(vec3 r,vec2 P){vec2 q=P+r.xy/(abs(r.z)+.4)*uWt*1.15;return lin(textureLod(uPho,q/uPS,uNl).rgb);}
vec3 look(vec3 r,vec2 P,float lod){float hz=smoothstep(-.12,.42,r.z);return mix(near(r,P)*.7,envL(r,lod)*uK*uHc,hz);}
vec3 ph(vec3 n){return vec3(uQ*n.x+uU*n.y,n.z);}
vec3 rf(vec3 n){return 2.*n.z*n-vec3(0,0,1);}
vec3 hue(float t){return .5+.5*cos(6.28318*(t+vec3(0.,.33,.67)));}
float fres(float c,float f0){return f0+(1.-f0)*pow(clamp(1.-c,0.,1.),5.);}
/* one layer of flakes: each is a tiny mirror lying at its own angle */
vec3 flakes(vec2 st,float cell,float sd,float spread,vec3 Nc,vec3 tS,vec3 ay,vec2 P,vec3 tint,float holo,out float cov){
  vec2 g=st/cell,i=floor(g),f=fract(g);float bd=9.,b2=9.;vec2 bi=i;
  for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 o=vec2(a,b);vec3 r=h3(i+o,sd);float d=length(o+r.xy-f);if(d<bd){b2=bd;bd=d;bi=i+o;}else if(d<b2)b2=d;}
  vec3 h=h3(bi,sd+31.),k=h3(bi,sd+57.);cov=smoothstep(.0,.12,b2-bd)*step(.12,k.x);
  vec2 t=(h.xy-.5)*2.;t*=.35+.65*length(t);vec3 n=normalize(Nc+(tS*t.x+ay*t.y)*spread);vec3 N=ph(n),r=rf(N);
  vec3 e=look(r,P,3.2);if(holo>0.)e*=mix(vec3(1.),hue(dot(r.xy,vec2(.9,.6))*1.6+h.z*.22+st.y*.35)*1.7,holo);
  return e*tint*(.55+.9*k.y);
}
void main(){
  vec2 T=vec2(gl_FragCoord.x,uH-gl_FragCoord.y),p=(T-uOrg)/uPx;float sp=uPose.x,cp=uPose.y,sf=uPose.z,cf=uPose.w;
  float y=p.y/cp,X=p.x+uMid,ca=1.,raw=0.,rho=uR;vec3 c;
  for(int i=0;i<5;i++){c=cur(y);rho=uR*c.x;raw=(X-sf*(c.y-rho))/rho;float a=clamp(raw,-1.,1.);ca=sqrt(1.-a*a);y=(p.y+uYA-sp*(cf*(c.y-rho)+rho*ca))/cp;}
  float al=asin(clamp(raw,-1.,1.)),sa=sin(al),s=rho*(al-uPhi),sil=(1.-abs(raw))*rho;vec2 f=vec2(s,y);
  float sd=SD(f),fw=clamp(length(vec2(dFdx(sd),dFdy(sd))),.3/uPx,2.2/uPx);float cov=clamp(.5-sd/fw,0.,1.)*clamp(sil*uPx+.5,0.,1.);
  /* ---- shadow it leaves on the skin and on whatever is under the tip ---- */
  vec2 lf=vec2(p.x*${(TH / Math.sin(TH)).toFixed(4)}/max(cf,.5),y);float ext=smoothstep(uB-.2,uB+.6,lf.y),s0=max(SD(lf),0.),s1=SD(lf+uLn*(.05+.2*ext));
  float sh=.40*exp(-s0/.034)*(1.-.72*ext)+.20*exp(-s0/.14)*(1.-.35*ext);sh=1.-(1.-sh)*(1.-.40*smoothstep(.10+.14*ext,-.12-.06*ext,s1));sh*=smoothstep(.44,.26,s0);
  vec2 P=uA+(uQ*p.x+uU*p.y)*uWt;vec3 bg=lin(textureLod(uPho,P/uPS,2.).rgb),sc=min(uSkin*vec3(.24,.15,.12),bg*vec3(.55,.42,.38));sc=mix(sc,bg*lin(uBase)*.7,.22);
  if(cov<.002){O=vec4(pow(sc,vec3(1./2.2))*sh,sh);return;}
  /* ---- surface ---- */
  vec3 ex=vec3(1,0,0),n0=vec3(0,sp,cp),ay=vec3(0,cp,-sp),Nc=ex*sa+n0*ca,tS=ex*ca-n0*sa;
  vec2 e=vec2(.014,0.),g=vec2(SD(f+e.xy)-SD(f-e.xy),SD(f+e.yx)-SD(f-e.yx))/.028;
  float bv=smoothstep(-.055,.004,sd);bv*=bv;
  vec2 wv=(vec2(vn(f*vec2(2.4,1.3),uSeed+3.),vn(f*vec2(2.0,1.5),uSeed+9.))-.5)*.10+(vec2(vn(f*vec2(6.,3.5),uSeed+4.),vn(f*vec2(5.,4.),uSeed+5.))-.5)*.022;
  Nc=normalize(Nc-ay*c.z);vec3 Nf=normalize(Nc+(tS*g.x+ay*g.y)*bv*.8+tS*wv.x+ay*wv.y);
  vec4 art=ART(f),met=MET(f);
  if(uRel>0.){float d=max(1.5/uAb.z/float(textureSize(uArt,0).x),.012);vec2 q=vec2(d,0.);vec2 ga=vec2(ART(f+q.xy).a-ART(f-q.xy).a,ART(f+q.yx).a-ART(f-q.yx).a);Nf=normalize(Nf-(tS*ga.x+ay*ga.y)*uRel);
    Nf=normalize(Nf+(tS*(vn(f*7.,uSeed+12.)-.5)+ay*(vn(f*7.,uSeed+13.)-.5))*uRel*.10*art.a);}
  float occ=(1.-.13*exp(min(sd,0.)/.016))*(1.-.30*smoothstep(uB+.1,uB-.3,y)*exp(min(sd,0.)/.075));
  vec2 lu=vec2(p.x/uPw+.5,p.y/uBl);float brd=texture(uLow,lu).r*2.,fine=texture(uLow,lu).g*2.;brd=mix(brd,mix(1.,brd,.55),smoothstep(uB,uB+.6,y));
  vec3 base=uBase,col,Np,R;float cL;
  vec3 paint=lin(base*(1.-art.a)+art.rgb)*.86+.0035;
  /* ---- stones and pearls sitting on top ---- */
  float bk=-1.,ba=0.;vec2 bd=vec2(0);float bo=1.;
  for(int i=0;i<uNb;i++){vec4 b=uBd[i];vec2 d=(f-b.xy)/b.z;float l=length(d),ed=(1.-l)*b.z*uPx;if(ed>-.7){bk=b.w;bd=d/max(l,1.001);ba=clamp(ed+.5,0.,1.);}else bo*=1.-.6*exp(-(l-1.)*3.2);vec2 d2=(f+uLn*b.z*.9-b.xy)/b.z;bo*=1.-.35*smoothstep(1.35,.6,length(d2))*step(1.,l);}
  occ*=bo;
  Np=ph(Nf);R=rf(Np);
  float l0=log2(max(max(length(dFdx(R)),length(dFdy(R)))*81.5,1.));l0=clamp(l0+.35,.9,4.5);
  float nv=clamp(Np.z,mix(.12,.34,bv),1.);vec3 E=irr(Np)*uK*uTint*occ*brd,E0=uK*uTint*brd*vec3(1.);
  float F=fres(nv,.046)*uGloss;vec3 refl=look(R,P,l0);{float q=lum(refl)/max(uK,.05);refl*=mix(.36,1.,smoothstep(.35,2.2,q))+1.15*smoothstep(2.5,10.,q);}refl*=mix(1.,occ,.6);
  /* ---- what is under a see-through colour ---- */
  float tip=smoothstep(uB-.10,uB+.10,y+.30*s*s-.05);
  vec3 bed=mix(uBed*E,lin(textureLod(uOri,P/uPS,0.).rgb),uBedOk)*mix(1.,fine,1.-uBedOk),behind=lin(textureLod(uPho,(P+N0(Np)*uWt)/uPS,1.2).rgb);
  vec3 under=mix(bed,mix(behind,vec3(.80,.73,.65)*E,uTipOp),tip);
  if(uFin==2)under=mix(under,vec3(.93,.90,.88)*E,.55);   /* see-through colours go over a milky base, as in a salon */
  if(uFin==1){            /* matte */
    vec3 rr=look(normalize(R+vec3(0,0,.35)),P,5.6);col=paint*E*1.04+rr*(fres(nv,.05)*.75)+paint*pow(1.-nv,3.)*E*.35;
    col*=1.+(vn(f*90.,uSeed)-.5)*.05;
  }else if(uFin==2){      /* jelly */
    float th=(.95+.75*(1./max(nv,.35)-1.))*(1.+.35*tip);vec3 tr=pow(mix(vec3(1.),lin(base*(1.-art.a)+art.rgb),.86)+.004,vec3(th));
    vec3 jb=lin(base);float mx=max(jb.r,max(jb.g,jb.b)),st=(mx-min(jb.r,min(jb.g,jb.b)))/max(mx,.02);float mk=mix(.66,.15,smoothstep(.35,.88,st));col=mix(under*tr*.97,jb*E*.92,clamp(mk+.12*tip,0.,1.));col=mix(col,paint*E,art.a*.85);col+=refl*F;
  }else if(uFin==3){      /* shimmer */
    float k,cl=max(.013,1.25/uPx);vec3 fl=flakes(f,cl,uSeed,.85,Nf,tS,ay,P,mix(paint,vec3(1.),.35),0.,k);
    float glow=pow(clamp(nv,0.,1.),2.);col=paint*E*(.62+.35*glow)+fl*.34*k+refl*F;
  }else if(uFin==4||uFin==8){ /* glitter, holographic */
    float ho=uFin==8?1.:0.,k1,k2,k3,mn=1.3/uPx;vec3 t1=mix(paint,vec3(1.),ho>0.?.55:.16),bs=paint*E*.32;
    vec3 a=flakes(f+vec2(.31),max(.018,mn),uSeed+5.,1.15,Nf,tS,ay,P,t1,ho,k1),b=flakes(f,max(ho>0.?.022:.036,mn*1.5),uSeed,.95,Nf,tS,ay,P,t1*1.15,ho,k2);
    col=bs;col=mix(col,a*1.0+paint*E*.14,k1*.92);float big=step(.42,vn(floor(f/max(.036,mn*1.5)),uSeed+8.));col=mix(col,b*1.15+paint*E*.12,k2*big);col=col*.93+refl*F;
  }else if(uFin==5){      /* mirror chrome */
    vec3 t=lin(base*(1.-art.a)+art.rgb);t=mix(t,vec3(lum(t)),.05)*.93+.03;vec3 r2=look(R,P,max(l0,1.1));col=r2*mix(t,vec3(1.),pow(1.-nv,5.))*mix(1.,occ,.7);col+=refl*F*.55;
    if(art.a>.01&&uRel<=0.)col=mix(col,paint*E+refl*F,art.a);
  }else if(uFin==6){      /* cat eye */
    float q=s*cos(uCa)+(y/uL-.5)*1.25*sin(uCa)+.035*sin(y*2.7+uSeed)+(fbm(f*vec2(3.,2.),uSeed+20.)-.47)*.12;q-=dot(uLn,vec2(.10,.0));
    float b1=exp(-pow(q/.075,2.)),b2=exp(-pow(q/.21,2.)),k;vec3 lt=mix(paint*1.9+.02,vec3(lum(paint))*1.5+.05,.12);
    vec3 fl=flakes(f,max(.012,1.25/uPx),uSeed+2.,.55,Nf,tS,ay,P,mix(lt,vec3(1.),.2),0.,k);
    float gr=.8+.4*vn(f*60.,uSeed);col=paint*E*.26+lt*E*(b1*1.55+b2*.62)*gr+fl*k*(.10+.55*b1+.18*b2)+refl*F;
  }else if(uFin==7){      /* pearl, the glazed look */
    vec3 r3=look(normalize(R+vec3(0,0,.12)),P,3.4);float q=nv*1.15+s*.35+y*.12+uSeed*.013;vec3 flm=mix(vec3(1.),.55+.75*hue(q),.42);
    col=paint*E*.86+r3*flm*(.17+.30*pow(1.-nv,2.))+refl*F*.9;
  }else{                  /* lacquer */
    vec3 op=paint*E;col=mix(under*mix(vec3(1.),lin(base)+.1,.35*uCov),op,max(uCov,art.a));col=col*(1.-F)+refl*F;
  }
  if(uCov<1.&&uFin!=0&&uFin!=2)col=mix(under+refl*F,col,max(uCov,art.a));
  /* glitter laid over part of the nail */
  if(met.g>.004){float k1,k2;float mn=1.3/uPx;vec3 t=mix(uC2,vec3(1.),.12);vec3 a=flakes(f+.17,max(.02,mn),uSeed+41.,1.1,Nf,tS,ay,P,t,0.,k1),b=flakes(f,max(.04,mn*1.6),uSeed+43.,.95,Nf,tS,ay,P,t*1.15,0.,k2);
    float r1=h3(f/max(.02,mn),uSeed+47.).x,r2=vn(floor(f/max(.04,mn*1.6))*.93,uSeed+48.);vec3 gl2=uC2*E*.25;gl2=mix(gl2,a,k1*.9);gl2=mix(gl2,b*1.1,k2*step(.45,r2));col=mix(col,gl2*.95+refl*F,smoothstep(0.,1.,met.g*1.6-.6*r1));}
  /* gold leaf, foil and lines */
  if(met.r>.004){float d=max(1.5/uAb.z/float(textureSize(uMet,0).x),.01);vec2 q=vec2(d,0.),gm=vec2(MET(f+q.xy).r-MET(f-q.xy).r,MET(f+q.yx).r-MET(f-q.yx).r);
    vec2 cr=(vec2(fbm(f*13.,uSeed+61.),fbm(f*13.,uSeed+67.))-.47)*uFoil*1.5;vec3 Ng=normalize(Nf-(tS*gm.x+ay*gm.y)*(.55-.42*uFoil)+tS*cr.x+ay*cr.y),gp=ph(Ng),r=rf(gp);
    vec3 m=lin(art.a>.01?art.rgb/art.a:vec3(.9,.72,.36));m=mix(m,m*m*1.25+.02,.35);vec3 gc=look(r,P,max(l0,1.8+uFoil*.9))*m*1.45+m*E*.10;gc+=look(r,P,.6)*.03;col=mix(col,gc,smoothstep(.15,.75,met.r));}
  if(bk>=0.){vec3 nail=col;float l=length(bd),z=sqrt(max(1.-l*l,0.));
    if(bk<.5){            /* pearl */
      vec3 n=normalize(tS*bd.x+ay*bd.y+Nc*z),N=ph(n),r=rf(N);vec3 a=vec3(.90,.85,.80)*mix(vec3(1.),.7+.6*hue(N.z*.9+.12),.22);col=a*irr(N)*uK*uTint*brd*(.62+.38*z)+look(r,P,3.6)*.13+look(r,P,.6)*fres(N.z,.05);
    }else if(bk<2.5){     /* cut crystal */
      float an=atan(bd.y,bd.x)+.2,k8=floor(an/(PI/4.)),a8=(k8+.5)*PI/4.-.2,k16=floor(an/(PI/8.)),a16=(k16+.5)*PI/8.-.2;vec3 n;float id;
      float tb=.52+.05*cos(8.*(an));if(l<tb){n=Nc;id=1.;}else if(l<.80){n=normalize(Nc+(tS*cos(a8)+ay*sin(a8))*.72);id=2.+k8;}else{n=normalize(Nc+(tS*cos(a16)+ay*sin(a16))*1.35);id=20.+k16;}
      vec3 N=ph(n),r=rf(N),k=h3(vec2(id,bk),uSeed+floor(bd.x*0.)),t=bk<1.5?vec3(.97,.985,1.):mix(uC2,vec3(1.),.15);
      float a2=floor((atan(bd.y,bd.x)+k.x)*2.55);vec3 k2=h3(vec2(a2,id),uSeed+7.);vec3 in1=normalize(vec3((k2.xy-.5)*1.9,.55));
      vec3 inn=look(in1,P,2.2)*mix(vec3(1.),.4+1.2*hue(k2.z),.35);col=t*(inn*(.18+.75*k2.y)+.05*E)+look(r,P,1.2)*(.10+fres(N.z,.09));col*=1.-.35*smoothstep(.9,1.,l);
    }else if(bk<3.5){     /* water drop */
      vec3 n=normalize(tS*bd.x+ay*bd.y+Nc*(z+.35)),N=ph(n),r=rf(N);vec2 f2=f-bd*.02;vec4 a=ART(f2);vec3 b=lin(uBase*(1.-a.a)+a.rgb)*.86;float cs=dot(bd,-uLn/max(length(uLn),.01));
      col=b*E0*(.62+.75*smoothstep(-.2,1.,cs)*(1.-z*.5))+look(r,P,.4)*fres(N.z,.05)*1.25;col*=1.-.30*smoothstep(.78,1.,l);
    }else{                /* metal stud */
      vec3 n=normalize(tS*bd.x+ay*bd.y+Nc*(z+.25)),r=rf(ph(n));col=look(r,P,1.6)*vec3(1.,.76,.38)*1.25;}
    col=mix(nail,col,ba);
  }
  col*=mix(1.,.94,smoothstep(-.02,.0,sd));
  /* film response, grain, edge */
  col=mix(col,.74+.27*(1.-exp(-(col-.74)/.30)),step(.74,col));vec3 g8=pow(clamp(col,0.,1.),vec3(1./2.2));
  vec2 gp=P/1.35;g8+=((vn(gp,7.)+vn(gp*1.7,8.))*.5-.5)*uGrain;
  vec3 sc8=pow(sc,vec3(1./2.2));O=vec4(clamp(g8,0.,1.)*cov+sc8*sh*(1.-cov),cov+sh*(1.-cov));
}`.replace('N0(Np)', '(-(Np.xy)*.07)');

  function start() {
    gen++;
    cvs = document.createElement('canvas'); cvs.width = 640; cvs.height = 1024; gl = cvs.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false }); if (!gl) throw Error('no webgl2');
    cvs.addEventListener('webglcontextlost', e => { e.preventDefault(); if (e.target != cvs) return; dead = true; if (tries++ < 6) revive() });
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog); const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(prog, i), k = a.name.replace('[0]', ''); u[k] = gl.getUniformLocation(prog, a.name) }
    ['uArt', 'uMet', 'uSdf', 'uEnv', 'uPho', 'uOri', 'uLow'].forEach((k, i) => { tex[k] = gl.createTexture(); gl.uniform1i(u[k], i); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[k]); par(gl.LINEAR, gl.CLAMP_TO_EDGE) });
    gl.bindVertexArray(gl.createVertexArray()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  }
  const par = (min, wrap) => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE) };
  const unit = k => { gl.activeTexture(gl.TEXTURE0 + ['uArt', 'uMet', 'uSdf', 'uEnv', 'uPho', 'uOri', 'uLow'].indexOf(k)); gl.bindTexture(gl.TEXTURE_2D, tex[k]) };
  const put = (k, src, mips) => { unit(k); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); par(mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, gl.CLAMP_TO_EDGE); if (mips) gl.generateMipmap(gl.TEXTURE_2D) };

  /* ---- rooms ---- */
  async function loadRoom(k) {
    if (rooms[k]) return rooms[k]; const E = ROOMS[k], im = new Image; im.src = 'light/' + k + '.jpg' + (window.VER || ''); await im.decode(); const w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, w, h).data, lut = Float32Array.from({ length: 256 }, (_, i) => (2 ** (i / 255 * E.m) - 1) / 16); let a = new Float32Array(w * h * 4); for (let i = 0; i < a.length; i++) a[i] = i % 4 == 3 ? 1 : lut[d[i]];
    /* blurred copies are made from true light, not from pixel values, so a window stays bright when it softens */
    const L = [[w, h, a]]; for (let W = w, H = h; W > 1 || H > 1;) { const x = Math.max(1, W >> 1), y = Math.max(1, H >> 1), b = new Float32Array(x * y * 4); for (let j = 0; j < y; j++) for (let i = 0; i < x; i++) for (let q = 0; q < 4; q++) { const X = i * 2, Y = j * 2, X1 = Math.min(W - 1, X + 1), Y1 = Math.min(H - 1, Y + 1); b[(j * x + i) * 4 + q] = (a[(Y * W + X) * 4 + q] + a[(Y * W + X1) * 4 + q] + a[(Y1 * W + X) * 4 + q] + a[(Y1 * W + X1) * 4 + q]) / 4 } L.push([x, y, b]); a = b; W = x; H = y }
    return rooms[k] = { ...E, L }
  }
  async function useRoom(k) { const r = await loadRoom(k); roomK = k; if (room == r) return; room = r; if (!gl || dead) return; unit('uEnv'); r.L.forEach(([w, h, a], i) => gl.texImage2D(gl.TEXTURE_2D, i, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, a)); par(gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT); gl.uniform3fv(u.uSh, r.sh.flat()) }
  const N3 = v => { const l = Math.hypot(...v) || 1; return v.map(a => a / l) }, X3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], D3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /* turn the room so its window stands where the light in the photo comes from, ceiling up */
  function aim(l) { const L = N3([l.x, l.y, l.z ?? .62]), up = N3([0, -.62, .78]), D = N3(room.d), Y = [0, 1, 0], f = (a, b) => { const s = N3(X3(a, b)); return [a, X3(s, a), s] }, A = f(L, up), B = f(D, Y), m = []; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) m.push(B[0][r] * A[0][c] + B[1][r] * A[1][c] + B[2][r] * A[2][c]); return m }
  const irr = d => { const [x, y, z] = d, b = [.282095, .488603 * y, .488603 * z, .488603 * x, 1.092548 * x * y, 1.092548 * y * z, .315392 * (3 * z * z - 1), 1.092548 * x * z, .546274 * (x * x - y * y)]; return [0, 1, 2].map(c => b.reduce((s, v, i) => s + v * room.sh[i][c], 0)) };

  /* ---- her photo, for reflections and see-through colours ---- */
  function setPhoto(clean, orig) { shown = [clean, orig]; if (dead || !gl) return; const s = Math.min(1, 1280 / Math.max(clean.width, clean.height)), sm = c => { if (s == 1) return c; const o = document.createElement('canvas'); o.width = Math.round(c.width * s); o.height = Math.round(c.height * s); const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, o.width, o.height); return o }; put('uPho', sm(clean), true); put('uOri', sm(orig || clean), true); pho = { w: clean.width, h: clean.height, s } }

  /* ---- distance to the outline, in nail widths ---- */
  const sdCache = new Map;
  function sdf(e, L, key, q) {
    let o = sdCache.get(key); if (o) return o; const N = q > 30 ? 72 : 44, P = [], yy = i => L * (.5 - .5 * Math.cos(Math.PI * i / N)); for (let i = 0; i <= N; i++) P.push([e(yy(i))[0], yy(i)]); for (let i = N; i >= 0; i--) P.push([e(yy(i))[1], yy(i)]);
    const x0 = -1.06, y0 = -.46, w = 2.12, h = L + .92, W = Math.round(w * q), H = Math.round(h * q), a = new Float32Array(W * H), n = P.length;
    const ax = P.map((p, i) => [p[0], p[1], P[(i + 1) % n][0] - p[0], P[(i + 1) % n][1] - p[1]]).map(q => [...q, 1 / Math.max(1e-12, q[2] * q[2] + q[3] * q[3])]);
    for (let j = 0; j < H; j++) { const y = y0 + (j + .5) / H * h; for (let i = 0; i < W; i++) { const x = x0 + (i + .5) / W * w; let m = 9, ins = false; for (let k = 0; k < n; k++) { const q = ax[k], dx = x - q[0], dy = y - q[1], t = clamp((dx * q[2] + dy * q[3]) * q[4], 0, 1), ex = dx - q[2] * t, ey = dy - q[3] * t, d = ex * ex + ey * ey; if (d < m) m = d; const yb = q[1] + q[3]; if ((q[1] > y) != (yb > y) && x < q[2] * (y - q[1]) / q[3] + q[0]) ins = !ins } a[j * W + i] = ins ? -Math.sqrt(m) : Math.sqrt(m) } }
    o = { a, W, H, b: [x0, y0, 1 / w, 1 / h] }; if (sdCache.size > 160) sdCache.clear(); sdCache.set(key, o); return o
  }
  /* how the finger is turned: phi rolls it, psi tips it away from the camera */
  function pose(n) {
    const phi = n.phi || 0, psi = n.psi ?? .2, hi = Math.sin(Math.min(phi + TH, Math.PI / 2)), lo = Math.sin(Math.max(phi - TH, -Math.PI / 2)), sp = Math.sin(psi), cp = Math.cos(psi), sf = Math.sin(phi), cf = Math.cos(phi), am = Math.asin((hi + lo) / 2);
    return { phi, psi, sp, cp, sf, cf, Wt: n.W / (R0 * (hi - lo)), mid: R0 * (hi + lo) / 2 - sf * R0, yA: sp * R0 * (Math.cos(am) - cf), key: [n.W, n.L, phi, psi].map(v => v.toFixed(2)).join() + (n.t ? n.t[5].map(v => v.toFixed(3)).join() : '') }
  }
  /* her traced cuticle line, unrolled from the picture onto the flat nail */
  const flats = new WeakMap;
  function flat(n, G) {
    if (!n.t || Math.abs(G.phi) > .42) return null; let o = flats.get(n.t); if (o && o.key == G.key) return o; const side = j => { const p = n.t.map(t => { const x = t[j] * n.W / G.Wt, y = t[0] * n.L / G.Wt, a = Math.asin(clamp((x + G.mid + G.sf * R0) / R0, -1, 1)); return [(y + G.yA - G.sp * R0 * (Math.cos(a) - G.cf)) / G.cp, R0 * Math.sin(clamp(a - G.phi, -1.4, 1.4))] }).sort((a, b) => a[0] - b[0]); return p };
    const l = side(1), r = side(2), y0 = Math.min(l[0][0], r[0][0]); for (const p of [l, r]) for (const q of p) q[0] = Math.max(0, q[0] - Math.min(.06, Math.max(0, y0))); o = { key: G.key, l, r }; flats.set(n.t, o); return o
  }
  const cvN = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  let aC, mC;
  /* n: a nail in photo pixels (x,y,a,W,L + Wt true width, phi roll, psi tilt); ctx already maps photo pixels to its own */
  /* slot: for live video. Keeps one finger's painted design on the graphics chip between frames, so a frame only has to light it */
  function draw(ctx, n, d, f, env, Z = 1, S = 1.6, slot) {
    const G = pose(n), { Wt, phi, psi, sp, cp, sf, cf, mid, yA } = G, R = R0, W1 = n.W / Wt; let px = Math.max(14, Wt * Z * clamp(S / Math.max(1, env.soft * Z), .45, S)), b = n.L / Wt / cp;
    if (slot && air?.gen != gen) slot = null; if (slot) { if (slot.gen != gen) { slot.gen = gen; slot.key = 0; slot.tex = Object.fromEntries(['uArt', 'uMet', 'uSdf'].map(k => [k, gl.createTexture()])) } if (slot.px && px < slot.px * 1.3 && px > slot.px * .6) px = slot.px; else slot.px = px; b = slot.b ||= b }
    const L = NAIL.total({ b }, d), b0 = Math.min(b, L), key = slot && [d.shape, d.len, d.c, d.finish, d.art, d.seed, d.txt, d.metal, d.pic, slot.v, px | 0].join('|'), hit = slot && slot.key == key, mine = tex, still = pho; if (slot) { tex = { ...tex, ...slot.tex, uPho: air.tex, uOri: air.tex }; pho = air; unit('uPho'); unit('uOri') }
    /* tile */
    const m = .52, w = Math.ceil((W1 + m * 2) * px), h = Math.ceil((L * cp + m * 2 + .12) * px), ox = w / 2, oy = m * px; if (cvs.width < w || cvs.height < h) { cvs.width = Math.max(cvs.width, w); cvs.height = Math.max(cvs.height, h) }
    /* paint the design flat */
    const e0 = hit ? slot.K.e0 : NAIL.outline(d, L, b, flat(n, G)), e = y => e0(y).map(v => R0 * Math.asin(clamp(v / R0, -.98, .98))), D = hit ? slot.K.D : sdf(e, L, [d.shape, L.toFixed(2), b.toFixed(2), n.t ? G.key + (slot ? 's' + f + slot.v : '') : 0, px > 90].join(), px > 90 ? 40 : 24);
    const ax = .74, ap = Math.min(px * 1.15, 420), aw = Math.ceil(ax * 2 * ap), ah = Math.ceil((L + .2) * ap); A = NAIL.ARTS[d.art] || NAIL.ARTS.none; let o; if (hit) o = slot.K.o; else { aC ||= cvN(8, 8); mC ||= cvN(8, 8); for (const c of [aC, mC]) { c.width = aw; c.height = ah } const g = aC.getContext('2d'), M = mC.getContext('2d'); for (const c of [g, M]) c.setTransform(ap, 0, 0, ap, aw / 2, .1 * ap); M.fillStyle = '#000'; M.fillRect(-9, -9, 18, 30);
    o = { g, m: M, L, b, c: d.c, r: NAIL.rng(d.seed * 31 + f * 977), f, seed: d.seed + f * 13, e, px: ap, top: [], beads: [], txt: d.txt, gold: d.metal || NAIL.GOLD, hw: HW, pic: d.pic }; g.save(); M.save(); A[1](o); g.restore(); M.restore() }
    gl.viewport(0, 0, w, h); gl.useProgram(prog); if (hit) { unit('uArt'); unit('uMet'); unit('uSdf') } else { put('uArt', aC, true); put('uMet', mC, true); unit('uSdf'); if (slot) par(gl.LINEAR, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, D.W, D.H, 0, gl.RED, gl.FLOAT, D.a) } const lo2 = env.low || { a: new Uint8Array([128, 128]), w: 1, h: 1 }; unit('uLow'); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, lo2.w, lo2.h, 0, gl.RG, gl.UNSIGNED_BYTE, lo2.a);
    const f1 = (q, v) => gl.uniform1f(u[q], v), lin = c => c.map(v => (v / 255) ** 2.2), q = [-Math.sin(n.a), Math.cos(n.a)], U = [Math.cos(n.a), Math.sin(n.a)], l = env.light, ln = [l.x * q[0] + l.y * q[1], l.x * U[0] + l.y * U[1]];
    const E = aim(l), z = irr([E[6], E[7], E[8]]), ek = z.map(v => 1 / v), sheer = d.sheer || 0;
    /* the arch along the nail: up from the cuticle, highest a third of the way, then down to the tip */
    const C = [], arch = mix(.36, .5, ss(1.3, 2.2, L)), dip = mix(.16, .34, ss(1.3, 2.6, L)); let H = 0; for (let i = 0; i <= 32; i++) { const v = i / 32, sl = v < .34 ? arch * Math.pow(1 - v / .34, 1.5) : -dip * Math.pow((v - .34) / .66, 1.25), hwv = (() => { const a = e0(v * L); return clamp((a[1] - a[0]), .15, 1) })(); C.push(NAIL.SHAPES[d.shape].slant ? 1 : mix(1, Math.max(.35, hwv), .35 * ss(b * .6, b + .25, v * L)), H, sl); H += sl * L / 32 }
    f1('uH', h); f1('uPx', px); f1('uPhi', phi); f1('uR', R); f1('uMid', mid); f1('uYA', yA); f1('uB', b0); f1('uL', L); f1('uK', env.k * env.k); f1('uGloss', 1); f1('uCov', d.finish == 'jelly' ? 1 : 1 - sheer); f1('uRel', A[2]?.rel || 0); f1('uFoil', A[2]?.foil || 0); f1('uSeed', (d.seed % 997) + f * 17); f1('uCa', .5 + NAIL.hash(d.seed, 1, 2) * .6); f1('uWt', Wt); f1('uNl', Math.max(0, Math.log2(.4 * Wt * pho.s))); f1('uGrain', env.grain); f1('uPw', W1); f1('uBl', n.L / Wt); f1('uBedOk', env.bedOk ? 1 : 0); f1('uTipOp', d.finish == 'jelly' ? .28 : .82);
    gl.uniform2f(u.uOrg, ox, oy); gl.uniform2f(u.uA, n.x, n.y); gl.uniform2f(u.uQ, ...q); gl.uniform2f(u.uU, ...U); gl.uniform2f(u.uPS, pho.w, pho.h); gl.uniform2f(u.uLn, ...ln); gl.uniform4f(u.uPose, sp, cp, sf, cf); gl.uniform4f(u.uFb, ...D.b); gl.uniform4f(u.uAb, -aw / 2 / ap, -.1, ap / aw, ap / ah); gl.uniform3fv(u.uCv, C);
    gl.uniform3f(u.uBase, ...NAIL.rgb(d.c[0]).map(v => v / 255)); gl.uniform3f(u.uC2, ...lin(NAIL.rgb(A[2]?.gold ? o.gold : d.c[2]))); gl.uniform3f(u.uTint, ...env.t); gl.uniform3f(u.uSkin, ...lin(env.skin || [205, 160, 135])); gl.uniform3f(u.uHc, ...(env.hc || env.t)); gl.uniform3f(u.uBed, ...lin(env.bed || [232, 178, 160])); gl.uniform3f(u.uEk, ...ek); gl.uniformMatrix3fv(u.uE, false, E);
    gl.uniform1i(u.uFin, ['gloss', 'matte', 'jelly', 'shimmer', 'glitter', 'chrome', 'cateye', 'pearl', 'holo'].indexOf(d.finish)); const B = o.beads.slice(0, 48); gl.uniform1i(u.uNb, B.length); if (B.length) gl.uniform4fv(u.uBd, B.flat());
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
    const s = Wt / px; ctx.save(); ctx.transform(q[0] * s, q[1] * s, U[0] * s, U[1] * s, n.x, n.y); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(cvs, 0, cvs.height - h, w, h, -ox, -oy, w, h); ctx.restore(); if (slot) { tex = mine; pho = still; unit('uPho'); unit('uOri'); if (!hit) { slot.key = key; slot.K = { e0, D, o } } }
  }
  /* live video: a small copy of the frame is enough for reflections */
  let air; function frame(c, w, h) { if (dead || !gl || busy) return; if (air?.gen != gen) air = { gen, tex: gl.createTexture() }; const own = tex; tex = { ...tex, uPho: air.tex }; put('uPho', c, true); tex = own; unit('uPho'); Object.assign(air, { w, h, s: c.width / w }) }
  let up; /* paint one red test nail first: a phone whose graphics misbehave gets the plain renderer instead of black nails */
  function trial() { const c = cvN(60, 60), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#d2a48c'; g.fillRect(0, 0, 60, 60); setPhoto(c, c); draw(g, { x: 30, y: 50, a: -Math.PI / 2, W: 24, L: 30 }, { shape: 'oval', len: .1, c: ['#c01020', '#ffffff', '#e8bd62'], finish: 'gloss', art: 'none', seed: 1, sheer: 0 }, 1, { k: 1, t: [1, 1, 1], grain: 0, soft: 1, light: { x: -.3, y: -.5 } }); const p = g.getImageData(33, 38, 1, 1).data; if (gl.getError() || p[0] < 70 || p[0] < p[1] * 1.6) throw Error('graphics check failed: ' + [...p]) }
  const ready = k => up ||= (async () => { start(); await useRoom(k || 'window'); trial(); return true })().catch(e => { console.error(e); dead = true; throw e });
  /* phones take the graphics away from a page in the background, for instance while the camera app is open: start them again */
  let tries = 0, onback; async function revive() {
    if (document.hidden) return document.addEventListener('visibilitychange', revive, { once: true }); await new Promise(r => setTimeout(r, 60));
    const k = roomK || 'window', q = shown; busy = true; try { room = null; dead = false; start(); await useRoom(k); trial(); if (q) setPhoto(...q) } catch (e) { console.error(e); dead = true } busy = false; if (!dead) onback?.()
  }
  return { ready, useRoom, setPhoto, frame, draw, pose, get ok() { return !!gl && !dead && !busy }, set onback(f) { onback = f }, lose: () => gl?.getExtension('WEBGL_lose_context')?.loseContext(), HW }
})();
