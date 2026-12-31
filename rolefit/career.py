"""Career tools use the frozen classifier. What-if text never replaces the supplied resume."""
import re
from base64 import b64encode
from io import BytesIO
from difflib import SequenceMatcher
from flask import request
from coach import insights, HEADING
from matching import ENTITIES, job_details, parse_resume, predict, report
from interview import questions, evaluate, encoder
from resume_export import export_document


def layout(data, suffix):
    info = dict(kind=suffix[1:].upper(), images=0, tables=None, columns=None, pages=None)
    if suffix == ".docx":
        from docx import Document
        doc = Document(BytesIO(data))
        info.update(images=len(doc.inline_shapes), tables=len(doc.tables))
    if suffix == ".pdf":
        from pypdf import PdfReader
        doc = PdfReader(BytesIO(data))
        info.update(pages=len(doc.pages), columns=False)
        for page in doc.pages:
            objects = page.get("/Resources", {})
            if hasattr(objects, "get_object"):
                objects = objects.get_object()
            items = objects.get("/XObject", {})
            if hasattr(items, "get_object"):
                items = items.get_object()
            info["images"] += sum(v.get_object().get("/Subtype") == "/Image" for v in items.values())
            lines = []
            width = float(page.mediabox.width)

            def visit(text, cm, tm, font, size):
                if len(text.strip()) >= 16:
                    x = tm[4]*cm[0] + tm[5]*cm[2] + cm[4]
                    lines.append(x / max(width, 1))

            page.extract_text(visitor_text=visit)
            if sum(x > .45 for x in lines) >= 4 and sum(x < .35 for x in lines) >= 4:
                info['columns'] = True
    return info


def paired(resume, jobs):
    profile = parse_resume(resume)
    results = []
    for job, scores in zip(jobs, predict(resume,jobs)):
        item = report(profile, job_details(job), scores)
        insights(resume,job,item)
        item['coverage'] = round(100*len(item['matched'])/len(item['job']['skills'])) if item['job']['skills'] else None
        results.append(item)
    return results


def tailor(text, target):
    """Reorder existing sections and skill entries. Preserve facts, dates and line content."""
    required = [ENTITIES[k] for k in target['skills']]
    chunks = split_sections(text)
    def relevance(block):
        return sum(bool(p.search(block)) for p in required)
    for i,chunk in enumerate(chunks):
        if re.match(r'(?i)^(technical )?skills\b',chunk):
            pieces = re.split(r'(:[ \t]*|\n)',chunk,1)
            if len(pieces)==3 and '\n' not in pieces[2] and '(' not in pieces[2]:
                values = pieces[2].rstrip('.').split(',')
                if len(values)>1:
                    values = sorted(map(str.strip,values),key=relevance,reverse=True)
                    chunks[i]=pieces[0]+pieces[1]+', '.join(values)+('.' if chunk.endswith('.') else '')
    # Keep introduction and summary first. Only change the order of whole named sections.
    head=[c for c in chunks if not HEADING.match(c) or re.match(r'(?i)^(professional )?summary',c)]
    body=[c for c in chunks if c not in head]
    return '\n\n'.join(head+sorted(body,key=relevance,reverse=True))


def split_sections(text):
    starts = [0]+[m.start() for m in HEADING.finditer(text) if m.start()>0]+[len(text)]
    return [text[a:b].strip() for a,b in zip(starts,starts[1:]) if text[a:b].strip()]


def register(app,validate):
    @app.post('/api/career/<tool>')
    def career(tool):
        data=request.get_json(silent=True)
        if not isinstance(data,dict):
            return {'error':'short'},400
        resume=data.get('resume')
        job=data.get('job','')
        issue=validate(resume)
        if issue:
            return {'error':issue},422
        if tool=='compare':
            jobs=data.get('jobs')
            if not isinstance(jobs,list) or not 2<=len(jobs)<=5:
                return {'error':'short'},422
            for item in jobs:
                if validate(item):
                    return {'error':validate(item)},422
            return {'results':paired(resume,jobs)}
        if tool=='export':
            fmt=data.get('format')
            if fmt not in ('docx','pdf'):
                return {'error':'format'},422
            file=export_document(resume,fmt,data.get('design'))
            # Transfer as JSON so browser PDF handlers cannot intercept the fetch.
            return {'content':b64encode(file.getvalue()).decode('ascii')}
        if tool=='sections':
            return {'sections':split_sections(resume)}
        if tool=='diff':
            other=data.get('other')
            if validate(other):
                return {'error':'short'},422
            a,b=resume.splitlines(),other.splitlines()
            changes=[]
            for tag,i,j,k,l in SequenceMatcher(None,a,b).get_opcodes():
                if tag!='equal':
                    changes.append({'removed':'\n'.join(a[i:j]),'added':'\n'.join(b[k:l])})
            return {'changes':changes}
        if tool=='interview' and not job:
            return {'questions':questions(resume,''),'engine':'MiniLM' if encoder() else 'TF-IDF'}
        if tool=='grade':
            answer=data.get('answer')
            turn=data.get('turn')
            if not isinstance(answer,str) or not answer.strip() or len(answer)>3500 or type(turn)!=int or not 0<=turn<5:
                return {'error':'short'},422
            if job and validate(job):
                return {'error':validate(job)},422
            prior=data.get('prior',[])
            if not isinstance(prior,list) or len(prior)>turn or not all(isinstance(x,str) and len(x)<=3500 for x in prior):
                return {'error':'format'},422
            return evaluate(questions(resume,job)[turn],answer,prior)
        if validate(job):
            return {'error':validate(job)},422
        if tool=='interview':
            return {'questions':questions(resume,job),'engine':'MiniLM' if encoder() else 'TF-IDF'}
        if tool=='simulate':
            base=paired(resume,[job])[0]
            selected=data.get('skills',[])
            if not isinstance(selected,list) or not all(isinstance(s,str) and s in base['missing'] for s in selected):
                return {'error':'format'},422
            candidate=resume
            if selected:
                candidate+='\nSkills: '+', '.join(dict.fromkeys(selected))
            if len(candidate)>30000:
                return {'error':'long'},422
            return {'baseline':base,'preview':paired(candidate,[job])[0]}
        if tool=='tailor':
            candidate=tailor(resume,job_details(job))
            if len(candidate)>30000:
                return {'error':'long'},422
            return {'draft':candidate,'baseline':paired(resume,[job])[0],'preview':paired(candidate,[job])[0]}
        return {'error':'format'},404
