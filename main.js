(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, lerp=(a,b,k)=>a+(b-a)*k;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches, root=document.documentElement;
let lenis=null;
if(!still&&window.Lenis){lenis=new Lenis({lerp:.085,wheelMultiplier:1});const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf)}
const goTo=h=>{const t=$(h);if(!t)return;closeMenu();lenis?lenis.scrollTo(t,{duration:1.8}):t.scrollIntoView()};
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();goTo(a.getAttribute('href'))}));

/* menu */
const mb=$('#menu'),ml=$('#list');
function closeMenu(){ml.hidden=true;mb.setAttribute('aria-expanded','false');lenis&&lenis.start()}
mb.onclick=()=>{const o=ml.hidden;if(!o)return closeMenu();ml.hidden=false;mb.setAttribute('aria-expanded','true');lenis&&lenis.stop();$('a',ml).focus({preventScroll:true})};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!ml.hidden){closeMenu();mb.focus()}});
ml.addEventListener('click',e=>{if(e.target===ml||e.target.tagName==='OL')closeMenu()});

/* one-time reveals */
const count=el=>{const to=+el.dataset.count,d=+el.dataset.dec,t0=performance.now();
 const f=t=>{const k=clamp((t-t0)/1300);el.textContent=(to*(1-Math.pow(1-k,4))).toFixed(d);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');if(!still)$$('[data-count]',e.target).forEach(count);io.unobserve(e.target)}),{threshold:.2});
$$('.draw,.scan,.bars,.stats,.bookwrap').forEach(el=>io.observe(el));

/* louvres */
const sl=$$('.slats li');sl.forEach(l=>{const on=()=>sl.forEach(x=>x.classList.toggle('open',x===l));l.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')on()});l.addEventListener('focusin',on)});

/* titles are fitted to the page width, then stretch like a shadow */
const fits=$$('.fit');
function fitAll(){fits.forEach(h=>{const avail=h.parentElement.clientWidth-(h.parentElement.id==='book'?2*parseFloat(getComputedStyle(h.parentElement).paddingLeft):0),two=innerWidth<900;h.classList.toggle('two',two);
 h.style.fontSize='100px';h.style.setProperty('--wd',112);let w=0;if(two)$$('span',h).forEach(s=>w=Math.max(w,s.offsetWidth));else{h.style.width='max-content';w=h.offsetWidth;h.style.width=''}
 const fs=Math.min(100*avail/w*.995,innerHeight*.5,two?innerWidth*.24:9999);h.style.fontSize=fs+'px';h.style.height=(two?fs*1.94:fs*.98)+'px'})}
document.fonts.ready.then(()=>{fitAll();last=-1});

/* live 3D, started only when it is close */
const G={};let gl=false;try{const c=document.createElement('canvas');gl=!!(window.GL&&(c.getContext('webgl2')))}catch(e){}
if(!gl)root.classList.add('nogl');
const make=(id,fn)=>{if(!gl)return;const el=$('#gl-'+id);try{G[id]=fn(el);G[id].o.r.domElement.addEventListener('webglcontextlost',()=>{root.classList.add('nogl')})}catch(e){root.classList.add('nogl');gl=false}};
make('site',el=>GL.hall(el,$('#lab'),id=>goTo('#'+id)));
const lazy=(id,fn)=>new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();make(id,fn)}},{rootMargin:'120% 0px'}).observe($('#gl-'+id).parentElement.parentElement);
lazy('solar',el=>GL.pavilion(el));lazy('wob',el=>GL.wobble(el));lazy('jig',el=>GL.jig(el));lazy('town',el=>GL.township(el));

const caps=(s,c)=>$$('.caps li',s).forEach((e,i)=>e.classList.toggle('on',i===c));
/* cloth edge: a curve hung between three posts */
const edge=k=>{if(k<=0)return'polygon(0 100%,100% 100%,100% 100%)';if(k>=1)return'none';const a=34*Math.sin(Math.PI*k),pts=[];
 for(let i=0;i<=40;i++){const x=i/40;let h=0;for(const[q,m]of[[.18,.75],[.52,1],[.86,.6]])h=Math.max(h,m*Math.exp(-Math.abs(x-q)*6.5));pts.push(`${(x*100).toFixed(1)}% ${(100-k*100-(h-.35*(1-k))*a+a*.22*(1-k)).toFixed(2)}%`)}
 return`polygon(${pts.join(',')},100% 100%,0 100%)`};
/* crowd: 31 students, 22 of them move into the shade */
const yard=$('.yard'),dots=$$('i',yard);const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
const spots=dots.map((d,i)=>{const a=[.04+rnd()*.92,.06+rnd()*.88];let b=a;if(i<22){const c=i%6,r=Math.floor(i/6);b=[.345+c*.062+rnd()*.018,.24+r*.15+rnd()*.03]}else{const q=i-22;b=[q%2?.78+rnd()*.17:.05+rnd()*.17,.08+q*.1]}return[a,b]});
const scenes={
 hero(s,p,t){G.site&&G.site.frame(p,t);$('.foot',s).style.opacity=1-clamp(p*12);const v=clamp((p-.9)/.08);$('.veil',s).style.opacity=v;const e=$('.first',s);e.classList.toggle('in',p>.915);s.classList.toggle('mid',p>.07&&p<.88)},
 solar(s,p,t){const st=$('.stick',s),g=G.solar;let on;if(g){g.frame(p,t);if(s._sky!==g.sky){s._sky=g.sky;st.style.background=g.sky;s.classList.toggle('night',g.night)}
   const h=g.hour,m=Math.floor(h%1*12)*5;const c=$('.clock',s),x=`${String(Math.floor(h)).padStart(2,'0')}:${String(m).padStart(2,'0')}`;if(c.textContent!==x)c.textContent=x;on=h<10.4?0:h<14?1:h<18.2?2:3}else on=clamp(Math.floor(p*4.2),0,3);
  $$('.notes p',s).forEach((e,i)=>e.classList.toggle('on',i===on))},
 cloth(s,p){const im=$$('.fr',s),n=im.length,x=p*(n-.15);im.forEach((e,i)=>{const k=i?ease(clamp((x-i+.35)/.7)):1;const c=edge(k);if(e._c!==c){e._c=c;e.style.clipPath=c;e.style.visibility=k?'visible':'hidden'}e.firstChild.style.transform=`scale(${(1.14-.1*clamp((x-i+.35)/1.35)).toFixed(4)})`});caps(s,clamp(Math.floor(x+.05),0,n-1))},
 rail(s,p){const r=$('.rail',s),max=r.scrollWidth-innerWidth;r.style.transform=`translate3d(${-max*clamp((p-.03)/.94)}px,0,0)`},
 wob(s,p,t){const g=G.wob;if(g){g.frame(p,t);caps(s,g.part)}else caps(s,4)},
 jig(s,p,t){const g=G.jig;if(g){g.frame(p,t);caps(s,g.part)}else caps(s,0)},
 town(s,p,t){const g=G.town;if(!g)return;g.frame(p,t);if(s._sky!==g.sky){s._sky=g.sky;$('.stick',s).style.background=g.sky}},
 ba(s,p){s.style.setProperty('--p',ease(clamp((p-.16)/.64)).toFixed(4))},
 crowd(s,p){const w=yard.clientWidth,h=yard.clientHeight,r=ease(clamp((p-.08)/.3));$('.shade',yard).style.transform=`scaleX(${r})`;
  dots.forEach((d,i)=>{const k=ease(clamp((p-.3-(i%11)*.018)/.34)),[a,b]=spots[i];d.style.transform=`translate3d(${lerp(a[0],b[0],k)*w}px,${lerp(a[1],b[1],k)*h}px,0)`;d.classList.toggle('in',i<22&&k>.6)});
  s.classList.toggle('done',p>.52)}
};
const loops=new Set(['solar','wob','hero','town','jig']);
const pins=$$('[data-pin]'),arts=$$('[data-name]'),views=$$('[data-v]'),darks=$$('.p-solar,.dawn,.dusk,[data-dark]'),now=$('#now'),dot=$('#dot'),nav=$('#nav');
const slowT={};const cur=new Map();let last=-1,lw=0,lh=0,prev=0;
function frame(t){
 const y=scrollY,vh=innerHeight,dt=Math.min(64,t-prev||16);prev=t;const a=still?1:1-Math.pow(1-.16,dt/16.7);
 const moved=y!==last||innerWidth!==lw||vh!==lh;
 for(const s of pins){const r=s.getBoundingClientRect(),n=s.dataset.pin;if(r.bottom<-vh*.2||r.top>vh*1.2){cur.delete(s);continue}
  const to=clamp(-r.top/(r.height-vh));let c=cur.has(s)?cur.get(s):to;c+=(to-c)*a;if(Math.abs(to-c)<.0003)c=to;
  const idle=c===cur.get(s)&&!moved&&!loops.has(n);cur.set(s,c);if(!idle&&r.bottom>0&&r.top<vh)scenes[n](s,c,t);
  const g=G[n==='hero'?'site':n];if(g&&r.top<vh*.5&&r.bottom>vh*.5){const q=slowT[n]||(slowT[n]=[0,0]);q[0]+=dt;if(++q[1]===45){if(q[0]/45>27)g.o.slow();slowT[n]=[0,0]}}}
 if(moved){last=y;lw=innerWidth;lh=vh;
  const g=clamp(y/(root.scrollHeight-vh)),an=Math.PI*(1-g);dot.setAttribute('cx',32+28*Math.cos(an));dot.setAttribute('cy',22-22*Math.sin(an)+.01);
  for(const v of views){const r=v.getBoundingClientRect();if(r.bottom<-80||r.top>vh+80)continue;const k=clamp((vh-r.top)/(vh*.62));if(v.classList.contains('fit')){const w=(62+50*(1-Math.pow(1-k,2.2))).toFixed(1);if(v._w!==w){v._w=w;v.style.setProperty('--wd',w)}}else v.style.setProperty('--v',clamp((vh-r.top)/(vh+r.height)).toFixed(4))}
  let name='Some of my works';for(const ar of arts){if(ar.getBoundingClientRect().top<vh*.5)name=ar.dataset.name}if(now.textContent!==name)now.textContent=name}
 let dk=false,bg='';for(const d of darks){const r=d.getBoundingClientRect();if(r.top<=30&&r.bottom>30){const q=(30-r.top)/r.height;dk=d.classList.contains('dawn')?q<.4:d.classList.contains('dusk')?q>.72:!d.classList.contains('p-solar')||d.classList.contains('night');bg=dk?'var(--night)':''}}
 nav.classList.toggle('dk',dk);if(nav._bg!==bg){nav._bg=bg;nav.style.background=bg}nav.classList.toggle('bare',pins.some(s=>((/solar|town/.test(s.dataset.pin)||(s.dataset.pin==='hero'&&!s.classList.contains('mid'))))&&s.getBoundingClientRect().top<=30&&s.getBoundingClientRect().bottom>vh*.4));
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);

/* flipbook */
const N=44,stage=$('#stage'),wrap=$('#wrap'),bk=$('#bk'),jump=$('#jump'),ctr=$('#count'),sec=$('#book');
const SECS=[['Cover',1],['About',2],['Contents',3],['01  Solar study pavilion',4],['02  Zaha Hadid workshop model',8],['03  Drill guide jig',12],['04  Earbud redesign',15],['05  Pincer grip',18],['06  Wobble board',20],['07  Boot scraper and steps',26],['08  Stepped model',30],['09  Township model',32],['10  Beat the Heat',36],['11  Courtyard research',40],['12  Embassy internships',42],['13  Beyond the studio',43]];
SECS.forEach(([t,p])=>jump.add(new Option(t,p)));
let single=null,leaves=[],at=0,W=0;   /* at = number of turned leaves */
const src=p=>'book-'+String(p).padStart(2,'0')+'.jpg?v=35eabd';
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
addEventListener('resize',()=>{build();fitAll();last=-1});
build();
})();
