import { copy, dialogContent, resultsView, historyView, icon, safe, chips, label } from './views.js'
import {studioCopy,coachSample,coachView,quickView,startView,drawWaves} from './studio.js'
import {header,pages} from './kit.js'
import {install,visit,remember,sourceFile,augmentStudio,enhanceReport} from './career.js'
Object.assign(copy, studioCopy)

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

drawWaves(el('waves'))
let feedback, checkedText, baseline, checkedJob, scanTimer, generation=0
let revisions=[]

function quick() {
  el('quickReview').hidden = !feedback || mode==='coach' || checkedText!==el('resume').value
  el('quickReview').innerHTML = el('quickReview').hidden ? '' : quickView(feedback,t)
}

function resetReview(data=null) {
  clearTimeout(scanTimer)
  inkObserver?.disconnect()
  generation++
  revisions=[]
  feedback=data
  baseline=data?.score
  checkedJob=''
  checkedText=data?el('resume').value:''
  el('studio').replaceChildren()
  quick()
  if(!data && el('resume').value.trim().length>=20) {
    const token=generation
    scanTimer=setTimeout(async()=>{
      const resume=el('resume').value
      try {
        const result=await api('coach',{resume})
        if(token===generation) resetReview(result)
      } catch { /* The form displays validation errors on submit. */ }
    },450)
  }
}

function annotateDraft(draft) {
  const ink=el('ink')
  const tip=el('inlineTip')
  const ranges=[...feedback.edits,...feedback.notes].sort((a,b)=>a.offset-b.offset)
  const nodes=[]
  let start=0
  for(const item of ranges) {
    if(item.offset<start) continue
    const mark=document.createElement('mark')
    mark.className=item.after?'rewrite':'comment'
    mark.textContent=item.before
    nodes.push(checkedText.slice(start,item.offset),mark)
    start=item.offset+item.before.length
  }
  ink.replaceChildren(...nodes,checkedText.slice(start)+'\n')
  const sync=()=>{
    ink.style.width=draft.clientWidth+'px'
    ink.style.transform=`translateY(-${draft.scrollTop}px)`
  }
  const hint=()=>{
    const at=draft.selectionStart
    const item=ranges.find(x=>x.offset<=at&&x.offset+x.before.length>at)
    if(!item) {
      tip.textContent=ranges.length?t('highlight'):''
      return
    }
    tip.innerHTML=`<span>${t(item.kind)}</span>`
    if(item.after) tip.innerHTML+=`<button data-do="jump" data-i="${feedback.edits.indexOf(item)}" class="text-btn">${label('arrow-up-right',t('showEdit'))}</button>`
  }
  draft.onscroll=sync
  draft.onclick=hint
  draft.onkeyup=hint
  draft.onselect=hint
  tip.textContent=ranges.length?t('highlight'):''
  sync()
  return sync
}

let inkObserver
function updateDraft() {
  const value=el('draft').value
  const dirty=value!==checkedText
  el('draftCount').textContent=`${value.length.toLocaleString('en-US')} / 30,000`
  el('studio').classList.toggle('dirty',dirty)
  el('studio').querySelector('.recheck').hidden=!dirty
  el('studio').querySelector('[data-do=undo]').disabled=!dirty&&!revisions.length
  for(const btn of el('studio').querySelectorAll('[data-do=apply],[data-do=locate]')) btn.disabled=dirty
}

function showCoach() {
  el('studio').innerHTML=coachView(feedback,baseline,!!revisions.length,t)
  augmentStudio()
  const draft=el('draft')
  draft.value=el('resume').value
  inkObserver?.disconnect()
  inkObserver=new ResizeObserver(annotateDraft(draft))
  inkObserver.observe(draft)
  draft.oninput=()=>{
    el('resume').value=draft.value
    textMode=true
    fileInfo=null
    updateDraft()
  }
  updateDraft()
  const builder=el('builder')
  builder.oninput=()=>{
    const [a,b,c]=Array.from(builder.querySelectorAll('input'),input=>input.value.trim().replace(/[.,;]+$/,''))
    el('bullet').textContent=a&&b&&c ? `• ${a} using ${b}, ${c}.` : ''
  }
  builder.onsubmit=e=>{
    e.preventDefault()
    const line=el('bullet').textContent
    if(!line) return
    if((draft.value+'\n'+line).length>30000) return notify(t('long'))
    draft.value+='\n'+line
    draft.oninput()
    builder.reset()
    builder.oninput()
    builder.parentElement.open=false
    draft.focus()
    draft.setSelectionRange(draft.value.length-line.length,draft.value.length)
    draft.scrollTop=draft.scrollHeight
    notify(t('added'))
  }
}

async function reviewDraft(value,action='open') {
  if(pending) return
  generation++
  clearTimeout(scanTimer)
  const target=el('job').value
  const job=target.trim().length>=20 && (target.match(/[a-z]{2,}/gi)||[]).length>=4?target:''
  setBusy(true)
  el('studio').inert=true
  try {
    const result=feedback&&value===checkedText&&job===checkedJob ? feedback : await api('coach',{resume:value,job})
    if(action==='undo' && revisions.at(-1)===value) revisions.pop()
    else if(checkedText && value!==checkedText) revisions=[...revisions.slice(-29),checkedText]
    if(value!==el('resume').value) {
      textMode=true
      fileInfo=null
      el('resume').value=value
    }
    baseline??=result.score
    checkedText=value
    checkedJob=job
    feedback=result
    remember(value,result)
    screen='studio'
    draw()
    if(action==='open') window.scrollTo(0,0)
    else {
      notify(`${t('applied')} · ${t('writing')} ${feedback.score}/100`)
      el('studio').scrollIntoView({block:'start'})
    }
    return true
  } catch(e) {
    if(screen==='input') errorAt('resume',e.error||'connection')
    else notify(t(e.error||'connection'))
    return false
  } finally {
    setBusy(false)
    el('studio').inert=false
  }
}

el('studio').onclick=async e=>{
  const button=e.target.closest('[data-do]')
  if(!button||pending) return
  const action=button.dataset.do
  const draft=el('draft')
  const current=draft.value
  if(action==='refresh') return reviewDraft(current,'refresh')
  if(action==='jump') {
    const btn=el('studio').querySelectorAll('[data-do=apply]')[Number(button.dataset.i)]
    btn.focus({preventScroll:true})
    btn.closest('.revision').scrollIntoView({block:'center'})
    return
  }
  if(action==='undo') return reviewDraft(current!==checkedText?checkedText:revisions.at(-1),'undo')
  if(action==='change') {
    screen='input'
    draw()
    return window.scrollTo(0,0)
  }
  if(action==='download') {
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([current],{type:'text/plain;charset=utf-8'}))
    a.download='Rolefit-resume.txt'
    a.click()
    return setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  if(action==='analyze') {
    if(current!==checkedText && !await reviewDraft(current,'refresh')) return
    const run=Boolean(feedback.match)
    history.pushState(null,'','#analyzer')
    navigate()
    if(run) el('analysis').requestSubmit()
    else el('job').focus()
    return
  }
  const edit=button.hasAttribute('data-note')?feedback.notes[Number(button.dataset.note)]:feedback.edits[Number(button.dataset.i)]
  if(!edit||current!==checkedText) return
  const {before,after,offset}=edit
  const end=offset+before.length
  if(current.slice(offset,end)!==before) return notify(t('changed'))
  if(action==='apply') return reviewDraft(current.slice(0,offset)+after+current.slice(end),'apply')
  draft.focus()
  draft.setSelectionRange(offset,end)
  // Measure the wrapped prefix, including the textarea's actual font and width.
  const mirror=draft.cloneNode()
  mirror.removeAttribute('id')
  mirror.style.cssText=`position:absolute;visibility:hidden;overflow:hidden;width:${draft.clientWidth}px;height:0;min-height:0`
  mirror.value=current.slice(0,offset)
  draft.after(mirror)
  draft.scrollTop=Math.max(0,mirror.scrollHeight-draft.clientHeight/2)
  mirror.remove()
  draft.scrollIntoView({block:'center'})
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
  el('reset').hidden = !el('resume').value && (mode !== 'analyzer' || !el('job').value)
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
      <p>${label('circle-check', t('readFile'))} · ${t('writing')} <bdi>${feedback?.score}/100</bdi></p>
      <div class="chips">${chips(fileInfo.profile.skills.slice(0, 5))}</div>
      <div class="attached-actions"><button class="text-btn" type="button" data-action="edit">${label('pencil-line',t('review'))}</button>
      ${mode==='coach'?'':`<a class="text-btn" href="#coach">${label('wand-sparkles',t('openCoach'))}</a>`}</div>`
  }
  updateCounts()
}

function workspace() {
  const finder = mode === 'discover'
  const coaching = mode === 'coach'
  el('art').src=`/static/assets/${finder?'match':coaching?'coach':'analyzer'}.png`
  el('headline').innerHTML = t(coaching?'coachHead':finder ? 'discoverHead' : 'head')
  el('subtitle').textContent = t(coaching?'coachSub':finder ? 'discoverSub' : 'sub')
  el('coachLink').hidden=coaching
  el('coachLink').innerHTML=t('openCoach')+icon('arrow-up-right')
  el('coachEmpty').hidden=!coaching
  el('coachEmpty').innerHTML=startView(t)
  quick()
  el('sample').innerHTML = label('flask-conical', t('sample'))
  el('resumeTitle').innerHTML = label('file-text', t('resumeTitle'))
  el('jobTitle').innerHTML = label('briefcase-business', t('jobTitle'))
  el('browseJobs').innerHTML = label('search', t('browseJobs'))
  el('jobPanel').hidden = finder||coaching
  el('finder').hidden = !finder
  el('finder').innerHTML = `<h2>${label('briefcase-business', t('recommend'))}</h2>
    <div class="steps">${['search','layers','list-checks'].map((name, i) =>
    `<div>${icon(name)}<p><strong>${t('step' + i)}</strong>${t('stepText' + i)}</p></div>`).join('')}</div>`
  el('privacy').innerHTML = label('shield-check', t('privacy'))
  el('reset').innerHTML = label('rotate-ccw', t('reset'))
  el('drop').innerHTML = `<span class="upload-icon"><i>PDF</i><i>DOCX</i>${icon('cloud-upload')}</span>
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
    : `${label('sparkles', t(mode==='coach'?'coachStart':mode === 'discover' ? 'find' : 'analyze'))}${icon('arrow-right')}`
}

function draw() {
  document.documentElement.lang = language
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
  document.title = 'Rolefit — ' + t(mode)
  header(mode)
  el('help').innerHTML = label('circle-help', t('how'))
  el('help').setAttribute('aria-label',t('how'))
  el('language').innerHTML = label('globe', language === 'ar' ? 'English' : 'العربية')
  el('close').innerHTML = icon('x')
  el('close').setAttribute('aria-label',t('close'))
  el('workspace').hidden = screen !== 'input'
  el('studio').hidden = screen !== 'studio'
  if(screen==='studio') showCoach()
  el('output').hidden = screen !== 'report'
  el('history').hidden = screen !== 'history'
  el('career').hidden = screen !== 'career'
  visit(mode)
  if (screen === 'input') workspace()
  if (screen !== 'studio') inkObserver?.disconnect()
  if (screen === 'history') el('history').innerHTML = historyView(records, t, language)
  if (screen === 'report') {
    el('output').innerHTML = resultsView(report, t, previous)
    enhanceReport(report,previous==='input')
  }
}

function navigate() {
  document.body.classList.remove('nav-open')
  mode = ['discover','history','coach',...pages].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'analyzer'
  screen = pages.includes(mode)?'career':mode === 'history' ? 'history' : 'input'
  draw()
  window.scrollTo(0, 0)
  if(mode==='coach' && el('resume').value.trim().length>=20) reviewDraft(el('resume').value)
}
window.addEventListener('hashchange', navigate)
document.querySelector('header').addEventListener('click', e => {
  const link = e.target.closest('a')
  if (!link) return
  if (pending) e.preventDefault()
  else if (link.hash === location.hash) navigate()
})

el('language').onclick = () => {
  const fields=screen==='studio'?[...el('builder').querySelectorAll('input')].map(input=>input.value):[]
  const expanded=fields.length&&el('builder').parentElement.open
  const position=el('draft')?.scrollTop
  language = language === 'ar' ? 'en' : 'ar'
  localStorage.setItem('rolefit-language', language)
  draw()
  if(fields.length) {
    el('builder').parentElement.open=expanded
    el('builder').querySelectorAll('input').forEach((input,i)=>{input.value=fields[i]})
    el('builder').oninput()
    el('draft').scrollTop=position
  }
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
    sourceFile(result.layout)
    fileInfo = { name: file.name, profile: result.profile }
    el('resume').value = result.text
    resetReview(result.feedback)
    textMode = false
    errorAt('resume', '')
    changeMode()
    if(mode==='coach') {
      setBusy(false)
      await reviewDraft(el('resume').value)
    }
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
  if (field === 'resume') {
    sourceFile(null)
    fileInfo = null
    resetReview()
  }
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
  sourceFile(null)
  el('resume').value = ''
  el('job').value = ''
  el('file').value = ''
  textMode = false
  fileInfo = null
  resetReview()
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
    sourceFile(null)
    el('resume').value = mode==='coach'?coachSample:example.resume
    resetReview()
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
  for (const field of mode !== 'analyzer' ? ['resume'] : inputs) {
    if (el(field).value.trim().length < 20) return errorAt(field, 'short')
  }
  if(mode==='coach') return reviewDraft(el('resume').value)
  setBusy(true)
  try {
    const data = await api('analyze', { mode, resume: el('resume').value, job: el('job').value })
    if (!data.results.length) return errorAt('resume','noMatches')
    const entry = {mode, results:data.results, date: Date.now()}
    const summary={...entry,results:data.results.map(({evidence,...rest})=>rest)}
    records = [summary, ...records].slice(0, 12)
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
    sourceFile(null)
    fileInfo = null
    el('resume').value = ''
    resetReview()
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
function replaceResume(value){
  fileInfo=null
  textMode=true
  el('resume').value=value
  resetReview()
  updateCounts()
}
install({
  api,notify,records:()=>records,report:()=>report,
  example(value,job){
    if(!el('resume').value.trim())sourceFile(null)
    replaceResume(value)
    el('job').value=job
  },
  toCoach(value,restoring){
    if(restoring)sourceFile(null)
    else sourceFile(null,true)
    replaceResume(value)
    location.hash='coach'
  },
  analyze(job){
    el('job').value=job
    history.pushState(null,'','#analyzer')
    navigate()
    el('analysis').requestSubmit()
  }
})
el('theme').onclick=()=>{
  const val=document.documentElement.dataset.theme==='night'?'day':'night'
  localStorage.setItem('rolefit-theme',val)
  document.documentElement.dataset.theme=val
  header(mode)
}
el('menu').onclick=()=>document.body.classList.add('nav-open')
el('drawerClose').onclick=el('shade').onclick=()=>document.body.classList.remove('nav-open')
window.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('nav-open')})
navigate()
