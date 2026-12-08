'use strict';
const menu=document.querySelector('.menu');
const nav=document.querySelector('#nav');
function toggleMenu(open){
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.addEventListener('click',()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true'));
nav.addEventListener('click',event=>{if(event.target.closest('a'))toggleMenu(false);});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){toggleMenu(false);menu.focus();}
});
const sectionLinks=[...nav.querySelectorAll('a')];
if('IntersectionObserver' in window){
  const active=new Set();
  const observeNav=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting)active.add(target);else active.delete(target);
    }
    const shown=[...active].sort((a,b)=>b.getBoundingClientRect().top-a.getBoundingClientRect().top)[0];
    if(shown)for(const link of sectionLinks){
      if(link.hash==='#'+shown.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
    }
  },{rootMargin:'-15% 0px -55% 0px'});
  sectionLinks.forEach(link=>observeNav.observe(document.getElementById(link.hash.slice(1))));
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const reveal=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries)if(isIntersecting){target.classList.add('revealed');reveal.unobserve(target);}
    },{threshold:0.06});
    document.querySelectorAll('.card,.decision').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('will-reveal');reveal.observe(el);}});
  }
}
const dialog=document.querySelector('#lightbox');
const large=dialog.querySelector('img');
const caption=document.querySelector('#lightbox-caption');
const prev=document.querySelector('#previous'),next=document.querySelector('#next'),closeButton=document.querySelector('#close');
let frames=[],index=0,opener;
function renderFrame(){
  const img=frames[index].querySelector('img');
  large.src=img.currentSrc||img.src;
  large.alt=img.alt;
  caption.textContent=img.alt;
  prev.disabled=next.disabled=frames.length<2;
}
const zoomButtons=[...document.querySelectorAll('[data-gallery]')];
zoomButtons.forEach(button=>button.addEventListener('click',()=>{
  opener=button;
  frames=zoomButtons.filter(item=>item.dataset.gallery===button.dataset.gallery);
  index=frames.indexOf(button);renderFrame();dialog.showModal();closeButton.focus();
}));
function move(step){if(frames.length>1){index=(index+step+frames.length)%frames.length;renderFrame();}}
prev.addEventListener('click',()=>move(-1));
next.addEventListener('click',()=>move(1));
closeButton.addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
dialog.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'){event.preventDefault();move(-1);}if(event.key==='ArrowRight'){event.preventDefault();move(1);}});
dialog.addEventListener('close',()=>opener?.focus());
const email=document.querySelector('#email'),feedback=document.querySelector('#copy-feedback');
let feedbackTimer;
document.querySelectorAll('.copy').forEach(button=>button.addEventListener('click',async()=>{
  let anchor=button;
  try{await navigator.clipboard.writeText(email.textContent.trim());feedback.textContent='已复制';}
  catch{
    email.focus();
    const range=document.createRange();range.selectNodeContents(email);
    getSelection().removeAllRanges();getSelection().addRange(range);
    feedback.textContent='邮箱已选中，请手动复制';anchor=email;
  }
  feedback.hidden=false;
  const rect=anchor.getBoundingClientRect();
  feedback.style.left=Math.max(8,Math.min(rect.left,innerWidth-feedback.offsetWidth-8))+'px';
  feedback.style.top=Math.max(8,Math.min(rect.bottom+6,innerHeight-feedback.offsetHeight-8))+'px';
  clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>feedback.hidden=true,2000);
}));

