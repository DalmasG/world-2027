// World 2027, Ember: the volcano behind every board. One mesh, one sky, two sets of sparks, no library.
function makeVolcano(cv,calm){
const gl=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'low-power'});if(!gl)return null;
const NOISE=`precision highp float;
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}`;
const VIEW=`uniform vec4 uCam;uniform vec3 uAt;uniform float uAsp,uRot;
vec4 see(vec3 p){float c=cos(uRot),s=sin(uRot);p.xz=mat2(c,-s,s,c)*p.xz;float y=p.y-uCam.x,z=p.z-uCam.y,cs=cos(uCam.z),sn=sin(uCam.z);float d=-z*cs-y*sn,v=y*cs-z*sn;vec2 q=(vec2(p.x,v)*2.4-vec2(0.,uCam.w)*d)*uAt.z;return vec4(q.x/uAsp+uAt.x*d,q.y+uAt.y*d,1.02*d-.6,d);}`;
const prog=(v,f)=>{const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const S=gl.createShader(t);gl.shaderSource(S,s);gl.compileShader(S);if(!gl.getShaderParameter(S,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(S));gl.attachShader(P,S)}gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));const u={};return{P,u:n=>u[n]??=gl.getUniformLocation(P,n),a:n=>gl.getAttribLocation(P,n)}};
const sky=prog('attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,.9999,1.);}',NOISE+`
varying vec2 v;uniform vec3 uAt;uniform float uAsp,uT,uHeat,uPx;
void main(){vec2 q=vec2(v.x*uAsp,v.y),c=q-vec2(uAt.x*uAsp,uAt.y);float r=length(c*vec2(1.,c.y>0.?.8:1.3));
 vec3 col=mix(vec3(.085,.035,.022),vec3(.022,.014,.016),smoothstep(-.5,.9,v.y));
 float n=fb(q*1.6+vec2(3.,1.)),b=exp(-pow(abs(q.y-.55-q.x*.35)*1.9,2.));col+=vec3(.16,.06,.035)*b*n*n;
 vec2 g=q*uPx/5.5,i=floor(g);float s=hh(i);vec2 o=fract(g)-.5;float st=step(.985-b*n*.02,s)*smoothstep(.34,.0,length(o))*(.35+.65*hh(i+7.))*(.75+.25*sin(uT*1.3+s*900.));col+=st*vec3(1.,.9,.8)*smoothstep(-.35,.25,c.y+.2);
 col+=vec3(1.,.3,.06)*(.34+.3*uHeat)*exp(-r*2.1/uAt.z);
 float w=.05+max(c.y,0.)*.34,sm=fb(vec2(c.x*3.2/uAt.z,c.y*2.2-uT*.10)+fb(c*2.+uT*.03));float pl=exp(-pow(c.x-sin(c.y*2.4+uT*.12)*.08*c.y,2.)/(w*w*uAt.z))*step(0.,c.y+.06)*exp(-c.y*1.5)*sm;col+=vec3(.75,.24,.07)*pl*(.45+.5*uHeat);
 gl_FragColor=vec4(pow(col,vec3(.92)),1.);}`);
const hill=prog(NOISE+VIEW+'attribute vec3 p,n;varying vec3 vP,vN;void main(){vP=p;vN=n;gl_Position=see(p);}',NOISE+`
varying vec3 vP,vN;uniform float uT,uHeat;
void main(){float r=length(vP.xz),a=atan(vP.z,vP.x),d=9.;
 for(int i=0;i<9;i++){float k=float(i),t=k*.698+.55*sin(k*2.7),w=(fb(vec2(r*2.1+k*7.,k))-.47)*1.5+(ns(vec2(r*9.,k*3.))-.5)*.16;
  float da=a-t-w*smoothstep(.1,1.2,r);da=abs(mod(da+3.14159,6.28318)-3.14159);float len=1.1+2.3*hh(vec2(k,4.))+uHeat*.8;
  d=min(d,da*max(r,.12)-(.05*(1.-smoothstep(.2,len,r))+.008)+max(0.,r-len)*.5);}
 float rough=fb(vP.xz*9.),cr=1.-abs(ns(vP.xz*7.+rough)*2.-1.);cr=pow(cr,9.)*exp(-max(d,0.)*3.5);
 float core=smoothstep(.02,-.035,d+(rough-.5)*.06);
 float fl=fb(vec2(a*9.,r*5.-uT*.32));
 vec3 N=normalize(vN+vec3(rough-.5,0.,fb(vP.zx*9.)-.5)*.9);
 float rim=max(dot(N,normalize(vec3(-.5,.7,.35))),0.);
 vec3 rock=vec3(.045,.028,.024)*(.45+rough)+vec3(.15,.085,.07)*rim*rim*rough;
 rock+=vec3(.9,.2,.03)*exp(-max(d,0.)*8.)*(.16+.24*uHeat)*(.4+rough);
 rock+=vec3(1.,.35,.08)*exp(-r*2.6)*.35*max(0.,N.y+.25);
 vec3 lava=mix(vec3(.75,.09,.01),vec3(1.,.42,.06),smoothstep(.25,.6,fl));lava=mix(lava,vec3(1.,.86,.48),smoothstep(.55,.85,fl+.18*uHeat+exp(-r*2.)*.25));
 vec3 c=mix(rock,lava*(.85+.45*uHeat),core);c+=vec3(1.,.28,.04)*cr*(.35+.5*uHeat);
 if(r<.24)c=mix(c,vec3(1.,.72,.3)*(1.+.3*sin(uT*2.)*.3),smoothstep(.24,.12,r));
 float f=smoothstep(3.,7.5,r);c=mix(c,vec3(.07,.03,.02),f);
 gl_FragColor=vec4(pow(c,vec3(.88)),1.);}`);
const spark=prog(NOISE+VIEW+`attribute vec4 s;uniform float uT,uB,uPx,uHeat;varying float vL;
void main(){float one=step(0.,uB),sp=.14+s.y*.16,life=mix(fract(uT*sp+s.x),uB/(1.2+s.y*1.4),one);float t=life*mix(3.2,2.4,one),an=s.z*6.283,v=mix(.12+.35*s.w,.5+1.4*s.w,one),up=mix(.75+.8*s.y,1.6+2.3*s.y,one);
 vec3 p=vec3(cos(an)*v*t,2.+up*t-mix(.13,.62,one)*t*t,sin(an)*v*t);p.x+=sin(uT*.8+s.x*40.)*.12*t;vL=life<1.?(1.-life)*(one>0.?1.:step(s.w,.35+.65*uHeat)):0.;gl_Position=see(p);gl_PointSize=uPx*(1.2+3.2*s.w*s.w)*(vL>0.?1.:0.);}`,
 'precision mediump float;varying float vL;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(vec3(1.,.42+.4*vL,.12+.3*vL)*a*vL*1.5,1.);}');
// the mountain: a cone with gullies and a crater, worked out once
const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=hs(i,j),b=hs(i+1,j),c=hs(i,j+1),d=hs(i+1,j+1);return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g},fb=(x,y)=>n2(x,y)*.5+n2(x*2.1+5,y*2.1)*.25+n2(x*4.3,y*4.3+9)*.13+n2(x*9,y*9)*.07;
const H=(x,z)=>{const r=Math.hypot(x,z),q=Math.max(r,1e-4),cx=x/q,cz=z/q,g=Math.abs(fb(cx*5+r*.35+20,cz*5+20)*2-1),m=Math.min(1,Math.max(0,(r-.2)/.9));let y=2.25*Math.exp(-r*.78)-.1;y+=(fb(x*1.5+9,z*1.5+9)-.5)*.62*m-g*.42*m*Math.exp(-r*.35);y-=.42*Math.max(0,1-r/.26);y+=.06*(n2(cx*3+4,cz*3)-.5)*(1-m);return y};
const RN=150,AN=240,pos=new Float32Array(RN*(AN+1)*3),nor=new Float32Array(pos.length),ix=[];let o=0;for(let i=0;i<RN;i++){const r=8.5*(i/(RN-1))**1.9+.001;for(let j=0;j<=AN;j++){const a=j/AN*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r,e=.03,nx=H(x-e,z)-H(x+e,z),nz=H(x,z-e)-H(x,z+e),l=Math.hypot(nx,e*2,nz);pos.set([x,H(x,z),z],o);nor.set([nx/l,e*2/l,nz/l],o);o+=3;if(i&&j){const k=i*(AN+1)+j,u=k-AN-1;ix.push(k,k-1,u,u,k-1,u-1)}}}
const buf=(d,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b},bp=buf(pos),bn=buf(nor),bi=buf(new Uint16Array(ix),gl.ELEMENT_ARRAY_BUFFER),bq=buf(new Float32Array([-1,-1,3,-1,-1,3])),SN=170,bs=buf(new Float32Array(SN*4).map(()=>Math.random()));
const at=(P,n,b,k)=>{const a=P.a(n);if(a<0)return;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,k,gl.FLOAT,false,0,0)};
const EY=3.1,EZ=7.4,TL=.2,c0=(()=>{const y=1.95-EY,z=-EZ;return(y*Math.cos(TL)-z*Math.sin(TL))*2.4/(-z*Math.cos(TL)-y*Math.sin(TL))})();
let W=0,Hh=0,px=1,res=1,T=20,bT=-1,heat=.2,hT=.2,cur=null,want={x:.5,y:.45,s:1};const ease=(a,b,k)=>a+(b-a)*k;
const size=()=>{px=Math.min(devicePixelRatio||1,1.6)*res;const w=Math.round(cv.clientWidth*px),h=Math.round(cv.clientHeight*px);if(w!=W||h!=Hh){W=cv.width=w;Hh=cv.height=h}};
function draw(dt){size();T+=dt;if(bT>=0){bT+=dt;if(bT>2.8)bT=-1}const k=calm?1:1-Math.exp(-dt*3.2);if(!cur)cur={...want};for(const i in cur)cur[i]=ease(cur[i],want[i],k);heat=ease(heat,hT,k);const hb=Math.min(1.5,heat+(bT>=0?.7*Math.exp(-bT*1.6):0));
 gl.viewport(0,0,W,Hh);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);
 const use=P=>{gl.useProgram(P.P);gl.uniform3f(P.u('uAt'),cur.x*2-1,1-cur.y*2,cur.s);gl.uniform1f(P.u('uAsp'),W/Hh);gl.uniform1f(P.u('uT'),T);gl.uniform1f(P.u('uHeat'),hb);gl.uniform4f(P.u('uCam'),EY,EZ,TL,c0);gl.uniform1f(P.u('uRot'),Math.sin(T*.05)*.09)};
 gl.disable(gl.DEPTH_TEST);use(sky);gl.uniform1f(sky.u('uPx'),Hh/2/px);at(sky,'p',bq,2);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);use(hill);at(hill,'p',bp,3);at(hill,'n',bn,3);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bi);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);use(spark);at(spark,'s',bs,4);gl.uniform1f(spark.u('uPx'),px*1.5);gl.uniform1f(spark.u('uB'),-1);gl.drawArrays(gl.POINTS,0,70);if(bT>=0){gl.uniform1f(spark.u('uB'),bT);gl.drawArrays(gl.POINTS,0,SN)}gl.depthMask(true)}
// about 30 pictures a second, fewer pixels if the phone struggles, none while hidden
let last=0,ema=.033,lost=false,cool=40;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;cv.style.opacity=0});
const loop=n=>{if(lost)return;requestAnimationFrame(loop);if(document.hidden){last=n;return}const dt=(n-last)/1000;if(dt<.030)return;last=n;if(dt<.3)ema+=(dt-ema)*.08;if(--cool<0&&ema>.047&&res>.5){res-=.15;cool=40}draw(Math.min(.06,dt))};
draw(.016);if(!calm)requestAnimationFrame(loop);else addEventListener('resize',()=>draw(0));
return{aim(x,y,s){want={x,y,s};if(calm)draw(0)},heat(v){hT=v;if(calm)draw(0)},burst(){if(!calm)bT=0},draw}}
