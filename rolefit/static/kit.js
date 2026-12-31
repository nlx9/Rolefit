import {safe,icon,label,copy} from './views.js'
export const $=id=>document.getElementById(id)
export const ar=()=>document.documentElement.lang==='ar'
export const L=(en,arab)=>ar()?arab:en
export const txt=k=>copy[k][ar()?1:0]
export const links=[
 ['overview','layout-grid','Overview','لوحة التحكم'],
 ['analyzer','scan-line','Analyzer','تحليل التوافق'],
 ['coach','wand-sparkles','Resume coach','مساعد السيرة'],
 ['builder','panels-top-left','Resume builder','تصميم السيرة'],
 ['versions','layers','Versions','نسخ السيرة'],
 ['discover','briefcase-business','Job matches','ترشيحات الوظائف'],
 ['comparison','list-filter','Compare jobs','مقارنة الوظائف'],
 ['radar','target','Skill radar','رادار المهارات'],
 ['roadmap','list-checks','Career roadmap','خطة التطوّر'],
 ['interview','circle-question-mark','AI interview','محاكي المقابلات'],
 ['simulation','flask-conical','What if?','محاكاة المهارات'],
 ['ats','scan-text','ATS check','فحص القراءة ATS'],
 ['history','history','Report history','سجل التقارير']
]
for(const [k,,en,arab] of links)copy[k]=[en,arab]
export const pages=links.map(x=>x[0]).filter(k=>!['analyzer','discover','coach','history'].includes(k))
export const link=(id,caption='',cls='pill')=>`<a class="${cls}" href="#${id}">${label(links.find(r=>r[0]===id)[1],caption||txt(id))}</a>`
export const btn=(id,caption,sym='',cls='pill',attrs='')=>`<button type="button" class="${cls}" data-lab="${id}" ${attrs}>${sym?label(sym,caption):caption}</button>`
export const tag=(r)=>`<span class="tag ${r.label}">${txt(r.label)}</span>`
export const pct=r=>r.job.skills.length?Math.round(100*r.matched.length/r.job.skills.length)+'%':'—'
export const meter=p=>`<div class="track"><i style="width:${p}%"></i></div>`
export const plot=(series)=>{
 const w=440,h=98
 if(!series.length)return ''
 const points=series.map((n,i)=>[8+(w-16)*(series.length===1?.5:i/(series.length-1)),h-10-(h-24)*n/100])
 const path=points.map(p=>p.join(',')).join(' ')
 return `<svg viewBox="0 0 440 104" class="trace" aria-hidden="true"><defs><linearGradient x1="0" x2="0" y1="0" y2="1" id="wash"><stop stop-color="#20bd88" stop-opacity=".34"/><stop offset="1" stop-color="#29d98a" stop-opacity=".015"/></linearGradient></defs>
 ${[14,51,88].map(y=>`<path d="M0 ${y}H440" stroke="currentColor" stroke-dasharray="4 5" opacity=".17"/>`).join('')}
 <polygon points="${points[0][0]},98 ${path} ${points.at(-1)[0]},98" fill="url(#wash)"/>
 <polyline points="${path}" fill="none" stroke="#12996c" stroke-width="3" stroke-linejoin="round"/>${points.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="white" stroke="#12996c" stroke-width="3"/>`).join('')}</svg>`
}
export function header(mode){
 const groups={0:L('Workspace','مساحة العمل'),5:L('Opportunities','الفرص'),8:L('Preparation','الاستعداد'),12:L('Activity','النشاط')}
 $('nav').innerHTML=links.map(([id,symbol],i)=>`${groups[i]?`<small>${groups[i]}</small>`:''}<a href="#${id}" ${mode===id?'aria-current="page"':''}>${label(symbol,txt(id))}</a>`).join('')
 $('current').innerHTML=`<bdi>Rolefit</bdi> ${icon('chevron-right')} <strong>${txt(mode)}</strong>`
 $('menu').innerHTML=icon('align-left')
 $('menu').ariaLabel=L('Navigation','القائمة')
 $('drawerClose').ariaLabel=txt('close')
 $('drawerClose').innerHTML=icon('x')
 $('theme').innerHTML=document.documentElement.dataset.theme==='night'
   ?'<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></svg>'
   :'<svg class="icon" viewBox="0 0 24 24"><path d="M20.8 14.2A9 9 0 0 1 9.8 3.1a9 9 0 1 0 11 11.1Z"/></svg>'
 $('theme').ariaLabel=$('theme').title=L('Switch theme','تغيير المظهر')
 $('device').innerHTML=label('shield-check',L('Local workspace','تشغيل محلي'))
 $('tools').innerHTML=[link('comparison'),link('roadmap'),link('interview'),link('radar')].join('')
}
export function banner(mode,detail,actions='',hero=''){
 const idx=links.findIndex(l=>l[0]===mode)
 return `<section class="lab-banner tone${idx%3}"><div><div class="lab-kicker">${label(links[idx][1],'ROLEFIT &nbsp; / &nbsp; '+String(idx+1).padStart(2,'0'))}</div>
 <h1>${txt(mode)}</h1><p>${detail}</p>${actions?`<div class="toolrow">${actions}</div>`:''}</div>${hero||art(idx)}</section>`
}
function art(i){
 const colors=['#c8fb79','#e8dcff','#98e4ec'],c=colors[i%3]
 let paths=''
 if(i===9){
  paths=Array.from({length:38},(_,k)=>{const n=15+100*Math.sin(k*.51)**2*Math.sin(Math.PI*k/38)**2;return `<rect x="${7*k+8}" y="${75-n/2}" width="4" rx="2" height="${n}" fill="${c}" opacity="${.62+.35*Math.sin(k)}"/>`}).join('')
 }else if(i===7){
  const poly=r=>Array.from({length:7},(_,j)=>[140+Math.sin(2*Math.PI*j/7)*r(j),75-Math.cos(2*Math.PI*j/7)*r(j)].join(',')).join(' ')
  paths=[24,47,70].map(r=>`<polygon points="${poly(()=>r)}" stroke="#ffffff55" fill="#ffffff08"/>`).join('')+`<polygon points="${poly(j=>[48,70,29,60,40,61,50][j])}" fill="#bcff9944" stroke="#caff92" stroke-width="2"/>`
 }else if(i===8||i===4||i===0){
  paths=`<path d="M8 120 Q40 120 66 84 T126 86 T190 61 T262 18" stroke="${c}" stroke-width="3" fill="none" stroke-dasharray="5 4"/>`+[[8,120],[66,84],[126,86],[190,61],[262,18]].map(([x,y],j)=>`<circle cx="${x}" cy="${y}" r="${j===4?16:10}" fill="${c}" opacity=".23"/><circle cx="${x}" cy="${y}" r="${j===4?9:5}" fill="${c}"/>`).join('')
 }else{
  paths=Array.from({length:6},(_,k)=>`<rect x="${24+k*39}" y="${115-((k+i)%6)*17}" width="25" height="${23+((k+i)%6)*17}" rx="8" fill="${c}" opacity="${.3+k*.13}"/>`).join('')
 }
 return `<svg class="lab-art" viewBox="0 0 280 150" aria-hidden="true">${paths}</svg>`
}
export const panel=(head,html,symbol='sparkles',classes='')=>`<section class="panel lab-panel ${classes}"><h2>${label(symbol,head)}</h2>${html}</section>`
export const valid=s=>s?.trim().length>=20 && (s.match(/[a-z]{2,}/gi)||[]).length>=4
export const context=(r)=>`<div class="context"><span>${icon('file-text')} <bdi>${safe(r.profile.role||txt('yours'))}</bdi></span>${icon('arrow-right')}<span>${icon('briefcase-business')} <bdi>${safe(r.job.title||txt('jobTitle'))}</bdi></span>${link('analyzer',txt('back'),'text-btn')}</div>`
export function saveText(name,value){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(value instanceof Blob?value:new Blob([value],{type:'text/plain;charset=utf-8'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
