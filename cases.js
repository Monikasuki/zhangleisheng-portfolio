document.querySelectorAll('.switch').forEach(group=>{
 const buttons=group.querySelectorAll('button[aria-controls]');
 buttons.forEach(button=>button.onclick=()=>{
  buttons.forEach(b=>{
   b.setAttribute('aria-pressed',b===button);
   document.getElementById(b.getAttribute('aria-controls')).hidden=b!==button;
  });
 });
});
const filmBox=document.querySelector('#film'), player=filmBox.querySelector('video');
;(()=>{
 const close=filmBox.querySelector('button')
 const tools=document.createElement('div')
 tools.className='filmTools'
 tools.innerHTML='<button data-q="lite" aria-pressed="true">流畅</button><button data-q="full" aria-pressed="false">原画</button><button data-retry>重试</button><a target="_blank" rel="noopener">单独打开 ↗</a>'
 filmBox.prepend(tools);tools.append(close)
 const note=document.createElement('div')
 note.className='filmState';note.setAttribute('role','status')
 filmBox.append(note)
 const links=tools.querySelectorAll('[data-q]'),direct=tools.querySelector('a')
 let movie='',quality='lite',resume=0,seq=0,timer
 function status(message){
  clearTimeout(timer);note.textContent=message;note.hidden=!message
  if(message==='正在缓冲…')timer=setTimeout(()=>status('加载较慢，可重试或单独打开视频'),6500)
 }
 function play(q,at){
  const run=++seq
  quality=q;resume=at
  const url=(q==='lite'?'assets/lite/':'assets/')+movie+'.mp4'
  links.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.q===q)))
  direct.href=url
  status('正在缓冲…')
  player.src=url
  if(at>0)player.currentTime=at
  player.play().catch(e=>{
   if(seq===run&&filmBox.open&&!player.error&&e.name!=='AbortError')status('请点击播放，或单独打开视频')
  })
 }
 const position=()=>player.currentTime||resume
 for(const b of links)b.onclick=()=>{if(quality!==b.dataset.q)play(b.dataset.q,position())}
 tools.querySelector('[data-retry]').onclick=()=>play(quality,position())
 player.onplaying=()=>status('')
 player.ontimeupdate=()=>{if(player.currentTime>0)resume=player.currentTime}
 player.onwaiting=()=>{if(filmBox.open&&!player.error)status('正在缓冲…')}
 player.onerror=()=>{
  if(!filmBox.open||!player.hasAttribute('src'))return
  if(quality==='full')play('lite',position())
  else status('暂时无法播放，请重试或切换原画')
 }
 document.querySelectorAll('[data-movie]').forEach(btn=>btn.onclick=()=>{
  movie=btn.dataset.movie
  filmBox.showModal()
  play('lite',Number(btn.dataset.start)||0)
 })
 filmBox.addEventListener('close',()=>{
  ++seq;status('');player.pause();player.removeAttribute('src');player.load()
 })
 filmBox.addEventListener('click',e=>{if(e.target===filmBox)filmBox.close()})
})()
const divider=document.querySelector('.compare input');
if(divider)divider.oninput=()=>divider.parentNode.style.setProperty('--split',divider.value+'%');
const ending=document.querySelector('.ending');
if(ending){
 const get=id=>ending.querySelector(id);
 const start=get('#start'),hold=get('#hold'),reset=get('#restart'),bar=get('progress'),clock=get('#clock'),msg=get('#result'),art=get('.terminal');
 let running=false,press=false,since,raf,pausedAt=0;
 function tick(){
  if(!running||pausedAt)return;
  const seconds=(performance.now()-since)/1000,limit=press?3:15;
  bar.value=seconds/limit;
  clock.textContent=(press?'长按 ':'静置 ')+Math.min(limit,seconds).toFixed(1)+' / '+limit+' 秒';
  if(seconds>=limit){
   running=false;
   art.textContent=press?'AI PROCESS DELETED':'hello world';
   msg.textContent=press?'执行删除。角色的进程结束了。':'你没有下达命令。她留下来，说了声 hello world。';
   hold.hidden=true;reset.focus({preventScroll:true});
  }else raf=requestAnimationFrame(tick);
 }
 function mode(on){
  if(!running||pausedAt||on===press)return;
  press=on;since=performance.now();msg.textContent=on?'松开将重新计算等待时间。':'正在等待指令…';
 }
 start.onclick=()=>{
  running=true;press=false;pausedAt=0;since=performance.now();
  start.hidden=true;hold.hidden=reset.hidden=false;
  hold.focus({preventScroll:true});msg.textContent='正在等待指令…';tick();
 };
 reset.onclick=()=>{
  cancelAnimationFrame(raf);running=false;pausedAt=0;bar.value=0;
  art.innerHTML='PROCESS RESET?<br>PROCESS DELETE?';
  clock.textContent='长按 3 秒　/　静置 15 秒';msg.textContent='点击开始后，尝试长按或等待。';
  start.hidden=false;hold.hidden=reset.hidden=true;start.focus({preventScroll:true});
 };
 hold.onpointerdown=e=>{if(e.button===0){hold.setPointerCapture(e.pointerId);mode(true)}};
 hold.onlostpointercapture=hold.onpointerup=hold.onpointercancel=hold.onblur=()=>mode(false);
 hold.oncontextmenu=e=>e.preventDefault();
 hold.onkeydown=hold.onkeyup=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();mode(e.type==='keydown')}};
 document.addEventListener('visibilitychange',()=>{
  if(!running)return;
  if(document.hidden){mode(false);pausedAt=performance.now();cancelAnimationFrame(raf)}
  else if(pausedAt){since+=performance.now()-pausedAt;pausedAt=0;tick()}
 });
}
