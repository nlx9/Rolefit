"""Single-column exports from the editable draft (never modifies the uploaded file)."""
import re
from io import BytesIO
from html import escape
from pathlib import Path

from coach import HEADING
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Pt, RGBColor, Mm
from reportlab.lib.pagesizes import A4
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate

fonts=Path('C:/Windows/Fonts')
regular,bold='Helvetica','Helvetica-Bold'
if (fonts/'calibri.ttf').exists() and (fonts/'calibrib.ttf').exists():
    for name,file in [('Body','calibri.ttf'),('Strong','calibrib.ttf')]:
        pdfmetrics.registerFont(TTFont(name,str(fonts/file)))
    if (fonts/'georgiab.ttf').exists():
        pdfmetrics.registerFont(TTFont('Classic',str(fonts/'georgiab.ttf')))
    regular,bold='Body','Strong'


def export_document(text,fmt,design):
    color={'forest':'14644F','cobalt':'284EA2','ink':'242D38'}.get(design,'14644F')
    text=re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', '', text)
    rows=[line.strip() for line in text.splitlines() if line.strip()]
    stream=BytesIO()
    styles=[]
    for i,line in enumerate(rows):
        title=not i and len(line)<76
        section=bool(HEADING.fullmatch(line))
        size=24 if title else 12 if section else 11.5
        styles.append((line,title,section,size,color if title or section else '202D39'))
    if fmt=='docx':
        doc=Document()
        sect=doc.sections[0]
        sect.page_height,sect.page_width=Mm(297),Mm(210)
        sect.left_margin=sect.right_margin=Mm(19)
        sect.top_margin=sect.bottom_margin=Mm(16)
        for line,title,section,size,hue in styles:
            para=doc.add_paragraph()
            para.paragraph_format.space_before=Pt(13 if section else 0)
            para.paragraph_format.space_after=Pt(5)
            para.paragraph_format.keep_with_next=section
            if design=='cobalt' and (section or title):
                para.alignment=WD_ALIGN_PARAGRAPH.CENTER
            run=para.add_run(line)
            run.font.name='Georgia' if design=='ink' and (title or section) else 'Calibri'
            run.bold=section or title
            run.font.size=Pt(size)
            run.font.color.rgb=RGBColor.from_string(hue)
        doc.save(stream)
    else:
        doc=SimpleDocTemplate(stream,pagesize=A4,title='Resume',leftMargin=47,rightMargin=47,topMargin=39,bottomMargin=39)
        story=[]
        for line,title,section,size,hue in styles:
            heading='Classic' if design=='ink' and 'Classic' in pdfmetrics.getRegisteredFontNames() else bold
            style=ParagraphStyle('row',fontName=heading if section or title else regular,fontSize=size,
              alignment=TA_CENTER if design=='cobalt' and (section or title) else TA_LEFT,
              leading=size*1.4,spaceBefore=14 if section else 0,spaceAfter=5,textColor='#'+hue,keepWithNext=section)
            story.append(Paragraph(escape(line),style))
        doc.build(story)
    stream.seek(0)
    return stream
