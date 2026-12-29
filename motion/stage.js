(()=>{
'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const landing=$('.arrival'), zone=$('#selected'), night=$('.night'), still=$('#still'), water=$('#surface')
const c=water.getContext('2d'), fighter=$('.fighter'), blade=$('#blade'), pen=blade.getContext('2d')
const panels=all('.product'), keys=all('.picker button'), pause=$('.freeze'), film=$('#film')
const mq=matchMedia('(prefers-reduced-motion:reduce)')
let paused=mq.matches,active=0,clock=0,attack=null,drawn=null,last=0,raf=0,started=false
let inHero=true,inGallery=false,animations=[],ripples=[],point=[0,0],scene=null
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x))
const safe=()=>!paused&&!document.hidden&&!film.open
function layout(){
 const width=water.width=Math.round(night.clientWidth), height=water.height=Math.round(night.clientHeight)
 if(!still.naturalWidth)return
 const scale=Math.max(width/still.naturalWidth,height/still.naturalHeight)
 const w=still.naturalWidth*scale,h=still.naturalHeight*scale
 const x=(width-w)*(innerWidth<=760?.65:.60),y=(height-h)*.3
 scene={width,height,x,y,w,h,line:Math.floor(y+.615*h)}
}
still.addEventListener('load',layout);window.addEventListener('resize',layout);layout()
const stars=Array.from({length:52},(_,i)=>[Math.sin(i*837.1)*.5+.5,(i*.618)%1,.55+(i%6)*.18])
function surface(t){
 if(!scene)return
 const {width,height,x,y,w,h,line}=scene
 c.clearRect(0,0,width,height)
 // Offset only the reflected light below the original waterline.
 for(let row=line;row<height;row+=3){
   const z=row-line, strength=clamp(z/110)*clamp((height-row)/18)
   const shift=strength*(2.9*Math.sin(z*.108+t*.002)+1.65*Math.sin(z*.25-t*.0033)+1.2*Math.cos(z*.59+t*.002))
   c.drawImage(still,0,(row-y)/h*still.naturalHeight,still.naturalWidth,3/h*still.naturalHeight,x+shift,row,w,3)
 }
 c.save();c.globalCompositeOperation='lighter'
 for(const [u,v,r] of stars){
  c.fillStyle='rgba(155,225,255,'+(.43+.35*Math.sin(t*.001+v*83))+')'
  c.beginPath();c.arc(u*width+Math.sin(v*130+t*.0004)*11,((v+1-t*.000021*r%1)%1)*height,r,0,7);c.fill()
 }
 ripples=ripples.filter(r=>t-r.start<1700)
 for(const r of ripples){
   const k=(t-r.start)/1700
   for(const d of [0,.07,.14]){
    if(k<=d)continue
    const rad=(1-(1-k+d)**2)*width*.14
    c.beginPath();c.ellipse(r.x,r.y,rad,rad*.14,0,0,Math.PI*2)
    c.strokeStyle='rgba(123,212,255,'+(.73*(1-k)**2)+')';c.lineWidth=1.5;c.stroke()
   }
 }
 c.restore()
}
landing.addEventListener('pointermove',e=>{
 if(!safe()||e.pointerType==='touch')return
 const b=night.getBoundingClientRect()
 point=[e.clientX/b.width-.5,e.clientY/b.height-.5]
 night.style.transform='translate('+(-point[0]*11)+'px,'+(-point[1]*8)+'px)'
 if(scene&&e.clientY-b.top>scene.line&&clock-(ripples.at(-1)?.start??-500)>400)
  ripples=[...ripples.slice(-1),{x:e.clientX-b.left,y:e.clientY-b.top,start:clock}]
})
const atlas=new Map()
function sprite(key){
 if(!atlas.has(key)){
   const im=new Image();im.src='motion/'+key+'.png'
   atlas.set(key,im)
 }
 return atlas.get(key)
}
function preload(names){
 return Promise.all([...new Set(names.flatMap(n=>motions[n].f.map(f=>f[1])))].map(k=>sprite(k).decode()))
}
const portrait=$('.fallback')
let swingReady=false,wanted=false
preload(['First','RestFirst']).then(()=>{swingReady=true;if(wanted&&active===0)strike()}).catch(()=>{$('.strike').textContent='观看实机 ↗';$('.strike').onclick=()=>$('.p0 .previewFilm').click();fighter.onclick=$('.strike').onclick})
function strike(){
 if(!swingReady){wanted=true;return}
 if(attack!==null)return
 wanted=false;attack=clock;drawn=null;run()
}
fighter.onclick=$('.strike').onclick=strike
function getFrame(action,t){
 const arr=motions[action].f
 let i=arr.length-1
 while(i>0&&arr[i][0]>t)i--
 return arr[i]
}
function drawKnight(t){
 let act='First',phase=0,progress=0
 if(attack!==null){
   const delta=t-attack
   if(delta<motions.First.len){act='First';phase=delta;progress=clamp(delta/motions.First.len)}
   else if(delta<motions.First.len+motions.RestFirst.len){
    act='RestFirst';phase=delta-motions.First.len;progress=1-clamp(phase/motions.RestFirst.len)
   }else{attack=null}
 }
 const useCanvas=attack!==null
 fighter.classList.toggle('swinging',useCanvas)
 if(!useCanvas)return
 const f=getFrame(act,phase)
 if(f===drawn)return
 drawn=f
 const [,id,x,y,w,h,dx,dy,root]=f
 const ground=626,base=505
 const anchor=(frame,p)=>base+(frame[8]-motions[act].f[0][8])+(act==='RestFirst'?motions.First.f.at(-1)[8]-motions.First.f[0][8]:0)-p*70
 const ax=anchor(f,progress)
 const focus=act==='First'?Math.sin(clamp(phase/560)*Math.PI/2)**2:Math.cos(clamp(phase/640)*Math.PI/2)**2
 blade.style.height=(146-focus*37)+'%'
 blade.style.bottom=(-3.18+focus*.81)+'%'
 pen.clearRect(0,0,blade.width,blade.height)
 pen.save()
 if(act==='First'&&phase>350&&phase<920){
   const edges=motions.First.f.filter(g=>g[0]<=phase&&g[0]>=phase-100)
   for(let j=1;j<edges.length;j++){
    const a=edges[j-1],b=edges[j]
    pen.beginPath()
    for(const [g,tip] of [[a,1],[b,1],[b,0],[a,0]]){
      const u=anchor(g,g[0]/motions.First.len)
      pen.lineTo(u+g[tip?11:9],ground-g[tip?12:10])
    }
    pen.closePath()
    const grad=pen.createLinearGradient(anchor(b,b[0]/motions.First.len)+b[9],ground-b[10],anchor(b,b[0]/motions.First.len)+b[11],ground-b[12])
    grad.addColorStop(0,'rgba(32,151,241,0)')
    grad.addColorStop(.85,'rgba(63,185,255,'+(j/edges.length*.4)+')')
    grad.addColorStop(1,'rgba(129,235,255,'+(j/edges.length*.8)+')')
    pen.fillStyle=grad;pen.fill()
    pen.beginPath();pen.moveTo(anchor(a,a[0]/motions.First.len)+a[11],ground-a[12])
    pen.lineTo(anchor(b,b[0]/motions.First.len)+b[11],ground-b[12])
    pen.strokeStyle='rgba(243,254,255,'+(j/edges.length)+')';pen.lineWidth=3;pen.stroke()
   }
 }
 pen.drawImage(sprite(id),x,y,w,h,Math.round(ax+dx-w/2),Math.round(ground-dy-h/2),w,h)
 pen.restore();fighter.classList.add('ready')
}
function run(){
 if(!raf&&!document.hidden&&!film.open&&((inHero&&!paused)||(inGallery&&!active&&attack!==null)))raf=requestAnimationFrame(tick)
}
let lastWater=-100
function tick(now){
 raf=0
 const dt=last?Math.min(now-last,66):16;last=now
 if(!document.hidden&&!film.open){
  clock+=dt
  if(inHero&&!paused&&clock-lastWater>=31){surface(clock);lastWater=clock}
  if(inGallery&&!active&&(!paused||attack!==null))drawKnight(clock)
 }
 run()
}
const rail=$('.picker'),cursor=document.createElement('div')
cursor.className='cursorFrame';cursor.setAttribute('aria-hidden','true');rail.append(cursor)
function pointAt(){
 const key=keys[active],size=key.querySelector('img').offsetWidth
 cursor.style.width=cursor.style.height=(size+4)+'px'
 cursor.style.transform='translate3d('+(key.offsetLeft-2)+'px,'+(key.offsetTop-2)+'px,0)'
 cursor.style.borderColor=key.style.getPropertyValue('--tint')
}
new ResizeObserver(pointAt).observe(rail)
window.addEventListener('resize',pointAt)
function stopFx(){
 for(const panel of panels)if(panel.classList.contains('departing')){
   panel.hidden=true;panel.inert=false;panel.classList.remove('departing')
 }
 animations.forEach(a=>{a.onfinish=null;a.cancel()});animations=[]
}
const recall=$('.recall'),quote=$('.quote'),face=$('.guideArt')
function speak(open){
 recall.setAttribute('aria-expanded',String(open))
 recall.textContent=open?'收起　×':'对话　↗'
 face.classList.toggle('echo',open)
 quote.textContent=open?'……那你是谁？':''
 if(open&&safe())quote.animate([{opacity:.1,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0 0 0)'}],{duration:740,easing:'steps(8,end)'})
}
recall.onclick=()=>speak(!quote.textContent)
function show(n,first=false,save=true){
 if(!first&&active===n)return
 const old=active,dir=n>=old?1:-1
 if(old!==n){speak(false);fighter.classList.remove('swinging')}
 stopFx()
 active=n;attack=null;wanted=false;drawn=null
 const panel=panels[n]
 panels.forEach((p,i)=>{p.hidden=i!==n;keys[i].setAttribute('aria-pressed',String(i===n))})
 pointAt();if(save)history.replaceState({work:n},'', '#selected')
 if(!n){drawKnight(clock);fighter.classList.remove('swinging')}
 if(inGallery&&safe()&&!mq.matches)animations=enterShowcase(panel,keys,first,dir,panels[old])
 run()
}
keys.forEach((k,i)=>{
 k.onclick=()=>show(i)
 k.onkeydown=e=>{
  const n=({ArrowLeft:(i+4)%5,ArrowRight:(i+1)%5,Home:0,End:4})[e.key]
  if(n!==undefined){e.preventDefault();keys[n].focus({preventScroll:true});show(n)}
 }
})
let startTouch
zone.addEventListener('touchstart',e=>{startTouch=e.touches[0]},{passive:true})
zone.addEventListener('touchend',e=>{
 if(!startTouch)return
 const x=e.changedTouches[0].clientX-startTouch.clientX,y=e.changedTouches[0].clientY-startTouch.clientY
 if(Math.abs(x)>60&&Math.abs(x)>2*Math.abs(y))show((active+(x<0?1:4))%5)
 startTouch=null
},{passive:true})
zone.addEventListener('pointermove',e=>{
 if(!safe()||e.pointerType!=='mouse')return
 const rx=e.clientX/innerWidth-.4,ry=e.clientY/innerHeight-.47
 zone.style.setProperty('--rx',rx*14+'px')
 zone.style.setProperty('--ry',ry*9+'px')
 const image=panels[active].querySelector('.vista')
 image.style.transform='scale(1.038) translate('+((.5-e.clientX/innerWidth)*3)+'%,'+((.5-e.clientY/innerHeight)*2)+'%)'
})
const watcher=new IntersectionObserver(list=>{
 for(const entry of list){
  if(entry.target===landing){inHero=entry.isIntersecting}
  else{
   inGallery=entry.isIntersecting
   if(!inGallery){stopFx();started=false;attack=null;wanted=false;fighter.classList.remove('swinging')}
   if(inGallery&&!started&&entry.intersectionRatio>.13){
    started=true;show(active,true,false)
   }
  }
 }
 run()
},{threshold:[0,.14,.6]})
watcher.observe(landing);watcher.observe(zone)
function setFreeze(value){
 paused=value;document.body.classList.toggle('frozen',value)
 pause.setAttribute('aria-pressed',String(value))
 pause.title=value?'恢复动效':'暂停动效';pause.setAttribute('aria-label',pause.title)
 if(value){stopFx();c.clearRect(0,0,water.width,water.height);night.style.transform='none'}
 run()
}
pause.onclick=()=>setFreeze(!paused);mq.addEventListener('change',()=>setFreeze(mq.matches));setFreeze(paused)
document.addEventListener('visibilitychange',run)
film.addEventListener('close',run)
if(location.hash==='#selected'&&keys[history.state?.work])active=history.state.work
window.addEventListener('pageshow',()=>{if(location.hash==='#selected'&&keys[history.state?.work])show(history.state.work,true,false)})

show(active,true,false)
})()



