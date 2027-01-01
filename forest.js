// World 2027, Ember: the forest behind every board. A clearing, one great tree whose leaves light as today fills, and a pine wood around it.
// The light follows the clock and the month sets the season. Plain WebGL, no library.
function makeForest(cv,calm){
const gl=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'low-power'});if(!gl)return null;const IX=gl.getExtension('ANGLE_instanced_arrays');if(!IX)return null;
const EY=1.6,FY=2.75,FAR=70;
const HEAD=`precision highp float;
uniform float uAsp,uK,uD,uTh,uT,uHeat,uSnow,uWave,uRay,uFog;uniform vec2 uTg,uSun;uniform vec3 cTop,cHor,cGlow,cAmb;
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.03+vec2(17.1,9.2))*.28+ns(p*4.1+3.)*.17;}
`;
const VERT=HEAD+`varying vec3 vV;
vec3 turn(vec3 p){float c=cos(uTh),s=sin(uTh);return vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z);}
vec4 eye(vec3 q){float d=uD-q.z;vV=vec3(q.x,q.y-${EY},d);vec2 n=(vV.xy-vec2(0.,${(FY-EY).toFixed(3)}/uD)*d)*uK+uTg*vec2(uAsp,1.)*d;return vec4(n.x/uAsp,n.y,1.0086*d-.6026,d);}
vec4 see(vec3 p){return eye(turn(p));}
vec3 wind(vec3 p,float k){float w=sin(uT*.9+p.x*.6+p.z*.4)+.5*sin(uT*2.1+p.x*1.7);return p+vec3(w,0.,w*.4)*k;}
`;
const FRAG=HEAD+`varying vec3 vV;
vec3 air(vec2 q){float up=clamp(q.y*1.25+.04,0.,1.);vec3 c=mix(cHor,cTop,pow(up,.55));vec2 s=q-uSun;float r=length(s*vec2(1.,1.2));c+=cGlow*(.60*exp(-r*5.5)+.24*exp(-r*1.7));
 vec2 a=s/max(r,.001);float ray=smoothstep(.25,.95,ns(a*2.6+vec2(uT*.045,3.))*(.45+.75*ns(a*7.+vec2(9.,-uT*.03))));return c+cGlow*uRay*ray*smoothstep(.05,.30,r)*exp(-r*1.9)*smoothstep(.015,.14,q.y)*.62;}
vec3 haze(vec3 c,float wy){float d=vV.z;vec2 q=vV.xy/d;float f=1.-exp(-max(d-6.5,0.)*uFog),low=exp(-max(wy,0.)*.85)*smoothstep(7.,20.,d)*(.35+.6*ns(vec2(q.x*5.+uT*.05,wy*.8-uT*.03)));f=clamp(f+low*.55,0.,.97);return mix(c,air(vec2(q.x,max(q.y,.015)))*.92,f);}
vec3 wave(float r){float b=(r-uWave)*.85;return vec3(1.,.62,.20)*exp(-b*b)*step(.01,uWave)*exp(-uWave*.075);}
vec4 tone(vec3 c){c=1.-exp(-c*1.16);return vec4(c+(hh(gl_FragCoord.xy)-.5)/200.,1.);}
`;
const prog=(v,f)=>{const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const S=gl.createShader(t);gl.shaderSource(S,s);gl.compileShader(S);if(!gl.getShaderParameter(S,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(S));gl.attachShader(P,S)}gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));const u={},a={};return{P,u:n=>u[n]===undefined?u[n]=gl.getUniformLocation(P,n):u[n],a:n=>a[n]===undefined?a[n]=gl.getAttribLocation(P,n):a[n]}};
/* ---- sky, hills, stars, and a curtain of light when the day is complete ---- */
const sky=prog('precision highp float;attribute vec2 p;varying vec2 v;varying vec3 vV;void main(){v=p;vV=vec3(0.,0.,1.);gl_Position=vec4(p,.9999,1.);}',FRAG+`varying vec2 v;uniform float uStar,uPx,uDone,uHole;
void main(){vec2 q=(v*vec2(uAsp,1.)-uTg*vec2(uAsp,1.))/uK+vec2(0.,${(FY-EY).toFixed(3)}/uD);vec3 c=air(q);float ax=q.x-.9*uTh;
 vec2 g=vec2(ax,q.y)*uK*uPx/6.,i=floor(g);float s=hh(i);vec2 o=fract(g)-.5;c+=uStar*step(.988,s)*smoothstep(.32,0.,length(o))*(.3+.7*hh(i+7.))*(.7+.3*sin(uT*1.3+s*900.))*smoothstep(.1,.5,q.y)*vec3(.9,1.,1.);
 vec2 sd=q-uSun;float disc=smoothstep(.034,.0315,length(sd));c=mix(c,mix(cGlow*1.5,vec3(.95,.97,.86)*(.62+.3*fb(sd*48.+4.)),uStar)*1.1,disc*(.30+.70*uHole));
 if(uDone>.01){float y=q.y-.22,w=fb(vec2(ax*3.+uT*.06,uT*.05)),b=exp(-pow((y-w*.28)*6.,2.))*(.4+.6*ns(vec2(ax*26.+w*6.,uT*.3)));c+=uDone*b*mix(vec3(.25,.95,.55),vec3(1.,.75,.3),w)*.55;}
 c+=cHor*.22*fb(vec2(ax*3.+uT*.012,q.y*9.))*smoothstep(.02,.3,q.y);
 for(int k=0;k<2;k++){float f=float(k),h=.155-.065*f+.13*(fb(vec2(ax*(2.2+f*1.6)+f*9.,2.))-.45)+.012*ns(vec2(ax*60.,f));c=mix(c,air(vec2(q.x,.02))*(.74-.17*f),smoothstep(h+.006,h-.006,q.y)*.82);}
 gl_FragColor=tone(c);}`);
/* ---- pines ---- */
const pine=prog(VERT+`attribute vec3 p;attribute vec2 uv;attribute vec4 iA;attribute float iS;varying vec2 vU;varying float vS,vY,vR;
void main(){float c=cos(iA.w),s=sin(iA.w);vec3 q=vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)*vec3(iA.z*(.8+.35*iS),iA.z,iA.z*(.8+.35*iS));q+=vec3(iA.x,-.25,iA.y);vR=length(q.xz);q=wind(q,.0022*q.y*q.y);vU=uv;vS=iS;vY=q.y;gl_Position=see(q);}`,FRAG+`varying vec2 vU;varying float vS,vY,vR;uniform vec3 cLeaf;
void main(){vec3 c;vec2 dr=vV.xy/vV.z;float back=exp(-length(dr-uSun)*3.2);
 if(vU.y<-.5){c=vec3(.042,.030,.022)*(.5+ns(vec2(vU.x*30.,vY*4.)))*cAmb+cGlow*back*.03;}
 else{float near=smoothstep(34.,8.,vV.z),w=abs(fract(vU.x)*2.-1.),lu=vU.x*13.+vS*7.,lr=hh(vec2(mod(floor(lu),13.),vS*50.)),lob=1.-abs(fract(lu)-.5)*2.,fine=ns(vec2(w*150.,vU.y*3.+vS*40.));
  if(vU.y>.34+.50*pow(lob,.7)*(.55+.55*lr)+.72*near*(fine-.5)||(vU.y>.22&&ns(vec2(w*52.,vU.y*11.+vS*20.))<.27*near))discard;
  float n=ns(vec2(w*44.,vU.y*9.+vS*9.));c=mix(vec3(.012,.034,.026),vec3(.060,.135,.082),vU.y*(.35+.65*n))*(.8+.5*vS);c=mix(c,c*vec3(1.15,1.,.7),step(.8,vS)*.6);c*=(.3+1.1*vU.y)*cAmb;
  float sn=smoothstep(.42,.68,ns(vec2(w*24.,vY*4.+vS*9.))*.55+vU.y*.5)*uSnow;c=mix(c,vec3(.36,.46,.54)*cAmb*(.25+.55*vU.y),sn*.78);
  c+=cGlow*back*(.05+.34*pow(vU.y,3.))*(.4+.6*n);c+=vec3(1.,.55,.16)*uHeat*.34*exp(-max(vR-4.,0.)*.33)*vU.y*(.4+.6*n);c+=wave(vR)*vU.y*.55;}
 gl_FragColor=tone(haze(c,vY));}`);
const rnd=(s=>()=>{s=s*16807%2147483647;return(s-1)/2147483646})(7321);
const mkPine=(T,A)=>{const v=[],x=[];const ring=(r,y,k,uo,vv)=>{for(let j=0;j<=A;j++){const a=j/A*6.28318,J=j%A,w=1+.13*Math.sin(J*2.4+k*1.9);v.push(Math.cos(a)*r*w,y+(vv>0?.05*Math.sin(J*3.1+k):0),Math.sin(a)*r*w,j/A+uo,vv)}},quad=b=>{for(let j=0;j<A;j++)x.push(b+j,b+j+1,b+A+1+j,b+j+1,b+A+2+j,b+A+1+j)};let b=0;
 ring(.045,0,0,0,-1);ring(.001,.99,0,0,-1);quad(0);b+=2*(A+1);for(let i=0;i<T;i++){const t=i/(T-1),y=.13+.84*t**.9,R=.285*(1-t)**.86+.016;ring(.002,y+.07*(1-t)+.045,i,i*.37,0);ring(R,y-.055*(1-t*.6),i,i*.37,1);quad(b);b+=2*(A+1)}return{v:new Float32Array(v),x:new Uint16Array(x)}};
const buf=(d,t=gl.ARRAY_BUFFER,u=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u);return b},EL=gl.ELEMENT_ARRAY_BUFFER;
const REST=[-.52,-.26,0,.26,.52],clear=(x,z)=>REST.every(t=>{const c=Math.cos(t),s=Math.sin(t),X=c*x-s*z,d=8-(s*x+c*z);return d<-8||d>11||Math.abs(X)>(d<5?4.9:d<8?3.9:3.1)})&&!(Math.abs(x+.1*(8-z)*.35)<1.1&&z<-4&&z>-26);
const near=[],far=[];for(let i=0;i<5200&&near.length+far.length<560;i++){const a=rnd()*6.28318,r=6.2+31*rnd()**.72,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>12||!clear(x,z))continue;const L=r<17?near:far,g=r<17?1.15:.9;if(L.some(t=>Math.hypot(t[0]-x,t[1]-z)<g))continue;L.push([x,z,(4.6+4.6*rnd())*(r<9?.86:1),rnd()*6.28,rnd()])}
const pk=[[mkPine(22,13),near],[mkPine(13,8),far]].map(([m,L])=>({v:buf(m.v),x:buf(m.x,EL),n:m.x.length,i:buf(new Float32Array(L.flat())),c:L.length}));
/* ---- the ground, and grass that bends ---- */
const n2=(()=>{const h=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};return(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=h(i,j),b=h(i+1,j),c=h(i,j+1),d=h(i+1,j+1);return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g}})();
const GH=(x,z)=>{const r=Math.hypot(x,z);return .22*Math.exp(-r*1.3)+(n2(x*.5+40,z*.5+40)-.5)*.34*Math.min(1,r*.3)+(n2(x*1.7+9,z*1.7)-.5)*.09-.05};
const gm=(()=>{const R=54,A=72,v=[],x=[];for(let i=0;i<R;i++){const r=40*(i/(R-1))**2.1;for(let j=0;j<=A;j++){const a=j/A*6.28318,X=Math.cos(a)*r,Z=Math.sin(a)*r;v.push(X,GH(X,Z),Z);if(i&&j){const k=i*(A+1)+j,u=k-A-1;x.push(k,k-1,u,u,k-1,u-1)}}}return{v:buf(new Float32Array(v)),x:buf(new Uint16Array(x),EL),n:x.length}})();
const soil=prog(VERT+'attribute vec3 p;varying vec3 vP;void main(){vP=p;gl_Position=see(p);}',FRAG+`varying vec3 vP;
void main(){float r=length(vP.xz),n=fb(vP.xz*2.3),m=fb(vP.xz*9.);vec3 c=mix(vec3(.030,.030,.018),vec3(.055,.095,.045),smoothstep(.3,.65,n))*(.5+m)*cAmb;
 float sn=smoothstep(.20,.62,n*.6+m*.3+.08)*uSnow;c=mix(c,vec3(.27,.36,.45)*cAmb*(.40+.45*m),sn*.9);
 float dap=.5+.8*smoothstep(.35,.7,fb(vP.xz*3.+vec2(uT*.05,0.)));c+=vec3(1.,.56,.16)*(.04+.42*uHeat)*exp(-r*.55)*dap*(.35+m);
 c*=1.-.55*exp(-r*r*3.);vec2 dr=vV.xy/vV.z;c+=cGlow*exp(-abs(dr.x-uSun.x)*4.)*exp(-max(uSun.y-dr.y,0.)*3.)*.10*(.4+m)*smoothstep(1.,6.,vV.z);c+=wave(r)*(.25+.5*m);gl_FragColor=tone(haze(c,vP.y));}`);
const grass=prog(VERT+`attribute vec3 p;attribute vec4 iA;attribute float iS;varying float vH,vS,vR;
void main(){float c=cos(iA.w),s=sin(iA.w);vec3 q=vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)*iA.z;q+=vec3(iA.x,0.,iA.y);vR=length(q.xz);float b=(vR-uWave)*.9;q=wind(q,.05*p.y*p.y);q.xz+=normalize(q.xz)*exp(-b*b)*step(.01,uWave)*.22*p.y;q.y+=iS;vH=p.y;vS=fract(iA.w*9.);gl_Position=see(q);}`,FRAG+`varying float vH,vS,vR;
void main(){vec3 c=mix(vec3(.012,.026,.015),mix(vec3(.07,.14,.06),vec3(.14,.14,.055),vS),vH)*cAmb;c=mix(c,vec3(.34,.43,.5)*cAmb*.7,uSnow*smoothstep(.45,1.,vH)*.7);c+=vec3(1.,.6,.18)*(.04+.5*uHeat)*exp(-vR*.62)*vH;vec2 dr=vV.xy/vV.z;c+=cGlow*exp(-length(dr-uSun)*3.)*vH*.22;c+=wave(vR)*vH*.9;gl_FragColor=tone(haze(c,.1));}`);
const gr=(()=>{const v=[],x=[];for(let b=0;b<7;b++){const a=b/7*6.28+rnd(),l=.55+.45*rnd(),o=.05+.05*rnd(),w=.022,cx=Math.cos(a),cz=Math.sin(a),px=-cz*w,pz=cx*w,k=v.length/3,lean=.5+.5*rnd();for(const[t,e]of[[0,1],[.55,.8]])for(const s of[-1,1])v.push(cx*(o+lean*t*t*.5)+px*s*e,t*l,cz*(o+lean*t*t*.5)+pz*s*e);v.push(cx*(o+lean*.5),l,cz*(o+lean*.5));x.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}const I=[];for(let i=0;i<1500;i++){const a=rnd()*6.28,r=.55+9.5*rnd()**.75,X=Math.cos(a)*r,Z=Math.sin(a)*r;if(n2(X*.9+5,Z*.9)<.33)continue;I.push(X,Z,.16+.26*rnd()*rnd()+(r<1.6?.05:0),rnd()*6.28,GH(X,Z)-.02)}return{v:buf(new Float32Array(v)),x:buf(new Uint16Array(x),EL),n:x.length,i:buf(new Float32Array(I)),c:I.length/5}})();
/* ---- the great tree ---- */
const wv=[],wx=[],tips=[];const V=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],nm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const tube=(P,R,L0,S=8)=>{const b0=wv.length/7;let L=L0;P.forEach((p,i)=>{const d=nm(V(P[Math.min(i+1,P.length-1)],P[Math.max(i-1,0)],-1)),u=nm(cr(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),w=cr(d,u);if(i)L+=Math.hypot(...V(p,P[i-1],-1));for(let j=0;j<=S;j++){const a=j/S*6.28318,c=Math.cos(a),s=Math.sin(a),n=[0,1,2].map(k=>u[k]*c+w[k]*s),f=p[1]<.7&&L0==0?1+1.1*Math.exp(-Math.max(p[1],0)*5.5)*(.75+.45*Math.sin(a*5+1)):1;wv.push(...V(p,n,R[i]*f),...n,L);if(i&&j){const k=b0+i*(S+1)+j,q=k-S-1;wx.push(k,k-1,q,q,k-1,q-1)}}});return L};
const grow=(p,d,len,r,dep,L)=>{const P=[p],R=[r],n=4;let q=p,e=d;for(let i=1;i<=n;i++){e=nm([e[0]+(rnd()-.5)*.42,e[1]+(rnd()-.5)*.3+.05,e[2]+(rnd()-.5)*.42]);q=V(q,e,len/n);P.push(q);R.push(r*(1-.42*i/n))}const L2=tube(P,R,L,dep>2?7:5);if(dep<=1){tips.push(q,P[2]);if(dep==0)return}const k=dep>=3?3:2+(rnd()<.45);for(let i=0;i<k;i++){const a=(i+rnd()*.7)/k*6.28+dep,u=nm(cr(e,[.3,.9,.2])),w=cr(e,u),t=.55+.3*rnd();grow(q,nm([0,1,2].map(j=>e[j]+t*(u[j]*Math.cos(a)+w[j]*Math.sin(a))+(j==1?.10:0))),len*(.70+.14*rnd()),R[n]*.78,dep-1,L2)}};
const TR=[[0,-.1,0],[.03,.25,.01],[-.02,.6,.03],[.05,.95,0],[.02,1.3,-.02]],LT=tube(TR,[.25,.215,.19,.175,.16],0,12);
[[0,.5],[1.25,.62],[2.5,.5],[3.8,.66],[5.05,.55]].forEach(([a,u])=>grow([.02,1.24+.1*u,-.02],nm([Math.cos(a),u+.12,Math.sin(a)]),.86,.105,3,LT));grow([.02,1.28,-.02],[0.05,1,0],.8,.12,3,LT);
for(let i=0;i<7;i++){const a=i/7*6.28+.4*rnd(),P=[],R=[];for(let j=0;j<6;j++){const r=.13+j*.2,b=a+.28*Math.sin(j*1.1+i);const x=Math.cos(b)*r,z=Math.sin(b)*r;P.push([x,GH(x,z)+.10*(1-j/5)**2-.015*j+.01,z]);R.push(.085*(1-j/5.6))}tube(P,R,.01+j0(i),6)}function j0(i){return.02*i}
const bark=prog(VERT+`attribute vec3 p,n;attribute float l;varying vec3 vN,vP;varying float vL;void main(){vec3 q=wind(p,.010*max(p.y-.8,0.));vN=turn(n);vP=p;vL=l;gl_Position=see(q);}`,FRAG+`varying vec3 vN,vP;varying float vL;uniform float uBeat;
void main(){float a=atan(vP.z,vP.x),g=ns(vec2(a*9.,vL*3.)),e=ns(vec2(a*22.+g*3.,vL*9.));vec3 N=normalize(vN),c=vec3(.085,.058,.040)*(.35+.9*e)*cAmb*(.5+.5*N.y+.35);vec2 dr=vV.xy/vV.z;
 float rim=pow(1.-abs(N.z),2.2);c+=cGlow*rim*exp(-length(dr-uSun)*2.6)*.55;c=mix(c,vec3(.55,.66,.74)*cAmb*.6,uSnow*smoothstep(.45,.9,N.y+e*.3)*.8);
 float vein=pow(1.-abs(ns(vec2(a*3.5+vL*.6,vL*2.2))*2.-1.),7.),run=.55+.45*sin(vL*4.-uT*1.6),b=(vL-uBeat*4.2)*1.6;c+=vec3(1.,.55,.14)*vein*((.12+1.15*uHeat)*run+1.8*exp(-b*b)*step(.001,uBeat));
 c+=vec3(1.,.55,.16)*uHeat*.10*(.3+e);gl_FragColor=tone(haze(c,vP.y));}`);
const LN=5600,lv=[],lx=[],gl0=[],CL=[];for(let i=0;i<64;i++){const a=i*2.39996,y=1-(i+.5)/64*1.72,q=Math.sqrt(Math.max(0,1-y*y)),k=.74+.24*rnd(),w=1+.12*Math.sin(a*3+y*4);CL.push([Math.cos(a)*q*1.66*k*w,FY+.06+y*1.24*k*w,Math.sin(a)*q*1.66*k*w,.30+.20*rnd()])}for(const t of tips)if(rnd()<.5)CL.push([...t,.26+.12*rnd()]);
for(let i=0;i<LN;i++){const C=CL[Math.floor(rnd()*CL.length)],o=nm([rnd()-.5,(rnd()-.45)*.9,rnd()-.5]),c=V(C,o,C[3]*(.45+.62*rnd()**.5)),h=Math.min(1,Math.hypot(c[0],c[1]-1.4,c[2])/2.9),s=Math.min(.999,.42*h+.58*rnd()),g=rnd(),z=.032+.042*rnd(),sh=Math.max(.12,Math.min(1,.5+.62*o[1]+.22*((c[1]-FY)/1.3)));for(const[x,y]of[[-1,-1],[1,-1],[-1,1],[1,1]])lv.push(...c,x,y,s,g,z,sh);const k=i*4;lx.push(k,k+1,k+2,k+1,k+3,k+2);if(i%7==0)gl0.push(...c,s,g)}
const leaf=prog(VERT+`attribute vec3 p;attribute vec2 k;attribute vec4 s;uniform float uLit,uGrow,uBeat,uHole;varying vec2 vK;varying float vL,vG,vD,vY,vP0;
void main(){vec3 q=wind(p,.030*max(p.y-.9,0.));float f=s.y*40.+uT*(.5+s.y)*.8,a=s.y*6.28+.35*sin(f),on=smoothstep(s.y*.9,s.y*.9+.1,uGrow);vL=smoothstep(s.x-.015,s.x+.015,uLit);vP0=exp(-pow((uLit-s.x)*26.,2.));float b=(length(p-vec3(0.,1.3,0.))+1.4-uBeat*4.2)*1.5;vP0=max(vP0*.6,exp(-b*b)*step(.001,uBeat));
 float z=s.z*on*(1.+.45*vP0);vec2 c=vec2(k.x*(.35+.3*abs(cos(f*.7))),k.y)*z;c=vec2(cos(a)*c.x-sin(a)*c.y,sin(a)*c.x+cos(a)*c.y);vec3 t=turn(q);vY=s.w;vec2 o=vec2(t.x,t.y-${FY});vD=mix(1.,.16+.84*smoothstep(.75,1.42,length(o)),uHole);vG=s.y;vK=k;t.xy+=c;gl_Position=eye(t);}`,FRAG+`varying vec2 vK;varying float vL,vG,vD,vY,vP0;uniform vec3 cLeaf;
void main(){float w=(1.-vK.y*vK.y)*(.75-.25*vK.y);if(abs(vK.x)>w)discard;float mid=smoothstep(.0,.16,abs(vK.x));vec2 dr=vV.xy/vV.z;float back=exp(-length(dr-uSun)*2.8);
 vec3 c=cLeaf*(.5+.7*vG)*(.22+1.15*vY)*cAmb*(.8+.2*mid)+cLeaf*cGlow*back*1.9*(.3+vY);c=mix(c,vec3(.34,.44,.52)*cAmb,uSnow*step(.50,fract(vG*7.))*smoothstep(.45,.9,vY)*.8);
 vec3 hot=mix(vec3(1.,.42,.07),vec3(1.,.80,.34),fract(vG*13.))*(.75+.35*sin(uT*(.6+vG)+vG*50.));c=mix(c,hot*(.78+1.05*vY)*(1.1-.2*mid),vL);c+=vec3(1.,.72,.3)*vP0*.9;gl_FragColor=tone(haze(c*vD,2.5));}`);
const spr=`gl_PointSize=min(90.,sz);`;
const glow=prog(VERT+`attribute vec3 p;attribute vec2 s;uniform float uLit,uGrow,uHole,uPx;varying vec3 vC;
void main(){vec3 q=wind(p,.030*max(p.y-.9,0.)),t=turn(q);float on=smoothstep(s.x-.01,s.x+.02,uLit)*smoothstep(s.y*.9,s.y*.9+.1,uGrow);float d=mix(1.,.10+.9*smoothstep(.8,1.45,length(vec2(t.x,t.y-${FY}))),uHole);vC=vec3(1.,.50,.13)*on*d*(.19+.13*sin(uT*(.7+s.y)+s.y*50.));gl_Position=eye(t);float sz=uPx*uK*.34/vV.z*(on>0.?1.:0.);${spr}}`,`precision mediump float;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.,a=max(0.,1.-d);gl_FragColor=vec4(vC*a*a,0.);}`);
const wb=buf(new Float32Array(wv)),wi=buf(new Uint16Array(wx),EL),lb=buf(new Float32Array(lv)),li=buf(new Uint16Array(lx),EL),gb=buf(new Float32Array(gl0)),GN=gl0.length/5,bq=buf(new Float32Array([-1,-1,3,-1,-1,3]));
/* ---- mist, fireflies, and whatever the month lets fall ---- */
const mist=prog(VERT+'attribute vec2 p;uniform float uZ;varying vec2 v;void main(){v=p;gl_Position=eye(vec3(p.x*16.,.9+p.y*1.5,uZ));}',FRAG+`varying vec2 v;uniform float uZ;
void main(){float x=v.x*16.,n=fb(vec2(x*.34+uT*.035*(1.+.1*uZ)+uZ,v.y*1.1+uZ-uT*.02)),a=smoothstep(.36,.82,n)*smoothstep(-.52,.15,v.y)*smoothstep(1.,.2,v.y)*.50*smoothstep(1.,.7,abs(v.x));vec3 c=air(vec2(vV.x/vV.z,max(vV.y/vV.z,.015)));c=1.-exp(-c*1.16);gl_FragColor=vec4(c*a,a);}`);
const fly=prog(VERT+`attribute vec4 s;uniform float uPx;varying vec3 vC;
void main(){float r=1.+6.5*s.x,a=s.y*6.283+.10*uT*(s.z-.5),t=uT*(.25+.3*s.w);vec3 p=vec3(cos(a)*r+.5*sin(t+s.x*30.),.25+2.3*s.z*s.z+.3*sin(t*1.3+s.y*20.),sin(a)*r+.5*cos(t*.8+s.w*30.));float b=pow(.5+.5*sin(uT*(.7+s.w)+s.x*60.),3.);b*=step(s.w*.95,.30+.7*uHeat);vC=mix(vec3(1.,.62,.18),vec3(.85,1.,.35),s.z)*b;gl_Position=see(p);float sz=uPx*uK*(.10+.06*s.x)/vV.z;vC*=step(1.2,vV.z);${spr}}`,`precision mediump float;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.,a=max(0.,1.-d);gl_FragColor=vec4(vC*(a*a*.55+smoothstep(.72,.9,a)),0.);}`);
const fall=prog(VERT+`attribute vec4 s;uniform float uPx,uSz,uB;uniform vec2 uDrop;varying float vA,vS;
void main(){vec3 p;float one=step(.0,uB);if(uB<0.){float h=fract(s.y-uT*uDrop.x*(.6+.7*s.w)*.16);p=vec3((s.x-.5)*13.+uDrop.y*sin(uT*.7+s.z*20.)+.4*sin(uT*.3+s.w*9.),h*6.2,(s.z-.5)*11.+1.5);vA=smoothstep(0.,.06,h)*smoothstep(1.,.85,h);}
 else{float t=uB,a=s.x*6.283+t*(2.4-s.w),r=.5+1.3*s.z+t*(.35+.5*s.w);p=vec3(cos(a)*r,.5+2.6*s.y+t*(.7+.9*s.w)-.16*t*t,sin(a)*r);vA=smoothstep(0.,.15,t)*smoothstep(3.1,1.2,t);}
 vS=s.w*50.+uT*(1.+s.x);gl_Position=see(p);float sz=uPx*uK*uSz*(.6+.8*s.w)/vV.z;vA*=smoothstep(.8,2.,vV.z);${spr}}`,`precision highp float;varying float vA,vS;uniform vec3 uCol;uniform float uLeaf;
void main(){vec2 q=(gl_PointCoord-.5)*2.;float a;if(uLeaf>.5){float c=cos(vS),s=sin(vS);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);q.x/=(.35+.3*abs(sin(vS*.7)));a=smoothstep(.95,.8,length(vec2(q.x,q.y)));}else a=pow(max(0.,1.-length(q)),1.3);a*=vA;gl_FragColor=vec4(uCol*a,a*uLeaf);}`);
const SN=170,bs=buf(new Float32Array(SN*4).map(()=>rnd()));
/* ---- light through the day. All of it stays dim enough to read white words on ---- */
const PH={dawn:{t:[.035,.055,.10],h:[.20,.135,.15],g:[1,.52,.34],a:[1.15,1.0,1.05],s:[-.10,.045],r:.95,st:.12,f:.064},day:{t:[.035,.085,.085],h:[.115,.19,.16],g:[.62,.66,.42],a:[1.35,1.5,1.3],s:[-.13,.22],r:1.1,st:0,f:.058},dusk:{t:[.028,.034,.075],h:[.19,.085,.07],g:[1,.42,.13],a:[1.2,.95,.9],s:[-.10,.035],r:.95,st:.2,f:.062},night:{t:[.007,.020,.032],h:[.022,.070,.078],g:[.22,.42,.46],a:[.60,.84,.92],s:[-.20,.36],r:.62,st:1,f:.066}};
const SR=[8.6,7.8,6.7,6.5,5.5,5,5.2,6.1,6.9,7.8,7.7,8.5],SS=[16.4,17.4,18.3,20.3,21.2,21.9,21.7,20.8,19.6,18.4,16.6,16.1];
const mixP=(a,b,k)=>{const o={};for(const i in a)o[i]=Array.isArray(a[i])?a[i].map((x,j)=>x+(b[i][j]-x)*k):a[i]+(b[i]-a[i])*k;return o};
const sunAt=(h,m)=>{const r=SR[m],s=SS[m],K=[[0,'night'],[r-1.1,'night'],[r,'dawn'],[r+1.8,'day'],[s-1.9,'day'],[s,'dusk'],[s+1.2,'night'],[24,'night']];for(let i=1;i<K.length;i++)if(h<=K[i][0])return mixP(PH[K[i-1][1]],PH[K[i][1]],Math.max(0,Math.min(1,(h-K[i-1][0])/Math.max(.01,K[i][0]-K[i-1][0]))));return PH.night};
// winter snow, spring petals, summer pollen, autumn leaves
const SEA=m=>m==11||m<2?{snow:1,leaf:[.045,.115,.085],drop:[1.5,.5],sz:.055,col:[.62,.74,.82],lf:0,n:150}:m<5?{snow:0,leaf:[.10,.19,.07],drop:[.8,.9],sz:.085,col:[.85,.50,.60],lf:1,n:60}:m<8?{snow:0,leaf:[.06,.17,.055],drop:[-.25,.7],sz:.045,col:[.75,.72,.35],lf:0,n:70}:{snow:0,leaf:[.27,.115,.03],drop:[1,1.1],sz:.062,col:[.55,.20,.045],lf:1,n:80};
let sea=SEA(0),P=PH.night,cP=null,W=0,Hh=0,px=1,res=1,T=30,bT=-1,hT=.2,gT=.7,dT=0,lT=.1,tgt={x:.5,y:.4,k:1.6,th:0,hole:1},mx=0,my=0;const c={x:.5,y:.4,k:1.6,th:-.34,hole:1,D:calm?8:13.5,heat:0,lit:0,grow:.2,done:0,mx:0,my:0},sv={};
// a spring with no wobble, so the camera eases in as well as out
const go=(n,t,tm,dt)=>{if(calm){c[n]=t;return}const o=2/tm,e=1/(1+o*dt+.48*(o*dt)**2+.235*(o*dt)**3),d=c[n]-t,v=sv[n]||0,q=(v+o*d)*dt;sv[n]=(v-o*q)*e;c[n]=t+(d+q)*e};
const size=()=>{px=Math.min(devicePixelRatio||1,1.6)*res;const w=Math.round(cv.clientWidth*px),h=Math.round(cv.clientHeight*px);if(w!=W||h!=Hh){W=cv.width=w;Hh=cv.height=h}};
let on=[];const use=p=>{gl.useProgram(p.P);const f=(n,v)=>gl.uniform1f(p.u(n),v),v3=(n,v)=>gl.uniform3f(p.u(n),...v);f('uAsp',W/Hh);f('uK',c.k);f('uD',c.D);f('uTh',c.th+c.mx*.05+(calm?0:Math.sin(T*.07)*.018));f('uT',T);f('uHeat',Math.min(1.5,c.heat+(bT>=0?.5*Math.exp(-bT*1.5):0)));f('uSnow',sea.snow);f('uWave',bT>=0?Math.max(.02,bT*9):0);f('uRay',cP.r);f('uFog',cP.f);gl.uniform2f(p.u('uTg'),c.x*2-1,1-c.y*2+c.my*.02);gl.uniform2f(p.u('uSun'),cP.s[0]+.9*c.th,cP.s[1]);v3('cTop',cP.t);v3('cHor',cP.h);v3('cGlow',cP.g);v3('cAmb',cP.a);v3('cLeaf',sea.leaf);f('uLit',c.lit);f('uGrow',c.grow);f('uBeat',bT>=0?Math.max(.002,bT):0);f('uHole',c.hole);f('uPx',Hh/2);f('uStar',cP.st);f('uDone',c.done)};
const at=(p,b,st,...L)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const[n,k,o,dv]of L){const a=p.a(n);if(a<0)continue;gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,k,gl.FLOAT,false,st*4,o*4);IX.vertexAttribDivisorANGLE(a,dv||0);on.push(a)}},off=()=>{for(const a of on){IX.vertexAttribDivisorANGLE(a,0);gl.disableVertexAttribArray(a)}on=[]};
function draw(dt){size();if(!W||!Hh)return;T+=dt;if(bT>=0){bT+=dt;if(bT>3.2)bT=-1}cP=cP?mixP(cP,P,calm?1:1-Math.exp(-dt*1.1)):P;
 go('x',tgt.x,.75,dt);go('y',tgt.y,tgt.snap?.16:.75,dt);go('k',tgt.k,.9,dt);go('th',tgt.th,1.25,dt);go('hole',tgt.hole,.6,dt);go('D',8,1.9,dt);go('heat',hT,1,dt);go('lit',lT,1.5,dt);go('grow',gT,2.4,dt);go('done',dT,2,dt);go('mx',mx,.8,dt);go('my',my,.8,dt);
 gl.viewport(0,0,W,Hh);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.enable(gl.DEPTH_TEST);
 use(bark);at(bark,wb,7,['p',3,0],['n',3,3],['l',1,6]);gl.bindBuffer(EL,wi);gl.drawElements(gl.TRIANGLES,wx.length,gl.UNSIGNED_SHORT,0);off();
 use(leaf);at(leaf,lb,9,['p',3,0],['k',2,3],['s',4,5]);gl.bindBuffer(EL,li);gl.drawElements(gl.TRIANGLES,lx.length,gl.UNSIGNED_SHORT,0);off();
 use(soil);at(soil,gm.v,3,['p',3,0]);gl.bindBuffer(EL,gm.x);gl.drawElements(gl.TRIANGLES,gm.n,gl.UNSIGNED_SHORT,0);off();
 use(grass);at(grass,gr.v,3,['p',3,0]);at(grass,gr.i,5,['iA',4,0,1],['iS',1,4,1]);gl.bindBuffer(EL,gr.x);IX.drawElementsInstancedANGLE(gl.TRIANGLES,gr.n,gl.UNSIGNED_SHORT,0,gr.c);off();
 use(pine);for(const k of pk){at(pine,k.v,5,['p',3,0],['uv',2,3]);at(pine,k.i,5,['iA',4,0,1],['iS',1,4,1]);gl.bindBuffer(EL,k.x);IX.drawElementsInstancedANGLE(gl.TRIANGLES,k.n,gl.UNSIGNED_SHORT,0,k.c);off()}
 use(sky);gl.depthFunc(gl.LEQUAL);at(sky,bq,2,['p',2,0]);gl.drawArrays(gl.TRIANGLES,0,3);off();
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 use(mist);at(mist,qd,2,['p',2,0]);for(const z of[-9,-5,-2.4,2.6]){gl.uniform1f(mist.u('uZ'),z);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}off();
 use(glow);at(glow,gb,5,['p',3,0],['s',2,3]);gl.drawArrays(gl.POINTS,0,GN);off();
 use(fly);at(fly,bs,4,['s',4,0]);gl.drawArrays(gl.POINTS,0,110);off();
 use(fall);at(fall,bs,4,['s',4,0]);gl.uniform1f(fall.u('uB'),-1);gl.uniform2f(fall.u('uDrop'),...sea.drop);gl.uniform1f(fall.u('uSz'),sea.sz);gl.uniform3f(fall.u('uCol'),...sea.col.map((x,i)=>x*Math.min(1,.45+.45*cP.a[i])));gl.uniform1f(fall.u('uLeaf'),sea.lf);gl.drawArrays(gl.POINTS,0,sea.n);
 if(bT>=0){gl.uniform1f(fall.u('uB'),bT);gl.uniform1f(fall.u('uSz'),.10);gl.uniform3f(fall.u('uCol'),1,.66,.2);gl.uniform1f(fall.u('uLeaf'),1);gl.drawArrays(gl.POINTS,0,90)}off();gl.depthFunc(gl.LESS)}
const qd=buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));
// about 30 pictures a second, fewer pixels if the phone struggles, none while hidden
let last=0,ema=.033,lost=false,cool=50;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
const loop=n=>{if(lost)return;requestAnimationFrame(loop);if(document.hidden){last=n;return}const dt=(n-last)/1000;if(dt<.030)return;last=n;if(dt<.3)ema+=(dt-ema)*.08;if(--cool<0&&ema>.045&&res>.5){res-=.15;cool=40}draw(Math.min(.06,dt))};
return{kind:'forest',
 // put the heart of the crown at this point of the screen, with the crown this big (in half screen heights)
 aim(x,y,r,o={}){Object.assign(tgt,{x,y,k:r/1.5*8,th:o.th??tgt.th,hole:o.hole??0,snap:!!o.snap});if(calm)draw(0)},
 heat(pct,level=1){hT=.10+.55*pct;lT=.05+.95*pct;gT=.62+.38*Math.min(1,(level-1)/14);dT=pct>=1?1:0;if(calm)draw(0)},
 when(h,m,ph){sea=SEA(m);P=PH[ph]||sunAt(h,m);if(calm)draw(0)},point(x,y){mx=x;my=y},burst(){if(!calm)bT=0},
 start(){draw(.016);if(!calm)requestAnimationFrame(loop);else addEventListener('resize',()=>draw(0))},stop(){lost=true;gl.getExtension('WEBGL_lose_context')?.loseContext()},draw,_:c,pos:()=>[c.x,c.y]}}
