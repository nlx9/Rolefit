import {safe,icon,chips} from './views.js'
import {ar,L,txt,banner,context,panel,meter,link,btn,pct} from './kit.js'

const categories=[
 ['Data','بيانات','SQL|PostgreSQL|Pandas|NumPy|MongoDB|MySQL|Redis|Kafka|SQLite|Snowflake|ETL|Hadoop|Spark|Airflow'],
 ['AI & ML','ذكاء آلي','Machine Learning|Artificial Intelligence|Deep Learning|TensorFlow|PyTorch|Scikit-learn|NLP|MLflow|Computer Vision|Statistical Modeling'],
 ['Cloud','سحابة','AWS|Azure|GCP|Docker|Kubernetes|Linux|Terraform|Ansible|Git|CI/CD|Jenkins|Prometheus|Grafana|Bash'],
 ['Web & UI','واجهات','HTML|CSS|React|React Native|Angular|Vue.js|UI|UX|Flutter|Android|iOS|Figma|Tailwind'],
 ['Insights','تحليلات','Excel|Power BI|Tableau|PowerPoint|SEO'],
 ['Code','برمجة','Python|Java|JavaScript|TypeScript|C++|C#|.NET|PHP|Rust|Go|Kotlin|Swift|Ruby'],
 ['Services','خدمات','']
]
const group=s=>{const i=categories.findIndex(c=>c[2].split('|').includes(s));return i<0?6:i}
const groups=list=>categories.map((_,i)=>list.filter(s=>group(s)===i))
export function radar(r,short=false){
 const cv=groups(r.profile.skills),jd=groups(r.job.skills)
 const max=Math.max(1,...cv.concat(jd).map(l=>l.length))
 const xy=(i,n)=>[220+125*n*Math.sin(2*Math.PI*i/7),191-125*n*Math.cos(2*Math.PI*i/7)]
 const polygon=fac=>categories.map((c,i)=>xy(i,fac(i)).join(',')).join(' ')
 const names=categories.map(c=>c[ar()?1:0])
 const svg=`<div class="polar"><svg viewBox="0 0 440 378" role="img" aria-label="${txt('radar')}" dir="ltr">
 ${[1,.8,.6,.4,.2].map(n=>`<polygon points="${polygon(()=>n)}" stroke="currentColor" stroke-opacity=".24" fill="currentColor" fill-opacity=".023"/>`).join('')}
 ${names.map((s,i)=>{const [x,y]=xy(i,1.33);return `<path d="M220 191L${xy(i,1).join(' ')}" stroke="currentColor" opacity=".24"/><text x="${x}" y="${y+5}" fill="currentColor" font-size="14" font-weight="650" text-anchor="middle">${s}</text>`}).join('')}
 ${[jd,cv].map((list,k)=>{const color=k?'#10aa7c':'#9978ee';return `<polygon points="${polygon(i=>list[i].length/max)}" stroke="${color}" stroke-width="3" stroke-linejoin="round" fill="${color}" fill-opacity=".20" ${k?'':'stroke-dasharray="6 3"'}/>${list.map((skills,i)=>{const [x,y]=xy(i,skills.length/max);return `<circle cx="${x}" cy="${y}" r="5" fill="${color}" stroke="white" stroke-width="1.6"><title>${names[i]} · ${txt(k?'yours':'required')} · ${skills.length} ${safe(skills.join(', '))}</title></circle>`}).join('')}`}).join('')}</svg>
 <div class="legend"><span>${txt('yours')}</span><span>${txt('required')}</span></div></div>`
 const body=`<div class="radar-grid">${svg}<div><p class="muted">${L('Counts of distinct skills per category. The outer ring is','كل محور بيعدّ المهارات المختلفة في المجال. الحلقة الخارجية تساوي')} ${max}. ${L('Counts do not measure proficiency. Expand a row to inspect the skills.','العدد ما بيقيسش مستوى الإتقان. افتح أي صف عشان تراجع المهارات.')}</p>
 ${names.map((name,i)=>`<details class="category"><summary>${name}<bdi>${cv[i].length} / ${jd[i].length}</bdi>${icon('chevron-down')}</summary>${[cv[i],jd[i]].map((s,k)=>`<p>${txt(k?'required':'yours')} · ${safe(s.join(', '))||'—'}</p>`).join('')}</details>`).join('')}
 </div></div>`
 const selection=r.job.skills.length>=3&&r.job.skills.length<=10?singleSkills(r):''
 return panel(txt('radar'),selection?`<div class="toolrow axis-tabs">${btn('skillAxis',L('Job requirements','متطلبات الوظيفة'),'target','pill chosen')}${btn('groupAxis',L('Skill groups','مجموعات المهارات'),'layers')}</div><div class="by-skill">${selection}</div><div class="by-group" hidden>${body}</div>`:body,'target',short?'embedded':'')
}

function singleSkills(r){
 const list=r.job.skills,n=list.length
 const position=(i,scale)=>[240+126*scale*Math.sin(2*Math.PI*i/n),195-126*scale*Math.cos(2*Math.PI*i/n)]
 const polygon=f=>list.map((s,i)=>position(i,f(s)).join(',')).join(' ')
 const size=s=>r.matched.includes(s)?1:0
 const svg=`<svg viewBox="0 0 480 396" role="img" aria-label="${txt('radar')}" dir="ltr">
 ${[1,.75,.5,.25].map(m=>`<polygon points="${polygon(()=>m)}" stroke="currentColor" stroke-opacity=".18" fill="currentColor" fill-opacity=".015"/>`).join('')}
 <polygon points="${polygon(()=>1)}" stroke="#9877ec" fill="#9877ec14" stroke-width="3" stroke-dasharray="6 4"/>
 <polygon points="${polygon(size)}" stroke="#13a67b" fill="#1ebc854d" stroke-width="3" stroke-linejoin="round"/>
 ${list.map((s,i)=>{const [x,y]=position(i,1.28),[a,b]=position(i,1)
 return `<path d="M240 195L${a} ${b}" stroke="currentColor" stroke-opacity=".16"/><circle cx="${a}" cy="${b}" r="6" fill="${size(s)?'#10aa7c':'#9877ec'}" stroke="white" stroke-width="1.8"/>
 <text x="${x}" y="${y+4}" text-anchor="middle" font-size="${s.length>15?11:14}" font-weight="650" fill="currentColor">${safe(s)}</text>`}).join('')}</svg>`
 return `<div class="radar-grid"><div class="polar">${svg}<div class="legend"><span>${txt('yours')}</span><span>${txt('required')}</span></div></div>
 <div><strong class="huge">${pct(r)}</strong><h3>${txt('coverage')} · <bdi>${r.matched.length}/${n}</bdi></h3>
 <p class="muted">${L('One axis per job skill. Green reaches the outer edge when the term is detected and the center otherwise. It measures mentions, not proficiency.','كل محور لمهارة مطلوبة. الأخضر بيوصل للطرف لو المهارة مذكورة وللمركز لو غايبة. الرسم بيقيس وجود المهارة في النص فقط.')}</p>
 ${list.map(s=>`<div class="axis-row ${size(s)?'good':'miss'}">${icon(size(s)?'circle-check':'circle-minus')}<bdi>${safe(s)}</bdi></div>`).join('')}</div></div>`
}

const practice=[
 ['Query a dataset, validate duplicates and document the schema.','استعلم عن بيانات وراجع التكرار ووثّق شكل الجداول.','https://www.postgresql.org/docs/current/tutorial.html'],
 ['Split a dataset, fit a baseline and compare test errors.','قسّم البيانات ودرّب نموذج مبدئي وقارن أخطاء الاختبار.','https://scikit-learn.org/stable/getting_started.html'],
 ['Deploy a small service in a sandbox and rehearse rollback.','شغّل خدمة في بيئة تجريبية واختبر الرجوع للإصدار السابق.','https://docs.docker.com/get-started/'],
 ['Build a responsive form and test it using only a keyboard.','نفّذ نموذج متجاوب واختبره باستخدام لوحة المفاتيح فقط.','https://developer.mozilla.org/en-US/docs/Learn_web_development'],
 ['Analyze a small dataset and present one decision with supporting evidence.','حلّل عينة بيانات واعرض قرار واحد مدعوم بدليل.','https://learn.microsoft.com/training/'],
 ['Build a small command-line tool with input validation and tests.','اعمل أداة صغيرة فيها تحقق من المدخلات واختبارات.','https://www.freecodecamp.org/learn/'],
 ['Build a small API with validation and document two test requests.','اعمل واجهة API فيها تحقق من البيانات ووثّق طلبين اختبار.','https://developer.mozilla.org/en-US/docs/Web/HTTP']
]
const docs={
 'Power BI':'learn.microsoft.com/power-bi/','PowerPoint':'support.microsoft.com/powerpoint','Excel':'support.microsoft.com/excel',
 'Tableau':'www.tableau.com/learn/training','AWS':'aws.amazon.com/training/','Azure':'learn.microsoft.com/training/azure/',
 'Python':'docs.python.org/3/tutorial/','Git':'git-scm.com/book/en/v2','JavaScript':'developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
 'React':'react.dev/learn','TypeScript':'www.typescriptlang.org/docs/','Node.js':'nodejs.org/en/learn',
 'Django':'docs.djangoproject.com/','Kubernetes':'kubernetes.io/docs/tutorials/','Terraform':'developer.hashicorp.com/terraform/tutorials',
 'Jenkins':'www.jenkins.io/doc/tutorials/','SEO':'developers.google.com/search/docs','Linux':'training.linuxfoundation.org/',
 'TensorFlow':'www.tensorflow.org/tutorials','PyTorch':'pytorch.org/tutorials/','Pandas':'pandas.pydata.org/docs/getting_started/',
 'Figma':'help.figma.com/','GCP':'cloud.google.com/learn','Java':'dev.java/learn/','C#':'learn.microsoft.com/dotnet/csharp/',
 'Flask':'flask.palletsprojects.com/','MongoDB':'www.mongodb.com/docs/','MySQL':'dev.mysql.com/doc/','Redis':'redis.io/docs/',
 'Angular':'angular.dev/tutorials','Vue.js':'vuejs.org/guide/','Swift':'www.swift.org/getting-started/'
}
const custom={
 'Terraform':['Provision a local container and review the plan before applying it.','جهّز حاوية محلية وراجع خطة الإنشاء قبل التنفيذ.'],
 'Jenkins':['Create a pipeline that builds, runs tests and stops on failure.','ابنِ مسار بيجهّز المشروع ويشغل الاختبارات ويقف عند الفشل.'],
 'PowerPoint':['Create a five-slide campaign review with one recommendation.','صمّم خمس شرائح عن أداء حملة وفي آخرها توصية واحدة.'],
 'Git':['Open a feature branch, resolve a conflict and review the diff.','افتح فرع جديد وحل تعارض وراجع فرق الكود.'],
 'SEO':['Audit page titles and search intent for three pages.','راجع العناوين ونية البحث في ثلاث صفحات.'],
 'SQL':['Join orders with customers and verify totals before and after the join.','اربط الطلبات بالعملاء وقارن الإجماليات قبل وبعد الربط.']
}
const prereq={'React':'JavaScript','TypeScript':'JavaScript','Node.js':'JavaScript','Django':'Python','Pandas':'Python','Machine Learning':'Python','Deep Learning':'Machine Learning','Kubernetes':'Docker','Jenkins':'Git','Terraform':'Linux','Power BI':'Excel','PostgreSQL':'SQL'}
const hours=[6,12,8,6,4,8,6]
export function roadmap(r,progress){
 const learning=r.missing.length>0
 const priority=learning?r.missing:r.matched
 const order=[]
 const add=s=>{
  if(order.includes(s))return
  if(prereq[s]&&priority.includes(prereq[s]))add(prereq[s])
  order.push(s)
 }
 priority.forEach(add)
 const done=order.filter(s=>progress.includes(s)).length
 const h=s=>hours[group(s)]
 const progressVal=order.length?Math.round(done/order.length*100):0
 const steps=order.map((s,i)=>{
  const g=group(s),recorded=progress.includes(s)
  const resource=docs[s]?'https://'+docs[s]:practice[g][2]
  const content=(custom[s]||practice[g])[ar()?1:0]
  return `<article class="checkpoint ${recorded?'complete':''}"><div class="number">${recorded?icon('check'):i+1}</div>
   <div><div class="rowline"><h3 dir="ltr">${safe(s)}</h3><b class="course-time">${h(s)} ${L('hours','ساعات')}</b></div>
   <small>${learning?L('Required · missing from resume','مطلوبة · غير مذكورة في السيرة'):L('Already mentioned · build evidence','مذكورة · وثّق استخدامها')}${prereq[s]?' · '+L('Useful first','أساس مفيد')+' '+prereq[s]:''}</small>
   <p>${L('Practice with','جرّب باستخدام')} <bdi>${safe(s)}</bdi> — ${content}</p>
   <div class="toolrow"><a class="text-btn" target="_blank" rel="noopener noreferrer" href="${resource}">${L('Study resource','مصدر للتعلّم')} ${icon('arrow-up-right')}</a>
   <label class="checkline"><input type="checkbox" data-step="${safe(s)}" ${recorded?'checked':''}>${L('Completed','خلصتها')}</label></div></div></article>`
 }).join('')
 return banner('roadmap',learning?L('Start with the missing requirements. Turn each one into a project you can show.','ابدأ بالمهارات الناقصة وحوّل كل واحدة لمشروع تقدر تعرضه.'):L('Build evidence for the skills in this job.','وثّق مهاراتك المطلوبة في الوظيفة بأمثلة عملية.'),link('simulation')+link('interview'))+context(r)+
 `<div class="lab-grid plan"><div>${panel(L('Practice plan','خطة التدريب'),steps||txt('noSkills'),'list-checks')}</div><aside>
 ${panel(L('Your progress','تقدّمك'),`<div class="huge">${progressVal}%</div>${meter(progressVal)}
 <p>${done} / ${order.length} ${L('completed','مكتمل')} · ${order.filter(s=>!progress.includes(s)).reduce((n,s)=>n+h(s),0)} ${L('hours left','ساعة متبقية')}</p><p class="muted">${L('Estimated practice time, not mastery. Progress stays in this browser tab and does not change your resume.','الوقت تقديري للتدريب. التقدّم محفوظ في التبويب ده، وإتمام خطوة مش بيعدّل السيرة.')}</p>${btn('print',txt('print'),'printer')}`,'chart-no-axes-combined')}
 ${panel(txt('matched'),`<div class="chips">${chips(r.matched)||txt('noneMatched')}</div>`,'circle-check')}
 </aside></div>`
}
export function simulation(r,preview,selected){
 const card=(key,item)=>`<div class="sim-card"><h3>${key}</h3><strong>${pct(item)}</strong>${meter(parseInt(pct(item))||0)}
 <p>${txt('coverage')} · <bdi>${item.matched.length} / ${item.job.skills.length}</bdi></p><span class="tag ${item.label}">${txt(item.label)}</span><p class="muted">${txt('similarity')} · ${item.similarity??'—'}${item.similarity==null?'':'%'}</p></div>`
 return banner('simulation',L('Try a hypothetical skill. Your actual draft and scores stay untouched.','جرّب تأثير تعلّم مهارة جديدة. نسختك الأصلية ودرجاتها بتفضل زي ما هي.'),link('roadmap'))+context(r)+
 panel(L('Skills to explore','المهارات اللي عايز تجرّبها'),`<div class="toolrow">${r.missing.map(s=>`<label class="skillpick"><input type="checkbox" data-sim="${safe(s)}" ${selected.includes(s)?'checked':''}>${safe(s)}</label>`).join('')||(r.job.skills.length?txt('full'):txt('noSkills'))}</div>
 <p class="muted">${L('We append the selected names to a temporary copy and run Extra Trees again. This tests wording, not acquired expertise.','بنضيف أسماء المهارات لنسخة مؤقتة ونشغّل الموديل عليها. التجربة بتقيس تأثير الكلام فقط.')}</p>
 ${r.missing.length?btn('runSim',L('Run simulation','شغّل المحاكاة'),'flask-conical','primary'):''}
 <div class="duo">${card(L('Current','الحالي'),r)}${preview?card(L('Hypothetical','الافتراضي'),preview):`<div class="sim-card placeholder">${icon('flask-conical')}${L('Run a scenario to compare results','شغّل المحاكاة عشان تقارن النتايج')}</div>`}</div>`,'flask-conical')
}
