const $ = id => document.getElementById(id)
const dialog = document.querySelector('dialog')
const grid = $('grid')
const page = document.body.dataset.page
let size = matchMedia('(max-width: 600px)').matches ? 20 : 22
let poems = [], saved = new Set(), promptEvent
const clean = s => s.toLowerCase().normalize('NFD').replace(/[़,।!?]/g,'').replace(/\s+/g,' ').trim()
function restore() {
  try {
    saved = new Set(JSON.parse(localStorage.getItem('daftarSaved') || '[]'))
    size = Number(localStorage.getItem('mukkamalSize')) || size
  } catch {}
}
restore()
function toggleSave(id) {
  if (!saved.delete(id)) saved.add(id)
  try { localStorage.setItem('daftarSaved',JSON.stringify([...saved])) }
  catch { alert('Saved for this visit only. Browser storage is unavailable.') }
}
function legacy() {
  const key = location.hash.slice(1)
  const names = {collections:'poetry',books:'books',stage:'listen',about:'poet',favourites:'saved'}
  if (key.startsWith('poem/')) location.replace('read.html#' + key.slice(5))
  else if (Object.hasOwn(names,key)) location.replace(names[key]+'.html')
}
if (page === 'index') {
  legacy()
  addEventListener('hashchange',legacy)
}
function element(tag, label, className) {
  const el = document.createElement(tag)
  el.textContent = label
  if (className) el.className = className
  return el
}


const prints = {
  'geet-bhumika':['28','Loose manuscript pages take flight above sacks of discarded poems at sunset'],
  'geet-antim':['29','An ancient ocean teeming with fish beneath a spiral galaxy'],
  'geet-shayad':['27','Embers and smoke rise into a starry forest sky'],
  'geet-bol':['26','Fireflies above a crowd in a city street'],
  'geet-gandhari':['25','Blindfolded Gandhari in a palace courtyard'],
  'geet-maun':['24','A golden quill and ink beneath a moonlit arch'],
  'geet-poochhna':['23','A woman holds a glass bottle to the dawn'],
  'geet-achchhi':['22','A father and daughter play with shadows at sunset'],
  'geet-khuda': ['12','Two figures across a river under a crescent moon'],
  'geet-zid': ['13','A traveller with a sapling beneath a peepal tree'],
  'geet-khwaab': ['14','A sea reflected in an eye with a luminous tear'],
  'geet-banjare': ['15','A traveller on the riverbank at sunset'],
  'geet-roshni': ['16','A lantern glowing along a rain-soaked lane'],
  'geet-anurodh': ['17','A white crane and lotus blossoms under a copper moon'],
  'geet-dar': ['18','A lone figure facing a giant shadow'],
  'geet-hawa': ['19','Winds sweeping through the trees'],
  'geet-kampan': ['20','Stars above the village'],
  'geet-laga': ['21','A child flying a kite'],
  aham: ['00','A figure made of stars beneath a spiral galaxy'],
  'notebook-spread7': ['01','Resting in the sunlight under a tree'],
  'notebook-spread4': ['02','Birds escaping an open cage by moonlight'],
  'notebook-spread5': ['03','A reader alone beside a moonlit window'],
  'notebook-ten': ['04','A wolf tending its wounded paw at sunrise'],
  'notebook-spread2': ['05','A small boat in a storm at sea'],
  'notebook-spread1': ['06','A rose in bloom between the pages of a book'],
  'notebook-spread6': ['07','An inner light reflected in a mirror'],
  'notebook-nine': ['08','Fireflies illuminating a spiderweb at dawn'],
  'notebook-spread8': ['09','A traveller follows a river through autumn leaves'],
  ped: ['10','Hands holding a young tree']
}
function illustration(p, preview = false) {
  const [file, description] = prints[p.id]
  const art = element('img','','woodcut')
  art.decoding = "async"
  if (preview) art.loading = "lazy"
  art.src = (Number(file)>=12 ? 'scenes/' : 'art/') + file + '.webp'
  art.alt = preview ? '' : description
  art.width = 504
  art.height = 248
  return art
}

const cardTints=['#081724','#12291f','#072434','#2e1b1a','#111f35','#08252d','#30161e','#1a252a','#102b27','#30201b','#18291a',null,'#092629','#31210d','#091d32','#381e19','#0d262f','#241931','#301a1b','#12251c','#0c1a30','#272014','#31191b','#101f34','#1e1916','#32141a','#101934','#111a28','#28161a','#071b2e']

const paintings = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
  for (const {target,isIntersecting} of entries) {
    if (!isIntersecting) continue
    target.style.backgroundImage = target.dataset.painting
    paintings.unobserve(target)
  }
}, {rootMargin:'280px 0px'}) : null

function render() {
  paintings?.disconnect()
  if (!grid) return
  const q = clean($('query').value)
  grid.replaceChildren()
  const list = poems.filter(p => page === 'saved' ? saved.has(p.id) : page !== 'notebook' || p.images)
  const geet = page==='poetry' && location.hash==='#geet'
  if ($('collection')) {
    $('collection').textContent=geet?'All poems ↩':'गूँगों के गीत →'
    $('collection').href=geet?'#all':'#geet'
  }
  if(geet)list.sort((a,b)=>(a.pdfPage||999)-(b.pdfPage||999))
  for (const p of list) {
    if(geet && p.book!=='geet') continue
    if (!clean([p.title,p.roman,p.text,p.excerpt,p.keywords].join(' ')).includes(q)) continue
    const card = element('div','',page==='notebook' ? 'card' : 'card feature')
    let backdropLayer
    if(page!=='notebook' && prints[p.id]) {
      const code=prints[p.id][0]
      const backdrop={ '00':'views/4.webp','04':'views/5.webp' }[code] || 'scenes/'+code+'.webp'
      card.style.backgroundColor=cardTints[Number(code)] || '#0a1d2a'
      card.setAttribute('data-art',code)
      const layer=element('div','','painting')
      if (paintings) {
        layer.dataset.painting='url("'+backdrop+'")'
        paintings.observe(layer)
      } else layer.style.backgroundImage='url("'+backdrop+'")'
      layer.setAttribute('aria-hidden','true')
      backdropLayer=layer
    }
    const open = element('a','','open')
    const title = element('strong',p.title)
    title.lang = 'hi'
    const label = element('small',String(poems.indexOf(p)+1).padStart(2,'0') + '  /  ' + p.roman)
    const preview = element('span',(p.text || p.excerpt).split('\n').slice(0,2).join('\n'))
    preview.lang = 'hi'
    if (page === 'notebook') {
      const img = element('img','','sheet')
      img.alt = ''
      img.src = p.images[0]
      if (p.images[0] === 'spread8.jpg') img.classList.add('turned')
      img.loading = 'lazy'
      open.append(img)
    }
    if (page !== 'notebook' && prints[p.id]) open.append(illustration(p,true))
    open.append(label,title,preview,element('em',p.excerpt ? 'Read excerpt →' : 'Read poem →'))
    open.href = 'read.html#' + p.id
    const heart = element('button','','heart')
    function sync() {
      heart.textContent = saved.has(p.id) ? '♥' : '♡'
      heart.setAttribute('aria-label','Save ' + p.roman)
      heart.setAttribute('aria-pressed',saved.has(p.id))
    }
    sync()
    heart.onclick = () => {
      toggleSave(p.id)
      sync()
      if (page === 'saved') render()
    }
    card.append(open,heart)
    if(backdropLayer) card.append(backdropLayer)
    grid.append(card)
  }
  if (!grid.children.length) {
    const empty = page === 'saved' && !list.length
    grid.append(element('p',empty ? 'Tap the heart beside a poem to keep it here on this device.' : 'No matches. Try a different line.'))
    if (empty) {
      const browse = element('a','Browse poems →','next')
      browse.href = 'poetry.html'
      grid.append(browse)
    }
  }
}

function route() {
  if (page !== 'read') return
  if (window.clearScene) window.clearScene()
  const id = location.hash.slice(1) || 'aham'
  const p = poems.find(p => p.id === id)
  if (!p) {
    $('poem').textContent = 'This poem was not found. Return to Poetry to browse all titles.'
    return
  }
  document.title = p.title + ' · Naveen Chourey · Mukkamal'
  document.body.classList.toggle('cosmos',p.id === 'aham')
  const detail = $('poem')
  const title = element('h1',p.title)
  title.lang = 'hi'
  detail.replaceChildren(element('small',p.excerpt ? 'Excerpt' : 'नवीन चौरे  /  मुकम्मल'),title,element('div',p.roman + ' · Naveen Chourey','source'))
  if (prints[p.id] && (!window.openScene || prints[p.id][0]==="11")) detail.append(illustration(p))
  if (p.text || p.excerpt) {
    const verse = element('blockquote',p.text || p.excerpt)
    verse.lang = 'hi'
    const tools = element('div','','readingTools')
    for (const delta of [-2,2]) {
      const button = element('button',delta < 0 ? 'अ −' : 'अ +')
      button.setAttribute('aria-label',delta < 0 ? 'Smaller text' : 'Larger text')
      button.onclick = () => {
        size = Math.min(33,Math.max(15,size+delta))
        verse.style.fontSize = size + 'px'
        try {localStorage.setItem('mukkamalSize',size)} catch {}
      }
      tools.append(button)
    }
    const save = element('button')
    const mark = () => save.textContent = saved.has(p.id) ? '♥ Saved' : '♡ Save'
    mark()
    save.onclick = () => {
      toggleSave(p.id)
      mark()
    }
    const share = element('button','Share ↗')
    share.onclick = async () => {
      try {
        if (navigator.share) await navigator.share({title:p.title,url:location.href})
        else {
          await navigator.clipboard.writeText(location.href)
          share.textContent = 'Copied'
        }
      } catch (e) { if (e.name !== 'AbortError') prompt('Copy poem link',location.href) }
    }
    tools.append(share,save)
    verse.style.fontSize = size + 'px'
    detail.append(tools,verse)
  }
  if (p.images) {

    const zoom = element('button','Zoom in +','zoom')
    const pages = element('div','','pages')
    zoom.onclick = () => {
      const enlarged = pages.classList.toggle('enlarged')
      zoom.textContent = enlarged ? 'Fit to screen −' : 'Zoom in +'
      pages.scrollLeft = 0
    }
    for (const [index,src] of p.images.entries()) {
      const frame = element('div','','frame')
      const img = element('img')
      img.src = src
      img.alt = p.roman + ' · handwritten page ' + (index+1)
      if (src === 'spread8.jpg') frame.classList.add('turn')
      img.onclick = () => zoom.click()
      frame.append(img)
      pages.append(frame)
    }
    const notes = element('details')
    notes.open = matchMedia('(min-width: 1000px)').matches
    notes.append(element('summary','हस्तलिपि · Notebook'),element('p',p.source,'source'),zoom,pages)
    if (p.review) detail.append(element('p','[ … ] marks unclear handwriting. Open the notebook to compare.','source'))
    detail.append(notes)
  } else {
    if (p.note) detail.append(element('p',p.note))
    detail.append(element('p',p.source,'source'))
  }
  if (p.url) {
    const link = element('a',p.type === 'Performance' ? 'Watch on YouTube ↗' :
      p.type === 'Excerpt' ? 'Read the Hindi report ↗' : 'Read the interview ↗')
    link.href = p.url
    link.target = '_blank'
    link.rel = 'noopener'
    detail.append(link)
  }
  if (p.id === 'notebook-spread1') {
    for (const [label,url] of [['नज़र और हिजाब ↗','https://www.instagram.com/naveenchourey/reel/DVvt--ZjDLq/'],['ज़ुबान और इंक़लाब ↗','https://www.instagram.com/naveenchourey/reel/CybbqMfItCp/']]) {
      const excerpt = element('a',label,'igTag')
      excerpt.href = url
      excerpt.target = '_blank'
      excerpt.rel = 'noopener'
      detail.append(excerpt)
    }
  }
  const next = poems[(poems.indexOf(p)+1)%poems.length]
  const link = element('a','Next  →  ' + next.title,'next')
  link.href = '#' + next.id
  detail.append(link)

  window.scrollTo(0,0)
  if (window.openScene) window.openScene(p,prints[p.id],detail)
}

async function load() {
  try {
    const response = await fetch('./poems.json?v=21')
    if (!response.ok) throw Error()
    poems = (await response.json()).naveen
    render()
    route()
  } catch {
    const retry = element('button','Couldn’t load poetry. Retry')
    retry.onclick = load
    ;(grid || $('poem')).replaceChildren(retry)
  }
}
if (grid) $('query').oninput = render
if (grid || $('poem')) {
  load()
  addEventListener('hashchange',page==='poetry' ? render : route)
  addEventListener('pageshow',e => { if(e.persisted) {restore();render();route()} })
  addEventListener('storage',()=>{restore();render();route()})
}

function listen() {
  const tracks = [...document.querySelectorAll('.track')]
  const controls = [...$('filters').children]
  let selected, originals = false
  function select(track, scroll) {
    selected = track
    const id = track.hash.slice(1)
    const name = track.querySelector('strong').textContent
    for (const t of tracks) t.setAttribute('aria-current', t === track ? 'true' : 'false')
    $('trackTitle').textContent = name
    $('credit').textContent = track.querySelector('strong + span').textContent
    $('external').href = 'https://www.youtube.com/watch?v=' + id
    const play = element('button','▶','play')
    play.setAttribute('aria-label','Play ' + name)
    play.onclick = () => {
      const frame = element('iframe')
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0'
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      frame.title = name
      frame.referrerPolicy = 'strict-origin-when-cross-origin'
      $('screen').replaceChildren(frame)
    }
    const poster = element('img','','poster')
    poster.alt = ''
    poster.referrerPolicy = 'no-referrer'
    poster.onerror = () => poster.remove()
    poster.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'
    $('screen').replaceChildren(poster,play)
    if (scroll) $('player').scrollIntoView({block:'start'})
  }
  function show() {
    if (location.hash === '#top') return
    const track = tracks.find(t => t.hash === location.hash)
    select(track || tracks[0],Boolean(track))
  }
  function filter() {
    const query = clean($('find').value)
    for (const t of tracks) t.hidden = (originals && t.dataset.original !== '1') || !clean(t.textContent + ' ' + (t.dataset.search || '')).includes(query)
    $('guests').hidden = !tracks.some(t => !t.hidden && t.closest('#guests'))
    $('none').hidden = tracks.some(t=>!t.hidden)
    const first = tracks.find(t=>!t.hidden)
    if (selected.hidden && first) {
      history.replaceState(null,'',first.hash)
      select(first,false)
    }
  }
  controls.forEach((button,i) => button.onclick = () => {
    originals = Boolean(i)
    controls.forEach(b=>b.setAttribute('aria-pressed',b===button))
    filter()
  })
  $('find').oninput = filter
  function step(delta) {
    const queue = tracks.filter(t=>!t.hidden)
    if (queue.length) location.hash = queue[(queue.indexOf(selected)+delta+queue.length)%queue.length].hash
  }
  $('back').onclick = () => step(-1)
  $('forward').onclick = () => step(1)
  for (const t of tracks) t.onclick = () => { if (t.hash === location.hash) $('player').scrollIntoView() }
  addEventListener('hashchange',show)
  show()
}
if (page==='listen') listen()

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault()
  promptEvent = event
})
window.addEventListener('appinstalled', () => $('install').hidden = true)
if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) $('install').hidden = true
$('install').onclick = async () => {
  if (promptEvent) {
    const event = promptEvent
    promptEvent = null
    await event.prompt()
    return
  }
  const title = element('h3','Install Mukkamal')
  title.id = 'heading'
  $('detail').replaceChildren(title,
    element('p','On iPhone or iPad, open in Safari and choose Share → Add to Home Screen.'),
    element('p','On Android or desktop, open the browser menu and choose Install app or Add to Home screen if available.'),
    element('p','The collection and saved selections work offline after the first successful cache. Videos and external books need internet.'))
  dialog.showModal()
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(console.error)

if (page === 'instagram') {
  const topics = [...$('filters').children]
  const links = [...document.querySelectorAll('.igItem')]
  let topic = 'All'
  function searchPosts() {
    const q = clean($('igQuery').value)
    let total = 0
    for (const link of links) {
      link.hidden = (topic !== 'All' && topic !== link.dataset.kind) || !clean(link.textContent).includes(q)
      if (!link.hidden) total++
    }
    $('resultCount').textContent = total ? total + (total === 1 ? ' selection' : ' selections') + ' · Opens on Instagram' : 'No matches. Try another topic or name.'
  }
  for (const button of topics) button.onclick = () => {
    topic = button.textContent
    topics.forEach(b=>b.setAttribute('aria-pressed',b===button))
    searchPosts()
  }
  $('igQuery').oninput = searchPosts
  searchPosts()
}

function selectVerses(collection) {
  const selected = new Map()
  for (const poem of collection) {
    const stanzas = (poem.text || poem.excerpt || '').trim().split(/\n\s*\n/)
    for (const [i, stanza] of stanzas.entries()) {
      if (stanza.includes('[')) continue
      const lines = stanza.split('\n')
      const add = pair => selected.set(pair.join('\n'),poem.id)
      if (lines.length === 2) add(lines)
      // Standalone pairs from seven four-line stanzas of Aham Brahmasmi.
      if (poem.id === 'aham' && lines.length === 4 && [3,4,5,6,7,18,19].includes(i)) {
        add(lines.slice(0,2))
        add(lines.slice(2))
      }
    }
  }
  return [...selected].map(([text,id]) => {
    const slide = element('p',text)
    slide.dataset.poem = id
    slide.hidden = true
    return slide
  })
}

async function rotateCouplets() {
  const verses = $('couplets')
  const controls = $('verseControls')
  const [previous, next] = controls.querySelectorAll('button')
  const toggle = $("rotation")
  let slides = Array.from(verses.children)
  try {
    const response = await fetch('./poems.json?v=21')
    if (response.ok) {
      const selection = selectVerses((await response.json()).naveen)
      if (selection.length > 1) {
        slides = selection
        verses.replaceChildren(...slides)
      }
    }
  } catch { /* The bundled selection also works without the archive. */ }
  function shuffled(last) {
    const list = slides.slice()
    for (let i = list.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1))
      const tmp = list[i]
      list[i] = list[j]
      list[j] = tmp
    }
    if (list[0] === last) list.push(list.shift())
    return list
  }
  const queue = shuffled()
  let current
  const read = $('readCouplet')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = motion.matches
  let index = 0
  let timer

  function schedule() {
    clearTimeout(timer)
    if (!paused && !document.hidden && !read.matches(':hover, :focus')) {
      timer = setTimeout(() => show(1), 10000)
    }
  }
  function show(delta) {
    index += delta
    if (index < 0) {
      queue.unshift(...shuffled(current).reverse())
      index += slides.length
    } else if (index === queue.length) {
      queue.push(...shuffled(current))
    }
    if (queue.length > slides.length * 3) {
      if (delta > 0) {
        queue.splice(0,slides.length)
        index -= slides.length
      } else queue.splice(-slides.length)
    }
    if (current) current.setAttribute('aria-hidden',true)
    current = queue[index]
    current.setAttribute('aria-hidden',false)
    read.href = 'read.html#' + current.dataset.poem
    schedule()
  }
  function setPaused(value) {
    paused = value
    toggle.textContent = paused ? '▶ Play' : 'Ⅱ Pause'
    toggle.setAttribute('aria-label', paused ? 'Start couplet rotation' : 'Pause couplet rotation')
    verses.setAttribute('aria-live',paused ? 'polite' : 'off')
    schedule()
  }
  previous.onclick = () => show(-1)
  next.onclick = () => show(1)
  toggle.onclick = () => setPaused(!paused)
  motion.addEventListener('change', () => setPaused(motion.matches))
  document.addEventListener('visibilitychange',schedule)
  for (const event of ['mouseenter','mouseleave','focus','blur']) read.addEventListener(event,schedule)
  slides.forEach(slide => slide.setAttribute('aria-hidden',true))
  setPaused(paused)
  show(0)
  slides.forEach(slide => slide.hidden = false)
  controls.hidden = false
}
if ($('couplets')) rotateCouplets()
