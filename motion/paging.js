/* Keep native scroll, focus and browser history. Only wheel/keyboard input on
   a fitting desktop viewport uses the measured one-panel translation. */
(()=>{
const chapters=[...document.querySelectorAll('main>section')], root=document.documentElement
const bar=document.querySelector('body>header'),body=document.body
const cue=document.createElement('button')
cue.className='scrollCue'
cue.innerHTML='<i aria-hidden="true"></i>'
cue.hidden=true
body.append(cue)
let stops=[],enabled=false,frame=0,target=null,residue=0,previousWheel=-1e4,previousSize=0,arrivalTime=0
function cancel(){
 cancelAnimationFrame(frame);target=null;frame=0
}
function measure(){
 cancel()
 enabled=matchMedia("(hover:hover) and (pointer:fine)").matches&&innerWidth>760&&innerHeight>=672&&!body.classList.contains('frozen')&&chapters.every(el=>el.offsetHeight<=innerHeight+2)
 body.classList.toggle('paged',enabled)
 stops=chapters.map(el=>Math.round(el.getBoundingClientRect().top+scrollY))
 const limit=root.scrollHeight-innerHeight
 if(limit>stops.at(-1)+3)stops.push(limit)
 refresh()
}
const nearest=()=>stops.reduce((n,y,i)=>Math.abs(y-scrollY)<Math.abs(stops[n]-scrollY)?i:n,0)
function refresh(){
 const n=target??nearest()
 cue.hidden=!enabled||n===0||n>=chapters.length
 cue.setAttribute('aria-label',['浏览作品','下一屏，设计研究','下一屏，关于我','查看联系方式'][n]||'查看联系方式')
}
const free=()=>document.querySelector('dialog[open],nav.open')||document.hidden
function updateAddress(i){
 const hash=['#home','#selected','#thinking','#profile','#email'][i]
 if(location.hash!==hash)history.replaceState(history.state,'',hash)
}
function go(i){
 if(i<0||i>=stops.length||i===target)return
 const from=scrollY, to=stops[i],d=to-from
 cancel()
 target=i;refresh()
 if(i>0)bar.classList.add('pinned')
 const start=performance.now()
 const duration=Math.abs(d)<innerHeight*.45?290:Math.abs(d)>innerHeight*1.3?650:540
 // Normalized displacements from the user's screen recording, sampled at ~33 ms.
 const travel=[0,.03,.11,.25,.39,.54,.65,.75,.81,.87,.91,.943,.968,.986,.996,1]
 function step(now){
  const p=Math.min(1,Math.max(0,(now-start)/duration)), u=p*(travel.length-1)
  const j=Math.min(travel.length-2,Math.floor(u)),t=travel[j]+(travel[j+1]-travel[j])*(u-j)
  window.scrollTo({top:Math.round(from+t*d),behavior:'instant'})
  if(p<1){frame=requestAnimationFrame(step);return}
  target=null;frame=0;arrivalTime=performance.now()
  updateAddress(i);refresh()
 }
 frame=requestAnimationFrame(step)
}
cue.onclick=()=>go(nearest()+1)
function wheel(e){
 if(!enabled||free()||!e.cancelable||e.defaultPrevented||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return
 if(e.target.closest('textarea,select,input,video,[contenteditable=true]'))return
 const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
 const now=performance.now(),gap=now-previousWheel,tail=gap<100&&Math.sign(dy)===Math.sign(previousSize)
 previousWheel=now;previousSize=dy
 if(frame||tail&&now-arrivalTime<190||tail&&Math.abs(dy)<5&&now-arrivalTime<440){e.preventDefault();residue=0;return}
 if(!tail)residue=0
 const dir=Math.sign(dy)
 const dest=dir>0?stops.findIndex(y=>y>scrollY+3):stops.findLastIndex(y=>y<scrollY-3)
 if(dest<0)return
 e.preventDefault();residue+=dy
 if(Math.abs(residue)<12)return
 residue=0;go(dest)
}
addEventListener('wheel',wheel,{passive:false})
addEventListener('keydown',e=>{
 if(!enabled||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||free()||e.target.closest('input,textarea,select,video,[contenteditable=true]'))return
 if(e.key===' '&&e.target.closest('button,a'))return
 if(e.target.closest('.picker,.topics')&&['Home','End'].includes(e.key))return
 const n=nearest()
 const dest=({ArrowDown:n+1,ArrowUp:n-1,PageDown:n+1,PageUp:n-1,Home:0,End:stops.length-1,' ':n+(e.shiftKey?-1:1)})[e.key]
 if(dest===undefined)return
 e.preventDefault()
 if(!frame||!e.repeat)go(dest)
})
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(!enabled||!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
 const i=['#home','#selected','#thinking','#profile'].indexOf(a.hash)
 if(i<0)return
 e.preventDefault();go(i)
})
addEventListener('scroll',refresh,{passive:true})
addEventListener('resize',measure)
addEventListener('touchstart',cancel,{passive:true})
addEventListener('pointerdown',()=>{if(frame)cancel()},{passive:true})
addEventListener('popstate',cancel)
addEventListener('load',measure)
new ResizeObserver(measure).observe(document.querySelector('main'))
new MutationObserver(measure).observe(document.querySelector('.freeze'),{attributes:true,attributeFilter:['aria-pressed']})
measure()
})()
