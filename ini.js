// Inicio: una hoja negra con el logo original que se rompe por la mitad y deja ver la pagina.
// Se salta con un toque, una tecla o al mover la rueda. Con ?sin no sale (para pruebas).
(()=>{const I=document.getElementById('ini');if(!I)return;
const Q=location.search,fuera=()=>{I.remove();document.documentElement.classList.remove('con-ini');window.iniFin=1};
if(/[?&]sin\b/.test(Q)||location.hash.length>1)return fuera();
document.documentElement.classList.add('con-ini');I.style.animation='none';
const COR=[8,12,13,14,14,12,12,10,9,8,8,8,7,5,3,3,4,5,5,6,5,5,4,6,4,3,4,4,2,3,2,2,4,5,4,4,3,1,1,1,3,3,3,2,1,2,3,3,4,4,6,6,6,5,5,5,4,3,2,2,0,1,2,2,4,4,5,7,6,5,7,7,8,7,5,6,7,7,8,7,6,4,4,6,7,6,4,4,4,4,3,5,7,8,9,7,6,6,6,6,5,6,7,8,8,5,4,3,1,0,-2,-3,-5,-8,-9,-9,-11,-10,-8,-6,-7,-6,-7,-7,-6,-4,-2,0,2,1,1,0,-2,-3,-3,-3,-3,-2,-2,-2,-4,-7,-9,-9,-8,-7,-5,-4,-6,-3,-2,1,1,3,1,1,1,0,-1,1,3,4,5,4,6,5,4,4,6,9,10,11,13,13,16,18,19,19,19,19,21,21,21,21,23,24,22,22,20,19,18,19,20,20,22,22,21,20,22,22,19,19,18,18,19,19,18,17,13,12,10,6,5,6,6,6,6,6,5,5,6,3,3,1,-1,0,1,1,2,1,2,3,2,1,0,-1,-2,-3,-3,-4,-5,-6,-7,-8,-7,-7,-5,-5,-3,-2,-2,-3,-3,0,0,0,1,0,-1,0,0,1,1,1,2,6,6,7,8,6,7,7,9,11,10,5,5,4,4,2,2,3,3,4,4,3,4,4,3,3,3,3,3,3,3,3,2,1,-2,-2,-3,-4,-5,-6,-6,-6,-8,-10,-11,-12,-13,-12,-12,-13,-14,-15,-15,-15,-15,-15,-15,-16,-16,-16,-16,-17,-17,-18,-20,-21,-22,-24,-23,-22,-21,-22,-23,-21,-23,-26,-27,-25,-23,-22,-22,-22,-22,-22,-24,-25,-26,-27,-27,-27,-26,-24,-22,-21,-20,-16,-15,-16,-16,-14,-10,-8,-8,-8,-7,-7,-6,-7,-10,-11,-11,-11,-11,-9,-9,-9,-9,-8,-9,-10,-11,-10,-9,-8,-5,-4,-4,-3,-3,0,1,5,4,4,5,8],T0=performance.now(),VE=1300,MAX=5200,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,logo=I.querySelector('img'),pap=new Image;pap.src='img/ini-papel.webp';const arr=new Image;arr.src='img/ini-arrugas.webp';
// sonido de la entrada: Harper dice el nombre y el papel suena con cada tiron. Si el navegador no deja sonar sin un toque, suena solo si tocan la hoja.
const RO=1.42,AC=window.AudioContext||window.webkitAudioContext;let ac=null,vol=null,son=null,listo=false,pide=0;
if(AC&&!quieto&&!/[?&]iniver/.test(Q))try{ac=new AC;vol=ac.createGain();vol.connect(ac.destination);son=Promise.all(['voz','papel'].map(n=>fetch('son/entrada-'+n+'.mp3?6').then(r=>r.arrayBuffer()).then(b=>new Promise((s,f)=>ac.decodeAudioData(b,s,f))))).then(b=>(listo=true,b));son.catch(()=>{ac=null})}catch(e){ac=null}
const suena=()=>!!ac&&ac.state=='running'&&listo,abre=()=>{try{if(ac&&navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}if(ac&&ac.state!='running')ac.resume().catch(()=>{})};abre();
function sonido(){son.then(([v,p])=>{const h=ac.currentTime+.03;[[v,.27,0],[p,.3,RO]].forEach(([b,g,t])=>{const s=ac.createBufferSource(),k=ac.createGain();s.buffer=b;k.gain.value=g;s.connect(k);k.connect(vol);s.start(h+t)})})}
function calla(){if(ac&&vol)try{vol.gain.setTargetAtTime(0,ac.currentTime,.05)}catch(e){}}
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
 hojas=[t,media(-1),media(1),a,b];cv=document.createElement('canvas');cv.width=W;cv.height=H;g=cv.getContext('2d');g.drawImage(t,0,0);I.appendChild(cv);I.classList.add('va')}
// movimiento a saltos, como papel animado a mano (stop motion): cada pose se queda quieta un momento y en tres se traba
// [hasta donde va rota, cuanto abre, cuanto se han ido las mitades, cuantos tiempos dura]
const PO=[[.13,.03,0,1],[.29,.09,0,1],[.33,.10,0,2],[.50,.22,0,1],[.65,.36,0,1],[.68,.38,0,2.4],[.90,.62,0,1],[1.14,.86,.02,1],[1.25,1,.07,1],[1.25,1.02,.095,2.4],[1.25,1.05,.21,1],[1.25,1,.35,1],[1.25,1,.39,1.6],[1.25,1,.60,1],[1.25,1,.84,1],[1.25,1,1.12,1]],UN=.092,FIN=PO.reduce((a,p)=>a+p[3],0)*UN;
const IPS=15; // imagenes por segundo
// devuelve [numero de pose, dibujo, valores]; entre pose y pose hay imagenes intermedias, y donde se traba no se mueve nada
function pose(s){if(s<0)return[-1,1000+Math.floor(s/.14),[0,0,0]];const k=Math.floor(s*IPS+1e-6),v=k/IPS;let a=0;for(let i=0;i<PO.length;i++){const d=PO[i][3]*UN,q=d-UN;if(v<a+d-1e-6){const p=PO[i],w=PO[i+1]||[1.25,1,1.3];if(v<a+q)return[i,2000+i,p];const f=(v-a-q)/UN;return[i,k+1,[0,1,2].map(z=>p[z]+(w[z]-p[z])*f)]}a+=d}return[PO.length,0]}
let ult=null;
function cuadro(t){const s=(t-t1)/1000,[n,m,va]=pose(s);if(n>=PO.length)return fin();
 if(m!==ult){ult=m;pinta(n,m,va)}
 if(!fija)requestAnimationFrame(cuadro)}
function pinta(n,m,va){const al=k=>(fino[(m*37+k*101+5)&4095]*2-1)*.85,q=D*(W/D<760?.62:1),paso=Math.max(3,Math.round(W/260)),[t0,U,L,ea,eb]=hojas,[xq,bo,le]=va,xf=xq*W,boca=H*.10*bo,PU=n<0?0:Math.min(95*q,xf*.6);
 g.clearRect(0,0,W,H);
 // la hoja entera tambien tiembla un poquito
 const ex=al(1)*4*q,ey=al(2)*3.2*q,es=al(3)*5*q;
 for(const[[c,M],sg]of[[L,1],[U,-1]]){const k=sg<0?10:20,dx=n<7?ex:Math.round(al(k)*6*q),sh=n<7?es:al(k+1)*(16+60*le)*q,le2=le*(1+al(k+2)*.10),jy=n<7?ey:al(k+3)*5*q;
  for(let x=0;x<W&&x<xf-PU;x+=paso){const u=(xf-x)/W,w=Math.min(paso,W-x),dy=sg*(boca*Math.pow(Math.min(1.3,u),1.35)+H*.60*le2)+(x/W-.5)*sh+jy;if(Math.abs(dy)<H*.8)g.drawImage(c,x,0,w,c.height,Math.round(x+dx),dy-M,w,c.height)}}
 if(xf-PU<W)for(let x=n<0?0:Math.floor(Math.max(0,xf-PU)/paso)*paso;x<W;x+=paso){const w=Math.min(paso,W-x);g.drawImage(t0,x,0,w,H,Math.round(x+ex),(x/W-.5)*es+ey,w,H);}
 // la punta de la rotura se va afinando
 if(PU){const A=Math.max(0,Math.floor((xf-PU)/paso)*paso-1),Z=Math.min(W,Math.floor(xf)),bor=(x,l)=>{const h=(eb[x]-ea[x])*Math.pow(Math.min(1,Math.max(0,(xf-x)/PU)),.8);return(ea[x]+eb[x]-h)/2+(l?h:0)+(x/W-.5)*es+ey};if(Z>A)for(const[c,o]of[['rgba(0,0,0,.4)',4*q],['#ece9e0',0]]){g.beginPath();for(let x=A;x<=Z;x++)g.lineTo(x+ex,bor(x,0)+o);for(let x=Z;x>=A;x--)g.lineTo(x+ex,bor(x,1)+o);g.closePath();g.fillStyle=c;g.fill()}}
 // arrugas y luz que cambian en cada pose, solo sobre el papel
 g.globalCompositeOperation='source-atop';
 if(arr.naturalWidth){const e=D*(W/D<760?.8:1.25),p=g.createPattern(arr,'repeat');g.save();g.globalAlpha=n<0?.55:.95;g.translate((al(5)+1)*(n<0?14:300)*D,(al(6)+1)*(n<0?14:300)*D);g.scale(e,e);g.fillStyle=p;g.fillRect(-900,-900,W/e+1800,H/e+1800);g.restore()}
 const lu=al(7);g.globalAlpha=Math.abs(lu)*.05;g.fillStyle=lu>0?'#efe6da':'#000';g.fillRect(0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
let hecho=false;const oir=['pointerup','touchend','click','keydown','wheel'];
function fin(){if(hecho)return;hecho=true;oir.forEach(e=>removeEventListener(e,salta,true));fuera();if(ac)setTimeout(()=>ac.close().catch(()=>{}),2500)}
let rompio=false,ini=0,toco=0;
function rompe(){if(rompio)return;if(quieto){t1=1;I.classList.add('apaga');return setTimeout(fin,380)}if(!hojas)return fin();rompio=true;const v=suena()?RO*1000+30:0;ini=performance.now();t1=ini+v;if(v)sonido();setTimeout(fin,3600+v)}
function salta(e){if(rompio){if(performance.now()-ini>450){calla();fin()}return}if(e.type!='wheel')abre();ya=true;toco=toco||performance.now()}
oir.forEach(e=>addEventListener(e,salta,{capture:true,passive:true}));
let lg=0;logo.decode().then(()=>{lg=performance.now();I.classList.add('ve');if(!quieto&&!fija)setTimeout(()=>{if(hecho||hojas)return;try{armar();t1=performance.now()+1e5;requestAnimationFrame(cuadro)}catch(e){}},260)},()=>{lg=T0});
if(/[?&]iniver/.test(Q)){fija=true;window.iniVer=v=>{if(!hojas)armar();fija=true;t1=1;ult=null;cuadro(1+v*1000);return FIN};return}
(function espera(){const t=performance.now();if(t-T0>MAX&&!lg)return fin();if(lg&&(window.lista==1||t-T0>MAX)&&(hojas||quieto||t-lg>2500)){
 // suena sola si se puede; si no, da un momento por si tocan y se rompe en silencio
 if(ya?(suena()||!ac||t-toco>(listo?900:2500)):t-lg>VE&&(suena()||!ac||quieto||pide&&t-pide>1200))return rompe();
 if(!ya&&!pide&&t-lg>VE&&ac&&ac.state!='running')pide=t;else if(!ya&&!pide&&t-lg>VE+1500)pide=t-1200}setTimeout(espera,40)})();
})();
