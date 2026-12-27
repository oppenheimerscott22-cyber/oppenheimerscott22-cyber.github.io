'use strict';
const $=s=>document.querySelector(s), root=document.documentElement;
try{root.classList.toggle('dark',localStorage.getItem('oppen-theme')==='dark')}catch{}
$('#night').onclick=()=>{root.classList.toggle('dark');try{localStorage.setItem('oppen-theme',root.classList.contains('dark')?'dark':'light')}catch{} paint()};
function filter(){
  const name=$('#q').value.trim().toLowerCase();
  const group=$('.buttons [aria-pressed=true]').textContent;
  let count=0;
  for(const a of document.querySelectorAll('article')){
    a.hidden=(group!=='全部'&&group!==a.dataset.type)||!(a.textContent+' '+a.dataset.name).toLowerCase().includes(name);
    if(!a.hidden)count++;
  }
  $('#total').textContent=String(count).padStart(2,'0');$('#empty').hidden=!!count
}
$('.buttons').onclick=e=>{
  if(e.target.tagName!=='BUTTON')return;
  for(const b of document.querySelectorAll('.buttons button'))b.setAttribute('aria-pressed',String(b===e.target));
  filter()
};
$('#q').oninput=filter;$('#reset').onclick=()=>{$('#q').value='';$('.buttons button').click()};
const owner='oppenheimerscott22-cyber', hub='https://github.com/'+owner+'/';
const el=(tag,txt,cls)=>{let a=document.createElement(tag);if(txt)a.textContent=txt;if(cls)a.className=cls;return a};
const link=(path,label,cls)=>{let a=el('a',label,cls);a.href=hub+path;return a};
function addProject(r){
 const a=el('article');a.dataset.name=r.name;
 const type=r.topics.includes('oppen-ai')?'AI 应用':r.topics.includes('oppen-desktop')?'桌面工具':'创作工具';
 a.dataset.type=type;
 const art=link(r.name,r.name.slice(0,2).toUpperCase(),'visual auto');
 art.append(el('b',String($('#list').childElementCount+1).padStart(2,'0')+' / OPEN SOURCE'));
 const m=el('div','','mid'),h=el('h3');h.append(link(r.name,r.name));
 m.append(el('small',type+' · '+(r.language||'GitHub')),h,el('p',r.description||'查看项目说明、使用方式与源码。'));
 const act=el('div','','links');act.append(link(r.name+'#readme','项目说明 ↗','primary'),link(r.name+'/releases','版本记录 ↗'));
 a.append(art,m,act);$('#list').append(a)
}
async function sync(){
 const excluded=['tidedock','dorothy','blender-local-pipeline',owner+'.github.io'];
 const results=[];
 for(let i=1;i<=3;i++){
  const res=await fetch('https://api.github.com/users/'+owner+'/repos?type=owner&sort=updated&per_page=100&page='+i,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(3500)});
  if(!res.ok)break;
  const rows=await res.json();
  for(const r of rows){
    if(r.owner.login.toLowerCase()!==owner||r.private||r.archived||r.fork||!r.topics||!r.topics.includes('oppen-site')||excluded.includes(r.name.toLowerCase())||!/^[a-zA-Z0-9_.-]+$/.test(r.name))continue;
    results.push(r);
  }
  if(rows.length<100)break;
 }
 results.forEach(addProject);filter()
}
// The built-in cards and downloads never depend on the GitHub API.
if(location.protocol!=='file:' && navigator.onLine)sync().catch(()=>{});
filter();
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const c=$('#orbit'),ctx=c.getContext('2d'),tau=2*Math.PI;
let w,h,angle=.07,yaw=.2,pitch=0,aim=.2,tilt=0,shape=0,dest=0,drag=null,frame=0,prev=0,paused=motion.matches,onscreen=true;
function resize(){
 w=c.clientWidth;h=c.clientHeight;
 const d=Math.min(1.7,devicePixelRatio);c.width=w*d;c.height=h*d;
 ctx.setTransform(d,0,0,d,0,0);paint()
}
// Sweep a ribbed sleeve around a deforming closed curve; sort rings by projected depth.
function paint(){
 const dark=root.classList.contains('dark'),line=dark?'#e9f0ff':'#111722';
 const S=Math.min(w,h)/520;
 ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w*.5,h*.48);ctx.scale(S,S);
 ctx.lineWidth=1;ctx.strokeStyle=line;ctx.globalAlpha=.22;
 for(const i of [-1,1])for(const j of [-1,1]){
  const x=i*(w/S*.47),y=j*(h/S*.426);
  ctx.beginPath();ctx.moveTo(x-5,y);ctx.lineTo(x+5,y);ctx.moveTo(x,y-5);ctx.lineTo(x,y+5);ctx.stroke()
 }
 ctx.rotate(-.36+tilt*.22);ctx.beginPath();ctx.ellipse(0,0,254,107,-.12,0,tau);ctx.stroke();
 const paths=[],N=w<450?126:176;
 const a=.61+.23*Math.sin(angle)+pitch+shape*.28,si=Math.sin(a),co=Math.cos(a);
 for(let j=0;j<N;j++){
  const t=j*tau/N,X=t+yaw+angle*.27,R=143+shape*31*Math.cos(3*t),twist=t*3+angle;
  const r=63+Math.sin(twist)*22+shape*10,z=64*Math.sin(2*t+angle)+shape*40*Math.cos(twist);
  const cos=Math.cos(X),sin=Math.sin(X),path=new Path2D();
  for(let k=0;k<=50;k++){
   const p=k/50*tau,d=R+r*Math.cos(p),Z=z+r*Math.sin(p),x=d*cos,y=d*sin;
   path.lineTo(x,y*co+Z*si)
  }
  path.closePath();paths.push({z:R*sin*si-z*co,path,t})
 }
 paths.sort((a,b)=>a.z-b.z);ctx.lineWidth=1.55;
 for(const p of paths){
  const tone=Math.max(0,Math.min(1,(p.z+190)/370));
  const light=Math.round((dark?54:30)+27*tone+5*Math.sin(p.t*7+angle));
  ctx.fillStyle=dark?'#0e1119':'#f6f6f2';ctx.globalAlpha=.32;ctx.fill(p.path);
  ctx.strokeStyle='hsl('+(231-13*tone)+' 98% '+light+'%)';ctx.globalAlpha=.97;ctx.stroke(p.path)
 }
 ctx.rotate(-.12);ctx.fillStyle='#ff582b';ctx.beginPath();ctx.arc(254*Math.cos(angle*1.45+.46),107*Math.sin(angle*1.45+.46),9,0,tau);ctx.fill();ctx.restore()
}
function step(t){
 frame=0;if(paused||!onscreen||document.hidden)return;
 if(t-prev>=32){angle+=Math.min(t-prev,80)*.00042;prev=t;
  yaw+=(aim-yaw)*.12;pitch+=(tilt-pitch)*.12;shape+=(dest-shape)*.072;paint()}
 frame=requestAnimationFrame(step)
}
function run(){cancelAnimationFrame(frame);
 $('#pause').textContent=paused?'▶':'Ⅱ';$('#pause').setAttribute('aria-label',paused?'继续轨道动效':'暂停轨道动效');
 if(!paused&&onscreen&&!document.hidden)frame=requestAnimationFrame(step)
}
$('#pause').onclick=()=>{paused=!paused;run()};
$('#morph').onclick=()=>{dest=1-dest;$('#morph').textContent=dest?'02 / FLUX　→':'01 / ORBIT　→';if(paused){shape=dest;paint()}};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:aim,p:tilt};c.classList.add('grab')};
c.onpointermove=e=>{if(drag){
 aim=drag.a+(e.clientX-drag.x)*.009;tilt=drag.p+(e.clientY-drag.y)*.008;
 if(paused){yaw=aim;pitch=tilt;paint()}
}else if(!paused&&e.pointerType==='mouse'){aim+=e.movementX*.0018;tilt+=(e.offsetY/h-.5-tilt)*.05}};
c.onlostpointercapture=()=>{drag=null;c.classList.remove('grab')};
document.addEventListener('visibilitychange',run);
new ResizeObserver(resize).observe(c);
new IntersectionObserver(es=>{onscreen=es[0].isIntersecting;run()}).observe(c);
resize();run();
function pop(){
 if(motion.matches)return;
 Array.from(document.querySelectorAll('article:not([hidden])')).slice(0,12).forEach((a,i)=>a.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0'}],{duration:380,delay:i*48,fill:'backwards'}))
}
$('#mode').onclick=e=>{
 const row=$('#list').classList.toggle('rows');e.currentTarget.textContent=row?'⊞　网格视图':'☰　列表视图';
 e.currentTarget.setAttribute('aria-pressed',String(row));pop()
};
$('.buttons').addEventListener('click',pop);
$('#list').onpointermove=e=>{
 if(motion.matches||e.pointerType!=='mouse')return;
 const b=e.target.closest('.visual');if(!b)return;
 const r=b.getBoundingClientRect(),x=(e.clientX-r.x)/r.width-.5,y=(e.clientY-r.y)/r.height-.5;
 b.style.setProperty('--x',x);b.style.setProperty('--y',y);
};
const enter=new IntersectionObserver(([e])=>{if(e.isIntersecting){pop();enter.disconnect()}});
enter.observe($('#list'));
