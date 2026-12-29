(()=>{
 const links=[...document.querySelectorAll('.jnav a')]
 const sections=links.map(a=>document.getElementById(a.hash.slice(1)))
 let current=-1
 function update(){
 let i=0
 sections.forEach((el,j)=>{if(el.getBoundingClientRect().top<=92)i=j})
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)i=links.length-1
 if(i===current)return
 current=i
 links.forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 }
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update()
 document.querySelectorAll('.variants').forEach(group=>{
 const buttons=[...group.querySelectorAll('button')]
 buttons.forEach(b=>b.onclick=()=>buttons.forEach(x=>{
 x.setAttribute('aria-pressed',x===b)
 document.getElementById(x.getAttribute('aria-controls')).hidden=x!==b
 }))
 })
})()
