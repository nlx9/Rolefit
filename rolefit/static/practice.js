import {safe,icon,label} from './views.js'
import {ar,L,txt,banner,panel,meter,link,btn} from './kit.js'

const prompts={
 intro:['Motivation','الدوافع'],
 project:['Project deep dive','مشروع من سيرتك'],
 technical:['Technical scenario','موقف تقني'],
 team:['Teamwork','العمل الجماعي'],
 learning:['Development','التطوير']
}
const criteria={
 topic:['Relevance','صلة الإجابة','Connect your answer to the specific question and skill.','اربط إجابتك بالسؤال والمهارة المطلوبة.'],
 action:['Ownership','دورك الشخصي','Describe one step you personally took or would take.','اذكر خطوة محددة عملتها أو هتعملها بنفسك.'],
 proof:['Evidence','دليل النتيجة','Give a real outcome or explain how you would verify it.','اذكر نتيجة حقيقية أو طريقة واضحة للتحقق منها.'],
 depth:['Detail','التفاصيل','Aim for at least 20 varied words with context and a decision.','استخدم ٢٠ كلمة متنوعة على الأقل واشرح السياق والقرار.']
}
function review(turn,answer){
 const result=turn.result
 const q=turn.question
 const missing=Object.keys(result.checks).filter(k=>!result.checks[k])
 const index=ar()?1:0
 return `<div class="feedback">
 <div class="rowline"><h3>${L('Answer review','مراجعة الإجابة')}</h3><strong class="grade" dir="ltr">${result.score}/100</strong></div>
 ${answer?`<blockquote dir="auto">${safe(turn.answer)}</blockquote>`:''}
 <div class="criteria">${Object.entries(result.checks).map(([k,value])=>`<div class="${value?'good':'miss'}">${label(value?'circle-check':'circle-minus',criteria[k][index])}<b>${value?25:0}/25</b></div>`).join('')}</div>
 ${result.copied?`<p>${L('Use your own words. This matches the question or the example.','استخدم كلماتك. الإجابة مطابقة للسؤال أو المثال.')}</p>`:''}
 ${result.repeated?`<p class="miss">${L('This answer repeats a previous response. Retry with an example specific to this question.','كررت إجابة سؤال سابق. جرّب تاني بمثال خاص بالسؤال الحالي.')}</p>`:''}
 ${result.passage?`<small>${L('Closest passage','أقرب جزء للسؤال')} · ${result.engine}</small><blockquote dir="auto">${safe(result.passage)}</blockquote>`:''}
 <p>${missing.map(k=>criteria[k][index+2]).join(' ')||L('Now try explaining a trade-off and why you rejected an alternative.','جرّب توضح ليه استبعدت بديل تاني وإيه اللي ضحّيت بيه.')}</p>
 <div class="tip"><b>${label('lightbulb',L('Example structure','مثال لطريقة الإجابة'))}</b>${safe(q.example[index])}</div>
 </div>`
}
export function interview(state){
 const idx=ar()?1:0
 const {turns,current}=state
 const item=turns[current]
 const title=banner('interview',L('Five questions built around your experience and target role. Answer in English or Arabic.','خمس أسئلة عن خبرتك والوظيفة المستهدفة. جاوب بالعربي أو الإنجليزي.'),link('coach')+link('roadmap'))
 if(!item) {
  const mean=Math.round(turns.reduce((n,x)=>n+x.result.score,0)/turns.length)
  return title+panel(L('Practice report','تقرير التدريب'),`<div class="rowline"><bdi class="huge">${mean}/100</bdi><div class="toolrow">${btn('print',txt('print'),'printer')}${btn('again',L('New round','تدريب جديد'),'rotate-ccw','primary')}</div></div>
  <p class="muted">${L('Average of five practice scores. Each check is worth 25 points. This does not verify technical correctness or predict hiring decisions.','متوسط خمس إجابات، كل معيار بـ٢٥ نقطة. التقييم التدريبي ما بيتأكدش من صحة المعلومات التقنية ومش توقع للقبول.')}</p>
  ${Object.entries(criteria).map(([k,v])=>{const n=turns.filter(x=>x.result.checks[k]).length;return `<div class="skillbar"><span>${v[idx]}</span>${meter(n*20)}<bdi>${n}/5</bdi></div>`}).join('')}
  ${turns.map((x,i)=>`<details class="review-turn"><summary>${i+1}. ${prompts[x.question.kind][idx]}<bdi>${x.result.score}/100</bdi>${icon('chevron-down')}</summary><h3>${safe(x.question.prompt[idx])}</h3>${review(x,true)}</details>`).join('')}`,'list-checks')
 }
 const q=item.question
 const engine=state.engine
 return title+`<div class="lab-grid practice"><div>${panel(prompts[q.kind][idx],`<div class="rowline"><small>${L('Question','السؤال')} ${current+1} / 5</small><bdi class="focus-skill">${safe(q.focus)}</bdi></div>
 ${meter(20*(current+(item.result?1:0)))}${q.excerpt?`<blockquote dir="ltr">${safe(q.excerpt)}</blockquote>`:''}
 <h3 class="question">${safe(q.prompt[idx])}</h3>
 <textarea id="response" maxlength="3500" dir="auto" aria-label="${L('Your answer','إجابتك')}" placeholder="${L('Explain what you did, how and why…','اشرح عملت إيه وإزاي وليه…')}" ${item.result?'readonly':''}>${safe(item.answer)}</textarea>
 ${item.result?review(item,false):''}
 <div class="toolrow end">${item.result?btn('retry',L('Try again','جرّب تاني'),'rotate-ccw')+btn('next',current===4?L('View report','اعرض التقرير'):L('Next question','السؤال التالي'),'arrow-right','primary'):btn('grade',L('Review answer','قيّم الإجابة'),'sparkles','primary')}</div>`,'circle-question-mark')}</div>
 <aside>${panel(L('Interview plan','خطة المقابلة'),turns.map((x,i)=>`<div class="turn ${i===current?'active':''}">${icon(x.result?'circle-check':i===current?'arrow-right':'clock')}${prompts[x.question.kind][idx]}<b>${x.result?.score??''}</b></div>`).join(''),'list-checks')}
 ${panel(L('Scoring guide','طريقة التقييم'),`<p class="muted">${engine} · ${L('Each check adds 25 points. Evidence and detail require relevance. Copied or repeated answers earn zero. Review technical facts separately.','كل معيار ٢٥ نقطة. الدليل والتفاصيل محتاجين صلة بالسؤال. نسخ المثال أو تكرار إجابة سابقة بياخد صفر. راجع المعلومات التقنية بشكل مستقل.')}</p><ul>${Object.values(criteria).map(c=>`<li>${c[idx+2]}</li>`).join('')}</ul>`,'lightbulb')}</aside></div>`
}
