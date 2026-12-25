// Bulut'un yüzü ve oyunculuğu. Aynı an her zaman aynı kareyi verir; gövde govde.js içinde.
const lerp=(a,b,t)=>a+(b-a)*t, kis=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), yum=x=>{x=kis(x);return x*x*(3-2*x)};
const rast=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
// anahtar kareler: [[an,değer],...] arası yumuşak geçer
const iz=(k,t)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lerp(k[i-1][1],k[i][1],yum((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1]};
// hızlı göz sıçraması: değer değişince 60 ms'de yerine varır
const sic=(k,t)=>{let v=k[0][1];for(let i=1;i<k.length;i++)v=lerp(v,k[i][1],yum((t-k[i][0])/.06));return v};

// ağızlar: en, boy, diş, dil, yuvarlaklık
const AGIZ={sus:[50,0,0,0,.5],mbp:[46,0,0,0,.5],a:[86,88,.24,.34,.8],e:[108,60,.28,.3,.62],i:[110,38,.42,.0,.6],i2:[92,46,.34,.2,.62],o:[72,74,0,0,1],u:[42,42,0,0,1],oe:[56,56,0,0,1],
 fv:[90,32,.55,0,.55],dis:[92,36,.42,0,.6],l:[96,56,.28,.62,.62],sc:[62,46,.42,0,.75],r:[84,44,.36,.3,.62],kg:[88,50,.3,.25,.65]};

function agizAt(d,t,olcek=1){ // sesten ağız: şekil sesten 45 ms önce hazır olur
 t+=.045;const k=d.keys;let i=-1;while(i+1<k.length&&k[i+1][0]<=t)i++;
 const A=i<0?AGIZ.sus:AGIZ[k[i][1]],B=i+1<k.length?AGIZ[k[i+1][1]]:AGIZ.sus,n=i+1<k.length?k[i+1][0]:1e9;
 const g=yum((t-(n-.07))/.07);let m=A.map((v,j)=>lerp(v,B[j],g));const e=kis(d.env[Math.round((t-.03)*30)]||0,0,1.3);
 m[1]*=(.62+.42*e)*olcek;m[0]*=lerp(1,.96+.06*e,1)*(.5+.5*Math.min(1,olcek*1.1));return m}

// Konuşurken insan gibi davranış: duraklar, vurgular ve bakış sesin kendisinden çıkar
function plan(d){if(d.plan)return d.plan;const w=d.kelime,dur=[],vur=[];
 const guc=w.map(([,a,b])=>{let m=0;for(let q=Math.floor(a*30);q<=b*30;q++)m=Math.max(m,d.env[q]||0);return m});
 w.forEach((k,i)=>{const n=w[i+1];const bos=n?n[1]-k[2]:9;if(/[.,…]$/.test(k[0])||bos>.22)dur.push([k[2],n?n[1]:d.son+.8]);
  if(guc[i]>=.8&&(!vur.length||k[1]-vur[vur.length-1][0]>.42))vur.push([k[1]+.05,guc[i]])});
 return d.plan={dur,vur,bas:w[0][1],son:d.son}}
function konus(S,d,t,o={}){const ofs=S.t-t;S.soz.push([ofs+d.kelime[0][1]-.1,ofs+d.son]);const p=plan(d),{olcek=1,bas=1,kacir=1}=o;
 S.agiz=t>-.1&&t<d.son+.15?agizAt(d,t,olcek):AGIZ.sus;
 // söze girmeden nefes: omuz ve göz kapağı kalkar
 const nf=yum((t-p.bas+.5)/.35)*(1-yum((t-p.bas)/.5));S.nefes+=nf*1.6;S.goz+=nf*.16;S.bas[1]-=nf*4;
 // vurgu: kısa baş eğişi, kapak bir an açılır, sonra geri düşer
 p.vur.forEach(([a,g],i)=>{const u=t-a;if(u<-.12||u>.6)return;const v=u<0?yum((u+.12)/.12):1-yum(u/.55);S.bas[1]+=v*7*g*bas;S.don+=v*(i%2?.9:-.9)*bas;S.goz+=v*.13;S.vurgu=Math.max(S.vurgu,v)});
 // duraklar: kırp, düşünür gibi yana bak, söze dönerken geri gel
 p.dur.forEach(([a,b],i)=>{S.kirpAn.push(ofs+a+.03);const uz=b-a;if(b<d.son)S.egil+=(i%2?-1.5:1.5)*yum((t-a)/.6)*(1-yum((t-b-.5)/.9));if(uz>.3&&b<d.son&&kacir){const y=i%2?1:-1;S.bak[0]+=kacir*y*13*(sic([[0,0],[a+.12,1],[b-.1,0]],t));S.bak[1]+=kacir*-3*(sic([[0,0],[a+.12,1],[b-.1,0]],t));S.don+=y*.8*iz([[a,0],[a+.25,1],[b-.05,1],[b+.2,0]],t);S.goz-=.1*iz([[a,0],[a+.2,1],[b,0]],t)}})}

const DUZ=()=>({zip:1,bas:[0,0],don:0,cev:0,bak:[0,0],goz:1,egim:0,gulus:0,tek:0,agiz:AGIZ.sus,agizX:0,agizE:0,nefes:0,kirpAn:[],kirpKapat:0,kol:[[0,'asili']],el:null,cer:null,kalca:0,zipla:0,bacak:'dur',adim:null,kam:[1,627,560],kara:0,yagmur:0,gunes:0,vurgu:0,egil:0,kirpYok:null,t:0,soz:[]});
// her zaman süren küçük hareketler
function yasa(S,t){const s=(f,p)=>Math.sin(t*f*6.283+p);S.nefes+=s(.23,0)*.9;S.bas[0]+=s(.11,1)*3+s(.27,2)*1.2;S.bas[1]+=s(.23,-.6)*1.8;S.don+=s(.09,.5)*.55+s(.21,3)*.2;
 let a=0,i=0;while(a<t){const u=.7+rast(i)*1.3;if(t<a+u){const f=j=>[(rast(j*2+5)-.5)*6,(rast(j*2+6)-.5)*3],A=f(i-1),B=f(i),g=yum((t-a)/.045);S.bak[0]+=lerp(A[0],B[0],g);S.bak[1]+=lerp(A[1],B[1],g)}a+=u;i++}
 let k=.9,j=0;while(k<t+1){if(!S.soz.some(([a,b])=>k>a-.15&&k<b)){S.kirpAn.push(k);if(rast(j+40)>.82)S.kirpAn.push(k+.24)}k+=2.3+rast(j+20)*2.2;j++}
 let kp=S.kirpKapat;for(const a of S.kirpAn){if(S.kirpYok&&a>S.kirpYok[0]&&a<S.kirpYok[1])continue;const u=t-a;if(u>0&&u<.24)kp=Math.max(kp,u<.07?yum(u/.07):u<.1?1:1-yum((u-.1)/.14))}S.kirp=kp;
 S.cev+=S.bak[0]*.35}

const INK='#0b0b0c';
function gozCiz(g,S,cx,yan){const ac=kis((S.goz+(yan>0?S.tek:0))*(1-S.kirp),0,1.7),cy=474,bx=S.bak[0],by=S.bak[1];
 const kapak=ac>=1?cy-2-(ac-1)*30:cy-2+(1-ac)*12,alt=ac>=1?60:28*ac;const ust=kapak+by*.5;
 g.save();g.translate(cx+S.cev*1.4,ust);g.rotate(yan*S.egim*Math.PI/180);
 if(ac>.08){g.save();const dp=Math.max(0,cy+alt-kapak);g.beginPath();g.moveTo(-70,-4);g.lineTo(70,-4);g.lineTo(70,dp);if(S.gulus>.05)g.quadraticCurveTo(0,Math.min(dp,29)-S.gulus*38,-70,dp);else g.lineTo(-70,dp);g.clip();g.fillStyle=INK;g.beginPath();g.ellipse(bx,cy-kapak+by*.6,26,27,0,0,7);g.fill();g.restore()}
 g.strokeStyle=INK;g.lineWidth=12.6;g.lineCap='round';g.beginPath();const w=43-Math.max(0,ac-1)*4;g.moveTo(-w,1);g.quadraticCurveTo(0,-S.gulus*9*(1-ac*.5)-(ac>1?(ac-1)*10:0),w,1);g.stroke();
 g.restore()}
function agizYol(g,w,h,r){const x=w/2,y=h/2,k=lerp(.35,.5523,r)+.12,kx=x*Math.min(.98,k+.1*(1-r)*2),ky=y*k;g.beginPath();g.moveTo(-x,0);g.bezierCurveTo(-x,-ky-y*.12,-kx,-y,0,-y);g.bezierCurveTo(kx,-y,x,-ky-y*.12,x,0);g.bezierCurveTo(x,ky+y*.12,kx,y,0,y);g.bezierCurveTo(-kx,y,-x,ky+y*.12,-x,0);g.closePath()}
function agizCiz(g,S){const[w,h,dis,dil,r]=S.agiz;g.save();g.translate(627+S.cev*1.6+S.agizX,576+h*.2);g.rotate(S.agizE*Math.PI/180);g.strokeStyle=INK;g.lineCap='round';g.lineJoin='round';
 if(h<9){g.lineWidth=12.6+h*.5;const q=(S.gulus-S.asik||S.gulus)*9;g.beginPath();g.moveTo(-w/2,-q*.5);g.quadraticCurveTo(0,q*.9,w/2,-q*.5);g.stroke();g.restore();return}
 agizYol(g,w,h,r);g.fillStyle='#1b1819';g.fill();g.save();g.clip();
 if(dil>.03){g.fillStyle='#b5636f';g.beginPath();g.ellipse(0,h*.5+h*.18-h*dil*.35,w*.36,h*(.22+dil*.42),0,0,7);g.fill()}
 if(dis>.03){g.fillStyle='#f1f2f3';g.beginPath();const b=-h/2+h*dis+4;g.moveTo(-w,-h);g.lineTo(w,-h);g.lineTo(w,b);g.quadraticCurveTo(0,b-h*.07,-w,b);g.fill()}
 g.restore();agizYol(g,w,h,r);g.lineWidth=12;g.stroke();g.restore()}

