import {icon, safe, chips} from './views.js'
import {$,L,ar,txt,banner,panel,meter,link,btn,plot,tag,pct,valid,context,saveText,pages} from './kit.js'
import {radar,roadmap,simulation} from './skills.js'
import {interview} from './practice.js'
import {builder,versions,preview,ats} from './drafts.js'
import {coachSample} from './studio.js'

const jobExample='Data Analyst with 4 years of experience in Python, SQL, Tableau, Power BI, Excel and AWS. Build customer reports and measure retention.'
const key='rolefit-drafts-1'
const saved=()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
const entries=saved()
let persist=localStorage.getItem(key)!==null
let oldIndex,newIndex,active,ctx,epoch=0
let resume='',job='',pair=null,practice=null,scenario=null,selection=[]
let sources=[],matches=[],custom='',progress={},layout=null
let draft='',sections=[],design='forest',proposal=null
const out=()=>$('career')
const service=(name,extra={})=>ctx.api('career/'+name,{resume,job,...extra})
const available=()=>valid($('resume').value)
const pendingError=e=>ctx.notify(e.error&&['long','short','english','format'].includes(e.error)?txt(e.error):txt('connection'))
const mark=()=>{oldIndex=Math.max(0,entries.length-2);newIndex=Math.max(0,entries.length-1)}
mark()
function sync(){
 if(!persist){localStorage.removeItem(key);return}
 try{localStorage.setItem(key,JSON.stringify(entries))}
 catch{ctx.notify(L('Storage full. These changes are in memory only.','المساحة مش كفاية. التغييرات دي في الذاكرة بس.'))}
}
export function remember(text,data,name=''){
 if(!text||(!name&&entries.at(-1)?.text===text))return
 entries.push({name:name||`${data.profile.role||'Resume'} · ${entries.length+1}`,score:data.score,text,date:Date.now()})
 if(entries.length>20)entries.shift()
 mark();sync()
}
export function sourceFile(info,editing=false){
 layout=info||null
 if(!editing){progress={};sources=[];custom=''}
 practice=null;pair=null;scenario=null;selection=[];sections=[];proposal=null;draft='';matches=[]
}
export function augmentStudio(){
 const target=$('studio').querySelector('.coach-banner')
 target.insertAdjacentHTML('afterend',`<div class="toolrow coach-tools">${link('builder',L('Edit & export','تعديل وتصدير'))}${link('ats')}${link('simulation')}${link('versions')}${link('roadmap')}</div>`)
}
export function enhanceReport(data,live){
 const single=$('output').querySelector('.single-report')
 if(single){
  const r=data.results[0]
  const alert=!r.matched.length&&r.job.skills.length&&r.label!=='low'?`<p class="caveat">${icon('circle-alert')} ${L('The model predicts a match without shared detected skills. Review the requirements manually.','الموديل توقّع توافق رغم عدم وجود مهارات مشتركة مكتشفة. راجع المتطلبات بنفسك.')}</p>`:''
  single.insertAdjacentHTML('afterend',alert+(live?`<div class="toolrow report-tools">${link('comparison')}${link('simulation')}${link('roadmap')}${link('interview')}</div>`:'')+radar(r,true))
 }else if(live){
  $('output').querySelector('h1').insertAdjacentHTML('afterend',btn('comparePicks',txt('comparison'),'layers','primary'))
 }
}
function overview(){
 const records=ctx.records(),first=records[0]?.results[0]
 const stats=[[txt('writing'),entries.length?entries.at(-1).score+'/100':'—','pencil-line'],[txt('versions'),entries.length,'layers'],[txt('history'),records.length,'history'],[L('Latest coverage','آخر تغطية'),first?pct(first):'—','target']]
 const cards=[['coach',L('Polish a line and test the impact.','حسّن جملة وجرّب تأثيرها.')],['comparison',L('Compare up to five roles.','قارن لحد خمس وظائف.')],['roadmap',L('Plan a project for each gap.','حدّد مشروع لكل مهارة ناقصة.')],['interview',L('Practice with five questions.','اتدرّب على خمس أسئلة.')]]
 return banner('overview',L('Your resume, job targets and next steps in one workspace.','سيرتك والوظائف اللي بتستهدفها وخطواتك الجاية في مكان واحد.'),link('analyzer')+link('coach'))+
 `<div class="stats">${stats.map(([name,value,s])=>`<div class="panel">${icon(s)}<small>${name}</small><strong dir="ltr">${value}</strong></div>`).join('')}</div>
 <div class="duo">${panel(L('Writing progress','تطور الكتابة'),entries.length?plot(entries.map(v=>v.score))+link('versions','', 'text-btn'):`<p class="muted">${L('Review a resume to start tracking changes.','راجع أول نسخة عشان تتابع التطور.')}</p>${link('coach')}`,'chart-no-axes-combined')}
 ${panel(L('Recent reports','آخر التقارير'),records.slice(0,3).map((v,i)=>`<a class="rowline recent" href="#history"><bdi>${safe(v.results[0].job.title||txt('jobTitle'))}</bdi>${tag(v.results[0])}</a>`).join('')||`<p class="muted">${txt('emptyBody')}</p>${link('analyzer')}`,'history')}</div>
 <div class="stats">${cards.map(([id,desc])=>`<div class="panel shortcut">${link(id,'','text-btn')}<small>${desc}</small></div>`).join('')}</div>`
}
function gate(needsJob){
 return banner(active,L('Choose the inputs for your session.','اختار مدخلات التجربة.'))+panel(needsJob?txt('addJob'):txt('resumeTitle'),`<p class="muted">${needsJob?L('Paste a role in Analyzer or browse the dataset. Your resume is ready.','السيرة جاهزة. الصق الوظيفة في التحليل أو اختار إعلان من الداتا.'):L('Upload a resume in Analyzer. It will follow you across tools.','ارفع سيرتك في التحليل وهتظهر معاك في باقي الأدوات.')}</p>
 <div class="toolrow">${link('analyzer',needsJob?txt('addJob'):txt('upload'),'primary')}${btn('demo',needsJob?L('Use a sample job','جرّب إعلان مثال'):txt('sample'),'flask-conical')}</div>`,'file-up','gate')
}
function comparison(){
 return banner('comparison',L('Compare 2–5 jobs against the same resume. Results are sorted by detected skill coverage.','قارن من وظيفتين لخمس بنفس السيرة. الترتيب حسب نسبة المهارات المشتركة.'),link('discover'))+
 panel(L('Selected roles','الوظائف المختارة'),`<div class="slots">${sources.map((s,i)=>`<div><bdi>${safe(s.split(/\n| with | to join /i)[0].slice(0,64))}</bdi>${btn('dropRole','','x','icon-button',`data-index="${i}" aria-label="${txt('remove')}"`)}</div>`).join('')}</div>
 <div class="role-entry"><textarea maxlength="30000" id="rolePaste" dir="auto" placeholder="${txt('jobPlaceholder')}">${safe(custom)}</textarea><div class="toolrow">${btn('addRole',L('Add role','ضيف وظيفة'),'plus')}${btn('recommend',L('Add recommended jobs','أضف الترشيحات'),'sparkles')}${btn('runComparison',L('Compare now','قارن دلوقتي'),'layers','primary')}</div></div>`,'briefcase-business')+
 `<div class="result-roles">${matches.map((r,i)=>`<section class="panel rank-card"><div class="rowline"><b class="number">${i+1}</b>${tag(r)}</div><h2 dir="auto">${safe(r.job.title||r.source.slice(0,60))}</h2>
 <strong class="huge">${pct(r)}</strong>${meter(parseInt(pct(r))||0)}<small>${txt('coverage')} · ${r.matched.length} / ${r.job.skills.length}</small>
 <p>${txt('experience')} · <bdi>${r.profile.years??'—'} / ${r.job.years??'—'}</bdi></p><p>${txt('similarity')} · <bdi>${r.similarity==null?'—':r.similarity+'%'}</bdi></p>
 <small>${txt('missing')}</small><div class="chips gap">${chips(r.missing)||'—'}</div><details><summary>${txt('jobTitle')} ${icon('chevron-down')}</summary><p dir="ltr">${safe(r.source)}</p></details>
 ${btn('targetRole',L('Analyze this job','حلّل الوظيفة'),'scan-line','pill',`data-index="${i}"`)}</section>`).join('')}</div>`
}
function addRole(s){
 s=s.trim()
 if(sources.length>=5||sources.includes(s)||!valid(s))return false
 sources.push(s);matches=[];return true
}
async function render(){
 if(active==='overview')return overview()
 if(active==='versions'){
  const changes=entries.length>=2?(await service('diff',{resume:entries[oldIndex].text,other:entries[newIndex].text})).changes:[]
  return versions(entries,oldIndex,newIndex,changes,persist)
 }
 if(!valid(resume))return gate(false)
 if(active==='comparison')return comparison()
 if(active==='builder'){
  if(!draft)draft=resume
  if(!sections.length&&valid(draft))sections=(await service('sections',{resume:draft})).sections
  return builder(draft,sections,design,job,proposal)
 }
 if(active==='interview'){
  if(!practice){
   const input=resume,target=job
   const q=await service('interview')
   if(input!==resume||target!==job)return ''
   practice={turns:q.questions.map(question=>({question,answer:''})),current:0,engine:q.engine}
  }
  return interview(practice)
 }
 if(active==='ats')return ats(await ctx.api('coach',{resume}),layout,resume,valid(job)?(await ctx.api('analyze',{resume,job})).results[0]:null)
 if(!valid(job))return gate(true)
 if(!pair){
  const input=resume,target=job
  const result=await ctx.api('analyze',{resume,job})
  if(input!==resume||target!==job)return ''
  pair=result.results[0]
 }
 if(active==='roadmap')return roadmap(pair,progress[job]||[])
 if(active==='simulation')return simulation(pair,scenario,selection)
 return banner('radar',L('Compare skill groups in your resume and the job.','قارن مجموعات المهارات في سيرتك والوظيفة.'),link('roadmap')+link('simulation'))+context(pair)+radar(pair)
}
async function paint(restore=false){
 const id=++epoch,y=window.scrollY
 try{
  const html=await render()
  if(id!==epoch)return
  out().innerHTML=html
  if(restore)window.scrollTo(0,y)
 }catch(e){
  if(id===epoch){out().innerHTML=gate(false);pendingError(e)}
 }
}
export function visit(mode){
 active=mode;epoch++
 if(!pages.includes(mode))return
 const next=$('resume').value, target=valid($('job').value)?$('job').value:''
 if(next!==resume||job!==target){
  if(next!==resume){draft='';sections=[];matches=[]}
  if(job!==target&&target&&!sources.includes(target))sources=[target,...sources].slice(0,5)
  job=target;resume=next;practice=null;pair=null;scenario=null;selection=[];proposal=null;matches=[]
 }
 if(mode==='comparison'&&!sources.length&&job)addRole(job)
 out().innerHTML=`<div class="loading">${txt('loading')}</div>`
 paint()
}
function updateSections(){
 draft=sections.join('\n\n')
 proposal=null
}
async function action(button){
 const what=button.dataset.lab,i=Number(button.dataset.index)
 if(['skillAxis','groupAxis'].includes(what)){
  const parent=button.closest('.lab-panel')
  parent.querySelector('.by-group').hidden=what==='skillAxis'
  parent.querySelector('.by-skill').hidden=what==='groupAxis'
  parent.querySelectorAll('.axis-tabs button').forEach(b=>b.classList.toggle('chosen',b===button))
  return
 }
 if(what==='print'){
  const closed=[...out().querySelectorAll('.review-turn:not([open])')]
  closed.forEach(x=>x.open=true)
  window.addEventListener('afterprint',()=>closed.forEach(x=>x.open=false),{once:true})
  window.print();return
 }
 if(what==='demo'){
  if(!valid(resume)&&resume.trim()&&!confirm(L('Replace your incomplete draft with a sample?','تستبدل النص الحالي بمثال؟')))return
  ctx.example(valid(resume)?resume:coachSample,job||jobExample)
  visit(active);return
 }
 if(what==='comparePicks'){
  sources=ctx.report().results.map(v=>v.job.description).slice(0,5)
  job=valid($('job').value)?$('job').value:''
  matches=[]
  location.hash='comparison'
  return
 }
 if(what==='saveVersion'){
  if(!available())return ctx.notify(L('Add a resume first.','ضيف سيرة الأول.'))
  const f=await ctx.api('coach',{resume})
  remember(resume,f,$('vname').value.trim()||`${f.profile.role||'Resume'} · ${entries.length+1}`)
 }
 if(what==='removeVersion'||what==='deleteAll'){
  if(!confirm(L('Delete selected version(s) from this workspace?','تمسح النسخ اللي اخترتها؟')))return
  if(what==='removeVersion')entries.splice(i,1)
  else entries.splice(0)
  mark();sync()
 }
 if(what==='restore'||what==='useDraft'){
  const text=what==='restore'?entries[i].text:draft
  if(!valid(text))return ctx.notify(txt('short'))
  if(text.length>30000)return ctx.notify(txt('long'))
  if(what==='restore'&&available()&&resume!==text&&!confirm(L('Replace the current draft with this version?','تستبدل السيرة الحالية بالنسخة دي؟')))return
  if(available()&&resume!==text)remember(resume,await ctx.api('coach',{resume}))
  ctx.toCoach(text,what==='restore')
  return
 }
 if(what==='runSim'){
  if(!selection.length)return ctx.notify(L('Select a skill first.','اختار مهارة الأول.'))
  scenario=(await service('simulate',{skills:selection})).preview
 }
 if(what==='dropRole'){sources.splice(i,1);matches=[]}
 if(what==='addRole'||what==='runComparison'&&custom.trim()){
  if(!addRole(custom))return ctx.notify(L('Use a distinct English job with 20+ characters. Maximum five.','ضيف إعلان مختلف بالإنجليزي من ٢٠ حرف على الأقل، وبحد أقصى ٥ وظائف.'))
  custom=''
 }
 if(what==='recommend'){
  const results=(await ctx.api('analyze',{resume,mode:'discover'})).results
  const was=sources.length
  for(const r of results)addRole(r.job.description)
  if(was===sources.length)ctx.notify(L('No more distinct jobs fit. Add a job manually or remove one.','مفيش إعلان جديد متاح. ضيف يدوي أو امسح اختيار.'))
 }
 if(what==='runComparison'){
  if(sources.length<2){await paint(true);return ctx.notify(L('Add at least two roles.','ضيف وظيفتين على الأقل.'))}
  const {results}=await service('compare',{jobs:sources})
  matches=results.map((v,i)=>({...v,source:sources[i]})).sort((a,b)=>(b.coverage??-1)-(a.coverage??-1))
 }
 if(what==='targetRole'){ctx.analyze(matches[i].source);return}
 if(what==='again'){practice=null}
 if(what==='grade'){
  const x=practice.turns[practice.current]
  if(!x.answer.trim())return ctx.notify(L('Write an answer first.','اكتب إجابة الأول.'))
  x.result=await service('grade',{answer:x.answer,turn:practice.current,prior:practice.turns.slice(0,practice.current).map(x=>x.answer)})
 }
 if(what==='retry')practice.turns[practice.current].result=null
 if(what==='next')practice.current++
 if(what==='design')design=button.dataset.design
 if(what==='discard'){draft=resume;sections=[];proposal=null}
 if(what==='split'){sections=(await service('sections',{resume:draft})).sections}
 if(what==='up'||what==='down'){
  const j=i+(what==='up'?-1:1)
  ;[sections[i],sections[j]]=[sections[j],sections[i]]
  updateSections()
 }
 if(what==='tailor')proposal=await service('tailor',{resume:draft})
 if(what==='useTailor'){draft=proposal.draft;sections=[];proposal=null}
 if(['pdf','docx','txt'].includes(what)){
  if(!valid(draft))return ctx.notify(txt('short'))
  if(what==='txt')return saveText('Rolefit-Resume.txt',draft)
  const {content}=await service('export',{resume:draft,format:what,design})
  const data=Uint8Array.from(atob(content),ch=>ch.charCodeAt(0))
  const file=new Blob([data],{type:'application/octet-stream'})
  if(!file.size)throw new Error('Empty export')
  return saveText('Rolefit-Resume.'+what,file)
 }
 await paint(true)
 if(what==='grade')out().querySelector('.feedback')?.scrollIntoView({block:'center'})
 if(what==='next'||what==='again')window.scrollTo(0,0)
 if(what==='runComparison')out().querySelector('.result-roles')?.scrollIntoView({block:'nearest'})
}
export function install(options){
 ctx=options
 document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-lab]')
  if(!b||b.disabled)return
  b.disabled=true
  out().inert=true
  try{await action(b)}catch(e){pendingError(e)}
  finally{out().inert=false;b.disabled=false}
 })
 out().oninput=e=>{
  const f=e.target
  if(f.id==='response')practice.turns[practice.current].answer=f.value
  if(f.id==='rolePaste')custom=f.value
  if(f.id==='builderText'){
   draft=f.value;sections=[];proposal=null
   $('order').innerHTML=`<small>${L('Detect sections again after editing.','اكتشف الأقسام تاني بعد التعديل.')}</small>`
   out().querySelector('.paired')?.remove()
   $('printSheet').innerHTML=preview(draft,design)
  }
 }
 out().onchange=e=>{
  const f=e.target
  if(f.id==='keep'){persist=f.checked;sync();return}
  if(f.id==='oldSelect')oldIndex=Number(f.value)
  else if(f.id==='newSelect')newIndex=Number(f.value)
  else if(f.dataset.step){
   progress[job]=[...out().querySelectorAll('[data-step]:checked')].map(el=>el.dataset.step)
  }else if(f.dataset.sim){
   selection=[...out().querySelectorAll('[data-sim]:checked')].map(el=>el.dataset.sim)
   scenario=null
  }else return
  paint(true)
 }
}
