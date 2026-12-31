import {safe,icon,chips} from './views.js'
import {L,txt,banner,panel,link,btn,plot,ar,valid,pct,tag} from './kit.js'

export function preview(text,design){
 const heading=/^(professional |technical |relevant |work |employment |selected |personal |career )?(experience|projects?|skills|summary|education|certifications?|employment history|internships?)\s*:?$/i
 return `<div dir="ltr" class="paper ${design}">${text.split('\n').filter(s=>s.trim()).map((s,i)=>`<p class="${!i&&s.length<76?'paper-name':heading.test(s.trim())?'paper-head':''}">${safe(s.trim())}</p>`).join('')}</div>`
}
export function builder(resume,sections,design,job,proposal){
 const hasJob=valid(job)
 return banner('builder',L('Prepare a tailored copy. Check every change before sending it to the coach.','رتّب السيرة للوظيفة وراجع التغييرات قبل ما تبعتها للمساعد.'),link('coach')+link('ats'))+
 `<div class="lab-grid build"><aside>
 ${panel(L('Layout & export','الشكل والتصدير'),`<div class="toolrow designs">${['forest','cobalt','ink'].map((name,i)=>btn('design',[L('Forest','أخضر'),L('Cobalt','أزرق'),L('Ink','أسود')][i],'',`pill ${name} ${name===design?'chosen':''}`,`data-design="${name}"`)).join('')}</div>
 <div class="toolrow">${btn('pdf','PDF','download','primary')}${btn('docx','Word','download')}${btn('txt','TXT','download')}</div>
 <p class="muted">${L('Exports use the text below in a clean, single-column layout. Original formatting is not retained.','التصدير بيستخدم النص الحالي بتصميم عمود واحد. تنسيق الملف الأصلي مش بيتنقل.')}</p>`,'file-text')}
 ${panel(L('Section order','ترتيب الأقسام'),`<p class="muted">${L('Move complete sections or edit the text directly.','حرّك أقسام كاملة أو عدّل النص مباشرة.')}</p><div id="order">${orderView(sections)}</div>${btn('split',L('Detect sections','اكتشف الأقسام'),'refresh-cw')}`,'layers')}
 ${panel(L('Tailor to the job','تخصيص للوظيفة'),`<p class="muted">${L('Prioritize sections and existing skills relevant to your job. No new claims are added.','رتّب الأقسام والمهارات الموجودة حسب إعلان الوظيفة من غير إضافة معلومات جديدة.')}</p>
 ${hasJob?btn('tailor',L('Preview tailored copy','عاين التخصيص'),'wand-sparkles','primary'):link('analyzer',txt('addJob'))}
 ${proposal?`<div class="paired"><p>${txt('coverage')} <bdi>${pct(proposal.baseline)} → ${pct(proposal.preview)}</bdi></p>${tag(proposal.baseline)} ${icon('arrow-right')} ${tag(proposal.preview)}
 ${proposal.draft===resume?`<p>${L('No reordering needed.','الترتيب مناسب بالفعل.')}</p>`:`<details open><summary>${txt('after')} ${icon('chevron-down')}</summary><pre dir="ltr">${safe(proposal.draft)}</pre></details>${btn('useTailor',L('Use in editor','طبّق في المحرر'),'check')}`}</div>`:''}`,'target')}
 </aside><div>
 ${panel(L('Editable copy','نسخة قابلة للتعديل'),`<textarea maxlength="30000" id="builderText" dir="ltr" aria-label="${txt('draft')}">${safe(resume)}</textarea><div class="toolrow">${btn('useDraft',L('Save & review','احفظ وراجع'),'check','primary')}${btn('discard',L('Reset to active draft','استرجع السيرة الحالية'),'rotate-ccw')}</div><small>${L('Save to make this your active resume.','احفظ عشان تستخدم النسخة دي في باقي الأدوات.')}</small>`,'pencil-line')}
 ${panel(L('Live preview','معاينة مباشرة'),`<div id="printSheet">${preview(resume,design)}</div>`,'scan-text')}
 </div></div>`
}
export function orderView(sections){
 return sections.map((s,i)=>`<div class="order-line"><span dir="auto">${safe(s.split('\n')[0].slice(0,32))}</span>${i?btn('up','↑','','move',`data-index="${i}" aria-label="${L('Move up','لأعلى')}"`):''}${i<sections.length-1?btn('down','↓','','move',`data-index="${i}" aria-label="${L('Move down','لأسفل')}"`):''}</div>`).join('')
}
export function versions(list,a,b,changes,persist){
 const opts=selected=>list.map((v,i)=>`<option value="${i}" ${i===selected?'selected':''}>${safe(v.name)} · ${v.score}/100</option>`).join('')
 const choice=(v,i)=>`<div class="version-row"><div><strong><bdi>${safe(v.name)}</bdi></strong><small>${new Date(v.date).toLocaleString(ar()?'ar-EG':'en',{dateStyle:'short',timeStyle:'short'})} · ${v.score}/100</small></div>
 <div class="toolrow">${btn('restore',L('Restore','استرجع'),'rotate-ccw','pill',`data-index="${i}"`)}${btn('removeVersion',txt('remove'),'trash-2','icon-button',`data-index="${i}" aria-label="${txt('remove')}"`)}</div></div>`
 const diff=changes.map(x=>`<div class="duo"><div class="old" dir="auto">${safe(x.removed)||'—'}</div><div class="revised" dir="auto">${safe(x.added)||'—'}</div></div>`).join('')
 return banner('versions',L('Compare checked drafts, see what changed or restore an earlier version.','قارن النسخ بعد المراجعة وشوف التغييرات واسترجع أي نسخة سابقة.'),link('coach')+link('builder'))+
 `<div class="lab-grid"><div>${panel(L('Saved drafts','النسخ المحفوظة'),`<p class="muted">${L('Up to 20 reviewed drafts stay in memory until refresh. Enable device storage only on a private computer.','آخر ٢٠ نسخة بعد المراجعة بتفضل في الذاكرة لحد تحديث الصفحة. فعّل الحفظ على جهاز شخصي فقط.')}</p>
 <label class="checkline"><input id="keep" type="checkbox" ${persist?'checked':''}>${L('Remember the resume text on this device','احفظ نصوص السير على الجهاز ده')}</label>
 <div class="toolrow"><input id="vname" placeholder="${L('Optional version name','اسم النسخة اختياري')}" maxlength="45">${btn('saveVersion',L('Save current','احفظ الحالية'),'plus','primary')}</div>
 ${[...list].reverse().map((v,i)=>choice(v,list.length-1-i)).join('')||`<p class="muted">${L('Open Resume coach to review a first draft.','افتح مساعد السيرة وراجع أول نسخة.')}</p>`}${list.length?btn('deleteAll',L('Delete all versions','مسح كل النسخ'),'trash-2'):''}`,'layers')}</div>
 <aside>${panel(L('Writing score over time','تغيّر درجة الكتابة'),list.length?`<bdi class="huge">${list.at(-1).score}/100</bdi>${plot(list.map(x=>x.score))}<small>${L('Across your saved drafts, oldest to newest.','كل النسخ المحفوظة من الأقدم للأحدث.')}</small>`:'—','chart-no-axes-combined')}
 ${panel(L('Compare versions','مقارنة نسختين'),list.length<2?L('Review or save a second draft to compare.','احفظ نسخة تانية عشان تقارن.'):`<div class="duo"><label>${txt('before')}<select id="oldSelect">${opts(a)}</select></label><label>${txt('after')}<select id="newSelect">${opts(b)}</select></label></div><p class="muted">${L('Writing score','درجة الكتابة')} <bdi>${list[a].score} → ${list[b].score}</bdi></p><div class="diff-view">${diff||L('Identical lines.','النص متطابق.')}</div>`,'files')}</aside></div>`
}
export function ats(data,layout,resume,r){
 const rows=[
 [L('Readable text','نص قابل للقراءة'),true,`${data.counts.words} ${txt('words')}`],
 [L('File structure','بنية الملف'),layout?.kind?true:null,layout?.kind?`${layout.kind} ${layout.pages?' · '+layout.pages+L(' pages',' صفحات'):''}`:L('Paste mode. Upload a file to inspect layout.','النص ملصوق. ارفع الملف لفحص التنسيق.')],
 [L('Images','الصور'),layout?.images==null?null:layout.images===0,layout?.images!=null?`${layout.images} · ${L('Keep important information in selectable text.','خلي المعلومات المهمة في نص قابل للتحديد.')}`:L('Not measured','لم يُفحص')],
 [L('Tables','الجداول'),layout?.tables==null?null:!layout.tables,layout?.tables!=null?`${layout.tables} · ${L('Check reading order after extraction.','راجع ترتيب القراءة بعد الاستخراج.')}`:L('Table count is available for DOCX.','متاح لملفات Word.')],
 [L('Possible columns','احتمال تعدد الأعمدة'),layout?.columns==null?null:!layout.columns,layout?.columns==null?L('Text PDFs only.','لملفات PDF النصية فقط.'):L('Estimated from PDF text positions. Inspect the reading order below.','تقدير بناءً على مواضع النص في PDF. راجع الترتيب تحت.')],
 ...data.checks.filter(x=>['sectionsCheck','contactCheck','roleCheck','skillsCheck'].includes(x.key)).map(x=>[txt(x.key),x.ok,`${x.earned} / ${x.points}`])
 ]
 return banner('ats',L('Check what a parser can read. This checklist cannot predict a specific hiring system.','راجع اللي قدر القارئ يستخرجه. النتيجة مش ضمان لاجتياز نظام توظيف معيّن.'),link('builder')+link('coach'))+
 `<div class="lab-grid"><div>${panel(L('Parsing checks','فحوصات القراءة'),rows.map(([name,ok,hint])=>`<div class="parse-row ${ok==null?'neutral':ok?'good':'miss'}">${icon(ok==null?'circle-minus':ok?'circle-check':'circle-alert')}<div><b>${name}</b><small>${hint}</small></div></div>`).join(''),'scan-text')}</div>
 <aside>${panel(L('Job keywords','كلمات الإعلان'),r?`<bdi class="huge">${pct(r)}</bdi><p>${txt('matched')}</p><div class="chips">${chips(r.matched)||'—'}</div><p>${txt('missing')}</p><div class="chips gap">${chips(r.missing)||'—'}</div>`:link('analyzer',txt('addJob')),'search')}
 ${panel(L('Reading order','ترتيب النص'),`<pre dir="ltr">${safe(resume)}</pre>`,'align-left')}</aside></div>`
}
