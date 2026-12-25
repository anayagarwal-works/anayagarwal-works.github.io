(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis=null;
if(!still&&window.Lenis){lenis=new Lenis({lerp:.085,wheelMultiplier:1});const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf)}
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();lenis?lenis.scrollTo(t,{duration:1.8}):t.scrollIntoView()}));

/* reveals and counters */
const count=el=>{const to=+el.dataset.count,d=+el.dataset.dec,t0=performance.now();
 const f=t=>{const k=clamp((t-t0)/1500);el.textContent=(to*(1-Math.pow(1-k,4))).toFixed(d);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');$$('[data-count]',e.target).forEach(count);io.unobserve(e.target)}),{threshold:.12});
$$('.rv,.rvl,.bookwrap').forEach(el=>io.observe(el));
document.fonts.ready.then(()=>requestAnimationFrame(()=>document.documentElement.classList.add('ready')));

/* words light up */
const wp=$('.words');
wp.innerHTML=wp.textContent.trim().split(/\s+/).map(w=>`<span>${w}</span>`).join(' ');
const words=$$('span',wp);

/* pinned scenes */
const scenes={
 hero(s,p){const k=ease(clamp(p/.92)),W=innerWidth,H=innerHeight;
  $$('.tile',s).forEach(t=>{const d=+t.dataset.d;
   const dx=t.offsetLeft+t.offsetWidth/2-W/2,dy=t.offsetTop+t.offsetHeight/2-H/2;
   t.style.transform=`translate3d(${dx*k*d*.75+mx*d*14}px,${dy*k*d*.75+my*d*10}px,0) scale(${1+k*d*.22})`;
   t.style.opacity=1-clamp((p-.2)/.5)});
  const n=$('.name',s);n.style.transform=`translate3d(0,${-k*H*.06}px,0) scale(${1-.12*k})`;n.style.opacity=1-clamp((p-.12)/.42);s.style.visibility=p>.78?'hidden':'';
  $('.cue',s).style.opacity=1-clamp(p*8)},
 solar(s,p){const n=$$('.solar-notes p',s),on=clamp(Math.floor(p*4.2),0,3);n.forEach((e,i)=>e.classList.toggle('on',i===on));
  $('.solar-img',s).style.transform=`scale(${.95+.05*ease(clamp(p/.35))})`},
 cloth(s,p){const im=$$('.frame img',s),n=im.length,x=p*n;
  im.forEach((e,i)=>{const k=i?ease(clamp((x-i+.3)/.6)):1;e.style.opacity=1;e.style.transform=`translate3d(0,${(1-k)*101}%,0) scale(${1.06-.06*clamp((x-i+.3)/1.2)})`});
  const c=clamp(Math.floor(x+.2),0,n-1);$$('.caps li',s).forEach((e,i)=>e.classList.toggle('on',i===c))},
 rail(s,p){const r=$('.rail',s),max=r.scrollWidth-innerWidth;r.style.transform=`translate3d(${-max*clamp((p-.04)/.9)}px,0,0)`},
 wob(s,p){const k=1-ease(clamp((p-.08)/.46)),f=ease(clamp((p-.55)/.17)),box=$('.layers',s),h=box.offsetHeight;
  const room=Math.min(h*.2,(innerHeight-h)/2+h*.06);
  [-1,-.3,.35,1].forEach((d,i)=>$('.l'+i,box).style.transform=`translateY(${d*k*room-(1-k)*(i<2?-1:1)*h*[.04,0,.03,.1][i]}px)`);
  box.style.opacity=1-f;const w=$('.whole',s);w.style.opacity=f;w.style.transform=`scale(${.92+.08*f})`;
  const c=f>.5?4:Math.min(3,Math.floor(p/.55*4));$$('.caps li',s).forEach((e,i)=>e.classList.toggle('on',i===c))},
 town(s,p){const k=ease(clamp(p/.75)),m=innerWidth<=820;
  $('.plane',s).style.transform=`rotateX(${58*(1-k)}deg) rotateZ(${-24*(1-k)}deg) scale(${.78+(m?.32:.24)*k})`},
 ba(s,p){s.style.setProperty('--p',ease(clamp((p-.14)/.66)).toFixed(4))}
};
const pins=$$('[data-pin]'),arts=$$('[data-name]'),now=$('#now'),prog=$('#prog');
const cur=new Map();let last=-1,lw=0,lh=0,mx=0,my=0,tmx=0,tmy=0,prev=0;
if(matchMedia('(hover:hover)').matches&&!still)addEventListener('pointermove',e=>{tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5},{passive:true});
function frame(t){
 const y=scrollY,vh=innerHeight,dt=Math.min(64,t-prev||16);prev=t;
 const a=still?1:1-Math.pow(1-.16,dt/16.7);
 const moved=y!==last||innerWidth!==lw||vh!==lh;
 mx+=(tmx-mx)*a*.4;my+=(tmy-my)*a*.4;
 for(const s of pins){const r=s.getBoundingClientRect();if(r.bottom<-vh||r.top>2*vh){cur.delete(s);continue}
  const to=clamp(-r.top/(r.height-vh));let c=cur.has(s)?cur.get(s):to;c+=(to-c)*a;if(Math.abs(to-c)<.0004)c=to;
  const idle=c===cur.get(s)&&!moved&&!(s.dataset.pin==='hero'&&Math.abs(tmx-mx)+Math.abs(tmy-my)>.002);
  cur.set(s,c);if(!idle)scenes[s.dataset.pin](s,c)}
 if(moved){last=y;lw=innerWidth;lh=vh;
  prog.style.transform=`scaleX(${y/(document.documentElement.scrollHeight-vh)})`;
  const r=wp.getBoundingClientRect(),n=Math.round(clamp((vh*.82-r.top)/(r.height+vh*.28))*words.length);
  words.forEach((w,i)=>w.classList.toggle('on',i<n));
  let name='Some of my works';for(const ar of arts){if(ar.getBoundingClientRect().top<vh*.5)name=ar.dataset.name}
  if(now.textContent!==name)now.textContent=name;
 }
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);

/* flipbook */
const N=42,stage=$('#stage'),wrap=$('#wrap'),bk=$('#bk'),jump=$('#jump'),ctr=$('#count'),sec=$('#book');
const SECS=[['Cover',1],['About',2],['Contents',3],['01  Solar study pavilion',4],['02  Zaha Hadid workshop model',8],['03  Earbud redesign',12],['04  Pincer grip',16],['05  Wobble board',18],['06  Boot scraper and steps',24],['07  Stepped model',28],['08  Township model',30],['09  Beat the Heat',34],['10  Courtyard research',38],['11  Embassy internships',40],['12  Beyond the studio',41]];
SECS.forEach(([t,p])=>jump.add(new Option(t,p)));
let single=null,leaves=[],at=0,W=0;   /* at = number of turned leaves */
const src=p=>'book-'+String(p).padStart(2,'0')+'.jpg';
function build(){
 const s=innerWidth<700&&innerHeight>innerWidth;
 const page=single===null?1:(single?at+1:Math.max(1,at*2));
 if(s!==single){single=s;stage.classList.toggle('single',s);bk.innerHTML='';leaves=[];
  const n=s?N:N/2;
  for(let i=0;i<n;i++){const l=document.createElement('div');l.className='leaf';
   const faces=s?[i+1]:[2*i+1,2*i+2];
   l.innerHTML=faces.map((p,j)=>`<div class="face${j?' back':''}"><img data-src="${src(p)}" alt="Portfolio page ${p}"></div>`).join('');
   if(s)l.innerHTML+='<div class="face back"></div>';
   bk.appendChild(l);leaves.push(l)}
  at=s?page-1:Math.floor(page/2);
 }
 size();paint(true)}
function size(){
 const full=document.fullscreenElement===sec;
 const availW=sec.clientWidth-2*parseFloat(getComputedStyle(sec).paddingLeft);
 const availH=innerHeight*(full?.82:.74);
 const cols=single?1:2;
 W=Math.min(availW/cols,availH*990/700);
 wrap.style.width=W*cols+'px';wrap.style.height=W*700/990+'px';
 leaves.forEach(l=>{l.style.width=W+'px';l.style.left=single?'0':W+'px'})}
function paint(instant){
 const n=leaves.length;
 leaves.forEach((l,i)=>{const f=i<at;
  if(instant)l.style.transition='none';
  l.classList.toggle('flipped',f);l.style.transform=`translateZ(${(f?i+1:n-i)*.7}px) rotateY(${f?-180:0}deg)`;
  l.classList.toggle('vis',Math.abs(i-at)<=3);l.classList.toggle('lit',i===at||i===at-1);
  if(Math.abs(i-at)<=3)$$('img[data-src]',l).forEach(im=>{if(near){im.src=im.dataset.src;im.removeAttribute('data-src')}});
  if(instant){l.offsetWidth;l.style.transition=''}});
 bk.style.transform=single?'none':`translateX(${at===0?-W/2:at===n?W/2:0}px)`;
 const page=single?at+1:(at===0?1:at*2);
 ctr.textContent=single?`${page} / ${N}`:at===0?`Cover / ${N}`:at===n?`${N} / ${N}`:`${at*2}-${at*2+1} / ${N}`;
 let v=1;for(const [,p] of SECS)if(p<=(single?page:Math.min(N,at*2+1)))v=p;jump.value=v}
let near=false;
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){near=true;paint();o.disconnect()}},{rootMargin:'900px'}).observe(sec);
const go=d=>{const max=single?N-1:N/2;const to=clamp(at+d,0,max);if(to!==at){at=to;paint()}};
$('#next').onclick=()=>go(1);$('#prev').onclick=()=>go(-1);
jump.onchange=()=>{const p=+jump.value;at=single?p-1:Math.floor(p/2);paint()};
let x0=null,swiped=false;
stage.addEventListener('pointerdown',e=>{x0=e.clientX;swiped=false});
stage.addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>40){swiped=true;go(d<0?1:-1)}});
stage.addEventListener('click',e=>{if(swiped)return;const r=stage.getBoundingClientRect();go(e.clientX>r.left+r.width/(single?3:2)?1:-1)});
addEventListener('keydown',e=>{const r=sec.getBoundingClientRect();if(r.top>innerHeight*.6||r.bottom<innerHeight*.4||e.target===jump)return;
 if(e.key==='ArrowRight'){go(1);e.preventDefault()}if(e.key==='ArrowLeft'){go(-1);e.preventDefault()}});
const fb=$('#full');if(!sec.requestFullscreen)fb.hidden=true;
fb.onclick=()=>document.fullscreenElement?document.exitFullscreen():sec.requestFullscreen().catch(()=>{});
document.addEventListener('fullscreenchange',()=>{fb.textContent=document.fullscreenElement?'Exit full screen':'Full screen';setTimeout(()=>{size();paint(true)},60)});
addEventListener('resize',()=>{build();last=-1});
build();
})();
