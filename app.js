const $ = id => document.getElementById(id)
const dialog = document.querySelector('dialog')
const grid = $('grid')
const types = ['All', 'Notebook', 'Performance', 'Excerpt', 'Poet’s notes', 'Saved']
let poems = [], filter = 'All', saved = new Set(), promptEvent
try { saved = new Set(JSON.parse(localStorage.getItem('daftarSaved') || '[]')) } catch {}

function element(tag, label, className) {
  const el = document.createElement(tag)
  el.textContent = label
  if (className) el.className = className
  return el
}

function choose(type) {
  filter = type
  $('query').value = ''
  render()
}

for (const type of types) {
  const button = element('button', type)
  button.onclick = () => choose(type)
  $('filters').append(button)
}
$('saved').onclick = () => {
  choose('Saved')
  $('collections').scrollIntoView()
}
$('query').oninput = render

function render() {
  for (const btn of $('filters').children)
    btn.setAttribute('aria-pressed', btn.textContent === filter)
  const q = $('query').value.trim().toLowerCase().normalize()
  grid.replaceChildren()
  const list = filter === 'Saved' ? poems.filter(p => saved.has(p.id)) :
    poems.filter(p => filter === 'All' || p.type === filter)
  for (const p of list) {
    if (![p.title,p.roman,p.source,p.text,p.excerpt].join(' ').toLowerCase().normalize().includes(q)) continue
    const card = element('div','','card')
    const open = element('button','','open')
    const title = element('strong',p.title)
    title.lang = 'hi'
    if (p.images) {
      const thumbnail = element('img','','thumbnail')
      thumbnail.src = p.images[0]
      thumbnail.alt = ''
      if (p.images[0] === 'spread8.jpg') thumbnail.classList.add('sideways')
      open.append(thumbnail)
      card.classList.add('photo')
    }
    open.append(element('small',p.type),title,element('span',p.roman))
    open.onclick = () => showPoem(p)
    const heart = element('button','','heart')
    function sync() {
      heart.textContent = saved.has(p.id) ? '♥' : '♡'
      heart.setAttribute('aria-label','Save ' + p.roman)
      heart.setAttribute('aria-pressed',saved.has(p.id))
    }
    sync()
    heart.onclick = () => {
      if (!saved.delete(p.id)) saved.add(p.id)
      try { localStorage.setItem('daftarSaved', JSON.stringify([...saved])) } catch {
        $('detail').replaceChildren(element('h3','Saved for this visit',''),element('p','Browser storage is unavailable.'))
        $('detail').firstChild.id = 'heading'
        dialog.showModal()
      }
      sync()
      if (filter === 'Saved') render()
    }
    card.append(open,heart)
    grid.append(card)
  }
  if (!grid.children.length) grid.append(element('p',filter === 'Saved' && !list.length ?
    'Tap the heart on a poem to keep it here on this device.' : 'No matches. Try another title or filter.'))
}

dialog.addEventListener('close', () => dialog.classList.remove('reader'))

function showPoem(p) {
  const title = element('h2',p.title)
  title.id = 'heading'
  title.lang = 'hi'
  const detail = $('detail')
  detail.replaceChildren(element('small',p.type),title,element('div',p.roman + ' · Naveen Chourey','source'))
  if (p.text || p.excerpt) {
    const verse = element('blockquote',p.text || p.excerpt)
    verse.lang = 'hi'
    detail.append(verse)
  }
  if (p.images) {
    dialog.classList.add('reader')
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
      frame.append(img)
      pages.append(frame)
    }
    detail.append(element('p',p.source + ' · Listed by opening words','source'),zoom,pages)
  } else {
    detail.append(element('p',p.note),element('p',p.source,'source'))
  }
  if (p.url) {
    const link = element('a',p.type === 'Performance' ? 'Watch on YouTube ↗' :
      p.type === 'Excerpt' ? 'Read the Hindi report ↗' : 'Read the interview ↗')
    link.href = p.url
    link.target = '_blank'
    link.rel = 'noopener'
    detail.append(link)
  }
  dialog.showModal()
  dialog.scrollTop = 0
}

async function load() {
  try {
    const response = await fetch('./poems.json?v=3', {cache: 'no-cache'})
    if (!response.ok) throw Error()
    poems = (await response.json()).naveen
    if (poems.some(p => p.type === 'Poem') && !types.includes('Poem')) {
      const button = element('button','Poem')
      button.onclick = () => choose('Poem')
      document.getElementById('filters').append(button)
      types.push('Poem')
    }
    render()
    if (location.hash === '#favourites') $('saved').click()
  } catch {
    const retry = element('button','Couldn’t load poetry. Retry')
    retry.onclick = load
    grid.replaceChildren(retry)
  }
}
load()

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
