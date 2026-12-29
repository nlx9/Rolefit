import { copy, dialogContent, resultsView, historyView, icon, safe, chips, label } from './views.js'

const el = id => document.getElementById(id)
const inputs = ['resume', 'job']
const maxFile = 5 * 1024 * 1024
let language = localStorage.getItem('rolefit-language') === 'ar' ? 'ar' : 'en'
let mode = 'analyzer'
let screen = 'input'
let textMode = false
let fileInfo = null
let pending = false
let modal = ''
let catalog = []
let report = null
let previous = 'input'
let records = JSON.parse(sessionStorage.getItem('rolefit-history') || '[]')
let timeout

for (const rings of document.querySelectorAll('.rings')) {
  for (let i = 1; i <= 9; i++) {
    const line = document.createElement('i')
    line.style.setProperty('--dist', `-${i * 10 + i * i}px`)
    line.style.setProperty('--opacity', (0.23 - i * 0.022).toFixed(3))
    rings.append(line)
  }
}

function t(key) {
  return copy[key][language === 'ar' ? 1 : 0]
}

function notify(message) {
  clearTimeout(timeout)
  el('notice').textContent = message
  el('notice').hidden = false
  timeout = setTimeout(() => { el('notice').hidden = true }, 3700)
}

function errorAt(field, key) {
  const box = el(field + 'Error')
  box.textContent = key ? t(key) : ''
  box.hidden = !key
  el(field).setAttribute('aria-invalid', String(Boolean(key)))
  if (key) {
    const focus = field === 'resume' && !textMode ? el('drop') : el(field)
    focus.focus()
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }
}

async function api(url, data) {
  const options = data ? { method: 'POST', body: data } : {}
  if (data && !(data instanceof FormData)) {
    options.body = JSON.stringify(data)
    options.headers = { 'Content-Type': 'application/json' }
  }
  const response = await fetch('/api/' + url, options)
  const result = await response.json()
  if (!response.ok) throw result
  return result
}

function updateCounts() {
  for (const field of inputs) {
    const length = el(field).value.length
    el(field + 'Count').textContent = `${length.toLocaleString('en-US')} / 30,000`
  }
  el('reset').hidden = !el('resume').value && (mode === 'discover' || !el('job').value)
}

function changeMode() {
  el('resumeBox').hidden = !textMode
  el('uploadArea').hidden = textMode
  el('switchInput').innerHTML = textMode
    ? label('file-up', t('upload')) : fileInfo ? label('file-up', t('changeFile')) : label('align-left', t('pasteText'))
  el('drop').hidden = Boolean(fileInfo)
  el('attached').hidden = !fileInfo
  if (fileInfo) {
    el('attached').innerHTML = `
      <div class="file-name">${icon('file-text')}<strong dir="auto">${safe(fileInfo.name)}</strong>
        <button class="icon-button" type="button" data-action="remove" aria-label="${t('remove')}">${icon('x')}</button>
      </div>
      <p>${label('circle-check', t('readFile'))}</p>
      <div class="chips">${chips(fileInfo.profile.skills.slice(0, 5))}</div>
      <button class="text-btn" type="button" data-action="edit">${label('pencil-line',t('review'))}</button>`
  }
  updateCounts()
}

function workspace() {
  const finder = mode === 'discover'
  el('headline').innerHTML = t(finder ? 'discoverHead' : 'head')
  el('subtitle').textContent = t(finder ? 'discoverSub' : 'sub')
  el('sample').innerHTML = label('flask-conical', t('sample'))
  el('resumeTitle').innerHTML = label('file-text', t('resumeTitle'))
  el('jobTitle').innerHTML = label('briefcase-business', t('jobTitle'))
  el('browseJobs').innerHTML = label('search', t('browseJobs'))
  el('jobPanel').hidden = finder
  el('finder').hidden = !finder
  el('finder').innerHTML = `<h2>${label('briefcase-business', t('recommend'))}</h2>
    <div class="steps">${['search','layers','list-checks'].map((name, i) =>
    `<div>${icon(name)}<p><strong>${t('step' + i)}</strong>${t('stepText' + i)}</p></div>`).join('')}</div>`
  el('privacy').innerHTML = label('shield-check', t('privacy'))
  el('reset').innerHTML = label('rotate-ccw', t('reset'))
  el('drop').innerHTML = `<span class="upload-icon">${icon('cloud-upload')}</span>
    <strong>${t('drop')}</strong><span>${t('or')} <u>${t('browse')}</u></span>
    <small>${t('formats')}</small>`
  for (const field of inputs) {
    el(field).placeholder = t(field + 'Placeholder')
    document.querySelector(`[data-paste="${field}"]`).innerHTML = label('clipboard', t('paste'))
    errorAt(field, '')
  }
  changeMode()
  setBusy(false)
}

function setBusy(busy, task = 'processing') {
  pending = busy
  for (const control of document.querySelectorAll('#analysis button,#analysis textarea,#sample,#language')) {
    control.disabled = busy
  }
  el('submit').innerHTML = busy
    ? `<i class="spinner"></i>${t(task)}`
    : `${label('sparkles', t(mode === 'discover' ? 'find' : 'analyze'))}${icon('arrow-right')}`
}

function draw() {
  document.documentElement.lang = language
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
  document.title = 'Rolefit — ' + t(mode)
  el('nav').innerHTML = [['analyzer','scan-line'], ['discover','briefcase-business'], ['history','history']]
    .map(([name, symbol]) => `<a href="#${name}" ${mode === name ? 'aria-current="page"' : ''}>
      ${label(symbol,t(name))}</a>`).join('')
  el('help').innerHTML = label('circle-help', t('how'))
  el('help').setAttribute('aria-label',t('how'))
  el('language').innerHTML = label('globe', language === 'ar' ? 'English' : 'العربية')
  el('close').innerHTML = icon('x')
  el('close').setAttribute('aria-label',t('close'))
  el('workspace').hidden = screen !== 'input'
  el('output').hidden = screen !== 'report'
  el('history').hidden = screen !== 'history'
  if (screen === 'input') workspace()
  if (screen === 'history') el('history').innerHTML = historyView(records, t, language)
  if (screen === 'report') el('output').innerHTML = resultsView(report, t, previous)
}

function navigate() {
  mode = ['discover','history'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'analyzer'
  screen = mode === 'history' ? 'history' : 'input'
  draw()
  window.scrollTo(0, 0)
}
window.addEventListener('hashchange', navigate)
document.querySelector('header').addEventListener('click', e => {
  const link = e.target.closest('a')
  if (!link) return
  if (pending) e.preventDefault()
  else if (link.hash === location.hash) navigate()
})

el('language').onclick = () => {
  language = language === 'ar' ? 'en' : 'ar'
  localStorage.setItem('rolefit-language', language)
  draw()
}

function switchInput() {
  if (textMode && el('resume').value && !fileInfo) {
    el('file').click()
    return
  }
  textMode = !textMode
  errorAt('resume', '')
  changeMode()
  if (textMode) el('resume').focus()
}
el('switchInput').onclick = () => {
  if (fileInfo && !textMode) el('file').click()
  else switchInput()
}

async function upload(file) {
  if (!file || pending) return
  el('file').value = ''
  if (!/\.(pdf|docx|txt)$/i.test(file.name)) return errorAt('resume', 'format')
  if (file.size > maxFile) return errorAt('resume', 'size')
  const body = new FormData()
  body.append('file', file)
  setBusy(true, 'reading')
  try {
    const result = await api('parse', body)
    fileInfo = { name: file.name, profile: result.profile }
    el('resume').value = result.text
    textMode = false
    errorAt('resume', '')
    changeMode()
  } catch (e) {
    errorAt('resume', e.error || 'connection')
  } finally {
    el('file').value = ''
    setBusy(false)
  }
}
el('drop').onclick = () => el('file').click()
el('file').onchange = () => upload(el('file').files[0])
el('uploadArea').ondragover = e => {
  e.preventDefault()
  el('uploadArea').classList.add('over')
}
el('uploadArea').ondragleave = () => el('uploadArea').classList.remove('over')
el('uploadArea').ondrop = e => {
  e.preventDefault()
  el('uploadArea').classList.remove('over')
  upload(e.dataTransfer.files[0])
}

function inputChanged(field) {
  if (field === 'resume') fileInfo = null
  errorAt(field, '')
  updateCounts()
}
for (const input of inputs) el(input).oninput = () => inputChanged(input)
for (const button of document.querySelectorAll('[data-paste]')) {
  button.onclick = async () => {
    const field = button.dataset.paste
    const target = el(field)
    target.focus()
    try {
      const text = await navigator.clipboard.readText()
      if (!text) return notify(t('clipboard'))
      if (text.length > 30000) return errorAt(field, 'long')
      target.value = text
      inputChanged(field)
    } catch {
      notify(t('clipboard'))
    }
  }
}

function reset() {
  el('resume').value = ''
  el('job').value = ''
  el('file').value = ''
  textMode = false
  fileInfo = null
  workspace()
}
el('reset').onclick = reset

function showModal(type) {
  modal = type
  el('dialogTitle').textContent = t(type)
  el('dialogBody').innerHTML = dialogContent(type, t)
  el('dialog').showModal()
}
el('close').onclick = () => el('dialog').close()
el('dialog').addEventListener('click', e => {
  if (e.target === el('dialog')) el('dialog').close()
})
el('help').onclick = () => showModal('how')

async function loadSample() {
  setBusy(true, 'loading')
  try {
    const example = await api('sample')
    el('resume').value = example.resume
    if (mode === 'analyzer') el('job').value = example.job
    textMode = true
    fileInfo = null
    changeMode()
    errorAt('job','')
    errorAt('resume','')
    el('analysis').scrollIntoView({behavior:'smooth',block:'nearest'})
  } catch {
    notify(t('connection'))
  } finally {
    setBusy(false)
  }
}
el('sample').onclick = () => {
  if (el('resume').value || (mode === 'analyzer' && el('job').value)) showModal('replace')
  else loadSample()
}

async function filterJobs() {
  const input = el('filter')
  const value = input.value.trim()
  try {
    const list = await api('jobs?q=' + encodeURIComponent(value))
    if (el('filter') !== input || value !== input.value.trim()) return
    catalog = list
  } catch {
    if (el('choices')) el('choices').textContent = t('connection')
    return
  }
  el('choices').innerHTML = catalog.map(job =>
    `<button class="choice" data-id="${job.id}"><span><strong>${safe(job.title)}</strong>
    <small>${safe(job.skills.slice(0, 5).join(' · ')) || t('viewJob')}</small></span>${icon('plus')}</button>`
  ).join('') || `<p class="muted">${t('noJobs')}</p>`
}

el('browseJobs').onclick = () => {
  showModal('browseJobs')
  el('filter').focus()
  el('filter').oninput = filterJobs
  filterJobs()
}

function saveHistory() {
  sessionStorage.setItem('rolefit-history', JSON.stringify(records))
}
function openReport(data, from) {
  previous = from
  report = data
  screen = 'report'
  draw()
  window.scrollTo(0, 0)
}

el('analysis').onsubmit = async e => {
  e.preventDefault()
  if (pending) return
  for (const field of mode === 'discover' ? ['resume'] : inputs) {
    if (el(field).value.trim().length < 20) return errorAt(field, 'short')
  }
  setBusy(true)
  try {
    const data = await api('analyze', { mode, resume: el('resume').value, job: el('job').value })
    if (!data.results.length) return errorAt('resume','noMatches')
    const entry = {mode, results:data.results, date: Date.now()}
    records = [entry, ...records].slice(0, 12)
    saveHistory()
    openReport(entry, 'input')
  } catch (e) {
    errorAt(e.field || 'resume', e.error || 'connection')
  } finally {
    setBusy(false)
  }
}

document.addEventListener('click', e => {
  const target = e.target.closest('button')
  if (!target) return
  const {action, id, record, choice} = target.dataset
  if (id !== undefined) {
    el('job').value = catalog.find(job => job.id === Number(id)).description
    errorAt('job', '')
    updateCounts()
    el('dialog').close()
  }
  if (record !== undefined) openReport(records[Number(record)], 'history')
  if (choice !== undefined) {
    const job = report.results[Number(choice)].job
    el('job').value = job.description
    if (location.hash === '#analyzer') navigate()
    else location.hash = 'analyzer'
  }
  if (action === 'edit') switchInput()
  if (action === 'remove') {
    fileInfo = null
    el('resume').value = ''
    errorAt('resume', '')
    changeMode()
  }
  if (action === 'clear') showModal('clear')
  if (action === 'confirm') {
    el('dialog').close()
    if (modal === 'clear') {
      records = []
      saveHistory()
      draw()
    } else loadSample()
  }
  if (action === 'cancel') el('dialog').close()
  if (action === 'print') {
    const closed = [...document.querySelectorAll('.job-detail:not([open])')]
    closed.forEach(card => { card.open = true })
    window.addEventListener('afterprint', () => {
      closed.forEach(card => { card.open = false })
    }, {once: true})
    window.print()
  }
  if (action === 'back') navigate()
  if (action === 'new') {
    reset()
    if (mode === 'history') location.hash = 'analyzer'
    else navigate()
  }
})
navigate()
