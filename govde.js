// Bulut'un gövdesi: her poz tek parça çizimdir; kol, çizimin kendisi dirsekten bükülerek oynar.
const PX=90,PY=30,PW=1200,PH=1300,BEL=1125,YER=2000,ORTA=682;
const CIFT=new Set(['silk','ikiel','b','bagli','c']),KAPALI=new Set(['kapali','a1k','fer0']),DINGIN=new Set(['asili','kapali']);
// kolun döndüğü eklem (dirsek ya da bilek), poz karesinde; ESNE: geçişte ne kadar savrulur
const _bir=[285,600],_as=[[322,1030]],KOL={asili:_as,kapali:_as,a2:[[350,850]],sun:[[345,822]],onay:[[345,822]],bir:[_bir],iki:[_bir],uc:[_bir],az:[_bir],selam:[[230,745]],
 b:[[345,868],[857,868]],ikiel:[[358,835],[825,835]],silk:[[368,755],[822,755]]},AGIR=['asili','kapali','a2','sun','onay','selam','bir','iki','uc','az','b','ikiel','silk'];
const ESNE={bir:.6,iki:.6,uc:.6,az:.6};
// gövdenin önünde duran eller ayrı katmandır: izleyene doğru büyür
const ONEL={avuc:[421,715],goster:[427,640]};
const POZLAR=['asili','kapali','a1','a2','a1k','b','sun','bir','iki','uc','az','avuc','selam','goster','onay','cep','dusun','bagli','silk','ikiel','fer0','fer05','fer1','fer15','fer2','c'],BACAK=['dur','sag','gec','sag2','gec2'];

// iki poz arasındaki ara kareler: 'çizim' ya da [çizim, ilk açı, son açı]; önkolu serbest pozlar kendi çizimiyle kalkar ve iner
const ONKOL=new Set(['sun','onay','selam']),IKI=new Set(['ikiel','silk']),FER=q=>q.startsWith('fer');
const kalk=q=>q==='cep'?['a1']:q==='bagli'?['a1','c']:IKI.has(q)?[['b',-13,2],[q,-19,-9]]:ONKOL.has(q)?['a1',[q,q==='selam'?-19:-27,-11]]:q==='fer0'?['a1k']:q==='fer2'?['a1']:['a1',['a2',-6,8]];
const in_=p=>p==='cep'?['a1']:p==='bagli'?['c','a1']:IKI.has(p)?[[p,-3,-18],['b',1,-13]]:ONKOL.has(p)?[[p,-4,p==='selam'?-19:-26],'a1']:p==='fer0'?['a1k']:p==='fer2'?['a1']:[['a2',4,-12],'a1'];
function yol(p,q){if(p===q||FER(p)&&FER(q))return[];if(DINGIN.has(p))return DINGIN.has(q)?[]:kalk(q);if(DINGIN.has(q))return in_(p);if(p==='bagli'||q==='bagli')return['c'];if(CIFT.has(p)!==CIFT.has(q))return['b'];if(p==='cep'||q==='cep')return['a2'];return[]}
// kol izi: [[an,poz,oturma süresi?],...]; açı artı ise el kalkar
const ARA=.08;
function kolKare(iz,t){let i=0;while(i+1<iz.length&&iz[i+1][0]<=t)i++;const q=iz[i][1];if(!i)return{poz:q,a:0,o:1};const p=iz[i-1][1],y=yol(p,q),x=t-iz[i][0],n=Math.floor(x/ARA);
 if(n<y.length){const[a,b=0,c=0]=[].concat(y[n]);return{poz:a,a:lerp(b,c,x/ARA-n),o:1}}
 const z=kis((x-y.length*ARA)/(iz[i][2]||.42)),g=z>=1?0:Math.cos(z*4.9)*Math.exp(-4.2*z)*(1-z),gen=FER(p)&&FER(q)?0:!y.length?3:DINGIN.has(q)?-4:9;
 return{poz:q,a:-gen*g*(ESNE[q]||1),o:(q==='avuc'||q==='goster')&&y.length?1-.17*g:1}}

// --- büküm: çizim ince bir ağa gerilir, el ve önkol eklemden döner, gövde yerinde kalır. Ekran kartı yoksa düz çizilir.
let GL=null;const AD=12,GX=PW/AD+1,GY=Math.floor(PH/AD)+2;
function glKur(){const c=document.createElement('canvas');c.width=PW;c.height=PH;const g=c.getContext('webgl',{premultipliedAlpha:true,alpha:true,preserveDrawingBuffer:true,antialias:false});if(!g)return null;
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(o));return o},p=g.createProgram();
 g.attachShader(p,sh(g.VERTEX_SHADER,`attribute vec2 a;attribute float w;varying vec2 v;uniform vec4 e0,e1;void main(){v=a/vec2(${PW}.,${PH}.);vec4 e=a.x<592.?e0:e1;float t=e.z*w,c=cos(t),s=sin(t);vec2 d=a-e.xy;d=vec2(c*d.x-s*d.y,s*d.x+c*d.y)*(1.+(e.w-1.)*w)+e.xy;gl_Position=vec4(d.x/${PW/2}.-1.,1.-d.y/${PH/2}.,0.,1.);}`));
 g.attachShader(p,sh(g.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;uniform sampler2D r;void main(){if(v.y>1.)discard;gl_FragColor=texture2D(r,v);}'));
 g.linkProgram(p);g.useProgram(p);const yer=[],uc=[];for(let y=0;y<GY;y++)for(let x=0;x<GX;x++)yer.push(x*AD,y*AD);for(let y=0;y<GY-1;y++)for(let x=0;x<GX-1;x++){const i=y*GX+x;uc.push(i,i+1,i+GX,i+1,i+GX+1,i+GX)}
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(yer),g.STATIC_DRAW);const l=g.getAttribLocation(p,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(uc),g.STATIC_DRAW);
 g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.viewport(0,0,PW,PH);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
 const k=document.createElement('canvas');k.width=GX;k.height=GY*AGIR.length;const q=k.getContext('2d');q.drawImage(KAT.agirlik,0,0);const h=q.getImageData(0,0,GX,k.height).data;
 return{c,g,d:{},n:uc.length,w:g.getAttribLocation(p,'w'),agir:i=>Float32Array.from({length:GX*GY},(_,j)=>h[(i*GX*GY+j)*4]/255),e:[0,1].map(i=>g.getUniformLocation(p,'e'+i))}}
function bukKare(ad,ac,ol){const im=KAT['poz-'+ad],K=KOL[ad];if(!K||(Math.abs(ac[0])<.02&&Math.abs(ac[1]||0)<.02&&Math.abs(ol-1)<.002))return im;
 if(GL===null){try{GL=glKur()||false}catch(e){console.warn(e.message);GL=false}}if(!GL||GL.g.isContextLost())return im;const{g,c}=GL;
 if(!GL.d[ad]){const d=g.createTexture();g.bindTexture(g.TEXTURE_2D,d);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);const w=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,w);g.bufferData(g.ARRAY_BUFFER,GL.agir(AGIR.indexOf(ad)),g.STATIC_DRAW);GL.d[ad]=[d,w]}
 g.bindTexture(g.TEXTURE_2D,GL.d[ad][0]);g.bindBuffer(g.ARRAY_BUFFER,GL.d[ad][1]);g.enableVertexAttribArray(GL.w);g.vertexAttribPointer(GL.w,1,g.FLOAT,false,0,0);
 for(const i of[0,1]){const k=K[i];g.uniform4fv(GL.e[i],k?[...k,(i?-1:1)*(ac[i]??ac[0])*Math.PI/180,ol]:[0,0,0,1])}
 g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawElements(g.TRIANGLES,GL.n,g.UNSIGNED_SHORT,0);return c}

let KAT={};
const KATMANLAR=['kafa2','on-dusun','el-avuc','el-goster','agirlik',...POZLAR.map(p=>'poz-'+p),...BACAK.map(b=>'bacak-'+b)];
const yukle=(taban='katman/')=>Promise.all(KATMANLAR.map(a=>new Promise((r,x)=>{const m=new Image;m.onload=()=>{KAT[a]=m;r()};m.onerror=()=>x(new Error(a));m.src=taban+a+(a==='agirlik'?'.png':'.webp')}))).then(()=>{
 const k=KAT.kafa2,c=document.createElement('canvas');c.width=k.width;c.height=k.height;const g=c.getContext('2d');g.drawImage(k,0,0);g.globalCompositeOperation='multiply';g.fillStyle='#98a4ae';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(k,0,0);KAT.kafaK=c});

const CER={yakin:[ORTA,452,868],yarim:[ORTA,662,1290],boydan:[ORTA,1022,2130]};
const YO=.72,YY=255,fx=x=>ORTA+(x-627)*.69,fy=y=>YY+(y-474)*.69;
const kar=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(lerp(v,b[i],kis(t)))).join()+')';
let ORTAM={zemin:'duz',ek:true,kenar:false};// zemin: duz | saydam | yesil | acik | koyu
let _f=null,_s=null;
function ciz(g,S,t,boy,en=boy,saydam=false){const zm=saydam?'saydam':ORTAM.zemin;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
 if(zm==='saydam')g.clearRect(0,0,en,boy);else{g.fillStyle=zm==='yesil'?'#00ff00':zm==='acik'?'#eceff1':zm==='koyu'?'#0f1113':S.kara>0&&ORTAM.ek?kar([87,103,116],[52,62,72],S.kara):kar([87,103,116],[118,132,140],ORTAM.ek?S.gunes*.8:0);g.fillRect(0,0,en,boy)}
 if(!ORTAM.kenar){figur(g,S,t,boy,en);return}
 // açık kenar: koyu görüntünün üstünde mont kaybolmasın
 if(!_f||_f.width!==en||_f.height!==boy){_f=document.createElement('canvas');_s=document.createElement('canvas');_f.width=_s.width=en;_f.height=_s.height=boy}
 const a=_f.getContext('2d'),b=_s.getContext('2d');a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,en,boy);figur(a,S,t,boy,en);b.globalCompositeOperation='copy';b.drawImage(_f,0,0);b.globalCompositeOperation='source-in';b.fillStyle='#eef1f4';b.fillRect(0,0,en,boy);
 g.setTransform(1,0,0,1,0,0);const r=Math.max(2,boy*.0075*(1290/S.cer[2])**.5);for(let i=0;i<24;i++)g.drawImage(_s,Math.cos(i/24*6.2832)*r,Math.sin(i/24*6.2832)*r);g.drawImage(_f,0,0)}
function figur(g,S,t,boy,en){const k=boy/S.cer[2];g.setTransform(k,0,0,k,en/2-S.cer[0]*k,boy/2-S.cer[1]*k);g.imageSmoothingQuality='high';
 const[z,mx,my]=S.kam;g.translate(fx(mx),fy(my));g.scale(z,z);g.translate(-fx(mx),-fy(my));
 if(S.adim){const[ol,dx,dy]=S.adim;g.translate(ORTA+dx,YER+dy);g.scale(ol,ol);g.translate(-ORTA,-YER)}
 const K=kolKare(S.kol,t),eg=-(S.don*.0026+S.bas[0]*.0007+S.egil*.0062),cok=1-(S.vurgu*.0045-S.nefes*.0011),kl=S.kalca,zp=S.zipla;
 const bc=KAT['bacak-'+S.bacak],sy=(YER-BEL-zp)/(YER-BEL),kx=-kl/(YER-BEL);// ayak yerde, kalça kayar
 g.save();g.transform(1,0,kx,sy,-kx*YER,YER*(1-sy));g.drawImage(bc,0,1080);g.restore();
 g.translate(kl,zp);g.transform(1,0,eg,cok,-eg*BEL,BEL*(1-cok));
 const hx=S.bas[0]*.69,hy=(Math.max(S.bas[1],-6)-S.nefes*1.1)*.69,dn=S.don*Math.PI/180,kap=KAPALI.has(K.poz);
 const kafa=()=>{g.save();g.translate(ORTA+hx,372+hy);g.rotate(dn);const ac=S.agiz[1]/88;g.scale(1-ac*.006,1+ac*.018);g.translate(-ORTA,-372);
  g.drawImage(KAT.kafa2,380,20);if(S.kara>0){g.globalAlpha=kis(S.kara);g.drawImage(KAT.kafaK,380,20);g.globalAlpha=1}
  g.translate(ORTA,YY);g.scale(YO,YO);g.translate(-627,-474);gozCiz(g,S,511,-1);gozCiz(g,S,743,1);if(!kap)agizCiz(g,S);g.restore()};
 const gov=()=>{const e=S.el||[0,0],sal=DINGIN.has(K.poz)?.25:.7,kt=Math.sin(t*1.9)*sal;g.save();g.translate(ORTA,BEL);g.scale(1+S.nefes*.0008,1+S.nefes*.0026);g.translate(-ORTA,-BEL);
  g.drawImage(bukKare(K.poz,[K.a+(e[0]||0)+kt,K.a+(e[1]||0)+Math.sin(t*1.7+1)*sal],e[2]||1),PX,PY);
  const u=ONEL[K.poz];if(u){const o=K.o*(e[2]||1);g.translate(PX+u[0],PY+u[1]);g.rotate((e[0]||0)*Math.PI/180);g.scale(o,o);g.drawImage(KAT['el-'+K.poz],-u[0],-u[1])}g.restore()};
 if(S.gunes>0&&ORTAM.ek){g.save();g.translate(fx(920)+hx,lerp(fy(440),fy(285),yum(S.gunes)));g.fillStyle='#e6cf86';g.strokeStyle=INK;g.lineWidth=10.5;g.beginPath();g.arc(0,0,72,0,7);g.fill();g.stroke();g.restore()}
 if(kap){kafa();gov()}else{gov();kafa()}
 if(K.poz==='dusun'){g.save();g.drawImage(KAT['on-dusun'],PX,PY);g.restore()}
 if(S.yagmur>0&&ORTAM.ek){g.save();g.lineCap='round';for(let i=0;i<14;i++){const sol=i%2,x=(sol?425:875)+rast(i)*62+hx,h=(rast(i+9)+t*1.35)%1,y=lerp(352,640,h),a=S.yagmur*Math.min(1,h*14,(1-h)*3.5);g.globalAlpha=a;g.strokeStyle=INK;g.lineWidth=10;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+25);g.stroke();g.strokeStyle='#a9bfcd';g.lineWidth=4;g.stroke()}g.restore()}}
