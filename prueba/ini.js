// Inicio: una hoja negra con el logo original que se rompe por la mitad y deja ver la pagina.
// Se salta con un toque, una tecla o al mover la rueda. Con ?sin no sale (para pruebas).
(()=>{const I=document.getElementById('ini');if(!I)return;
const Q=location.search,fuera=()=>{I.remove();document.documentElement.classList.remove('con-ini');window.iniFin=1};
if(/[?&]sin\b/.test(Q)||location.hash.length>1)return fuera();
document.documentElement.classList.add('con-ini');I.style.animation='none';
const COR=[8,12,13,14,14,12,12,10,9,8,8,8,7,5,3,3,4,5,5,6,5,5,4,6,4,3,4,4,2,3,2,2,4,5,4,4,3,1,1,1,3,3,3,2,1,2,3,3,4,4,6,6,6,5,5,5,4,3,2,2,0,1,2,2,4,4,5,7,6,5,7,7,8,7,5,6,7,7,8,7,6,4,4,6,7,6,4,4,4,4,3,5,7,8,9,7,6,6,6,6,5,6,7,8,8,5,4,3,1,0,-2,-3,-5,-8,-9,-9,-11,-10,-8,-6,-7,-6,-7,-7,-6,-4,-2,0,2,1,1,0,-2,-3,-3,-3,-3,-2,-2,-2,-4,-7,-9,-9,-8,-7,-5,-4,-6,-3,-2,1,1,3,1,1,1,0,-1,1,3,4,5,4,6,5,4,4,6,9,10,11,13,13,16,18,19,19,19,19,21,21,21,21,23,24,22,22,20,19,18,19,20,20,22,22,21,20,22,22,19,19,18,18,19,19,18,17,13,12,10,6,5,6,6,6,6,6,5,5,6,3,3,1,-1,0,1,1,2,1,2,3,2,1,0,-1,-2,-3,-3,-4,-5,-6,-7,-8,-7,-7,-5,-5,-3,-2,-2,-3,-3,0,0,0,1,0,-1,0,0,1,1,1,2,6,6,7,8,6,7,7,9,11,10,5,5,4,4,2,2,3,3,4,4,3,4,4,3,3,3,3,3,3,3,3,2,1,-2,-2,-3,-4,-5,-6,-6,-6,-8,-10,-11,-12,-13,-12,-12,-13,-14,-15,-15,-15,-15,-15,-15,-16,-16,-16,-16,-17,-17,-18,-20,-21,-22,-24,-23,-22,-21,-22,-23,-21,-23,-26,-27,-25,-23,-22,-22,-22,-22,-22,-24,-25,-26,-27,-27,-27,-26,-24,-22,-21,-20,-16,-15,-16,-16,-14,-10,-8,-8,-8,-7,-7,-6,-7,-10,-11,-11,-11,-11,-9,-9,-9,-9,-8,-9,-10,-11,-10,-9,-8,-5,-4,-4,-3,-3,0,1,5,4,4,5,8],T0=performance.now(),VE=1150,MAX=5200,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,logo=I.querySelector('img'),pap=new Image;pap.src='img/ini-papel.webp';
let ya=false,fija=false,cv,g,W,H,D,hojas,t1=0;
const sem=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})(),fino=Array.from({length:4096},sem);
// linea por donde se rompe: la misma forma del papel rasgado de la pagina, con fibra fina encima
const lin=(x,q)=>{const u=(x/q+800-W/D/q/2+16000)/4%400,i=u|0,f=u-i,a=COR[i],b=COR[(i+1)%400];return a+(b-a)*f};
function lienzo(w,h){const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return[c,c.getContext('2d')]}
function armar(){const r=I.getBoundingClientRect(),L=logo.getBoundingClientRect();D=Math.min(devicePixelRatio||1,2);if(r.width*D>2600)D=2600/r.width;W=Math.round(r.width*D);H=Math.round(r.height*D);
 const [t,x]=lienzo(W,H);x.fillStyle='#130f11';x.fillRect(0,0,W,H);if(pap.naturalWidth){const p=x.createPattern(pap,'repeat');x.save();x.scale(D,D);x.fillStyle=p;x.fillRect(0,0,W/D,H/D);x.restore()}
 x.drawImage(logo,(L.left-r.left)*D,(L.top-r.top)*D,L.width*D,L.height*D);
 const q=Math.max(.62,Math.min(1.15,W/D/1400)),n=W+1,a=new Float32Array(n),b=new Float32Array(n);
 for(let i=0;i<n;i++){const c=i/D,k=c*1.7|0,ru=(fino[k&4095]*(1-(c*1.7-k))+fino[k+1&4095]*(c*1.7-k)-.5);a[i]=H/2+(lin(c,q)*1.15*q+ru*3.2*q)*D;b[i]=a[i]+(17+7*Math.sin(c/37)+4*Math.sin(c/11.3)+3*Math.sin(c/5.1)+(fino[(k*3+99)&4095]-.5)*4)*q*D}
 const M=Math.round(70*D),tr=(c,f,sg)=>{c.beginPath();c.moveTo(0,f[0]);for(let i=1;i<n;i++)c.lineTo(i,f[i]);c.lineTo(W,sg<0?-9:H+9);c.lineTo(0,sg<0?-9:H+9);c.closePath()};
 const media=sg=>{const[c,k]=lienzo(W,H),ex=sg<0?b:a,ne=sg<0?a:b.map((v,i)=>a[i]+(v-a[i])*.72);tr(k,ex,sg);k.fillStyle='#ece9e0';k.fill();
  // fibra del borde: rayitas suaves en el hueso
  k.save();k.clip();k.globalAlpha=.10;k.strokeStyle='#5a4a44';k.lineWidth=Math.max(1,D*.7);k.beginPath();for(let i=0;i<n;i+=Math.round(5*D)){const v=ne[i],w=(fino[i&4095]*.8+.2)*(ex[i]-ne[i]);k.moveTo(i,v);k.lineTo(i+(fino[i*7&4095]-.5)*6*D,v+w)}k.stroke();k.restore();
  k.save();tr(k,ne,sg);k.clip();k.drawImage(t,0,0);k.restore();
  const[s,z]=lienzo(W,H+2*M);z.shadowColor='rgba(0,0,0,.85)';z.shadowBlur=26*D;z.shadowOffsetY=(sg<0?13:-3)*D;z.drawImage(c,0,M);z.shadowColor='transparent';return[s,M]};
 hojas=[t,media(-1),media(1)];cv=document.createElement('canvas');cv.width=W;cv.height=H;g=cv.getContext('2d');g.drawImage(t,0,0);I.appendChild(cv);I.classList.add('va')}
const sua=v=>v<0?0:v>1?1:v*v*(3-2*v);
function cuadro(t){const s=(t-t1)/1000,paso=Math.max(3,Math.round(W/260));
 // 1) la rotura avanza de izquierda a derecha; 2) las dos mitades se van
 const av=Math.pow(Math.min(1,s/.62),1.7),xf=av*W*1.12,ab=Math.pow(Math.max(0,(s-.44)/.86),2.3),lejos=H*.62*ab,boca=H*.085*sua(s/.75);
 g.clearRect(0,0,W,H);const[t0,U,L]=hojas;
 for(const[[c,M],sg]of[[L,1],[U,-1]])for(let x=0;x<W&&x<xf;x+=paso){const u=(xf-x)/W,dy=sg*(boca*Math.pow(Math.min(1.3,u),1.35)+lejos*(1+.10*(.5-x/W)));if(Math.abs(dy)>H*.75)continue;const w=Math.min(paso,W-x);g.drawImage(c,x,0,w,c.height,x,dy-M,w,c.height)}
 if(xf<W)g.drawImage(t0,xf|0,0,W-(xf|0),H,xf|0,0,W-(xf|0),H);
 if(fija)return;if(lejos>H*.62*.96||s>1.5)return fin();requestAnimationFrame(cuadro)}
let hecho=false;const oir=['pointerdown','keydown','wheel','touchmove'];
function fin(){if(hecho)return;hecho=true;oir.forEach(e=>removeEventListener(e,salta,true));fuera()}
function rompe(){if(t1)return;if(quieto){t1=1;I.classList.add('apaga');return setTimeout(fin,380)}try{armar()}catch(e){return fin()}t1=performance.now();requestAnimationFrame(cuadro);setTimeout(fin,2600)}
function salta(){ya=true}
oir.forEach(e=>addEventListener(e,salta,{capture:true,passive:true}));
let lg=0;logo.decode().then(()=>{lg=performance.now();I.classList.add('ve')},()=>{lg=T0});
if(/[?&]iniver/.test(Q)){window.iniVer=v=>{if(!hojas)armar();fija=true;t1=1;cuadro(1+v*1000)};return}
(function espera(){const t=performance.now();if(t-T0>MAX&&!lg)return fin();if(lg&&(window.lista==1||t-T0>MAX)&&(ya||t-lg>VE))return rompe();setTimeout(espera,40)})();
})();
