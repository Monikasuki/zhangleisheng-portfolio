(()=>{
 const q=s=>document.querySelector(s), calm=matchMedia('(prefers-reduced-motion:reduce)')
 const nav=q('.jnav,.toc')
 if(nav){
 const bar=document.createElement('i');bar.className='sliderLine';bar.ariaHidden='true';nav.append(bar)
 const sync=()=>{
 const a=nav.querySelector('a[aria-current]');if(!a)return
 const rect=a.getBoundingClientRect()
 nav.style.setProperty('--activeInk',document.getElementById(a.hash.slice(1))?.style.getPropertyValue('--tone')||'var(--key,var(--zls))')
 bar.style.transform='translateX('+(rect.left-nav.getBoundingClientRect().left)+'px) scaleX('+rect.width+')'
 nav.classList.add('trackOn')
 }
 new MutationObserver(sync).observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-current']})
 new ResizeObserver(sync).observe(nav);document.fonts.ready.then(sync);sync()
 }
 const tones=[...document.querySelectorAll('.product')].map(el=>el.style.getPropertyValue('--tint'))
 for(const [sel,id] of [['.picker','#selected'],['.topics','#thinking']]){
 const rail=q(sel);if(!rail)continue
 function sync(){
 const i=[...rail.querySelectorAll('button')].findIndex(b=>b.getAttribute('aria-pressed')==='true')
 if(i<0)return
 q(id).style.setProperty('--focusTone',tones[i])
 if(id==='#thinking')q('#thinking .more').href='research.html#note'+i
 }
 new MutationObserver(sync).observe(rail,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});sync()
 }
 if(!calm.matches&&'IntersectionObserver' in window){
 const io=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 io.unobserve(target)
 if(calm.matches||target.getBoundingClientRect().top<50)return
 target.animate([{opacity:.45,transform:'translateY(13px)'},{opacity:1,transform:'none'}],{duration:390,easing:'cubic-bezier(.2,.76,.24,1)'})
 }),{rootMargin:'0px 0px 5% 0px'})
 document.querySelectorAll('.project,.entry,.bioSection,.essay,.brief,.stoneRow,.stoneReview').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight)io.observe(el)})
 }
})()
