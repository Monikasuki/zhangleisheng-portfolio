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
document.querySelectorAll('[data-movie]').forEach(btn=>btn.onclick=()=>{
 const file='assets/'+btn.dataset.movie+'.mp4';
 if(player.getAttribute('src')!==file)player.src=file;
 player.currentTime=Number(btn.dataset.start);
 filmBox.showModal();
 player.play().catch(()=>{});
});
filmBox.addEventListener('click',e=>{if(e.target===filmBox)filmBox.close()});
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
