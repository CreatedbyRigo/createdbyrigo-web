(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.documentElement,cv=document.getElementById('c'),claim=document.querySelector('.claim'),hint=document.getElementById('hint');
const stages=[...document.querySelectorAll('.stage')];
function onScroll(){const y=scrollY,vh=innerHeight;
  root.classList.toggle('past',y>vh*.82);
  if(!reduce&&y<vh*1.1){cv.style.transform=`translateY(${y*.45}px)`;claim.style.transform=`translateY(${y*-.12}px)`;claim.style.opacity=Math.max(0,1-y/(vh*.6));if(hint)hint.style.opacity=Math.max(0,1-y/(vh*.3));}
  if(reduce)return;
  for(const s of stages){const r=s.getBoundingClientRect();if(r.bottom<0||r.top>vh)continue;const p=(r.top+r.height/2-vh/2)/vh;
    s.querySelector('.year').style.transform=`translateY(${p*-160}px)`;const ph=s.querySelector('.photo');ph.style.transform=`translateY(${p*ph.dataset.depth*400}px)`;}}
addEventListener('scroll',()=>requestAnimationFrame(onScroll),{passive:true});addEventListener('resize',onScroll);onScroll();
const secs=[...document.querySelectorAll('.sec[data-thread]')]; // ids differ from the #hash on purpose, so the browser does not jump down on load
function apply(t){for(const s of secs){const show=!t||s.dataset.thread===t;s.hidden=!show;s.classList.remove('rise');if(show&&t&&!reduce){void s.offsetWidth;s.classList.add('rise');}}onScroll();}
document.addEventListener('thread',e=>{const t=e.detail;if(scrollY>innerHeight*.3&&!reduce){scrollTo({top:0,behavior:'smooth'});setTimeout(()=>apply(t),550);}else apply(t);});
// entering a project: the case's colour opens from the click point, then its page loads
for(const a of document.querySelectorAll('a.case')){a.addEventListener('click',e=>{if(reduce||e.metaKey||e.ctrlKey)return;e.preventDefault();
  const r=document.createElement('div');r.className='reveal';r.style.background=a.dataset.color;r.textContent=a.dataset.word||'';
  r.style.setProperty('--x',e.clientX+'px');r.style.setProperty('--y',e.clientY+'px');document.body.appendChild(r);
  requestAnimationFrame(()=>requestAnimationFrame(()=>r.classList.add('on')));
  setTimeout(()=>location.href=a.getAttribute('href')+'?entrada=1',820);});}
})();
;
{
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const bgc=document.createElement('canvas'),bx=bgc.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
{const NS='http://www.w3.org/2000/svg',ring=document.getElementById('ring');let k=0;
 for(const [r,n,w,len] of [[40,16,7.5,12],[27,10,7.5,11]])for(let i=0;i<n;i++){k++;const j=Math.sin(k*12.9898)*43758.5453,q=j-Math.floor(j),t=i/n*Math.PI*2+q*.15,rr=r+(q-.5)*5,cx=50+rr*Math.cos(t),cy=50+rr*Math.sin(t),a=t+Math.PI/2+(q-.5)*.7,dx=Math.cos(a)*len/2,dy=Math.sin(a)*len/2;
  const l=document.createElementNS(NS,'line');l.setAttribute('x1',cx-dx);l.setAttribute('y1',cy-dy);l.setAttribute('x2',cx+dx);l.setAttribute('y2',cy+dy);l.setAttribute('stroke','currentColor');l.setAttribute('stroke-width',w);l.setAttribute('stroke-linecap','round');ring.appendChild(l);}}
let W=0,H=0,K=1,DPR=1;
function size(){DPR=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=bgc.width=Math.round(W*DPR);cv.height=bgc.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);bx.setTransform(DPR,0,0,DPR,0,0);K=Math.min(W,H)/680;}
size();

/* ---------- where and when: local clock + time zone, no IP lookup ---------- */
const TZ=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const PLACES={'Europe/Madrid':[40.4,-3.7],'Europe/Lisbon':[38.7,-9.1],'Atlantic/Canary':[28.1,-15.4],'Europe/London':[51.5,-.1],'Europe/Paris':[48.9,2.4],'Europe/Berlin':[52.5,13.4],'Europe/Rome':[41.9,12.5],
'America/New_York':[40.7,-74],'America/Chicago':[41.9,-87.6],'America/Denver':[39.7,-105],'America/Los_Angeles':[34.1,-118.2],'America/Miami':[25.8,-80.2],
'America/Mexico_City':[19.4,-99.1],'America/El_Salvador':[13.7,-89.2],'America/Guatemala':[14.6,-90.5],'America/Costa_Rica':[9.9,-84.1],'America/Panama':[9,-79.5],
'America/Havana':[23.1,-82.4],'America/Santo_Domingo':[18.5,-69.9],'America/Bogota':[4.7,-74.1],'America/Caracas':[10.5,-66.9],'America/Lima':[-12,-77],
'America/Santiago':[-33.4,-70.7],'America/Argentina/Buenos_Aires':[-34.6,-58.4],'America/Buenos_Aires':[-34.6,-58.4],'America/Montevideo':[-34.9,-56.2],'America/Sao_Paulo':[-23.5,-46.6]};
let simHour=null;
const QS=new URLSearchParams(location.search);
let DIR=QS.get('dir')==='sala'?'sala':'campo',FONT=['newsreader','fraunces'].includes(QS.get('letra'))?QS.get('letra'):'instrument';
document.documentElement.dataset.font=FONT;
function placeOf(d){const p=PLACES[TZ];if(p)return p;return[35,-d.getTimezoneOffset()/4];} // fallback: mid latitude, longitude from UTC offset
function sunAlt(d){
  const [lat,lng]=placeOf(d),rad=Math.PI/180;
  const start=new Date(d.getFullYear(),0,0),doy=Math.floor((d-start)/864e5);
  const decl=23.44*Math.sin(2*Math.PI*(284+doy)/365)*rad;
  const B=2*Math.PI*(doy-81)/364,eot=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B);
  const local=d.getHours()+d.getMinutes()/60,solar=local+(lng*4+d.getTimezoneOffset()+eot)/60;
  const ha=(solar-12)*15*rad,phi=lat*rad;
  const s=Math.sin(phi)*Math.sin(decl)+Math.cos(phi)*Math.cos(decl)*Math.cos(ha);
  return{alt:Math.asin(s)/rad,ha:(solar-12)*15};
}
function skyDate(){const d=new Date();if(simHour!==null){d.setHours(Math.floor(simHour),Math.round((simHour%1)*60),0,0);}return d;}

/* ---------- sky palette by sun altitude (muted, to keep the brand calm) ---------- */
const STOPS=[[-18,'#0a0e18','#111829','#1a2236'],[-9,'#121a31','#28314f','#4f4f6c'],[-3,'#25304f','#6e6684','#d29a7c'],[2,'#4f709a','#b99aa0','#eab98e'],[10,'#86a7c4','#bccbd6','#e6dccb'],[35,'#98b6cf','#c9d7e0','#ece8df'],[90,'#98b6cf','#c9d7e0','#ece8df']];
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const rgb=c=>`rgb(${c[0]},${c[1]},${c[2]})`;
function palette(alt){let i=0;while(i<STOPS.length-2&&alt>STOPS[i+1][0])i++;const a=STOPS[i],b=STOPS[i+1];const t=Math.max(0,Math.min(1,(alt-a[0])/(b[0]-a[0])));return[1,2,3].map(k=>mix(hex(a[k]),hex(b[k]),t));}
const STARS=Array.from({length:180},()=>[Math.random(),Math.random()*.72,Math.random()*1.2+.3,Math.random()]);
let birdInk='#151515',birdAlpha=[.42,.92],sky={alt:0};
function phase(alt,ha){if(alt<-6)return'noche';if(alt<6)return ha<0?'amanecer':'atardecer';return ha<0&&alt<20?'mañana':ha>0&&alt<20?'tarde':'día';}
const SUF=innerWidth<800?'-movil':'';
const IMG={};let imgOk=false,HZ=.74;
// the two photos the sky needs right now load first; the other two wait until the page is idle
function photosFor(alt,ha){const twi=ha<0?'amanecer':'atardecer';
  if(alt<=-10)return['noche','noche',0];if(alt<-3)return['noche',twi,sm((alt+10)/7)];if(alt<3)return[twi,twi,0];return[twi,'dia',sm((alt-3)/9)];}
function loadPhoto(k,first){if(IMG[k]!==undefined)return;IMG[k]=null;const im=new Image();if(first)im.fetchPriority='high';
  im.onload=()=>{IMG[k]=im;const [A,B]=photosFor(sky.alt,sky.ha);const ok=!!(IMG[A]&&IMG[B]);if(ok&&!imgOk){imgOk=true;}if(ok){bake();if(reduce)draw();}};im.src=`https://cdn.jsdelivr.net/gh/CreatedbyRigo/createdbyrigo-web@0d610c91059839ac3e882948ef25f082a96a0327/campo-${k}${SUF}.webp`;}
function loadPhotos(){const {alt,ha}=sunAlt(skyDate());const [A,B]=photosFor(alt,ha);loadPhoto(A,1);loadPhoto(B,1);
  const rest=()=>['dia','amanecer','atardecer','noche'].forEach(k=>loadPhoto(k));
  addEventListener('load',()=>('requestIdleCallback' in window?requestIdleCallback(rest,{timeout:2500}):setTimeout(rest,1200)),{once:true});}
const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const HORIZON=.593; // horizon line in the photo, as a share of its height
const RIDGE=[0.5404,0.5415,0.5436,0.5442,0.5446,0.5434,0.5438,0.5438,0.5424,0.5434,0.5448,0.5440,0.5443,0.5439,0.5430,0.5439,0.5463,0.5500,0.5528,0.5542,0.5539,0.5522,0.5515,0.5502,0.5476,0.5465,0.5483,0.5502,0.5515,0.5518,0.5523,0.5541,0.5527,0.5521,0.5551,0.5635,0.5750,0.5752,0.5738,0.5747,0.5725,0.5618,0.5589,0.5579,0.5553,0.5524,0.5494,0.5476,0.5452,0.5415,0.5384,0.5363,0.5349,0.5336,0.5331,0.5340,0.5346,0.5340,0.5345,0.5345,0.5345,0.5345,0.5345,0.5345,0.5345]; // hill ridge across the photo, traced from the dusk image
let IMB={ox:0,oy:0,iw:1,ih:1};
function ridgeAt(x){const u=Math.max(0,Math.min(1,(x-IMB.ox)/IMB.iw))*(RIDGE.length-1),i=Math.floor(u),f=u-i;return IMB.oy+IMB.ih*(RIDGE[i]+(RIDGE[Math.min(i+1,RIDGE.length-1)]-RIDGE[i])*f);}
function drawSun(alt,ha){
  if(alt<-3.5)return;
  const sx=W*(.5+Math.max(-1,Math.min(1,ha/110))*.42),base=ridgeAt(sx),top=H*.06;
  const sy=base-(Math.max(-3.5,alt)/40)*(base-top),r=Math.max(9,17*K),low=Math.max(0,1-alt/14);
  bx.save();bx.beginPath();bx.moveTo(0,0);bx.lineTo(W,0);for(let x=W;x>=0;x-=6)bx.lineTo(x,ridgeAt(x));bx.closePath();bx.clip();
  const gl=bx.createRadialGradient(sx,sy,0,sx,sy,r*(6+6*low));
  gl.addColorStop(0,`rgba(255,${Math.round(235-35*low)},${Math.round(200-70*low)},${.45+.35*low})`);gl.addColorStop(1,'rgba(255,210,160,0)');
  bx.fillStyle=gl;bx.fillRect(0,0,W,base+r);
  bx.globalAlpha=alt>12?.6:1;bx.fillStyle=`rgb(255,${Math.round(248-30*low)},${Math.round(228-70*low)})`;bx.beginPath();bx.arc(sx,sy,r,0,7);bx.fill();
  bx.restore();bx.globalAlpha=1;
}
const SALA=[[-18,'#0f131c'],[-7,'#161b27'],[-3.5,'#2a2c35'],[-1,'#e2d6c8'],[5,'#ece5da'],[14,'#f3f1ec'],[90,'#f3f1ec']];
function salaCol(alt){let i=0;while(i<SALA.length-2&&alt>SALA[i+1][0])i++;const a=SALA[i],b=SALA[i+1],t=Math.max(0,Math.min(1,(alt-a[0])/(b[0]-a[0])));return mix(hex(a[1]),hex(b[1]),sm(t));}
function bake(){
  const d=skyDate(),{alt,ha}=sunAlt(d);sky={alt,ha};
  if(DIR==='sala'){
    bx.globalCompositeOperation='source-over';bx.globalAlpha=1;bx.fillStyle=rgb(salaCol(alt));bx.fillRect(0,0,W,H);
    HZ=.74;const dk=alt<-2.5;document.documentElement.dataset.sky=dk?'dark':'light';
    birdInk=dk?'#ece8df':'#141414';birdAlpha=dk?[.4,.9]:[.5,.95];whenText(d,alt,ha);return;
  }
  const [top,mid,hor]=palette(alt);let hy=H*.74;
  const night=Math.max(0,Math.min(1,(-alt-4)/8)),day=Math.max(0,Math.min(1,(alt+6)/16));
  const [A,B,t]=photosFor(alt,ha);const photo=!!(IMG[A]&&IMG[B]);if(!photo){loadPhoto(A,1);loadPhoto(B,1);}
  if(photo){
    // four photos of the same field; cross-fade between the two closest to the real sun height
    const im=IMG[A],s=Math.max(W/im.width,H/im.height),iw=im.width*s,ih=im.height*s,ox=(W-iw)/2,oy=(H-ih)*.55;
    bx.globalCompositeOperation='source-over';bx.globalAlpha=1;bx.filter='saturate(.55)';bx.drawImage(IMG[A],ox,oy,iw,ih);
    if(t>0){bx.globalAlpha=t;bx.drawImage(IMG[B],ox,oy,iw,ih);bx.globalAlpha=1;}bx.filter='none';
    hy=oy+HORIZON*ih;IMB={ox,oy,iw,ih};drawSun(alt,ha);
    // edited field: darker overall, and darker under the header and under the text, so light type reads without halos
    bx.fillStyle='rgba(10,12,18,.24)';bx.fillRect(0,0,W,H);
    let g=bx.createLinearGradient(0,0,0,H*.3);g.addColorStop(0,'rgba(8,10,14,.42)');g.addColorStop(1,'rgba(8,10,14,0)');bx.fillStyle=g;bx.fillRect(0,0,W,H*.3);
    g=bx.createLinearGradient(0,H,0,H*.42);g.addColorStop(0,'rgba(8,10,14,.72)');g.addColorStop(1,'rgba(8,10,14,0)');bx.fillStyle=g;bx.fillRect(0,H*.42,W,H*.58);
  }else{
    const g=bx.createLinearGradient(0,0,0,hy);g.addColorStop(0,rgb(top));g.addColorStop(.62,rgb(mid));g.addColorStop(1,rgb(hor));
    bx.fillStyle=g;bx.fillRect(0,0,W,H);
    const far=mix(mix(hex('#141a22'),hex('#9a9c8a'),day),hor,.38),near=mix(hex('#0b0f0c'),hex('#7d8169'),day),mid2=mix(far,near,.5);
    const hill=(y0,amp,ph,col)=>{bx.fillStyle=rgb(col);bx.beginPath();bx.moveTo(0,H);for(let x=0;x<=W+20;x+=20){bx.lineTo(x,y0+Math.sin(x/W*Math.PI*2*1.3+ph)*amp+Math.sin(x/W*Math.PI*2*3.1+ph*2)*amp*.35);}bx.lineTo(W,H);bx.closePath();bx.fill();};
    hill(hy-8,10*K,.6,far);hill(hy+18*K,14*K,2.1,mid2);hill(hy+48*K,8*K,4.2,near);
  }
  if(!photo&&night>0){for(const st of STARS){bx.globalAlpha=night*(.3+.6*st[3]);bx.fillStyle='#f4f1e8';bx.beginPath();bx.arc(st[0]*W,st[1]*hy*.92,st[2]*.8,0,7);bx.fill();}bx.globalAlpha=1;}
  HZ=hy/H;
  const dark=alt<-6;document.documentElement.dataset.sky='dark'; // edited field: light type always
  birdInk=dark?'#ece8df':'#141414';birdAlpha=dark?[.35,.85]:[.45,.92];
  whenText(d,alt,ha);
}
function whenText(d,alt,ha){
  const hh=String(d.getHours()).padStart(2,'0'),mm=String(d.getMinutes()).padStart(2,'0');
  const city=TZ.split('/').pop().replace(/_/g,' ');
  document.getElementById('when').textContent=`${simHour===null?'Tu hora':'Hora simulada'} ${hh}:${mm} · ${phase(alt,ha)} en ${city}`;
}

/* ---------- the flock ---------- */
const N=W<700?1100:2600;let NA=N; // NA: birds actually flying; drops by itself if the device can't keep up
const P=new Float32Array(N*3),V=new Float32Array(N*3),T=new Float32Array(N*3);
const SPH=new Float32Array(N*3),CUB=new Float32Array(N*3),TOR=new Float32Array(N*3);
const S=new Float32Array(N),SX=new Float32Array(N),SY=new Float32Array(N);
const PH=new Float32Array(N);for(let i=0;i<N;i++)PH[i]=Math.random()*6.283;
const rnd=()=>Math.random()*2-1;
for(let i=0;i<N;i++){
  P[i*3]=rnd()*320;P[i*3+1]=rnd()*130-40;P[i*3+2]=rnd()*200;
  V[i*3]=rnd()*2;V[i*3+1]=rnd();V[i*3+2]=rnd()*2;
  const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),th=i*2.399963;
  SPH[i*3]=Math.cos(th)*r;SPH[i*3+1]=y;SPH[i*3+2]=Math.sin(th)*r;
  if(i%7===0){const q=Math.cbrt(Math.random())*.9;SPH[i*3]*=q;SPH[i*3+1]*=q;SPH[i*3+2]*=q;}
  let c;
  if(Math.random()<.45){const ax=i%3;c=[Math.sign(rnd())||1,Math.sign(rnd())||1,Math.sign(rnd())||1];c[ax]=rnd();}
  else{const f=i%6,a=rnd(),b=rnd(),s=f%2?-1:1;c=f<2?[s,a,b]:f<4?[a,s,b]:[a,b,s];}
  if(i%6===0)c=[rnd()*.92,rnd()*.92,rnd()*.92];
  CUB[i*3]=c[0];CUB[i*3+1]=c[1];CUB[i*3+2]=c[2];
  {const u=i*2.399963,rr=1+rnd()*.14;TOR[i*3]=Math.cos(u)*rr;TOR[i*3+1]=Math.sin(u)*rr;TOR[i*3+2]=rnd()*.14;}
}
let idle='libre',calmed=false,hovering=false,mode='libre',form=0,time=0,mx=-1e4,my=-1e4,running=true;
function targets(){
  if(mode==='cultura'){
    const R=150,tl=.3+Math.sin(time*.4)*.08,ct=Math.cos(tl),st=Math.sin(tl);
    for(let i=0;i<N;i++){const x=SPH[i*3]*R,y=SPH[i*3+1]*R,z=SPH[i*3+2]*R,lat=Math.abs(SPH[i*3+1])/(Math.hypot(SPH[i*3],SPH[i*3+1],SPH[i*3+2])+1e-6);
      const a=time*(.4+.8*(1-lat)),ca=Math.cos(a),sa=Math.sin(a); // whirlwind: the equator turns faster than the poles
      const x1=x*ca+z*sa,z1=-x*sa+z*ca;T[i*3]=x1;T[i*3+1]=y*ct-z1*st;T[i*3+2]=y*st+z1*ct;}
  }else if(mode==='empresa'){
    const h=88,a=time*.22,b=time*.16,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
    const m=Math.sin(time*.1),ox=165*m,oy=-28*m+10,oz=60*m;
    for(let i=0;i<N;i++){const x=CUB[i*3]*h,y=CUB[i*3+1]*h,z=CUB[i*3+2]*h;
      const x1=x*ca+z*sa,z1=-x*sa+z*ca;T[i*3]=x1+ox;T[i*3+1]=y*cb-z1*sb+oy;T[i*3+2]=y*sb+z1*cb+oz;}
  }else if(mode==='anillo'||mode==='sobre'){
    const so=mode==='sobre',R=so?150:135,a=Math.sin(time*.32)*(so?.18:.45),ca=Math.cos(a),sa=Math.sin(a),tl=.12,spin=so?time*.22:0,cs=Math.cos(spin),ss=Math.sin(spin);
    for(let i=0;i<N;i++){const x0=TOR[i*3]*R,y0=TOR[i*3+1]*R,x=x0*cs-y0*ss,y=x0*ss+y0*cs,z=TOR[i*3+2]*R;
      const x1=x*ca+z*sa,z1=-x*sa+z*ca;T[i*3]=x1;T[i*3+1]=y*Math.cos(tl)-z1*Math.sin(tl);T[i*3+2]=y*Math.sin(tl)+z1*Math.cos(tl);}
    if(so){T[0]=Math.cos(time*1.1)*7;T[1]=Math.sin(time*1.6)*4;T[2]=0;} // the one bird everyone turns around
  }
}
const CELL=42,grid=new Map();
const key=(x,y,z)=>((x+500)*1000+(y+500))*1000+(z+500);
function step(){
  time+=1/60;
  const burst=0;
  form+=(mode==='libre'?-1:1)*.004;form=Math.max(0,Math.min(1,form));
  if(mode!=='libre')targets();
  grid.clear();
  for(let i=0;i<NA;i++){const k=key(Math.floor(P[i*3]/CELL),Math.floor(P[i*3+1]/CELL),Math.floor(P[i*3+2]/CELL));let a=grid.get(k);if(!a){a=[];grid.set(k,a);}a.push(i);}
  const Ax=(W>900?120:210)*Math.sin(time*.13)-(W>900?40:0),Ay=60*Math.sin(time*.2)-50,Az=120*Math.cos(time*.11);
  for(let i=0;i<NA;i++){
    const px=P[i*3],py=P[i*3+1],pz=P[i*3+2];let vx=V[i*3],vy=V[i*3+1],vz=V[i*3+2];
    const gx=Math.floor(px/CELL),gy=Math.floor(py/CELL),gz=Math.floor(pz/CELL);
    let sx=0,sy=0,sz=0,ax=0,ay=0,az=0,cx=0,cy=0,cz=0,n=0;
    outer:for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++){
      const a=grid.get(key(gx+dx,gy+dy,gz+dz));if(!a)continue;
      for(const j of a){if(j===i)continue;
        const ex=px-P[j*3],ey=py-P[j*3+1],ez=pz-P[j*3+2],d2=ex*ex+ey*ey+ez*ez;
        if(d2>CELL*CELL)continue;const d=Math.sqrt(d2)+.001;
        if(d<30){const w=(30-d)/30/d;sx+=ex*w;sy+=ey*w;sz+=ez*w;}
        ax+=V[j*3];ay+=V[j*3+1];az+=V[j*3+2];cx+=P[j*3];cy+=P[j*3+1];cz+=P[j*3+2];
        if(++n>=10)break outer;}
    }
    let wf=form;if(S[i]>0){wf*=Math.max(0,1-S[i]/1.6);S[i]-=1/60;}
    const fl=1-.85*wf,sw=.9*(.12+.88*fl);
    vx+=sx*sw;vy+=sy*sw;vz+=sz*sw;
    if(n){vx+=(ax/n-vx)*.05*fl;vy+=(ay/n-vy)*.05*fl;vz+=(az/n-vz)*.05*fl;
      vx+=(cx/n-px)*.0012*fl;vy+=(cy/n-py)*.0012*fl;vz+=(cz/n-pz)*.0012*fl;}
    vx+=(Ax-px)*.00045*fl;vy+=(Ay-py)*.00045*fl;vz+=(Az-pz)*.00045*fl;
    if(py>120&&wf<.5)vy-=(py-120)*.01; // keep the flock above the field
    if(CL.on&&SX[i]>CL.l&&SX[i]<CL.r&&SY[i]>CL.t&&SY[i]<CL.b){vy-=.32;vx+=.18;} // keep clear of the headline
    if(wf>0){const tx=(T[i*3]-px)*.06,ty=(T[i*3+1]-py)*.06,tz=(T[i*3+2]-pz)*.06;
      vx+=(tx-vx)*.09*wf;vy+=(ty-vy)*.09*wf;vz+=(tz-vz)*.09*wf;}
    const nz=.035*(1-.65*wf);vx+=rnd()*nz;vy+=rnd()*nz;vz+=rnd()*nz;
    const sp=Math.hypot(vx,vy,vz)+1e-4,mxs=(3.4+1.3*wf)*(1+2.4*burst),mns=1.8*(1-wf)+.15;
    if(sp>mxs){vx*=mxs/sp;vy*=mxs/sp;vz*=mxs/sp;}else if(sp<mns){vx*=mns/sp;vy*=mns/sp;vz*=mns/sp;}
    PH[i]+=.16+.06*Math.min(3,Math.hypot(vx,vy,vz))*(1-.6*wf);V[i*3]=vx;V[i*3+1]=vy;V[i*3+2]=vz;P[i*3]=px+vx;P[i*3+1]=py+vy;P[i*3+2]=pz+vz;
  }
}
function scatter(){
  if(mx<-1e3)return;const R=Math.max(60,95*K),R2=R*R;
  for(let i=0;i<NA;i++){const dx=SX[i]-mx,dy=SY[i]-my,d2=dx*dx+dy*dy;
    if(d2<R2){const d=Math.sqrt(d2)+.01,f=(1-d/R)*3.2/K;S[i]=1.6;V[i*3]+=dx/d*f;V[i*3+1]+=dy/d*f;V[i*3+2]+=rnd()*f;}}
}
/* ---------- the visitor: a figure crosses the field at dusk, stops to watch the flock, and leaves ---------- */
const FIG={st:'off',x:0,t:0,ph:0,done:false};
function figWindow(){return DIR==='campo'&&(location.hash==='#figura'||(sky.ha>0&&sky.alt<6&&sky.alt>-6));}
/* figure sprites: frames 0-7 stop and look up, 8-15 walk cycle; 64x112 cells, feet on the bottom edge */
const FSP=new Image(),FT={};let fOk=false;
FSP.onload=()=>{for(const [k,c] of [['day','#15171b'],['night','#07090d']]){const t=document.createElement('canvas');t.width=FSP.width;t.height=FSP.height;const g=t.getContext('2d');g.drawImage(FSP,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,t.width,t.height);FT[k]=t;}fOk=true;};
FSP.src='https://cdn.jsdelivr.net/gh/CreatedbyRigo/createdbyrigo-web@0d610c91059839ac3e882948ef25f082a96a0327/figura.png';
function figStep(){
  const dt=1/60;
  if(FIG.st==='off'){if(!FIG.done&&time>6&&figWindow()){FIG.st='in';FIG.x=-40;FIG.t=0;}return;}
  FIG.t+=dt;const stop=W*(W>900?.62:.34),h=Math.max(30,(H-H*HZ)*.17),speed=h*.5;
  if(FIG.st==='in'){FIG.x+=speed*dt;FIG.ph+=dt*speed/(GAIT_STRIDE*GAIT_KX*h*GAIT_U);if(FIG.x>=stop){FIG.st='look';FIG.t=0;}}
  else if(FIG.st==='look'){if(FIG.t>21.7){FIG.st='out';FIG.t=0;FIG.ph=0;}}
  else if(FIG.st==='out'){FIG.x+=speed*dt;FIG.ph+=dt*speed/(GAIT_STRIDE*GAIT_KX*h*GAIT_U);if(FIG.x>W+40){FIG.st='off';FIG.done=true;}}
}
const GAIT=[[0,1.206,0.051,1.0607,0.3248,0.6566,0.4846,0.1597,0.6192,0.198,0.6732,0.2432,0.0363,1.094,-0.1508,0.6278,-0.3373,0.1632,-0.2175,0.0774,-0.1436,0.0708,-0.0509,1.7226],[0,1.2027,0.0515,1.0573,0.3233,0.6519,0.4695,0.1509,0.6048,0.1863,0.6617,0.2278,0.0357,1.0907,-0.1708,0.6325,-0.3765,0.1759,-0.2621,0.0831,-0.1885,0.0747,-0.0507,1.7192],[0,1.2003,0.0509,1.0538,0.3206,0.6471,0.4378,0.1386,0.5763,0.1557,0.6363,0.1919,0.0356,1.0895,-0.1864,0.6384,-0.4076,0.189,-0.3007,0.0875,-0.2293,0.0681,-0.0528,1.7165],[0,1.2022,0.0517,1.0578,0.3218,0.6513,0.4186,0.1387,0.5579,0.1322,0.6242,0.1546,0.0357,1.089,-0.2013,0.6453,-0.4374,0.2032,-0.3396,0.0925,-0.2667,0.0787,-0.0535,1.7181],[0,1.2046,0.0517,1.0639,0.3151,0.6529,0.3813,0.1357,0.5192,0.1144,0.5877,0.1291,0.0361,1.0872,-0.2138,0.6505,-0.4628,0.2153,-0.38,0.0921,-0.3102,0.0664,-0.0535,1.7201],[0,1.2075,0.052,1.0693,0.313,0.6568,0.3479,0.1371,0.4852,0.1087,0.5546,0.1198,0.038,1.088,-0.1688,0.629,-0.4763,0.2332,-0.4147,0.0981,-0.3521,0.0579,-0.0543,1.7225],[0,1.2119,0.0517,1.0758,0.3031,0.6574,0.3111,0.1371,0.4477,0.1051,0.5179,0.1106,0.0399,1.0908,-0.1294,0.6163,-0.4776,0.2561,-0.4407,0.1119,-0.3903,0.0572,-0.0536,1.7269],[0,1.2183,0.0517,1.0872,0.2822,0.657,0.2735,0.1372,0.4102,0.1054,0.4806,0.1091,0.0414,1.0925,-0.0855,0.6045,-0.468,0.2819,-0.4572,0.1335,-0.4148,0.0725,-0.0522,1.7333],[0,1.2269,0.0523,1.1009,0.2538,0.6565,0.2352,0.1373,0.3718,0.1046,0.4421,0.109,0.0405,1.0961,-0.0383,0.598,-0.4464,0.3098,-0.4547,0.1615,-0.4239,0.0946,-0.0522,1.7419],[0,1.2353,0.0529,1.1135,0.2226,0.6563,0.1999,0.1373,0.3367,0.1055,0.407,0.1102,0.0401,1.101,0.0069,0.5978,-0.4184,0.3373,-0.4316,0.1915,-0.4119,0.1226,-0.0508,1.7505],[0,1.2441,0.0528,1.1211,0.1959,0.6549,0.1646,0.1363,0.3014,0.1046,0.3717,0.109,0.0405,1.111,0.05,0.6068,-0.3784,0.3543,-0.3857,0.2101,-0.3646,0.1433,-0.0479,1.7602],[0,1.2523,0.0518,1.1289,0.1708,0.6561,0.1282,0.1383,0.265,0.1068,0.3354,0.1109,0.0414,1.1195,0.0906,0.6177,-0.3346,0.3608,-0.3314,0.2171,-0.3002,0.1551,-0.0469,1.7688],[0,1.2567,0.0507,1.1324,0.1419,0.6536,0.096,0.136,0.2326,0.1037,0.3026,0.1107,0.0435,1.1252,0.131,0.6285,-0.2871,0.36,-0.2702,0.2181,-0.2358,0.1579,-0.0462,1.7739],[0,1.2606,0.0492,1.1373,0.1111,0.6543,0.0593,0.1373,0.1959,0.1054,0.2656,0.1144,0.0456,1.1285,0.1662,0.6388,-0.2389,0.3501,-0.2024,0.2129,-0.1616,0.1568,-0.0468,1.7784],[0,1.2613,0.0456,1.1366,0.0915,0.6519,0.0261,0.1366,0.1626,0.1046,0.2322,0.1141,0.0484,1.1301,0.2018,0.6497,-0.1817,0.3317,-0.1211,0.2023,-0.0669,0.1579,-0.0455,1.7795],[0,1.2584,0.0429,1.1344,0.0799,0.6491,-0.0066,0.137,0.1294,0.1031,0.1993,0.1103,0.0512,1.1268,0.233,0.6563,-0.1222,0.306,-0.0412,0.1865,0.0224,0.1544,-0.0452,1.7765],[0,1.2543,0.041,1.1309,0.0697,0.645,-0.0392,0.1375,0.0967,0.1032,0.1668,0.1082,0.0539,1.1227,0.2608,0.6628,-0.0564,0.2767,0.0412,0.1692,0.1104,0.1498,-0.0449,1.7729],[0,1.249,0.0388,1.1268,0.0566,0.6403,-0.0709,0.1376,0.0647,0.1031,0.1346,0.1083,0.0564,1.1168,0.2829,0.6661,0.013,0.2448,0.126,0.1529,0.1982,0.1471,-0.0441,1.7677],[0,1.2443,0.0362,1.1239,0.0351,0.6372,-0.1046,0.1379,0.031,0.1033,0.1012,0.1059,0.0584,1.1107,0.2986,0.6673,0.0854,0.2135,0.2137,0.1416,0.2866,0.1497,-0.0425,1.7632],[0,1.2418,0.0341,1.1217,0.0024,0.6363,-0.1399,0.1375,-0.0048,0.1009,0.0654,0.1028,0.0579,1.1072,0.3075,0.6693,0.1612,0.1889,0.3001,0.1383,0.3717,0.1566,-0.0425,1.7607],[0,1.2382,0.0316,1.1196,-0.0373,0.6384,-0.1748,0.138,-0.0397,0.1011,0.0306,0.1019,0.0591,1.1023,0.3134,0.6674,0.2405,0.1703,0.3866,0.1439,0.4567,0.1686,-0.0418,1.7573],[0,1.2346,0.03,1.1162,-0.0864,0.6447,-0.211,0.1405,-0.0764,0.102,-0.0063,0.1057,0.0582,1.0978,0.3171,0.6661,0.3124,0.1636,0.4612,0.1615,0.5278,0.1947,-0.0429,1.7536],[0,1.2313,0.0287,1.113,-0.1053,0.6462,-0.2487,0.1469,-0.1146,0.1067,-0.0443,0.1068,0.0581,1.094,0.3272,0.6696,0.3742,0.1694,0.5217,0.1895,0.5821,0.2328,-0.044,1.7504],[0,1.2275,0.0278,1.1114,-0.124,0.6501,-0.2863,0.1568,-0.1533,0.1132,-0.0832,0.116,0.0576,1.0883,0.345,0.6759,0.4241,0.1798,0.5687,0.2124,0.6174,0.2683,-0.0473,1.7462],[0,1.2234,0.0275,1.1072,-0.1423,0.6522,-0.324,0.1656,-0.1929,0.1162,-0.1227,0.1177,0.0578,1.0842,0.3526,0.6771,0.4409,0.1824,0.584,0.2191,0.628,0.2786,-0.0481,1.7421],[0,1.2195,0.0293,1.1056,-0.1589,0.6577,-0.3601,0.1787,-0.2315,0.123,-0.1613,0.1242,0.0563,1.0786,0.3498,0.6706,0.432,0.1749,0.5766,0.2055,0.6238,0.2626,-0.0489,1.738],[0,1.2147,0.0309,1.0986,-0.1756,0.6581,-0.3964,0.1872,-0.2718,0.1221,-0.2018,0.1134,0.0549,1.0752,0.339,0.6607,0.4033,0.1623,0.5506,0.1774,0.6037,0.2294,-0.0494,1.7329],[0,1.2115,0.0336,1.0952,-0.1923,0.6643,-0.4339,0.2035,-0.3153,0.1282,-0.2451,0.1226,0.0551,1.0729,0.3389,0.6578,0.3816,0.1572,0.5295,0.146,0.591,0.1878,-0.0524,1.7296],[0,1.2128,0.0353,1.0935,-0.2066,0.671,-0.4653,0.2193,-0.3575,0.1296,-0.2879,0.1198,0.0561,1.0772,0.3351,0.6589,0.3489,0.1568,0.4943,0.1283,0.561,0.1606,-0.0556,1.7306],[0,1.2137,0.0378,1.092,-0.2186,0.678,-0.4927,0.2352,-0.4049,0.1271,-0.3396,0.1029,0.0564,1.0808,0.3306,0.6593,0.3132,0.1577,0.4557,0.1178,0.5261,0.1412,-0.0574,1.7315],[0,1.2169,0.0379,1.0944,-0.1703,0.6533,-0.5085,0.2593,-0.4444,0.1362,-0.385,0.1014,0.0569,1.0849,0.3225,0.658,0.273,0.159,0.4135,0.114,0.4859,0.1298,-0.0585,1.7344],[0,1.2234,0.0377,1.0968,-0.1193,0.6347,-0.5054,0.2902,-0.4682,0.1579,-0.4302,0.1016,0.059,1.0953,0.3028,0.6558,0.2294,0.1603,0.3692,0.1139,0.4422,0.126,-0.0594,1.7409],[0,1.2306,0.0365,1.0986,-0.0692,0.6226,-0.4854,0.3182,-0.4665,0.1827,-0.4281,0.1282,0.0599,1.1073,0.2761,0.6538,0.1903,0.1608,0.3296,0.1133,0.4029,0.1237,-0.0586,1.7481],[0,1.2382,0.0367,1.1032,-0.0218,0.6198,-0.4552,0.3443,-0.4389,0.2114,-0.3999,0.1603,0.0621,1.1184,0.2477,0.6518,0.1512,0.161,0.2902,0.1131,0.3636,0.1223,-0.0567,1.7559],[0,1.2468,0.0356,1.111,0.0252,0.6247,-0.4133,0.3602,-0.3961,0.2295,-0.3633,0.1751,0.062,1.1274,0.2193,0.6505,0.1143,0.1616,0.2532,0.1136,0.3268,0.1212,-0.0569,1.7646],[0,1.2544,0.0361,1.1203,0.0684,0.635,-0.3676,0.3668,-0.3366,0.2412,-0.2898,0.2006,0.0608,1.1332,0.1918,0.6484,0.0785,0.1613,0.2171,0.1126,0.2908,0.1186,-0.0558,1.7722],[0,1.2618,0.0376,1.1284,0.1088,0.6473,-0.3176,0.363,-0.2788,0.2387,-0.2397,0.1891,0.0596,1.1401,0.1644,0.6491,0.0425,0.1642,0.1805,0.1138,0.254,0.1214,-0.0557,1.7796],[0,1.2649,0.0392,1.1298,0.1505,0.6565,-0.2589,0.3472,-0.2023,0.2298,-0.1509,0.1922,0.0574,1.1444,0.1414,0.6499,0.011,0.1673,0.1486,0.1154,0.2224,0.1212,-0.0547,1.7826],[0,1.2663,0.0404,1.1318,0.1897,0.6687,-0.1955,0.3282,-0.1253,0.2178,-0.0719,0.1819,0.0548,1.1447,0.1169,0.647,-0.0266,0.1684,0.1108,0.1155,0.1849,0.1178,-0.0544,1.784],[0,1.2641,0.0418,1.1283,0.2258,0.6777,-0.1264,0.302,-0.0446,0.1995,0.0116,0.1676,0.0518,1.1432,0.0993,0.6441,-0.0556,0.1695,0.0821,0.1163,0.1558,0.126,-0.0524,1.782],[0,1.2624,0.0436,1.1251,0.2547,0.6861,-0.0538,0.2722,0.044,0.1851,0.1047,0.1619,0.0497,1.1428,0.0796,0.6424,-0.0882,0.1727,0.0498,0.1196,0.1237,0.1279,-0.0505,1.7803],[0,1.2621,0.0463,1.1247,0.2748,0.6941,0.0197,0.2439,0.1304,0.1722,0.1946,0.1586,0.0469,1.1427,0.0522,0.6412,-0.1249,0.1753,0.0111,0.1171,0.0854,0.1203,-0.0504,1.7801],[0,1.2626,0.0476,1.1229,0.2954,0.7029,0.1109,0.2177,0.2324,0.1653,0.2985,0.1634,0.0443,1.1453,0.0236,0.6447,-0.1557,0.1797,-0.0204,0.1195,0.054,0.1226,-0.0465,1.7808],[0,1.2614,0.0486,1.1208,0.3026,0.7042,0.1962,0.195,0.3257,0.1637,0.3915,0.1756,0.0407,1.1442,-0.0059,0.6451,-0.191,0.1824,-0.0576,0.1182,0.0168,0.12,-0.0447,1.7798],[0,1.2582,0.0495,1.1166,0.3055,0.701,0.284,0.1803,0.4178,0.17,0.4807,0.1949,0.0377,1.1414,-0.0324,0.645,-0.2234,0.1848,-0.0911,0.1182,-0.0167,0.1197,-0.0442,1.7766],[0,1.2549,0.0517,1.1117,0.3082,0.6964,0.3678,0.1781,0.5039,0.189,0.5628,0.2248,0.034,1.1397,-0.0633,0.6478,-0.2579,0.1891,-0.1281,0.1177,-0.0537,0.1179,-0.0427,1.7735],[0,1.2516,0.0534,1.1081,0.3128,0.6947,0.4345,0.1872,0.5706,0.2159,0.6232,0.2624,0.0314,1.1365,-0.0973,0.6518,-0.2929,0.1929,-0.1659,0.1167,-0.0917,0.1114,-0.0435,1.7699],[0,1.25,0.0552,1.1064,0.3249,0.6997,0.4773,0.2004,0.6114,0.241,0.6632,0.2888,0.0292,1.135,-0.1509,0.6672,-0.3304,0.201,-0.2072,0.1187,-0.1332,0.1108,-0.044,1.7683]],GAIT_STRIDE=1.8621,GAIT_U=.44,GAIT_KX=.8,GAIT_HIP=GAIT.reduce((a,f)=>a+f[1],0)/GAIT.length;
function gaitAt(p){p=((p%1)+1)%1;const x=p*GAIT.length,i=Math.floor(x),t=x-i,a=GAIT[i],b=GAIT[(i+1)%GAIT.length];return a.map((v,k)=>v+(b[k]-v)*t);}
function figFrame(){
  if(FIG.st!=='look')return 8+Math.floor(FIG.ph)%8;
  const t=FIG.t;
  if(t<.6)return 0;if(t<1.3)return 1;if(t<2.1)return 2;if(t<3)return 3;
  if(t<19)return Math.sin(t*.7)>.88?5:4; // a gust lifts the coat now and then
  if(t<20.2)return 6;if(t<21)return 1;return 7;
}
function figDraw(){
  if(FIG.st==='off')return;
  const hy=H*HZ,foot=hy+(H-hy)*.2,h=Math.max(30,(H-hy)*.17),w=h*64/112;
  ctx.setTransform(DPR,0,0,DPR,0,0);
  if(fOk){
    const sheet=FT[sky.alt<-6?'night':'day'];
    if(FIG.st==='look'){ctx.drawImage(sheet,figFrame()*64,0,64,112,FIG.x-w/2,foot-h,w,h);}
    else{
      // walking: real human gait from motion capture (CMU Graphics Lab, mocap.cs.cmu.edu, subject 07 «walk», one cycle, side view).
      // Legs and feet follow the recorded hip, knee, ankle and toe; the body rides on the recorded hip, so heel strike and toe-off are real.
      const u=h*GAIT_U,g=gaitAt(FIG.ph),col=sky.alt<-6?'#07090d':'#15171b',lw=Math.max(2.5,h*.068);
      const pt=j=>[FIG.x+g[2*j]*u*GAIT_KX,foot-lw*.48-g[2*j+1]*u]; // the stroke is centred on the joint: lift it by half its width so the sole touches the ground // a slightly shorter stride: a slow stroll in a long coat
      ctx.strokeStyle=ctx.fillStyle=col;ctx.lineCap=ctx.lineJoin='round';
      for(const L of [[6,7,8,9,10],[1,2,3,4,5]]){ // far leg first
        const [hp,kn,an,tb,te]=L.map(pt);
        ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(...hp);ctx.lineTo(...kn);ctx.lineTo(...an);ctx.stroke();
        const fx=tb[0]-an[0],fy=tb[1]-an[1],heel=[an[0]-fx*.3,an[1]-fy*.3+lw*.2]; // shoe: heel behind the ankle to the toe tip
        ctx.lineWidth=lw*.95;ctx.beginPath();ctx.moveTo(...heel);ctx.lineTo(...tb);ctx.lineTo(...te);ctx.stroke();
      }
      const HEM=88,bh=h*HEM/112,lift=(g[1]-GAIT_HIP)*u;
      ctx.drawImage(sheet,0,0,64,HEM,FIG.x-w/2,foot-h-lift,w,bh);
    }
  }
  else{ctx.fillStyle='#15171b';ctx.fillRect(FIG.x-h*.12,foot-h*.85,h*.24,h*.85);ctx.beginPath();ctx.arc(FIG.x,foot-h*.9,h*.08,0,7);ctx.fill();}
  ctx.setTransform(1,0,0,1,0,0);
}

/* ---------- starling sprites: 8 wing-beat frames + 4 banking frames, one 64px cell each ---------- */
const CELL_PX=64,SPR=new Image(),TINT={};let sprOk=false;
SPR.onload=()=>{for(const [k,c] of [['dark','#141414'],['light','#ece8df']]){const t=document.createElement('canvas');t.width=SPR.width;t.height=SPR.height;const g=t.getContext('2d');g.drawImage(SPR,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,t.width,t.height);TINT[k]=t;}sprOk=true;};
SPR.src='https://cdn.jsdelivr.net/gh/CreatedbyRigo/createdbyrigo-web@0d610c91059839ac3e882948ef25f082a96a0327/estornino.png';
const ANG=new Float32Array(N),TURN=new Float32Array(N);
function draw(){
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(bgc,0,0);figDraw();
  const D=900,wide=W>900,cx=wide?W*.64:W/2,cy=wide?Math.max(H*.4,175*K+70):Math.max(H*.3,150*K+60),sc=Math.min(1.4,K+.3);
  if(!sprOk){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.strokeStyle=birdInk;ctx.lineCap='round';ctx.lineWidth=1.2;ctx.globalAlpha=birdAlpha[1];ctx.beginPath();
    for(let i=0;i<NA;i++){const f=D/(D-P[i*3+2]),x=cx+P[i*3]*K*f,y=cy+P[i*3+1]*K*f;SX[i]=x;SY[i]=y;ctx.moveTo(x-2,y);ctx.lineTo(x+2,y);}ctx.stroke();ctx.globalAlpha=1;return;}
  const sheet=TINT[birdInk==='#141414'?'dark':'light'];
  for(let pass=0;pass<2;pass++){
    ctx.globalAlpha=birdAlpha[pass];
    for(let i=0;i<NA;i++){const z=P[i*3+2],f=D/(D-z);
      if((f>=1)!==(pass===1))continue;
      const x=cx+P[i*3]*K*f,y=cy+P[i*3+1]*K*f;SX[i]=x;SY[i]=y;
      const vx=V[i*3],vy=V[i*3+1],th=Math.atan2(vx,-vy);
      let d=th-ANG[i];if(d>Math.PI)d-=6.2832;else if(d<-Math.PI)d+=6.2832;
      ANG[i]+=d*.35;TURN[i]=TURN[i]*.88+d*7;
      // pick the pose: a hard turn banks, some birds glide, the rest flap
      let fr,mx=1;const tu=TURN[i];
      if(Math.abs(tu)>1.6){fr=Math.abs(tu)>3.2?11:9;mx=tu>0?-1:1;}
      else if(Math.sin(PH[i]*.11+i)>.72)fr=7;
      else fr=Math.floor(((PH[i]%6.2832)/6.2832)*7);
      const span=(2.1+1.3*f)*sc*2.05*(i===0&&mode==='sobre'?1.5:1),s=span/(CELL_PX*.96)*DPR,ca=Math.cos(ANG[i])*s,sa=Math.sin(ANG[i])*s;
      ctx.setTransform(ca*mx,sa*mx,-sa,ca,x*DPR,y*DPR);
      ctx.drawImage(sheet,fr*CELL_PX,0,CELL_PX,CELL_PX,-CELL_PX/2,-CELL_PX/2,CELL_PX,CELL_PX);
    }
  }
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
}
const CL={on:false,l:0,r:0,t:0,b:0};
function measure(){const el=document.querySelector('.claim h1'),c=cv.getBoundingClientRect(),r=el.getBoundingClientRect();CL.l=r.left-c.left-30;CL.r=r.right-c.left+40;CL.t=r.top-c.top-40;CL.b=r.bottom-c.top+20;CL.on=true;}
let fT=0,fN=0,fLast=0;
function frame(ts){if(!running)return;
  if(scrollY>H*1.02){fLast=0;requestAnimationFrame(frame);return;} // hero out of view: keep the loop idle
  if(fLast){fT+=ts-fLast;fN++;if(fN===60){if(fT/60>21&&NA>N*.4)NA=Math.floor(NA*.85);fT=0;fN=0;}}fLast=ts;
  step();figStep();draw();scatter();requestAnimationFrame(frame);}
function snap(){targets();if(mode!=='libre')for(let i=0;i<N*3;i++)P[i]=T[i];draw();}

/* ---------- controls ---------- */
const navB=[...document.querySelectorAll('.nav button')],hint=document.getElementById('hint');
// threads: choosing a section in the nav keeps the flock in its shape and shows only that section below the hero.
// Choosing it again (or nothing) shows every section. The page never scrolls by itself: the section only peeks in.
let thread=null;
function chooseThread(t){thread=t;const b=navB.find(x=>x.dataset.target===t);pinned=b?b.dataset.m:null;setMode(pinned||idle);
  for(const x of navB)x.setAttribute('aria-pressed',x.dataset.target===t);
  history.replaceState(null,'',location.pathname+location.search+(t?'#'+t:''));
  document.dispatchEvent(new CustomEvent('thread',{detail:t}));}
let pinned=null;
const hr=document.getElementById('hour'),nowB=document.getElementById('now');
function syncSlider(){const d=new Date();hr.value=simHour===null?(d.getHours()+d.getMinutes()/60).toFixed(2):simHour;}
const HINTS={libre:'Pasa por el menú: la bandada dibuja cada apartado.',cultura:'Ideas: notas, ensayos y bocetos de proyectos.',empresa:'Proyectos: casos reales, de la cultura a la empresa.',anillo:'Pasa por el menú: la bandada dibuja cada apartado.',sobre:'Sobre mí: quién está en el centro de la bandada.'};
function setMode(m){mode=m;if(!hint)return;hint.textContent=HINTS[(m===idle&&!pinned&&!hovering)?'libre':m];if(reduce)snap();}
for(const b of navB){
  b.addEventListener('pointerenter',()=>{hovering=true;setMode(b.dataset.m);});
  b.addEventListener('focus',()=>setMode(b.dataset.m));
  b.addEventListener('click',()=>chooseThread(thread===b.dataset.target?null:b.dataset.target));
}
document.querySelector('.nav').addEventListener('pointerleave',()=>{hovering=false;setMode(pinned||idle);});
hr.addEventListener('input',()=>{simHour=parseFloat(hr.value);bake();if(reduce)draw();});
nowB.addEventListener('click',()=>{simHour=null;syncSlider();bake();if(reduce)draw();});
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;});
cv.addEventListener('pointerleave',()=>{mx=my=-1e4;});
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;});
cv.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'){mx=my=-1e4;}});
const ro=new ResizeObserver(()=>{size();bake();measure();if(reduce)draw();});ro.observe(cv);
setInterval(()=>{if(simHour===null){syncSlider();bake();if(reduce)draw();}},60000);
document.addEventListener('visibilitychange',()=>{running=!document.hidden&&!reduce;fLast=0;if(running)requestAnimationFrame(frame);});
// test panel: direction and typeface
const panel=document.getElementById('panel');panel.hidden=!QS.has('panel'); // test panel only with ?panel in the address
function syncSeg(){for(const b of document.querySelectorAll('.seg button'))b.setAttribute('aria-pressed',b.dataset.v===(b.parentNode.dataset.k==='dir'?DIR:FONT));}
for(const b of document.querySelectorAll('.seg button'))b.addEventListener('click',()=>{
  if(b.parentNode.dataset.k==='dir'){DIR=b.dataset.v;if(DIR==='sala'){FIG.st='off';}bake();}else{FONT=b.dataset.v;document.documentElement.dataset.font=FONT;}
  const q=new URLSearchParams(location.search);q.set('dir',DIR);q.set('letra',FONT);history.replaceState(null,'','?'+q+location.hash);
  syncSeg();requestAnimationFrame(measure);if(reduce)draw();});
syncSeg();document.fonts&&document.fonts.ready.then(measure);
loadPhotos();syncSlider();bake();measure();
{const h=location.hash.slice(1);if(navB.some(b=>b.dataset.target===h)){chooseThread(h);}} // arriving with #proyectos, #sobre or #ideas: choose it, stay at the hero
if(reduce){mode='cultura';form=1;snap();}
else requestAnimationFrame(frame);
}