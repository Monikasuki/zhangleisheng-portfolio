
(()=>{
 const menu=document.querySelector('.navkey')
 const nav=document.getElementById('siteNav')
 if(menu&&nav){
   document.addEventListener('focusin',e=>{
     if(!nav.contains(e.target)&&!menu.contains(e.target)&&nav.classList.contains('open'))menuOpen(false)
   })
   menu.addEventListener('click',e=>{if(!e.detail&&nav.classList.contains('open'))nav.querySelector('a').focus({preventScroll:true})})
   matchMedia('(max-width:760px)').addEventListener('change',()=>menuOpen(false))
 }
})()

;(()=>{
 const rail=document.querySelector('.picker')
 if(!rail)return
 const update=()=>rail.classList.toggle('lastTab',rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2)
 rail.addEventListener('scroll',update,{passive:true})
 new ResizeObserver(update).observe(rail)
 update()
})()

