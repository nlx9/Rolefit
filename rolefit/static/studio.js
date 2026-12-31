import {icon, label, safe, chips} from './views.js'

export const studioCopy = {
  coach:['Resume coach','مساعد السيرة'],
  openCoach:['Open resume coach','افتح مساعد السيرة'],
  coachHead:['Sharpen your <em>resume.</em>','طوّر <em>سيرتك الذاتية</em>'],
  coachSub:['Get line-by-line feedback on your English resume. Try a rewrite and see what changes before you save.','راجع جمل سيرتك الإنجليزية وجرّب صياغة أوضح وشوف تأثيرها قبل ما تحفظها.'],
  coachStart:['Review my resume','راجع سيرتي'],
  coachSteps:['Inside your review','هتراجع إيه؟'],
  c0:['Check the essentials','راجع الأساسيات'],
  cd0:['See nine writing checks and their point values.','شوف نتيجة ٩ معايير للكتابة ووزن كل واحد.'],
  c1:['Refine your wording','حسّن صياغة الجمل'],
  cd1:['Compare suggested edits with your original text.','قارن اقتراحات الصياغة بجملك الأصلية.'],
  c2:['Test the result','جرّب النتيجة'],
  cd2:['Recheck your draft and download a text copy.','أعد تقييم النسخة المعدّلة ونزّلها كملف نصي.'],
  writing:['Writing score','درجة الكتابة'],
  explanation:['Points for the checks below. They measure writing signals, not job suitability.','مجموع نقاط المعايير المتحققة تحت. دي مؤشرات للكتابة، والتوافق مع الوظيفة له تقييم منفصل.'],
  roleCheck:['Include a recognizable job title near the top.','اكتب مسمى وظيفي واضح في أول السيرة.'],
  contactCheck:['Include an email address or a phone number.','اكتب إيميل أو رقم تليفون للتواصل.'],
  sectionsCheck:['Label two sections, e.g. Skills and Experience (5 points each).','حط عنوانين زي Skills وExperience، كل واحد بـ٥ نقاط.'],
  skillsCheck:['Name a skill recognized by the dictionary.','اذكر مهارة عندك يقدر القاموس يتعرّف عليها.'],
  actionCheck:['Start a bullet with an action verb like Built or Led.','ابدأ نقطة بفعل واضح زي Built أو Led.'],
  proofCheck:['Name the skill in a line that starts with an action.','اذكر المهارة في جملة بتبدأ بفعل يوضح استخدمتها في إيه.'],
  metricCheck:['Give a real measure of impact or scale, e.g. hours saved or users served.','وضّح حجم الشغل برقم حقيقي، زي عدد المستخدمين أو الساعات اللي وفّرتها.'],
  directCheck:['Use an action verb and avoid vague openings like “Responsible for”.','استخدم فعل مباشر وابعد عن بدايات عامة زي Responsible for.'],
  lengthCheck:['Keep each sentence or bullet to 32 words or fewer.','خلّي كل جملة أو نقطة في حدود ٣٢ كلمة.'],
  words:['Words','كلمات'], actions:['Action lines','جمل بفعل'], metrics:['Measured results','جمل فيها أرقام'],sections:['Sections','أقسام'],
  checks:['Scoring checklist','تفاصيل التقييم'], stronger:['Lead with the action','ابدأ بالفعل اللي عملته'],
  clearer:['Make the sentence more direct','اختصر الصياغة'], headingEdit:['Use a clear skills heading','وضّح عنوان المهارات'],
  expand:['Spell out the abbreviation once','وضّح الاختصار أول مرة'],
  editHelp:['Check the meaning and tense before applying. Each preview tests one edit against the current draft.','راجع المعنى وزمن الفعل قبل التطبيق. كل معاينة بتجرّب تعديل واحد على النسخة الحالية.'],
  before:['Original','الأصل'], after:['Suggested','المقترح'], apply:['Apply edit','طبّق التعديل'],
  preview:['Suggested edits','تعديلات مقترحة'], locate:['Show in text','مكانها في النص'],
  noEdits:['No automatic rewrites for this draft. Use the checklist to guide your next edit.','مفيش صياغات تلقائية مناسبة للنص الحالي. راجع المعايير عشان تحدد التعديل الجاي.'],
  draft:['Your draft','نسختك'], download:['Download TXT','تنزيل TXT'], undo:['Undo','تراجع'],
  refresh:['Recheck draft','قيّم التعديل'], changed:['Draft changed. Recheck to update scores and suggestions.','غيّرت النص. اضغط قيّم التعديل عشان تحدّث الدرجات والاقتراحات.'],
  applied:['Draft updated','اتحدّثت النسخة'], changedFrom:['Since first review','من أول مراجعة'],
  reanalyze:['Analyze this draft','حلّل النسخة دي'], addJob:['Add a job','ضيف وصف وظيفة'],
  needsJob:['Add a complete English job description in Analyzer to preview match changes.','ضيف وصف وظيفة كامل بالإنجليزية في التحليل عشان تشوف تأثير التعديلات على التوافق.'],
  target:['Target role','الوظيفة المستهدفة'],
  next:['Next step','الخطوة الجاية'], allDone:['All nine checks passed. Verify the wording and facts.','عدّيت الـ٩ معايير. راجع صحة المعلومات والصياغة.'],
  gapTip:['If you used one of these skills, describe a specific project and its outcome in the draft.','لو استخدمت مهارة من دول فعلًا، اكتب في النسخة مشروع استخدمتها فيه ونتيجته.'],
  distribution:['Model scores by class','درجات فئات الموديل'],
  caution:['Extra Trees scores are not hiring probabilities.','درجات Extra Trees مش احتمالات قبول في الوظيفة.'],
  similarity:['Text similarity','تشابه النصين'],
  simHelp:['Cosine similarity of TF-IDF word vectors.','تشابه الكلمات بحساب Cosine على متجهات TF-IDF.'],
  noTerms:['Too few known terms to compare.','الكلمات المعروفة مش كفاية لحساب التشابه.'],
  notes:['Notes on your wording','ملاحظات على جملك'],
  highlight:['Select a highlighted phrase to see its note.','اضغط على جملة ملوّنة عشان تشوف ملاحظتها.'],
  showEdit:['Review suggestion','راجع الاقتراح'],
  noChange:['No point change','الدرجة ثابتة'],
  quantify:['Can you verify a number here? Add the volume of work, time saved or users reached.','عندك رقم موثّق هنا؟ ضيف حجم الشغل أو الوقت اللي وفّرته أو عدد المستخدمين.'],
  context:['Name the tool or skill you used to achieve this result.','وضّح الأداة أو المهارة اللي استخدمتها عشان توصل للنتيجة دي.'],
  shorten:['Split this long passage. Keep the action and tool together, then give the result.','قسّم الجملة الطويلة دي. اذكر الفعل والأداة مع بعض وبعدها وضّح النتيجة.'],
  specific:['Replace the general responsibility with what you actually delivered.','بدل وصف المسؤولية بشكل عام، اكتب بالضبط إيه اللي نفّذته.'],
  excerpts:['Skill evidence','أدلة المهارات من النص'],
  excerptTip:['Open a skill to compare its first mention in each text.','افتح أي مهارة وشوف أول ظهور ليها في كل نص.'],
  absent:['No mention detected in your resume.','ملقيناش ذكر للمهارة دي في سيرتك.'],
  newFile:['Change resume','تغيير السيرة'], scoreSame:['Unchanged','بدون تغيير'],
  blueprint:['Build an achievement bullet','اكتب إنجاز في سطر'],
  blueprintHelp:['Use only facts from your own work. The examples are hints.','استخدم معلومات حقيقية من شغلك. الأمثلة للتوضيح بس.'],
  did:['What did you do?','عملت إيه؟'], tool:['Which tool?','بأي أداة؟'], effect:['What changed?','إيه النتيجة؟'],
  insert:['Add to draft','أضف للنص'], added:['Added at the end. Move it to the right section, then recheck.','أضفت الجملة في الآخر. انقلها للقسم المناسب وقيّم التعديل.'],
}
export const coachSample = `Data Analyst with 3 years of experience
alex@example.com

Experience
• Responsible for building weekly dashboards in Power BI and SQL.
• I developed Python scripts in order to automate reporting.
• Supported the migration of reports to AWS.

Skills: SQL, Python, Power BI, AWS`

function topTip(data,t) {
  const gap = data.checks.find(c=>!c.ok)
  return gap ? t(gap.key) : t('allDone')
}
export function quickView(data,t) {
  return `<div class="quick"><div class="meter" style="--value:${data.score}%">${data.score}</div>
    <div><b>${t('writing')} · <bdi>${data.score}/100</bdi></b><p>${topTip(data,t)}</p></div>
    <a href="#coach" class="text-btn">${label('wand-sparkles',t('openCoach'))}${icon('arrow-right')}</a></div>`
}
export function startView(t) {
  return `<h2>${label('wand-sparkles',t('coachSteps'))}</h2>
    <div class="steps">${['list-checks','pencil-line','download'].map((s,i)=>`<div>${icon(s)}<p><strong>${t('c'+i)}</strong>${t('cd'+i)}</p></div>`).join('')}</div>`
}

const delta = n=>`<bdi class="diff ${n<0?'loss':''}">${n>0?'+':''}${n}</bdi>`
export function coachView(data,first,canUndo,t) {
  const {counts,score,checks,edits,match,missing}=data
  return `<div class="report-top"><button class="plain" data-do="change">${label('file-up',t('newFile'))}</button>
    <button class="primary" data-do="analyze">${label('scan-line',t(match?'reanalyze':'addJob'))}</button></div>
  <div class="coach-banner"><div class="meter" style="--value:${score}%">${score}</div>
    <div><h1>${t('coach')}</h1><p>${t('writing')} · <bdi>${score}/100</bdi> ${score!==first ? `${delta(score-first)} ${t('changedFrom')}`:''}</p></div>
    <div class="counters">${Object.entries(counts).map(([k,n])=>`<div><strong>${n}</strong>${t(k)}</div>`).join('')}</div></div>
  <div class="desk">
    <div class="left-pane">
      <section class="panel editor">
        <div class="panel-title"><h2>${label('pencil-line',t('draft'))}</h2><button class="text-btn" data-do="undo" ${canUndo?'':'disabled'}>${label('rotate-ccw',t('undo'))}</button></div>
        <div class="text-box"><div class="draft-area" dir="ltr"><div id="ink" aria-hidden="true"></div><textarea dir="ltr" aria-label="${t('draft')}" id="draft" maxlength="30000" spellcheck="true"></textarea></div>
        <div class="input-bar"><button class="text-btn" data-do="download">${label('download',t('download'))}</button><span id="draftCount"></span></div></div>
        <div id="inlineTip" aria-live="polite"></div>
        <div class="recheck" hidden><p class="muted">${t('changed')}</p><button class="primary" data-do="refresh">${t('refresh')}</button></div>
        <details class="builder"><summary>${label('plus',t('blueprint'))}${icon('chevron-down')}</summary>
        <p class="muted">${t('blueprintHelp')}</p>
        <form id="builder">${['did','tool','effect'].map((k,i)=>`<label>${t(k)}<input dir="ltr" required maxlength="200" placeholder="${['Built a dashboard','Power BI','saving 3 hours per week'][i]}"></label>`).join('')}
          <p dir="ltr" id="bullet"></p><button class="text-btn">${label('plus',t('insert'))}</button></form></details>
      </section>
      <section class="panel checklist"><h2>${label('list-checks',t('checks'))}</h2><p class="muted">${t('explanation')}</p>
      ${[...checks].sort((a,b)=>a.ok-b.ok).map(c=>`<div class="test ${c.ok?'pass':''}">${icon(c.ok?'circle-check':'circle-minus')}<span>${t(c.key)}</span><bdi>${c.earned}/${c.points}</bdi></div>`).join('')}</section>
    </div>
    <div class="right-pane">
      <section class="panel target"><div class="panel-title"><h2>${label('target',t('target'))}</h2>${match?`<span class="tag ${match}">${t(match)}</span>`:''}</div>
      ${match ? `<b dir="auto">${safe(data.target)}</b><p class="muted">${t(missing.length?'gapTip':'note')}</p><div class="chips gap">${chips(missing)}</div>` : `<p class="muted">${t('needsJob')}</p>`}</section>
      <section class="panel suggestions"><h2>${label('wand-sparkles',t('preview'))} <small>${edits.length}</small></h2>
        <p class="muted">${edits.length?t('editHelp'):t('noEdits')}</p>
        ${edits.map((e,i)=>`<article class="revision">
          <h3>${t(e.kind)}</h3>
          <div class="old"><small>${t('before')}</small><p dir="ltr">${safe(e.before)}</p></div>
          <div class="revised"><small>${t('after')}</small><p dir="ltr">${safe(e.after)}</p></div>
          <div class="forecast"><span>${t('writing')} · ${e.delta?`<bdi>${score} → ${score+e.delta}</bdi> ${delta(e.delta)}`:t('noChange')}</span>${match?`<span>${t(match)} ${icon('arrow-right')} ${t(e.match)}</span>`:''}</div>
          <div class="panel-title"><button data-do="locate" data-i="${i}" class="text-btn">${label('text-search',t('locate'))}</button>
          <button class="primary" data-do="apply" data-i="${i}">${label('check',t('apply'))}</button></div></article>`).join('')}
        ${data.notes.length?`<h3>${label('text-search',t('notes'))}</h3>${data.notes.map((note,i)=>`<div class="annotation"><p dir="ltr">${safe(note.before)}</p><p>${t(note.kind)}</p>
        <button class="text-btn" data-do="locate" data-note="${i}">${label('text-search',t('locate'))}</button></div>`).join('')}`:''}
        <div class="tip"><b>${label('lightbulb',t('next'))}</b><p>${topTip(data,t)}</p></div>
      </section></div></div>`
}

export function drawWaves(canvas) {
  const ctx=canvas.getContext('2d')
  canvas.width=2400
  canvas.height=540
  ctx.scale(2,2)
  const gradient=ctx.createLinearGradient(425,0,1200,0)
  gradient.addColorStop(0,'#9defb600')
  gradient.addColorStop(.35,'#afffad5a')
  gradient.addColorStop(1,'#f1ff997a')
  ctx.strokeStyle=gradient
  for(let i=0;i<26;i++){
    ctx.lineWidth=i%8===0?1.1:.5
    ctx.beginPath()
    ctx.moveTo(405,280+i*2)
    ctx.bezierCurveTo(670,300-i*7,660,12+i*5,915,116+i*4)
    ctx.bezierCurveTo(1090,187+i*6,1130,146-i*7,1240,128-i*7)
    ctx.stroke()
  }
  for(const [x,y,r] of [[570,208,2.5],[649,153,3],[1090,146,3],[1143,71,2],[672,60,2.3],[1027,232,2]]){
    ctx.fillStyle='#d2ffa2';ctx.shadowBlur=12;ctx.shadowColor='#c0ff6d'
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
  }
}
