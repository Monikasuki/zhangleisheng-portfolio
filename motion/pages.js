(()=>{
const bar=document.querySelector('body>header'), anchors=[...bar.querySelectorAll('nav a')]
const screens=[...document.querySelectorAll('main>section')]
const calm=()=>document.body.classList.contains('frozen')
const topics=[...document.querySelectorAll('.topics button')], notes=[...document.querySelectorAll('.idea')]
const ease='cubic-bezier(.19,.77,.23,1)'
let pending=[],index=-1
function appear(nodes){
 pending.forEach(a=>a.cancel())
 pending=[]
 if(calm())return
 nodes.forEach((el,i)=>{
  if(el)pending.push(el.animate([{opacity:0,transform:'translateY(34px)'},{opacity:1,transform:'none'}],{duration:480,delay:i*65,easing:ease,fill:'backwards'}))
 })
}
function pick(i){
 if(!notes[i].hidden)return
 topics.forEach((key,k)=>{key.setAttribute('aria-pressed',k===i);notes[k].hidden=k!==i})
 appear([...notes[i].children])
}
topics.forEach((el,i)=>{
 el.onclick=()=>pick(i)
 el.onkeydown=e=>{
  const n=({ArrowLeft:(i+4)%5,ArrowRight:(i+1)%5,Home:0,End:4})[e.key]
  if(n!==undefined){e.preventDefault();topics[n].focus({preventScroll:true});pick(n)}
 }
})
function update(){
 const passed=scrollY>5
 bar.classList.toggle('pinned',passed)
 if(!passed&&bar.querySelector('nav.open'))menuOpen(false)
 let i=0
 screens.forEach((s,k)=>{if(s.getBoundingClientRect().top<innerHeight*.68)i=k})
 if(i===index)return
 index=i
 anchors.forEach((a,j)=>j===i?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 if(i===2)appear([...screens[i].querySelectorAll('.chapterTop,.idea:not([hidden])>*,.more')])
 else if(i===3)appear([...screens[i].querySelectorAll('.chapterTop,.centre>.vision,.bio>div:first-child,.bioText>*')])
}
addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update()
const freeze=document.querySelector('.freeze')
new MutationObserver(()=>{if(calm())appear([])}).observe(freeze,{attributes:true,attributeFilter:['aria-pressed']})
})()