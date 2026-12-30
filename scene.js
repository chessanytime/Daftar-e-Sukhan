// Each entry pairs weather with a light source in its illustration.
const worlds = [
  ['stars','#091321','#ffc07c',.78,.325,'Space'],
  ['leaf','#101e1b','#f3ce7a',.73,.15,'Forest'],
  ['reflection','#0b1923','#ffc582',.76,.17,'Lake'],
  ['dust','#211619','#ffbc7d',.12,.69,'Night'],
  ['snow','#101b2b','#ffc694',.82,.115,'Wind'],
  ['rain','#0a1d24','#ffce88',.82,.4,'Waves'],
  ['petal','#23141b','#ffb088',.23,.47,'Library'],
  ['spark','#111c22','#ffc06e',.41,.55,'Stillness'],
  ['firefly','#0c211f','#ffdf77',.61,.21,'Forest'],
  ['leaf','#221916','#ffb06d',.68,.24,'River'],
  ['dust','#122119','#ffdf85',.66,.12,'Forest'],
  null,
  ['firefly','#082026','#ffcf7a',.56,.27],
  ['leaf','#241b11','#ffd070',.25,.55],
  ['stars','#091724','#88daef',.50,.64],
  ['dust','#2b1715','#ffac65',.63,.4],
  ['rain','#0a1c24','#ffca77',.24,.55],
  ['reflection','#211821','#ffb088',.44,.28],
  ['dust','#241416','#ffaa68',.58,.36],
  ['leaf','#0d231c','#ffda8e',.61,.26],
  ['stars','#0b192d','#ffe0b4',.52,.25],
  ['leaf','#271d12','#ffcf7e',.65,.32],
  ['dust','#291614','#ffb26e',.64,.23],
  ['spark','#101d30','#ffc686',.78,.19],
  ['stars','#1d1719','#ffe3aa',.56,.13],
  ['petal','#2d1117','#ffa567',.83,.41],
  ['firefly','#0e1731','#ffd988',.56,.3],
  ['spark','#0a1624','#ffac61',.36,.82],
  ['dust','#29151b','#ffbd6c',.62,.36],
  ['stars','#06192a','#ffdc86',.5,.28]
]

function atmosphere(canvas, world) {
  const [kind,,accent,lx,ly] = world
  const ctx = canvas.getContext('2d')
  const motes = Array.from({length: kind==='snow'||kind==='stars'||kind==='rain'?105:kind==='leaf'||kind==='petal'?14:36},()=>({
    x:Math.random(),y:Math.random(),r:Math.random(),a:Math.random()*6.28
  }))
  let w,h,frame,last=0,t=0,progress=0
  function fit(){
    const scale=Math.min(devicePixelRatio,canvas.clientWidth>1000?1:1.5)
    w=canvas.clientWidth
    h=canvas.clientHeight
    canvas.width=w*scale
    canvas.height=h*scale
    ctx.scale(scale,scale)
    paint()
  }
  function paint(){
    ctx.clearRect(0,0,w,h)
    const x0=w*lx,y0=h*ly,radius=Math.min(w,h)*(.19+.07*progress+.024*Math.sin(t*.81))
    if(!radius)return
    const light=ctx.createRadialGradient(x0,y0,0,x0,y0,radius)
    light.addColorStop(0,accent+'88')
    light.addColorStop(1,accent+'00')
    ctx.globalCompositeOperation='screen'
    ctx.fillStyle=light
    ctx.globalAlpha=.48+.31*progress+.13*Math.sin(t*1.2)
    ctx.fillRect(0,0,w,h)
    if(kind==='snow'){
      const breath=(t%5)/5
      const bx=w*(.80-.045*breath),by=h*(.65-.095*breath)
      const vapor=ctx.createRadialGradient(bx,by,0,bx,by,h*(.024+.071*breath))
      vapor.addColorStop(0,'#ecf7ff')
      vapor.addColorStop(1,'#ecf7ff00')
      ctx.globalAlpha=.34*Math.sin(breath*Math.PI)
      ctx.fillStyle=vapor
      ctx.fillRect(0,0,w,h)
    }
    for(let i=0;i<motes.length;i+=innerWidth<=840?2:1){
      const m=motes[i]
      const s=.28+m.r, wave=Math.sin(t*s+m.a)
      let x=w*m.x,y=h*m.y,r=s*1.65
      if ((kind==='stars'||kind==='snow') && m.x<.45 && m.r>.32) continue
      ctx.globalAlpha=.35+.25*wave
      ctx.fillStyle=accent
      switch(kind){
        case 'snow':
          y=((m.y+t*.066*s)%1)*h
          x+=Math.sin(t*.72+m.a+y/h*3)*w*.04
          ctx.globalAlpha=(.43+.35*m.r)*(1-.65*progress)
          ctx.fillStyle='#f4faff'
          break
        case 'rain':
          y=((m.y+t*s*.68)%1)*h
          x-=y*.18
          ctx.strokeStyle='#b5def8'
          ctx.globalAlpha=.18+.17*m.r
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+3,y-16);ctx.stroke()
          continue
        case 'reflection':
          y=h*(.61+.32*m.y)
          x=w*(.77+(m.x-.5)*.33)+wave*14
          ctx.fillRect(x,y,4+13*s,1.2)
          continue
        case 'leaf':case 'petal':
          y=h*((m.y+t*.037*s)%1)
          x+=wave*w*.065
          ctx.globalCompositeOperation='source-over'
          ctx.globalAlpha=.45+.4*m.r
          ctx.fillStyle=kind==='petal'?'#e75843':accent
          ctx.beginPath()
          ctx.ellipse(x,y,6*s,3*s*(.2+Math.abs(wave)),t*s+m.a,0,Math.PI*2)
          ctx.fill()
          continue
        case 'firefly':
          x+=wave*22;y+=Math.cos(m.a+t*.6)*25
          ctx.globalAlpha=Math.max(0,wave)
          ctx.shadowBlur=11;ctx.shadowColor='#ffad19'
          ctx.fillStyle='#ffe77c'
          r*=1.45
          break
        case 'stars':
          r*=.79
          if(m.r>.87){ctx.fillRect(x-.6,y-4,1,8);ctx.fillRect(x-4,y-.6,8,1)}
          break
        default:
          x+=wave*14;y=h*((m.y+1-(t*.024*s)%1)%1)
      }
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
    }
    ctx.shadowBlur=0;ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  }
  function tick(now){
    frame=requestAnimationFrame(tick)
    if(now-last<33)return
    t+=Math.min(now-last,70)/1000;last=now
    paint()
  }
  fit()
  return {fit,progress:value=>progress=value,run(on){
    cancelAnimationFrame(frame)
    if(on)frame=requestAnimationFrame(tick)
    else ctx.clearRect(0,0,w,h)
  }}
}

// Quiet, unpitched wind made from filtered noise. Only starts on request.
function wind(world) {
  const audio = new AudioContext()
  const data = audio.createBuffer(1,audio.sampleRate*7,audio.sampleRate)
  const samples = data.getChannelData(0)
  for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1
  const noise = audio.createBufferSource()
  noise.buffer=data
  noise.loop=true
  const filter = audio.createBiquadFilter()
  filter.type='bandpass'
  filter.Q.value=.64
  const gain=audio.createGain()
  gain.gain.value=0
  const base=world[0]==='rain'?820:world[0]==='leaf'?470:230
  function swell(){
    const now=audio.currentTime
    filter.frequency.setTargetAtTime(base*(.7+.7*Math.random()),now,.9)
    gain.gain.setTargetAtTime(.075+.09*Math.random(),now,1.1)
  }
  filter.frequency.value=base
  noise.connect(filter).connect(gain).connect(audio.destination)
  noise.start()
  swell()
  const cycle=setInterval(swell,2700)
  return ()=>{clearInterval(cycle);audio.close()}
}

window.openScene = function(p,print,detail){
  const world=worlds[Number(print[0])]
  const verse=detail.querySelector('blockquote')
  if(!verse||!world)return
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const body=document.body
  const scene=document.getElementById('landscape')
  const picture=scene.querySelector('img')
  const thread=document.getElementById('thread')
  const events=new AbortController()
  const on=(target,name,fn)=>target.addEventListener(name,fn,{signal:events.signal,passive:true})
  const pane=element('div','','sceneBar')
  const make=(label,fn,parent=pane)=>{
    const button=element('button',label)
    button.onclick=fn
    parent.append(button)
    return button
  }
  body.style.setProperty('--night',world[1])
  body.style.setProperty('--light',world[2])
  body.classList.add('immersive')
  const panorama = {aham:'views/4.webp','notebook-ten':'views/5.webp'}[p.id]
  scene.classList.toggle('panorama',Boolean(panorama))
  picture.hidden=false
  picture.onerror=()=>{
    const hide=()=>{picture.hidden=true}
    if (Number(print[0])>=12) return hide()
    picture.onerror=hide
    picture.src='art/'+print[0]+'.webp'
  }
  picture.fetchPriority='high'
  picture.src=panorama || 'scenes/'+print[0]+'.webp'
  body.style.setProperty('--painting','url("'+picture.src+'")')
  const header=document.querySelector('header')
  const footer=document.querySelector('footer')
  const alignHeader=()=>{
    body.style.setProperty('--footroom',Math.max(0,innerHeight-footer.getBoundingClientRect().top)+'px')
    body.style.setProperty('--headroom',Math.max(0,header.getBoundingClientRect().bottom)+'px')
  }
  alignHeader()
  scene.setAttribute('aria-label',print[1])
  scene.setAttribute('role','img')
  scene.removeAttribute('aria-hidden')
  detail.querySelector('.woodcut')?.remove()
  const byline=detail.querySelector('small')
  byline.textContent=p.book ? 'नवीन चौरे  ·  गूँगों के गीत'+(p.excerpt?'  ·  अंश':'') : p.excerpt?'नवीन चौरे  ·  अंश':'नवीन चौरे  ·  मुकम्मल'
  byline.lang='hi'
  const lines=verse.textContent.trim().split(/\n\s*\n/).map(text=>element('span',text,text==='…'?'stanza omission':'stanza'))
  verse.replaceChildren(...lines)
  const tools=detail.querySelector('.readingTools')
  const notes=detail.querySelector('details')
  let manuscript
  if(notes){
    manuscript=element('dialog','','manuscript')
    manuscript.setAttribute('aria-label','Handwritten notebook')
    const close=make('Close ×',()=>manuscript.close(),manuscript)
    close.className='dismiss'
    const heading=element('h2','हस्तलिपि')
    heading.lang='hi'
    manuscript.append(heading,...Array.from(notes.children).slice(1))
    notes.remove()
    body.append(manuscript)
    const button=make('Notebook',()=>manuscript.showModal(),tools)
    tools.insertBefore(button,tools.children[2])
  }
  const sky=atmosphere(scene.querySelector('canvas'),world)
  let moving=!motion.matches, soundOff, auto=false, timer, active=-1, pending
  function updateMotion(){
    sky.run(moving&&!document.hidden)
    body.classList.toggle('still',!moving)
    animate.textContent=moving?'Ⅱ Motion':'▷ Motion'
    animate.setAttribute('aria-pressed',moving)
  }
  const animate=make('',()=>{moving=!moving;updateMotion()})
  function stopSound(){
    if(soundOff)soundOff()
    soundOff=null
    sound.textContent='Wind off'
    sound.setAttribute('aria-pressed','false')
  }
  const sound=make('Wind off',()=>{
    if(soundOff)return stopSound()
    try{soundOff=wind(world);sound.textContent='Wind on';sound.setAttribute('aria-pressed','true')}
    catch{sound.textContent='Sound unavailable';sound.disabled=true}
  })
  sound.hidden=!window.AudioContext
  sound.title='Ambient wind'
  sound.setAttribute('aria-pressed','false')
  function pace(){
    const line=lines[active]
    const delay=Math.min(24500,Math.max(6500,line.textContent.trim().split(/\s+/).length*510+1700))
    timer=setTimeout(()=>{
      if(active>=lines.length-1)return stopAuto()
      const next=lines[active+1]
      const goal=next.getBoundingClientRect().top+Math.min(100,next.offsetHeight/2)-focusY()
      window.scrollBy({top:goal,behavior:moving?'smooth':'instant'})
      active++
      illuminate(active)
      pace()
    },delay)
  }
  function stopAuto(){
    clearTimeout(timer)
    auto=false
    play.textContent='▷ Auto-scroll'
    play.setAttribute('aria-pressed','false')
  }
  const play=make('▷ Auto-scroll',()=>{
    if(auto)return stopAuto()
    if(active<0||active===lines.length-1){window.scrollTo(0,0);active=0;illuminate(0)}
    auto=true
    play.textContent='Ⅱ Pause'
    play.setAttribute('aria-pressed','true')
    pace()
  })
  play.hidden=lines.length<2
  play.setAttribute('aria-pressed','false')
  pane.prepend(play)
  document.getElementById('reader').prepend(pane)
  const focusY=()=>innerHeight*(innerWidth<=840 ? .59 : .42)
  function illuminate(index){
    lines.forEach((line,i)=>line.classList.toggle('lit',i===index))
  }
  function sync(){
    pending=null
    alignHeader()
    const top=verse.getBoundingClientRect().top
    const progress=Math.max(0,Math.min(1,(focusY()-top)/Math.max(1,verse.offsetHeight-innerHeight*.32)))
    thread.style.transform='scaleX('+progress+')'
    scene.style.setProperty('--passage',progress)
    sky.progress(progress)
    if(auto)return
    let index=0, distance=Infinity
    lines.forEach((line,i)=>{
      const rect=line.getBoundingClientRect()
      const d=Math.abs(rect.top+Math.min(100,rect.height/2)-focusY())
      if(d<distance){distance=d;index=i}
    })
    if(active!==index){active=index;illuminate(index)}
  }
  function requestSync(){if(!pending)pending=requestAnimationFrame(sync)}
  on(window,'scroll',requestSync)
  on(window,'resize',()=>{sky.fit();requestSync()})
  for(const event of ['wheel','touchstart','keydown'])on(window,event,()=>{if(auto)stopAuto()})
  on(pane,'pointerdown',e=>{if(e.target!==play)stopAuto()})
  on(tools,'click',()=>{stopAuto();requestSync()})
  on(document,'visibilitychange',()=>{updateMotion();if(document.hidden){stopAuto();stopSound()}})
  on(window,'pagehide',()=>{stopSound();stopAuto()})
  on(motion,'change',()=>{moving=!motion.matches;updateMotion()})
  updateMotion()
  sync()
  window.clearScene=()=>{
    stopAuto();stopSound();sky.run(false)
    events.abort();cancelAnimationFrame(pending)
    pane.remove();manuscript?.remove()
    body.classList.remove('immersive','still')
    window.clearScene=null
  }
}
