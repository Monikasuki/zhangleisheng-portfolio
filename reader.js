function playFilm(){document.querySelector('#film').showModal();document.querySelector('video').play()}
const dialog=document.querySelector('#lightbox');
const large=dialog.querySelector('img');
const caption=document.querySelector('#lightbox-caption');
const prev=document.querySelector('#previous'),next=document.querySelector('#next'),closeButton=document.querySelector('#close');
let frames=[],index=0,opener;
function renderFrame(){
  const img=frames[index].querySelector('img');
  large.src=img.currentSrc||img.src;
  if(img.dataset.full){
    const full=new Image()
    full.onload=()=>{if(frames[index]?.querySelector('img')===img)large.src=full.src}
    full.src=img.dataset.full
  }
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


