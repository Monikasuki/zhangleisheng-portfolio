(()=>{
 const root=document.documentElement
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const mobile=matchMedia('(max-width:760px)')
 if(location.hash)root.classList.add('arriveAtTarget')
 const calm=()=>reduced.matches||document.body?.classList.contains('frozen')
 const base=document.currentScript.src
 const ink=new Image()
 function prepare(){
   ink.src=new URL(mobile.matches?'rows20.webp':'rows16.webp',base)
   ink.decode?.().catch(()=>{})
 }
 prepare()
 mobile.addEventListener('change',prepare)
 const ease='cubic-bezier(.19,.78,.23,1)'
 // The same midpoint is used on both sides of a native navigation.
 const key='folio-panels'
 const phases=[3,7,1,5,2,8,4,0,6,3,8,2,5,1,7,4,0,5,2,7]
 const heights=[7,4,8,5,7,6,4,9,6,5,8,4,7,6,5,9,5,7,4,8]
 const half=130
 let cue,timer,guard,commit
 function clear(){
   clearTimeout(timer);clearTimeout(guard);commit=null
   if(cue){cue.remove();cue=null;document.dispatchEvent(new Event("folio-rest"))}
 }
 function sweep(mode,elapsed=0){
   clear()
   const node=document.createElement('div')
   if(mode==='in'&&elapsed>0&&!location.hash)node.dataset.landing='true'
   node.className='routeSweep';node.setAttribute('aria-hidden','true')
   const count=mobile.matches?20:16
   const total=heights.slice(0,count).reduce((a,b)=>a+b,0)
   const panels=[]
   const height=innerHeight
   node.style.setProperty('--sheet','url('+JSON.stringify(ink.src)+')')
   node.style.setProperty('--sheet-h',height+'px')
   let sum=0
   for(let i=0;i<count;i++){
     const panel=document.createElement('i')
     const top=Math.round(sum*height/total)
     sum+=heights[i]
     const bottom=Math.round(sum*height/total)
     panel.style.cssText='top:'+top+'px;height:'+(bottom-top)+'px;--y:-'+top+'px'
     node.append(panel);panels.push(panel)
   }
   cue=node
   const host=document.body||root
   host.append(node)
   document.dispatchEvent(new Event("folio-cover"))
   const pos=x=>'translate3d('+(-x)+'vw,0,0)'
   const start=performance.now()
   const incoming=Math.max(110,half-Math.max(0,elapsed-half)*.5)
   panels.forEach((panel,i)=>{
     const phase=phases[i],mid=(4-phase)*4.2
     const cover=[
       {transform:pos(-130),offset:0},
       {transform:pos(-130),offset:.012+phase*.026},
       {transform:pos(mid),offset:1}
     ]
     const reveal=[
       {transform:pos(mid),offset:0},
       {transform:pos(130),offset:.78+phase*.026},
       {transform:pos(130),offset:1}
     ]
     const whole=mode==='both'
     const frames=whole?[...cover.map(f=>({...f,offset:f.offset/2})),...reveal.slice(1).map(f=>({...f,offset:(1+f.offset)/2}))]:mode==='in'?reveal:cover
     const duration=whole?half*2:mode==='in'?incoming:half
     const a=panel.animate(frames,{duration,fill:'both'})
     if(mode!=='in')a.startTime=start
     // The last frame of the outgoing page already showed the midpoint.
     // Skip the duplicated frames, keeping most of the reveal even on slower loads.
     else if(elapsed)a.currentTime=Math.min(16,Math.max(0,elapsed-half)*.5)
     if(i===0&&mode!=='out')a.onfinish=()=>{
       if(cue!==node)return
       commit?.()
       clear()
     }
   })
   guard=setTimeout(()=>{commit?.();clear()},mode==='out'?1500:650)
 }
 function arrive(back){
   let token
   try{token=JSON.parse(sessionStorage.getItem(key));sessionStorage.removeItem(key)}catch{}
   if(calm()||!Element.prototype.animate)return
   if(back)sweep('in')
   else if(token?.path===location.pathname&&Date.now()-token.time<1700)sweep('in',Date.now()-token.time)
 }
 arrive(performance.getEntriesByType('navigation')[0]?.type==='back_forward')
 addEventListener('pageshow',e=>{
   if(e.persisted)arrive(true)
   requestAnimationFrame(()=>root.classList.remove('arriveAtTarget'))
 })
 addEventListener('pagehide',clear)
 function init(){
   const header=document.querySelector('body>header'),nav=header.querySelector('#siteNav')
   const stroke=document.createElement('i')
   stroke.className='navStroke';stroke.setAttribute('aria-hidden','true');header.append(stroke)
   nav.classList.add('navMoving')
   let last='',slide

   function mark(link,animate){
     if(mobile.matches||!link){stroke.hidden=true;last='';return}
     const rect=link.getBoundingClientRect(),base=header.getBoundingClientRect()
     const to='translateX('+(rect.left-base.left)+'px) scaleX('+rect.width+')'
     if(to===last)return
     stroke.hidden=false
     const from=getComputedStyle(stroke).transform
     slide?.cancel()
     stroke.style.transform=to
     if(animate&&last&&!calm())slide=stroke.animate([{transform:from},{transform:to}],{duration:135,easing:ease})
     last=to
   }
   function current(){return nav.querySelector('[aria-current]')}
   mark(current(),false)
   new MutationObserver(()=>{mark(current(),true)}).observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-current']})
   new ResizeObserver(()=>mark(current(),false)).observe(header)
   document.fonts.ready.then(()=>mark(current(),false))

   reduced.addEventListener('change',()=>{slide?.cancel();if(reduced.matches&&commit){commit();clear()}})
   document.addEventListener('click',event=>{
     if(event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.shiftKey||event.metaKey||calm())return
     const a=event.target.closest('a[href]')
     if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self'))return
     const url=new URL(a.getAttribute('href'),location.href)
     if(new URL('.',url).href!==new URL('.',location.href).href)return
     if(!Element.prototype.animate)return
     const cross=url.pathname!==location.pathname||url.search!==location.search
     if(cross&&!url.pathname.endsWith('.html'))return
     const section=!cross&&document.body.classList.contains('front')&&/^#(home|selected|thinking|profile)$/.test(url.hash)&&document.getElementById(url.hash.slice(1))
     if(!cross&&!section)return
     if(!ink.naturalWidth)return
     event.preventDefault()
     if(cue)return
     if(cross){
       const time=Date.now()
       sweep('out')
       timer=setTimeout(()=>{
         try{sessionStorage.setItem(key,JSON.stringify({path:url.pathname,time}))}catch{}
         location.assign(url.href)
       },half-8)
     }else{
       const top=url.hash==='#home'?0:section.getBoundingClientRect().top+scrollY
       sweep('both')
       commit=()=>{
         commit=null
         history.replaceState(history.state,'',url.hash)
         window.scrollTo({top,behavior:'instant'})
       }
       timer=setTimeout(()=>commit?.(),half)
     }
   },true)
 }
 document.addEventListener('DOMContentLoaded',init,{once:true})
})()
