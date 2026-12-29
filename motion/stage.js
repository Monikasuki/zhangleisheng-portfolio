(()=>{
'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const landing=$('.arrival'), zone=$('#selected'), night=$('.night'), still=$('#still'), water=$('#surface')
const c=water.getContext('2d'), fighter=$('.fighter'), blade=$('#blade'), pen=blade.getContext('2d')
const panels=all('.product'), keys=all('.picker button'), pause=$('.freeze'), film=$('#film')
const mq=matchMedia('(prefers-reduced-motion:reduce)')
let paused=mq.matches,active=0,clock=0,attack=null,drawn=null,last=0,raf=0,started=false
let inHero=true,inGallery=false,animations=[],ripples=[],scene=null
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x))
const safe=()=>!paused&&!document.hidden&&!film.open
// Local animation coordinates are relative to the 1920 x 1080 still.
const lids=new Image()
function loadEyes(){
 if(still.naturalWidth===1920&&!lids.src&&!mq.matches){
  lids.fetchPriority='low';lids.src='assets/lite/eyelids.webp'
 }
}
still.addEventListener('load',loadEyes);loadEyes()
function layer(w,h){
 const node=document.createElement('canvas')
 node.width=w;node.height=h
 return node.getContext('2d')
}
function softEllipse(ctx,x,y,rx,ry,angle,inner){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(rx,ry)
 const grad=ctx.createRadialGradient(0,0,inner,0,0,1)
 grad.addColorStop(0,'black');grad.addColorStop(1,'transparent')
 ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
const eyes=layer(160,72),mask=layer(160,72)
softEllipse(mask,42,43,27,17,-.1,.73)
softEllipse(mask,120,33,28,17,-.12,.72)
// Hair coordinates are in the still's original pixel space. Roots are pinned.
const locks=[
 [1150,165,26,69,.27,5.2,.15],[1174,201,13,38,-.55,3.7,.61],
 [1352,192,20,45,.22,5.6,.78],[1318,213,12,37,.34,4.8,1.15],
 [1231,137,24,49,-.32,2.65,1.68],[1179,140,12,44,.15,2.8,1.32],
 [1278,127,13,40,-.42,2.15,2.04]
].map(([x,y,rx,ry,angle,amp,lag])=>{
 const part=layer(112,160),alpha=layer(112,160)
 softEllipse(alpha,56,80,rx,ry,angle,.53)
 return {part,alpha,x,y,amp,lag,ry}
})
// Tapered locks use independent root, midpoint and tip angles.
// Only the foreground strand moves. Nothing samples the wall behind the hair.
const fringe=[
 [1157,113,1142,145,1111,188,1090,156,-1,16,0],
 [1151,138,1136,171,1112,195,1126,223,-1,18,.43],
 [1150,158,1125,190,1147,237,1168,233,-1,13,.87],
 [1344,99,1360,127,1398,152,1395,175,1,18,.72],
 [1350,125,1374,158,1380,196,1400,177,1,19,1.06],
 [1353,158,1372,188,1351,222,1339,229,1,16,1.35],
 [1321,187,1328,205,1317,238,1302,246,1,10,1.77]
]
// Small strokes inside the head can trigger consecutive, non-overlapping breezes.
let prevStroke=null,windStart=-Infinity,direction=1,pendingWind=null
function resetWind(){prevStroke=null;windStart=-Infinity;pendingWind=null}
function startBreeze(dir){direction=dir;windStart=clock;pendingWind=null}
function stroke(e,box){
 if(!scene||!inHero||e.pointerType!=='mouse')return
 const pt={x:(e.clientX-box.left-scene.x)*1920/scene.w,y:(e.clientY-box.top-scene.y)*1080/scene.h}
 const a=prevStroke
 if(!a){prevStroke=pt;return}
 const dx=pt.x-a.x,dy=pt.y-a.y
 if(Math.hypot(dx,dy)*scene.w/1920<2)return
 prevStroke=pt
 const k=clamp(((1252-a.x)*dx+(152-a.y)*dy*1.783)/(dx*dx+dy*dy*1.783))
 if(Math.hypot((a.x+k*dx-1252)/191,(a.y+k*dy-152)/143)>1){pendingWind=null;return}
 const dir=Math.abs(dx)>Math.abs(dy)*.25?Math.sign(dx):(pt.x<1252?-1:1)
 const elapsed=clock-windStart
 if(elapsed>=670)startBreeze(dir)
 else if(elapsed>530)pendingWind={dir,time:clock}
}
landing.addEventListener('pointerleave',()=>{prevStroke=null;pendingWind=null})
window.addEventListener('blur',resetWind)
function pulse(ms){
 if(ms<=0||ms>=530)return 0
 const u=ms<190?ms/190:(530-ms)/340
 return u*u*(3-2*u)
}
// Rotate successive short segments around the preceding joint to maintain length.
function drawLocks(sway){
 for(const [x,y,bx,by,cx,cy,ex,ey,side,span,lag] of fringe){
  let px=x,py=y,X=x,Y=y
  const edge=[],back=[]
  for(let j=0;j<=18;j++){
   const u=j/18,v=1-u
   const sx=x*v**3+3*bx*v*v*u+3*cx*v*u*u+ex*u**3
   const sy=y*v**3+3*by*v*v*u+3*cy*v*u*u+ey*u**3
   const angle=-sway(lag,u)*(.025+.28*u)*span/17
   const dx=sx-px,dy=sy-py
   X+=dx*Math.cos(angle)-dy*Math.sin(angle)
   Y+=dx*Math.sin(angle)+dy*Math.cos(angle)
   px=sx;py=sy
   const width=3.2*v**1.35*(.55+.45*Math.sin(Math.PI*u))
   const len=Math.hypot(dx,dy)||1
   edge.push([X+dy/len*width,Y-dx/len*width])
   back.push([X-dy/len*width,Y+dx/len*width])
  }
  const g=c.createLinearGradient(x,y,X,Y)
  g.addColorStop(0,'transparent')
  g.addColorStop(.34,side<0?'#65544f':'#b29a85')
  g.addColorStop(.78,side<0?'#493d40':'#978375')
  g.addColorStop(1,'transparent')
  c.fillStyle=g;c.beginPath();c.moveTo(x,y)
  for(const [a,b] of edge.concat(back.reverse()))c.lineTo(a,b)
  c.fill()
  c.strokeStyle=side<0?'#bc9f8455':'#f7dfc665';c.lineWidth=.75
  c.beginPath();c.moveTo(x,y)
  for(const [a,b] of edge)c.lineTo(a,b)
  c.stroke()
 }
}
function paintIdle(t,x,y,w,h,line,height){
 if(pendingWind&&clock-windStart>=670){
  if(clock-pendingWind.time<180)startBreeze(pendingWind.dir)
  pendingWind=null
 }
 c.save();c.translate(x,y);c.scale(w/1920,h/1080)
 const phase=t*Math.PI/5600
 function sway(lag,u){
  const q=lag+.62*u
  const idle=.58*Math.sin(phase*3-q)+.19*Math.sin(phase*5-.75*q)
  const force=pulse(t-windStart-14*lag-106*u*u)
  return idle*(1-force)+direction*force
 }
 for(const {part,alpha,x:cx,y:cy,amp,lag,ry} of locks){
  part.globalCompositeOperation='source-over'
  part.clearRect(0,0,112,160)
  // Smoothly curved flow along each lock, with a stationary root.
  for(let j=0;j<160;j+=2){
   const u=clamp((j+1-80+ry)/(2*ry))
   const shift=amp*(cy<150?1.55:2.35)*u*u*(2-u)*sway(lag,u)
   part.drawImage(still,cx-56-shift,cy-80+j,112,2,0,j,112,2)
  }
  part.globalCompositeOperation='destination-in';part.drawImage(alpha.canvas,0,0)
  c.drawImage(part.canvas,cx-56,cy-80)
 }
 c.globalAlpha=.68
 drawLocks(sway)
 c.restore()
 if(!lids.naturalWidth)return
 const u=t%12500
 const blink=[[1240,965],[4140,905],[7560,990],[10360,935]].find(([start,d])=>u>=start&&u<start+d)
 if(!blink)return
 const f=(u-blink[0])/blink[1]
 // Soft close, brief rest and slightly slower reopening.
 const n=f<.39?f*15/.39:f<.49?15+(f-.39)*17/.1:32+(f-.49)*17/.51
 const frame=Math.floor(n)
 function drawFrame(k){eyes.drawImage(lids,(k%10)*160,Math.floor(k/10)*72,160,72,0,0,160,72)}
 eyes.globalCompositeOperation='copy';drawFrame(frame)
 eyes.globalCompositeOperation='source-over';eyes.globalAlpha=n-frame;drawFrame(Math.min(49,frame+1));eyes.globalAlpha=1
 eyes.globalCompositeOperation='destination-in';eyes.drawImage(mask.canvas,0,0)
 c.save();c.translate(x,y);c.scale(w/1920,h/1080)
 c.globalAlpha=Math.min(1,f/.12,(1-f)/.15)
 c.drawImage(eyes.canvas,1164,148)
 c.restore()
 // Only the reflected eyelids follow the water distortion.
 c.save();c.globalAlpha=.84*Math.min(1,f/.12,(1-f)/.15)
 for(let row=line;row<height;row+=3){
  const ref=(row-y)*1080/h
  if(ref<1002)continue
  const shift=offset(t,row,line,height)
  c.save();c.beginPath();c.rect(0,row,water.width,3);c.clip()
  c.translate(x+shift,y);c.scale(w/1920,h/1080);c.transform(1.04,-.19,0,-1,1165,1087)
  c.drawImage(eyes.canvas,0,0);c.restore()
 }
 c.restore()
}
function offset(t,row,line,height){
 const z=row-line, strength=clamp(z/110)*clamp((height-row)/18)
 return strength*(2.9*Math.sin(z*.108+t*.002)+1.65*Math.sin(z*.25-t*.0033)+1.2*Math.cos(z*.59+t*.002))
}
function layout(){
 resetWind()
 const width=night.clientWidth,height=night.clientHeight
 const ratio=Math.max(1,Math.min(devicePixelRatio||1,2.5,Math.sqrt(4200000/(width*height))))
 water.width=Math.round(width*ratio);water.height=Math.round(height*ratio)
 c.setTransform(water.width/width,0,0,water.height/height,0,0)
 c.imageSmoothingQuality='high'
 if(still.naturalWidth!==1920){scene=null;return}
 const scale=Math.max(width/still.naturalWidth,height/still.naturalHeight)
 const w=still.naturalWidth*scale,h=still.naturalHeight*scale
 const [px,py]=getComputedStyle(still).objectPosition.split(' ').map(v=>parseFloat(v)/100)
 const x=(width-w)*px,y=(height-h)*py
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
   const shift=offset(t,row,line,height)
   c.drawImage(still,0,(row-y)/h*still.naturalHeight,still.naturalWidth,3/h*still.naturalHeight,x+shift,row,w,3)
 }
 paintIdle(t,x,y,w,h,line,height)
 c.save();c.globalCompositeOperation='lighter'
 for(const [u,v,r] of stars){
  const sx=u*width+Math.sin(v*130+t*.0004)*11,sy=((v+1-t*.000021*r%1)%1)*height
  if(Math.abs((sx-x)*1920/w-1250)<180&&(sy-y)*1080/h<640)continue
  c.fillStyle='rgba(155,225,255,'+(.43+.35*Math.sin(t*.001+v*83))+')'
  c.beginPath();c.arc(sx,sy,r,0,7);c.fill()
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
 stroke(e,b)
 if(scene&&e.clientY-b.top>scene.line&&clock-(ripples.at(-1)?.start??-500)>400)
  ripples=[...ripples.slice(-1),{x:e.clientX-b.left,y:e.clientY-b.top,start:clock}]
})
const atlas=new Map()
function sprite(key){
 if(!atlas.has(key)){
   const im=new Image();im.src='assets/lite/'+key+'.webp'
   atlas.set(key,im)
 }
 return atlas.get(key)
}
function preload(names){
 return Promise.all([...new Set(names.flatMap(n=>motions[n].f.map(f=>f[1])))].map(k=>sprite(k).decode()))
}
const portrait=$('.fallback')
let swingReady=false,wanted=false
let loadingSwing=false
const strikeButton=$('.strike'),strikeLabel=strikeButton.innerHTML
function strike(){
 if(!swingReady){
  wanted=true
  if(loadingSwing)return
  loadingSwing=true
  strikeButton.textContent='加载动作…'
  preload(['First','RestFirst']).then(()=>{
   swingReady=true;strikeButton.innerHTML=strikeLabel
   if(wanted&&active===0&&inGallery)strike()
  }).catch(()=>{
   strikeButton.textContent='观看实机 ↗'
   strikeButton.onclick=()=>$('.p0 .previewFilm').click()
   fighter.onclick=strikeButton.onclick
  })
  return
 }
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
 pen.drawImage(sprite(id),x/2,y/2,w/2,h/2,Math.round(ax+dx-w/2),Math.round(ground-dy-h/2),w,h)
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
const rail=$('.picker')
function pointAt(){
 const key=keys[active]
 if(rail.scrollWidth>rail.clientWidth+1)
  rail.scrollTo({left:key.offsetLeft-(rail.clientWidth-key.offsetWidth)/2,behavior:safe()?'smooth':'instant'})
}
new ResizeObserver(pointAt).observe(rail)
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
function show(n,first=false,save=true,direction=0){
 if(!first&&active===n)return
 const old=active,dir=direction||(n>=old?1:-1)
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
zone.addEventListener('touchstart',e=>{startTouch=e.touches.length===1?e.touches[0]:null},{passive:true})
zone.addEventListener('touchcancel',()=>{startTouch=null},{passive:true})
zone.addEventListener('touchend',e=>{
 if(!startTouch||e.touches.length||e.target.closest('.picker, .routes, .listLink'))return
 const x=e.changedTouches[0].clientX-startTouch.clientX,y=e.changedTouches[0].clientY-startTouch.clientY
 if(Math.abs(x)>Math.min(64,innerWidth*.14)&&Math.abs(x)>1.65*Math.abs(y))show((active+(x<0?1:4))%5,false,true,x<0?1:-1)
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
  if(entry.target===landing){inHero=entry.isIntersecting;if(!inHero)resetWind()}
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
 if(value){resetWind();stopFx();c.clearRect(0,0,water.width,water.height);night.style.transform='none'}
 run()
}
pause.onclick=()=>setFreeze(!paused);mq.addEventListener('change',()=>setFreeze(mq.matches));setFreeze(paused)
document.addEventListener('visibilitychange',run)
film.addEventListener('close',run)

if(location.hash==='#selected'&&keys[history.state?.work])active=history.state.work
window.addEventListener('pageshow',()=>{if(location.hash==='#selected'&&keys[history.state?.work])show(history.state.work,true,false)})

show(active,true,false)
})()



