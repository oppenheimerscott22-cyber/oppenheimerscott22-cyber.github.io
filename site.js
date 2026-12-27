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
  const res=await fetch('https://api.github.com/users/'+owner+'/repos?type=owner&sort=updated&per_page=100&page='+i,{credentials:'omit',referrerPolicy:'no-referrer'});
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
sync().catch(()=>{});filter();
const c=$('#orbit'), ctx=c.getContext('2d'), tau=2*Math.PI;
let angle=.46, width=0,height=0,frame=0,prev=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,onscreen=true,aim=0;
function resize(){
 const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);width=r.width;height=r.height;
 c.width=Math.round(width*d);c.height=Math.round(height*d);ctx.setTransform(d,0,0,d,0,0);paint()
}
function paint(){
 const b=getComputedStyle(root),blue=b.getPropertyValue('--ac'),bg=b.getPropertyValue('--bg'),dim=b.getPropertyValue('--line');
 ctx.clearRect(0,0,width,height);ctx.save();ctx.translate(width*.505,height*.475);const s=Math.min(width/590,height/455);ctx.scale(s,s);
 ctx.strokeStyle=dim;ctx.lineWidth=1;
 for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(0,0,277,117,i?-.48:.48,0,tau);ctx.stroke()}
 ctx.save();ctx.rotate(-.37);let paths=[];
 // Project a family of rings along an oscillating torus. Paint the back rings first.
 for(let j=0;j<126;j++){
  let t=j*tau/126, z=Math.sin(2*t+angle)*67, radius=142+Math.cos(3*t-angle)*19;
  let x=radius*Math.cos(t),y=radius*Math.sin(t),r=58+21*Math.sin(3*t+angle);
  let twist=.90+.22*Math.sin(angle+aim*.6);
  let co=Math.cos(twist),si=Math.sin(twist);
  const p=new Path2D();
  for(let k=0;k<=52;k++){
   const a=k*tau/52,X=x+r*Math.cos(a)*Math.cos(t),Y=y+r*Math.cos(a)*Math.sin(t),Z=z+r*Math.sin(a);
   if(!k)p.moveTo(X,co*Y+si*Z);else p.lineTo(X,co*Y+si*Z)
  }
  paths.push({z:y*si-z*co,p})
 }
 paths.sort((a,b)=>a.z-b.z);ctx.lineWidth=1.3;
 for(const p of paths){ctx.fillStyle=bg;ctx.globalAlpha=.16;ctx.fill(p.p);ctx.strokeStyle=blue;ctx.globalAlpha=.82+.15*p.z/200;ctx.stroke(p.p)}
 ctx.restore();ctx.globalAlpha=1;ctx.rotate(-.48);
 const t=angle*.73+.35;
 ctx.beginPath();ctx.arc(277*Math.cos(t),117*Math.sin(t),8,0,tau);ctx.fillStyle='#ff602c';ctx.fill();
 ctx.restore()
}
function step(t){frame=0;if(paused||!onscreen||document.hidden)return;
 if(t-prev>42){angle+=Math.min(t-prev,85)*.00029;prev=t;paint()}
 frame=requestAnimationFrame(step)
}
function run(){if(frame)cancelAnimationFrame(frame);frame=0;
 $('#pause').textContent=paused?'▶':'Ⅱ';$('#pause').setAttribute('aria-label',paused?'继续轨道动效':'暂停轨道动效');
 if(!paused&&onscreen&&!document.hidden)frame=requestAnimationFrame(step)
}
c.addEventListener('pointermove',e=>{if(!paused)aim=(e.offsetX/width-.5)*1.8});
$('#pause').onclick=()=>{paused=!paused;run()};document.addEventListener('visibilitychange',run);
new ResizeObserver(resize).observe(c);
new IntersectionObserver(entries=>{onscreen=entries[0].isIntersecting;run()}).observe(c);
resize();run();
