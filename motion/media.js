;(()=>{
 // Keep the inline preview until its replacement has actually decoded.
 const pending=new WeakSet()
 const imgs=[...document.querySelectorAll('img[data-full]')]
 const upgrade=async img=>{
  if(pending.has(img)||img.dataset.ready)return
  pending.add(img)
  const hi=new Image()
  hi.fetchPriority=img.id==='still'?'high':'auto'
  const url=img.dataset.full
  try{
   hi.src=url
   await hi.decode()
   img.src=url
   img.dataset.ready='1'
  }catch{
   const retries=Number(img.dataset.attempts||0)
   if(retries<2){
    img.dataset.attempts=String(retries+1)
    setTimeout(()=>{if(img.getClientRects().length)upgrade(img)},1800*(retries+1))
   }
  }finally{pending.delete(img)}
 }
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){
    const item=e.target
    if(item.closest('.departing'))continue
    upgrade(item)
    if(item.classList.contains('soul'))upgrade(item.parentNode.querySelector('.response'))
   }
  },{rootMargin:'80px 0px'})
  const gallery=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting&&!e.target.closest('.departing'))upgrade(e.target)
  },{threshold:.01})
  for(const img of imgs){
   if(img.id==='still')upgrade(img)
   else if(img.closest('.product'))gallery.observe(img)
   else observer.observe(img)
  }
 }else imgs.forEach(upgrade)
 addEventListener('online',()=>imgs.forEach(img=>{if(img.getClientRects().length)upgrade(img)}))
})()
