const menuKey=document.querySelector('.navkey'),navList=document.querySelector('#siteNav')
function menuOpen(on){navList.classList.toggle('open',on);menuKey.setAttribute('aria-expanded',String(on));menuKey.querySelector('b').textContent=on?'×':'☰'}
menuKey.onclick=()=>menuOpen(!navList.classList.contains('open'))
document.addEventListener('click',e=>{if(!menuKey.contains(e.target))menuOpen(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&navList.classList.contains('open')){menuOpen(false);menuKey.focus()}})
const rift=document.querySelector('#rift')
if(rift){
 function split(v){rift.value=v;rift.parentElement.style.setProperty('--cut',rift.value+'%');rift.setAttribute('aria-valuetext','正界 '+rift.value+'%')}
 rift.oninput=()=>split(rift.value)
 rift.addEventListener('dblclick',()=>split(59))
 function drag(e){const b=rift.getBoundingClientRect();split(100*(e.clientX-b.left)/b.width)}
 rift.onpointerdown=e=>{e.preventDefault();rift.setPointerCapture(e.pointerId);rift.focus({preventScroll:true});drag(e)}
 rift.onpointermove=e=>{if(rift.hasPointerCapture(e.pointerId)){e.preventDefault();drag(e)}}
 split(rift.value)
}
const picker=[...document.querySelectorAll('.caseTabs button')]
for(const b of picker)b.onclick=()=>picker.forEach(x=>{x.setAttribute('aria-pressed',String(x===b));document.getElementById(x.getAttribute('aria-controls')).hidden=x!==b})
