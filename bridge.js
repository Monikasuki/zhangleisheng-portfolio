(() => {
'use strict'
const hero=document.querySelector('.lake'), art=hero.querySelector('.lakeArt')
const canvas=art.querySelector('canvas'), ctx=canvas.getContext('2d',{alpha:false})
const toggle=hero.querySelector('.waveSwitch'), freeze=document.querySelector('.freeze')
const image=new Image(), W=1672,H=941, horizon=512
const {sin,cos,PI,abs,min,max}=Math
const clamp=n=>min(1,max(0,n))
let t=0,last=0,id=0,visible=true,ready=false,paused=false,offset=0
let events=[],lastInput=-1,lastX=-1,lastY=-1
// The same three noise fields baked offline. Preserve the original random stream for stars.
let seed=397082741
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const banks=[1,2,3].map(n=>{
 const bank=new Image()
 bank.src="motion/mist"+n+".png"
 return bank
})
function drift(y,w,h,speed,phase,opacity){
 const spacing=w*.81, period=spacing*banks.length
 const pos=period-(t*speed+phase)%period
 for(let i=-banks.length-1;i<4;i++){
  const x=pos+i*spacing
  if(x+w<420||x>W)continue
  const index=(i+6)%3
  if(!banks[index].naturalWidth)continue
  ctx.globalAlpha=opacity
  ctx.drawImage(banks[index],x,y+sin(x*.012+index)*h*.1,w,h*(1+.09*cos(t*.37+index)))
 }
 ctx.globalAlpha=1
}
// The small figure is part of the painting. Wind falls off at her waist and feet.
function windOnBridge(){
 const gust=.86+.22*sin(t*1.4)+.1*cos(t*2.6)
 for(let x=1144;x<1201;x++){
  const d=clamp((1200-x)/43)
  const a=gust*d*clamp((x-1144)/14)
  const dy=a*(8.7*sin(t*4.7-d*5.6)+2.4*cos(t*7.3-d*8))
  // Move the painted ribbons, tapering displacement above the blade.
  ctx.drawImage(image,x,340,1,15,x,340,1,15+dy)
  ctx.drawImage(image,x,355,1,9,x,355+dy,1,9)
  ctx.drawImage(image,x,364,1,18,x,364+dy,1,18-dy)
 }
 const breath=sin(t*2.35)*1.15
 for(let y=328;y<385;y++){
  const sway=clamp((382-y)/33)*clamp((y-328)/6)
  const dx=sway*(.92*sin(t*2.35-.25)+.48*sin(t*4.7))
  const lift=breath*sway
  ctx.drawImage(image,1200,y,20,1,1200+dx,y+lift,20,1.09)
 }
 // Wind drives the lower pleats independently of the upper body.
 for(let y=360;y<379;y++){
  const bend=sin((y-360)/19*PI)*sin(t*4.7-y*.21)*2.3
  ctx.drawImage(image,1186,y,27,1,1186+bend,y,27,1)
 }
}
function passingMist(){
 // Stronger contrast in the shaded valleys. Keep the ridge around the figure legible.
 drift(161,720,90,25,20,.58)
 drift(236,586,84,40,288,.58)
 drift(313,540,52,45,110,.32)
 drift(426,504,78,49,390,.39)
 drift(475,350,41,58,142,.28)
}
const stars=Array.from({length:75},()=>({x:625+rand()*1034,y:518+rand()*130,p:rand()*20,s:1+rand()*4}))
function ripple(x,y,age,life,radius,strength){
 const f=age/life
 if(f<0||f>=1)return
 const r=radius*(1-(1-f)**1.65),power=sin(PI*Math.pow(f,.72))*strength
 ctx.save();ctx.translate(x,y);ctx.scale(1,.126)
 for(let j=0;j<4;j++){
  let rr=r*(1-j*.16)-j*4
  if(rr<6)break
  const wave=ctx.createRadialGradient(0,0,max(0,rr-14),0,0,rr+14)
  wave.addColorStop(0,'rgba(85,130,173,0)')
  wave.addColorStop(.29,'rgba(90,142,191,.29)')
  wave.addColorStop(.55,'rgba(255,255,255,.79)')
  wave.addColorStop(.82,'rgba(255,255,255,.29)')
  wave.addColorStop(1,'rgba(213,230,255,0)')
  ctx.globalAlpha=power*(1-j*.14);ctx.fillStyle=wave;ctx.fillRect(-rr-15,-rr-15,2*rr+30,2*rr+30)
 }
 ctx.restore()
}
function draw(){
 const scroll=clamp(-hero.getBoundingClientRect().top/hero.offsetHeight)
 offset=paused?0:scroll*43
 // Pin the reflected waterline to the bridge and let distant ridges lag behind.
 const bridgeY=Math.round(offset*.46)
 ctx.drawImage(image,0,0)
 if(offset>0){
  for(let y=0;y<400;y+=4){
   const z=(offset-bridgeY)*clamp((286-y)/90)
   ctx.drawImage(image,0,max(0,y-z),W,4,0,y+bridgeY,W,4)
  }
 }
 ctx.save();ctx.translate(0,bridgeY)
 if(bridgeY)ctx.drawImage(image,0,340,W,365,0,340,W,365)
 windOnBridge()
 passingMist()
 // Animate reflections in depth bands. Displacement is zero at the shore.
 for(let y=horizon;y<713;y+=2){
  const d=y-horizon,amp=clamp(d/54)*clamp((201-d)/52)
  const dx=amp*(sin(d*.54-t*3.25)*3+sin(d*.184+t*2.65)*5.8+cos(d*1.56+t*3)*1.8)
  const dy=amp*(sin(d*.26+t*2.5)*2.7+cos(d*.73-t*3.8)*1.5)
  ctx.drawImage(image,415,y+dy,1257,2,415+dx,y,1257,2)
 }
 ctx.fillStyle='white'
 for(const glint of stars){
  const a=max(0,sin(t*2.3+glint.p))**6
  ctx.globalAlpha=a*.76
  ctx.beginPath();ctx.ellipse(glint.x+sin(t+glint.p)*5,glint.y,glint.s*a+.1,.93,0,0,PI*2);ctx.fill()
 }
 ctx.globalAlpha=1
 const compact=innerWidth<=1000 && innerHeight>innerWidth
 ripple(compact?1040:890,630,(t+1.24)%3.35,3.35,compact?220:248,.97)
 ripple(1310,563,(t+3.94)%5.1,5.1,132,.67)
 ripple(772,556,(t+2.3)%6.2,6.2,110,.56)
 events=events.filter(e=>t-e.start<2.1)
 events.forEach(e=>ripple(e.x,e.y,t-e.start,2.1,185,1))
 ctx.restore()
 art.classList.add('ready')
}
// Let the compositor use the last bridge frame while panels cover the page.
let covered=!!document.querySelector(".routeSweep")
document.addEventListener("folio-cover",()=>{covered=true})
document.addEventListener("folio-rest",()=>{covered=false;last=0;schedule()})
function schedule(){
 if(!id&&visible&&ready&&!document.hidden&&!paused)id=requestAnimationFrame(frame)
}
function frame(ms){
 id=0
 if(!visible||paused||document.hidden||covered)return
 if(!last||ms-last>=30){
  t+=last?min(.08,(ms-last)/1000):0;last=ms;draw()
 }
 schedule()
}
function sync(){
 paused=freeze.getAttribute('aria-pressed')==='true'
 toggle.setAttribute('aria-pressed',String(paused))
 toggle.title=paused?'恢复动效':'暂停动效';toggle.setAttribute('aria-label',toggle.title)
 last=0;schedule()
}
toggle.onclick=()=>freeze.click()
new MutationObserver(sync).observe(freeze,{attributes:true,attributeFilter:['aria-pressed']})
sync()
function input(e){
 if(paused||!ready||e.target.closest('button,a'))return
 const box=canvas.getBoundingClientRect()
 const x=(e.clientX-box.left)*W/box.width,y=(e.clientY-box.top)*H/box.height-offset*.46
 if(x<510||x>W||y<514||y>696)return
 if(e.type==='pointermove'&&(t-lastInput<.17||abs(lastX-x)+abs(lastY-y)<24))return
 events.push({x,y,start:t});if(events.length>7)events.shift()
 lastInput=t;lastX=x;lastY=y
}
hero.addEventListener('pointerdown',input,{passive:true})
hero.addEventListener('pointermove',input,{passive:true})
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;schedule()}).observe(hero)
document.addEventListener('visibilitychange',()=>{last=0;schedule()})
image.onload=()=>{
 canvas.width=W;canvas.height=H
 ready=true;draw();schedule()
}
// Keep the bridge and figure at the native aspect ratio on all viewports.
function align(){
 const landscape=innerWidth>1000||(innerWidth>600&&innerWidth>innerHeight)
 if(!landscape){art.style.cssText='';return}
 const box=art.offsetParent
 // Anchor the character on the bridge, leaving space for the guide and links.
 const grid=hero.querySelector('.introGrid')
 const edge=box.getBoundingClientRect()
 const bottom=grid.getBoundingClientRect().bottom-edge.top
 const header=document.querySelector('body>header').offsetHeight
 const width=Math.min(edge.width*1.28,innerHeight*2.75)
 const height=width*H/W
 const left=Math.max(edge.width-width,edge.width*.65-width*1205/W)
 const top=header+(bottom-header)*.365-height*360/H
 art.style.width=width+'px'
 art.style.height=height+'px'
 art.style.left=left+'px'
 art.style.top=top+'px'
 art.style.setProperty('--fade-start',(edge.width*.29-left)+'px')
 art.style.setProperty('--fade-end',(edge.width*.55-left)+'px')
 art.style.setProperty('--shore',(bottom-top)+'px')
}
const sizing=new ResizeObserver(align)
sizing.observe(hero)
sizing.observe(hero.querySelector('.introGrid'))
addEventListener('resize',align)
align()
image.src='assets/bridgeDistance.png'
})()
