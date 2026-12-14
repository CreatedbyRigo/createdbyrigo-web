// arriving from the project list: the colour that opened on the home page lifts away like a curtain
(()=>{const q=new URLSearchParams(location.search);if(!q.has('entrada'))return;const e=document.querySelector('.enter');e.classList.add('show');
  history.replaceState(null,'',location.pathname+location.hash);setTimeout(()=>e.classList.add('out'),160);setTimeout(()=>e.remove(),1100);})();
// pinned scroll: the left column follows the step in view
const pn=document.getElementById('pn'),pt=document.getElementById('pt'),pv=document.getElementById('pv'),bars=[...document.querySelectorAll('#pb i')];
const secs=[...document.querySelectorAll('.steps section')];
function show(s){const i=secs.indexOf(s);pn.style.opacity=pt.style.opacity=0;setTimeout(()=>{pn.textContent=s.dataset.n;pt.textContent=s.dataset.t;pn.style.opacity=pt.style.opacity=1;},180);
  bars.forEach((b,k)=>b.classList.toggle('on',k<=i));const tp=document.getElementById('v-'+s.dataset.v);pv.innerHTML='';if(tp)pv.appendChild(tp.content.cloneNode(true));}
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)show(e.target)},{rootMargin:'-45% 0px -45% 0px'});
secs.forEach(s=>io.observe(s));show(secs[0]);