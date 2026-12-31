"""Local regression tests for the career workspace."""
from base64 import b64decode
from io import BytesIO
import unittest
from docx import Document
from pypdf import PdfReader

from app import app
from career import split_sections
from interview import encoder

class CareerTools(unittest.TestCase):
    cv = ("Noor Sherif\nData Analyst\nnoor@example.com\nSummary\n2 years of experience in reporting.\n"
          "Skills\nGit, SQL, Excel\nExperience\nBuilt a dashboard using SQL for 50 users.\n"
          "Education\nBSc in Statistics")
    job = "Data Analyst with 3 years of experience in SQL, Python and Excel."
    other = "Cloud Engineer with 5 years of experience in Docker and Kubernetes."

    def setUp(self):
        self.client = app.test_client()

    def post(self, name, **kwargs):
        data={'resume':self.cv,'job':self.job}
        data.update(kwargs)
        r=self.client.post('/api/career/'+name,json=data)
        self.assertEqual(r.status_code,200,r.data[:220])
        return r.json

    def test_compare_uses_current_model(self):
        pair=self.post('compare',jobs=[self.job,self.other])['results']
        self.assertEqual([i['coverage'] for i in pair],[67,0])
        for result,j in zip(pair,[self.job,self.other]):
            analysis=self.client.post('/api/analyze',json={'resume':self.cv,'job':j}).json['results'][0]
            self.assertEqual(result['scores'],analysis['scores'])

    def test_simulation_is_isolated(self):
        data=self.post('simulate',skills=['Python'])
        self.assertEqual(data['preview']['coverage'],100)
        self.assertEqual(data['baseline']['missing'],['Python'])
        self.assertEqual(self.post('simulate')['preview']['coverage'],67)
        r=self.client.post('/api/career/simulate',json={'resume':self.cv,'job':self.job,'skills':['Rust']})
        self.assertEqual(r.status_code,422)

    def test_tailoring_and_diff(self):
        data=self.post('tailor')
        self.assertIn('SQL, Excel, Git',data['draft'])
        self.assertNotIn('Python',data['draft'])
        self.assertEqual(len(split_sections(self.cv)),5)
        self.assertEqual(data['baseline']['matched'],data['preview']['matched'])
        self.assertTrue(self.post('diff',other=data['draft'])['changes'])

    def test_interview(self):
        turns=self.post('interview')['questions']
        self.assertEqual(len(turns),5)
        self.assertIn("SQL",turns[1]['excerpt'])
        self.assertEqual('Python',turns[-1]['focus'])
        self.assertTrue(self.post('grade',turn=2,answer=turns[2]['example'][0])['copied'])
        answer='I checked SQL join keys for duplicates and compared row counts before and after the join to verify the corrected weekly totals.'
        self.assertEqual(self.post('grade',turn=3,prior=[answer],answer=answer)['score'],0)
        self.assertEqual(self.post('grade',turn=1,answer='test')['score'],0)
        if encoder():
            self.assertTrue(self.post('grade',turn=2,answer=answer)['checks']['topic'])
            self.assertFalse(self.post('grade',turn=3,answer=answer)['checks']['topic'])

    def test_export_formats_and_readback(self):
        for style in ['forest','ink','cobalt']:
            for fmt in ['docx','pdf']:
                content=b64decode(self.post('export',format=fmt,design=style)['content'])
                stream=BytesIO(content)
                if fmt=='docx':
                    text='\n'.join(p.text for p in Document(stream).paragraphs)
                else:
                    text=PdfReader(stream).pages[0].extract_text()
                self.assertIn('Noor Sherif',text)
                r=self.client.post('/api/parse',data={'file':(BytesIO(content),'Noor.'+fmt)})
                self.assertEqual(r.status_code,200)
                self.assertEqual(r.json['layout']['kind'],fmt.upper())
                self.assertIn('SQL',r.json['profile']['skills'])
                self.assertIn('BSc in Statistics',r.json['text'])
