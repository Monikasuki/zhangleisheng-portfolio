(()=>{
const links=[...document.querySelectorAll('.toc a')],mq=matchMedia('(max-width:760px)')
const titles=links.map(a=>a.textContent)
const sections=links.map(a=>document.getElementById(a.hash.slice(1)))
function resize(){
 links.forEach((a,i)=>a.textContent=mq.matches?titles[i].replace(/^\d+\s+/,'').replace('设计思路','思路').replace('组件与绑骨','绑骨').replace('风险与收益','风险收益'):titles[i])
}
function update(){
 let index=0
 sections.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<=100)index=i})
 links.forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
mq.addEventListener('change',resize);resize();update()
addEventListener('scroll',update,{passive:true})
})()
