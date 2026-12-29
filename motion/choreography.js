/* Timing in ms. The outgoing scene stays under the incoming scene until it is covered. */
function enterShowcase(panel,keys,first,dir,previous){
 const effects=[], compact=innerWidth<=760||innerHeight<510
 const ease='cubic-bezier(.19,.7,.24,1)'
 function play(el,frames,duration,delay=0,curve=ease){
  if(!el)return
  if(compact){duration*=.82;delay*=.64}
  const a=el.animate(frames,{duration,delay,easing:curve,fill:'both'})
  effects.push(a)
  return a
 }
 function reveal(el,x,y,duration,delay,scale=1){
  const a=play(el,[{opacity:0,transform:'translate3d('+(compact?x*.55:x)+'px,'+y+'px,0) scale('+scale+')'},{opacity:1,transform:'none'}],duration,delay)
  if(a)a.onfinish=()=>a.cancel()
 }
 const find=sel=>panel.querySelector(sel)
 if(!first&&previous){
  previous.inert=true
  previous.hidden=false
  previous.classList.add('departing')
  const old=sel=>previous.querySelector(sel)
  const out=(el,x,y,ms,delay=0)=>play(el,[{opacity:1,transform:'none'},{opacity:0,transform:'translate3d('+(compact?x*.55:x)+'px,'+y+'px,0)'}],ms,delay,'cubic-bezier(.36,0,.64,1)')
  out(old('.info'),-18*dir,0,125)
  out(old('.fighter,.guideArt'),-dir*42,0,195)
  for(const s of ['.strike','.previewFilm','.quote'])out(old(s),0,3,105)
  const cover=out(old('.backdrop'),0,0,275,70)
  cover.onfinish=()=>{previous.hidden=true;previous.inert=false;previous.classList.remove('departing')}
 }
 // The character and text arrive on independent beats. The icon row stays in place.
 reveal(find('.backdrop'),0,first?10:0,first?305:315,0)
 reveal(find('.fighter,.guideArt'),first?-18:dir*48,first?20:7,first?465:430,first?95:112,.99)
 reveal(find('h2'),first?34:dir*35,0,410,first?195:118)
 reveal(find('.sub'),first?25:dir*20,0,370,first?258:168)
 const rule=play(find('.rule'),[{opacity:0,transform:'scaleX(.01)'},{opacity:.65,transform:'scaleX(1)'}],355,first?288:175)
 rule.onfinish=()=>rule.cancel()
 ;['.why','.routes','.camp'].forEach((s,i)=>reveal(find(s),0,12,305,(first?380:214)+i*64))
 ;['.strike','.previewFilm'].forEach(s=>reveal(find(s),0,7,285,first?385:218))
 if(first)keys.forEach((b,i)=>reveal(b,0,9,250,40+i*25))
 return effects
}
