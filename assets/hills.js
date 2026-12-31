// 넓은 화면의 배경: 그림 계정(_.jhj_draw)의 언덕과 해. 창 폭이 1280px을 넘으면 나타나기 시작해 1900px에서 다 보인다. 좁은 화면에서는 아무것도 그리지 않는다.
{
const cv=document.createElement('canvas');cv.className='hills';cv.setAttribute('aria-hidden','true');
document.body.prepend(cv);
const g=cv.getContext('2d'), still=matchMedia('(prefers-reduced-motion:reduce)'), night=matchMedia('(prefers-color-scheme:dark)');
let W=0,H=0,k=0,dark=false,about=false,raf=0,last=0,T=0,room=0;
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// 그림의 색과 겹침, 색연필 결을 가져왔다. 결 무늬 세 장을 천천히 바꿔 손그림처럼 떨리게 한다.
const DAY=['#6b4457','#25336b','#d6743f','#e2a02f','#d2602a','#2f8a8c','#b5552a'], NIGHT=['#3a2a36','#1b2448','#6d3f2b','#7a5a24','#6b3420','#1c4a4d','#55291a'];
//      가로 위치, 봉우리 높이, 반지름(높이 기준), 색
const HILLS=[[.80,.98,.95,1],[.36,.80,.80,0],[.03,.86,.86,2],[.60,.50,.72,4],[.19,.42,.56,3],[.965,.46,.52,5],[.455,.24,.34,6]];
const rnd=s=>()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,((s^s>>>13)>>>0)/4294967296);
let hatch=null;
function hatches(){return [1,2,3].map(n=>{
  const c=document.createElement('canvas'),z=600;c.width=c.height=z;const q=c.getContext('2d'),r=rnd(n*7919);q.lineCap='round';
  for(let i=0;i<5200;i++){
    const X=r()*z,Y=r()*z,L=8+r()*26,a=-1.02+(r()-.5)*.22,b=(r()-.5)*3;
    q.strokeStyle=r()<.5?`rgba(255,255,255,${.03+r()*.1})`:`rgba(0,0,0,${.03+r()*.09})`;q.lineWidth=.5+r()*.9;
    for(const ox of[-z,0,z])for(const oy of[-z,0,z]){const x0=X+ox,y0=Y+oy;if(x0<-50||x0>z+50||y0<-50||y0>z+50)continue;
      q.beginPath();q.moveTo(x0,y0);q.quadraticCurveTo(x0+Math.cos(a)*L/2+b,y0+Math.sin(a)*L/2+b,x0+Math.cos(a)*L,y0+Math.sin(a)*L);q.stroke()}
  }return c})}
function blob(cx,cy,r,seed,t){
  g.beginPath();
  for(let i=0;i<=120;i++){const a=i/120*6.2832,w=1+.012*Math.sin(a*3+seed)+.006*Math.sin(a*7+seed*2+t*.25)+.0022*Math.sin(a*23+seed*5);g[i?'lineTo':'moveTo'](cx+r*w*1.12*Math.cos(a),cy+r*w*Math.sin(a))}
  g.closePath()}
function hills(t){
  const top=room*k, C=dark?NIGHT:DAY, tile=still.matches?0:Math.floor(t*2.4)%3;
  const paint=(col,a)=>{g.globalAlpha=a;g.fillStyle=col;g.fill();g.globalAlpha=(dark?.55:.9)*a;g.fillStyle=hatch[tile];g.fill();g.globalAlpha=1};
  HILLS.forEach(([hx,hh,hr,c],i)=>{
    const r=hr*Math.max(top*1.15,W*.24), peak=top*hh+Math.sin(t*.22+i*1.7)*top*.035, cx=W*hx+Math.sin(t*.13+i*2.3)*W*.012;
    blob(cx,H-peak+r,r,i*1.3,t);paint(C[c],i<3?.96:.86)});
}
function sun(t){
  const r=Math.min(W*.028,room*.15)*smooth(.25,.75,k);if(r<4)return;const x=W*.905, y=H-room*1.1*k-r*.7+Math.sin(t*.3)*6;
  const C=dark?['#1d4245','#8a6a2c']:['#3f8f90','#e2a02f'];
  for(const [m,c] of [[1.9,C[0]],[.85,C[1]]]){blob(x,y,r*m,m*4,t);g.globalAlpha=.9;g.fillStyle=c;g.fill();g.fillStyle=hatch[0];g.fill();g.globalAlpha=1}
}
function space(){ // 언덕이 쓸 높이: 카드 아래 남는 만큼. About에서는 낮게 깔고, 보이는 칸의 글이 창 아래까지 내려오면 숨긴다.
  if(about){
    const p=[...document.querySelectorAll('.part')].find(p=>Math.abs(p.getBoundingClientRect().bottom-H)<H/2), e=p?.firstElementChild.lastElementChild.getBoundingClientRect().bottom??H;
    return Math.max(0,Math.min(H*.13,H-e-20))}
  const b=document.querySelector('.grid').getBoundingClientRect().bottom;
  return Math.min(H*.62,Math.max(H*.16,H-b-36))}

function draw(t){
  g.clearRect(0,0,W,H);
  if(k<=0)return;
  hatch??=hatches().map(c=>g.createPattern(c,'repeat'));
  const to=space();room=room&&!still.matches?room+(to-room)*.12:to;
  if(room<12)return;
  if(!about)sun(t);
  hills(t);
}
function read(){
  const m=document.documentElement.dataset.theme;dark=m==='dark'||(m!=='light'&&night.matches);
  about=document.documentElement.classList.contains('about-on');
  // 스크롤이 필요 없을 때는 스크롤바 자리를 여백으로 바꿔, 배경이 창 오른쪽 끝까지 닿게 한다.
  const e=document.documentElement;e.classList.toggle('no-bar',innerWidth>1280&&!about&&document.body.scrollHeight<=innerHeight);
  const w=cv.clientWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,2);k=smooth(1280,1900,innerWidth);
  if(w!==W||h!==H||cv.width!==Math.round(w*d)){W=w;H=h;cv.width=Math.round(w*d);cv.height=Math.round(h*d);g.setTransform(d,0,0,d,0,0);room=0}
}
function frame(now){
  raf=0;const dt=now-last;
  if(dt>30){last=now;T+=Math.min(dt,100)/1000;draw(T)}
  if(k>0&&!still.matches&&!document.hidden)raf=requestAnimationFrame(frame)}
function wake(){read();draw(T);if(!raf)raf=requestAnimationFrame(frame)}
addEventListener('resize',wake);document.addEventListener('visibilitychange',wake);night.addEventListener('change',wake);still.addEventListener('change',wake);
addEventListener('scroll',()=>{if(still.matches)wake()},{passive:true,capture:true});
new MutationObserver(wake).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
new ResizeObserver(wake).observe(document.body);
}
