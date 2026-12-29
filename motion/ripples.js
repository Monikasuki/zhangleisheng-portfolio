document.querySelectorAll('#thinking, #profile').forEach(chapter => {
  const field = document.createElement('canvas')
  const ctx = field.getContext('2d')
  if (!ctx || !chapter) return
  field.className = 'rippleDots'
  field.setAttribute('aria-hidden','true')
  chapter.prepend(field)

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const mobile = matchMedia('(max-width: 760px)')
  let w=0, h=0, visible=false, raf=0, elapsed=0, last=0
  let impulses=[]
  const tau = Math.PI*2
  function resize(){
    w=field.clientWidth; h=field.clientHeight
    const scale=Math.max(1,Math.min(devicePixelRatio,3))
    field.width=Math.round(w*scale); field.height=Math.round(h*scale)
    ctx.setTransform(scale,0,0,scale,0,0)
    impulses=[]
    sync()
  }
  function draw(t){
    ctx.clearRect(0,0,w,h)
    ctx.fillStyle='#2988ea'
    const origin=h*(.48+.065*Math.sin(t*.65))
    const pitch=Math.max(9, Math.min(11,w/8.5))
    impulses=impulses.filter(p=>t-p.time<2.5)
    for(let y=pitch/2;y<h;y+=pitch){
      const vertical=Math.sin(Math.PI*y/h)
      for(let x=pitch/2;x<w;x+=pitch){
        const dx=x+w*.15,dy=y-origin
        const d=Math.hypot(dx,dy)
        const phase=d/98*tau-t*2.25
        const crest=Math.cos(phase)
        const amplitude=vertical*(1-.48*x/w)
        let sx=2.7*Math.sin(phase)*dx/d,sy=2.9*Math.sin(phase)*dy/d
        let light=.5+.5*crest
        for(const p of impulses){
          const u=x-p.x,v=y-p.y,r=Math.hypot(u,v)||.01
          const age=t-p.time, offset=r-age*104
          const envelope=Math.exp(-((offset/39)**2))*Math.max(0,1-age/2.5)
          const shift=5*envelope*Math.sin(offset*.088)
          sx+=shift*u/r; sy+=shift*v/r
          light+=envelope*(.75+.65*Math.cos(offset*.088))
        }
        ctx.globalAlpha=Math.min(.84,(.16+.4*light)*amplitude)
        ctx.beginPath()
        ctx.arc(x+sx*amplitude,y+sy*amplitude,.68+Math.min(1.55,light)*.97*vertical,0,tau)
        ctx.fill()
      }
    }
  }
  function tick(now){
    if(now-last>=1000/30-1){
      elapsed+=last?Math.min(now-last,80)/1000:0
      last=now
      draw(elapsed)
    }
    raf=requestAnimationFrame(tick)
  }
  function sync(){
    const staticDots=mobile.matches || reduced.matches || document.body.classList.contains('frozen')
    chapter.classList.toggle('liveDots',!staticDots)
    if(staticDots || !visible || !w || document.hidden || document.querySelector('dialog[open]')){
      cancelAnimationFrame(raf);raf=0;last=0
    }else if(!raf){
      draw(elapsed)
      raf=requestAnimationFrame(tick)
    }
  }
  function ripple(event){
    if(!raf || event.pointerType==='touch')return
    const rect=field.getBoundingClientRect()
    const x=event.clientX-rect.left,y=event.clientY-rect.top
    if(x<0 || x>w+14 || y<0 || y>h)return
    const prev=impulses.at(-1)
    if(event.type==='pointermove' && prev && (elapsed-prev.time<.38 || Math.hypot(x-prev.x,y-prev.y)<15))return
    impulses=[...impulses.slice(-2),{x,y,time:elapsed}]
  }
  chapter.addEventListener('pointermove',ripple,{passive:true})
  chapter.addEventListener('pointerdown',ripple,{passive:true})
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(chapter)
  new ResizeObserver(resize).observe(field)
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']})
  const dialogs=new MutationObserver(sync)
  document.querySelectorAll('dialog').forEach(d=>dialogs.observe(d,{attributes:true,attributeFilter:['open']}))
  reduced.addEventListener('change',sync)
  mobile.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  resize()
})
