"""Private mock interviews with a multilingual sentence encoder and inspectable practice checks."""
import re
from functools import lru_cache

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from coach import ACTION, CONTACT, METRIC, sentences
from matching import ENTITIES, job_details, parse_resume
from setup_interview import ROOT

# Topic-specific probes and concrete reasoning to look for.
PROBES=[
 ('SQL PostgreSQL MySQL SQLite Snowflake',
  'A join doubles the weekly totals. How would you isolate and fix the error?',
  'بعد دمج جدولين الإجمالي الأسبوعي اتضاعف. هتحدد السبب وتصلحه إزاي؟',
  'I would check row counts, duplicate keys and join cardinality, aggregate at the intended grain, then reconcile the totals with the source.',
  'راجع تكرار المفاتيح وعدد الصفوف قبل الدمج وبعده، واجمع البيانات على المستوى المطلوب وقارن الإجمالي بالمصدر.'),
 ('Python Pandas NumPy Spark ETL Airflow',
  'A daily data job starts using too much memory. How would you find the bottleneck and verify a fix?',
  'معالجة البيانات اليومية بقت بتستهلك ذاكرة كبيرة. إزاي تحدد السبب وتختبر الحل؟',
  'Profile peak memory and isolate the expensive transformation. Process smaller batches and compare output and memory against a fixed test input.',
  'قِس أعلى استهلاك للذاكرة، وحدد الخطوة المكلفة، وجرّب دفعات أصغر وقارن الناتج والاستهلاك على نفس البيانات.'),
 ('React JavaScript TypeScript HTML CSS Angular Vue.js UX UI Flutter Android',
  'Users abandon a slow form on mobile. How would you diagnose it and verify an improvement?',
  'المستخدمين بيسيبوا نموذج بطيء على الموبايل. هتكتشف السبب وتقيس التحسن إزاي؟',
  'Reproduce on a slower device, profile rendering and network requests, isolate an expensive step, then compare load time and completion rate.',
  'كرّر المشكلة على موبايل أبطأ وقِس وقت العرض والشبكة. عدّل خطوة واحدة وقارن الوقت ونسبة إكمال النموذج.'),
 ('AWS Kubernetes Docker Terraform Linux Azure Jenkins CI/CD GCP K8s',
  'A release increases service errors. How would you restore service and prevent a repeat?',
  'بعد إصدار جديد زادت أخطاء الخدمة. هترجع الخدمة إزاي وتمنع تكرار المشكلة؟',
  'Check logs and error rates, stop the rollout, roll back to a healthy version, verify recovery and add an automated health check.',
  'راجع السجلات ومعدل الأخطاء وأوقف النشر. ارجع لإصدار مستقر وتأكد من التعافي وضيف فحص تلقائي.'),
 ('Tableau Excel Power BI PowerPoint SEO',
  'Two team dashboards report different conversion rates. What would you check before presenting a number?',
  'لوحتين بيعرضوا معدلات تحويل مختلفة. هتراجع إيه قبل ما تعرض النتيجة؟',
  'Align the metric definition, denominator, date filters and refresh times. Trace a sample back to source records and document the agreed calculation.',
  'وحّد تعريف المؤشر والمقام والفترة وتوقيت التحديث. راجع عينة مع السجلات الأصلية ووثّق طريقة الحساب.'),
 ('Machine Learning Deep Learning Artificial Intelligence NLP TensorFlow PyTorch Scikit-learn',
  'Offline accuracy improved but performance on new data dropped. How would you investigate?',
  'الدقة زادت في الاختبار وقلّت مع بيانات جديدة. هتبحث عن السبب إزاي؟',
  'Check leakage and distribution shift. Compare a baseline on a time-based holdout, inspect errors by segment and monitor the live data.',
  'راجع تسريب البيانات واختلاف توزيعها. قارن بخط أساس على فترة أحدث وحلّل الأخطاء لكل فئة.'),
]
DEFAULT=('','How would you decide between two implementations and test your choice?',
 'هتختار بين حلّين إزاي وهتتأكد من اختيارك بإيه؟',
 'Define constraints, compare two approaches with a small prototype and test reliability, performance and maintenance cost.',
 'حدّد القيود وقارن الحلين بتجربة صغيرة واختبر الاعتمادية والأداء وتكلفة الصيانة.')


@lru_cache(maxsize=1)
def encoder():
    if not (ROOT/'model_quantized.onnx').exists() or not (ROOT/'tokenizer.json').exists():
        return None
    import onnxruntime as ort
    from tokenizers import Tokenizer
    tokenizer=Tokenizer.from_file(str(ROOT/'tokenizer.json'))
    tokenizer.enable_padding(pad_id=1,pad_token='<pad>')
    tokenizer.enable_truncation(max_length=128)
    config=ort.SessionOptions()
    config.intra_op_num_threads=2
    session=ort.InferenceSession(str(ROOT/'model_quantized.onnx'),sess_options=config,providers=['CPUExecutionProvider'])
    return tokenizer,session


def vectors(texts):
    engine=encoder()
    if not engine:
        return TfidfVectorizer(analyzer='char_wb',ngram_range=(3,5)).fit_transform(texts).toarray()
    tok,model=engine
    batch=tok.encode_batch(texts)
    feed={k:np.array([getattr(t,v) for t in batch],dtype=np.int64) for k,v in
          [('input_ids','ids'),('attention_mask','attention_mask'),('token_type_ids','type_ids')]}
    hidden=model.run(None,feed)[0]
    pooled=(hidden*feed['attention_mask'][:,:,None]).sum(axis=1)
    return pooled/np.maximum(1e-9,np.linalg.norm(pooled,axis=1,keepdims=True))


def questions(resume,job):
    profile=parse_resume(resume)
    target=job_details(job)
    role=target['title'] or profile['role'] or 'this role'
    common=[s for s in target['skills'] if s in profile['skills']]
    gaps=[s for s in target['skills'] if s not in profile['skills']]
    known=common or profile['skills'] or target['skills']
    lines=[s for s in sentences(resume) if 5<=len(s.split())<=36 and not CONTACT.search(s)
           and 'http' not in s and 'example.com' not in s]
    def rank(line):
        return (int(bool(ACTION.match(line)))+sum(bool(ENTITIES[s].search(line)) for s in known)
                +int(bool(METRIC.search(line))))
    quote=max(lines,key=rank,default='')[:210]
    skill=next((s for s in known if ENTITIES[s].search(quote)),known[0] if known else '')
    probe=next((p for p in PROBES if skill and (' '+skill.lower()+' ') in (' '+p[0].lower()+' ')),DEFAULT)
    topic=gaps[0] if gaps else (known[-1] if known else '')
    def q(kind,en,ar,model,arabic,focus='',excerpt=''):
        return dict(kind=kind,prompt=[en,ar],example=[model,arabic],focus=focus,excerpt=excerpt)
    return [
        q('intro',f'Why are you interested in {role}? Connect one requirement to something you have done.',
          f'إيه اللي جذبك لدور {role}؟ اربط متطلب واحد بحاجة نفّذتها.',
          'I am drawn to this role because of [responsibility]. I used [skill] to solve [problem]. The outcome was [evidence].',
          'مهتم بالدور بسبب [مسؤولية]. استخدمت [مهارة] عشان أحل [مشكلة]، والنتيجة كانت [دليل].',skill),
        q('project','Walk me through this example. What did you personally change and how did you measure the result?' if quote else 'Tell me about a project, your contribution and its outcome.',
          'اشرح المثال ده. إيه دورك بالتحديد وقست النتيجة إزاي؟' if quote else 'احكي عن مشروع، دورك فيه والنتيجة.',
          'Our team faced [constraint]. I owned [task], changed [specific step] and compared [measure] before and after.',
          'الفريق واجه [عائق]. مسؤوليتي كانت [مهمة] وغيّرت [خطوة محددة] وقارنت [مؤشر] قبل وبعد.',skill,quote),
        q('technical',(f'Working with {skill}, ' + probe[1][0].lower() + probe[1][1:]) if skill else probe[1],
          (f'باستخدام {skill}، ' if skill else '')+probe[2],probe[3],probe[4],focus=skill),
        q('team','Describe a disagreement about a project decision. How did you involve the team and reach a decision?',
          'احكي عن اختلاف في قرار مشروع. أشركت الفريق إزاي ووصلتوا لإيه؟',
          'I listened to both proposals and agreed on a success criterion with the team. We compared a small trial and reviewed its outcome together.',
          'سمعت الاقتراحين واتفقنا على معيار نجاح. جرّبنا الحلين على نطاق صغير وراجعنا النتيجة مع بعض.'),
        q('learning',f'How would you build and demonstrate your ability in {topic or "a new skill"} over the next two weeks?',
          f'إزاي هتطوّر مستواك في {topic or "مهارة جديدة"} خلال أسبوعين وتثبت اللي اتعلمته؟',
          'First I would study a working example. Next I would build a small project, ask for review and verify it against a measurable acceptance test.',
          'هبدأ بمثال شغال، وبعده هنفّذ مشروع صغير وأطلب مراجعة وأتأكد إنه بيعدّي اختبار واضح.',topic)
    ]


def evaluate(question,answer,prior=()):
    # Compare answer passages with both languages. A practice signal is not a correctness judgement.
    words=answer.split()
    chunks=[' '.join(words[i:i+54]) for i in range(0,len(words),54)][:12]
    refs=question['prompt']+question['example']
    if question['excerpt']:
        refs.append(question['excerpt'])
    v=vectors(refs+chunks)
    related=v[len(refs):]@v[:len(refs)].T
    affinities=related.max(axis=1)
    similarity=max(0,float(affinities.max()))
    tokens=re.findall(r'\w+',answer.casefold())
    diverse=len(set(tokens))>=7
    def normalized(s):
        return re.findall(r'\w+',s.casefold())
    exact_copy=any(tokens==normalized(s) for s in refs)
    repeated=any(tokens==normalized(s) for s in prior)
    action=re.search(r'\b(i|we|my|our|built|tested|compare|measure|review|identify|check|use|profile|analyze|verify|investigate|inspect|monitor|trace|evaluate|design)\b|أنا|احنا|قمت|عملت|استخدم|اشتغل|راجع|قارن|فحص|اختبر|جرّب|جرب|طوّر|نفذ|حلل|صمم|اتفق',answer,re.I)
    proof=METRIC.search(answer) or re.search(r'\b(result|saved|impact|metric|outcome|validated|verified|verify|measured|test|compare|improved|reduced|increased|before|after|success|baseline|accuracy|rate|logs|evidence)\b|نتيج|وفّر|بنسبة|اختبار|نجاح|زادت|قللت|قست|مؤشر|تأكد|تحقق|قبل|بعد|معدل|%|٪',answer,re.I)
    focused=question['focus'] and ENTITIES[question['focus']].search(answer)
    # The model is a similarity signal. Require evidence of the current task
    # rather than awarding credit for a generic answer with a common phrase.
    cues={
        'intro':r'role|interested|goal|motivat|responsibilit|position|opportunity|الدور|فرصة|مهتم|الوظيف|المجال|هدف',
        'team':r'team|disagree|colleague|conflict|together|feedback|discuss|زميل|زمل|فريق|خلاف|نقاش|اتفق|اختلاف',
        'learning':r'week|learn|study|practice|course|prototype|training|tutorial|أسبوع|اسبوع|تدريب|تعل|دراسة|كورس|مصدر|أدرس',
    }
    cue=cues.get(question['kind'])
    relevant=similarity>=(.40 if encoder() else .09) or bool(focused and similarity>.22)
    if cue:
        relevant=bool(re.search(cue,answer,re.I)) and (relevant or float(related[:,:2].max())>.28)
    enabled=diverse and not exact_copy and not repeated
    checks={'topic':bool(enabled and relevant),'action':bool(enabled and action),
            'proof':bool(enabled and proof),'depth':bool(enabled and len(tokens)>=20 and len(set(tokens))>=13)}
    if not checks['topic']:
        checks['proof']=checks['depth']=False
    return dict(score=sum(checks.values())*25,checks=checks,words=len(words),copied=exact_copy,repeated=repeated,
                engine='MiniLM' if encoder() else 'TF-IDF',
                passage=chunks[int(affinities.argmax())][:230] if checks['topic'] else '')
