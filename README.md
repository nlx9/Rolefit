# Rolefit

**AI Resume Screening & Job Recommendation Platform** · Computer Science graduation project 39

Rolefit helps applicants answer three questions. Which jobs fit my resume? What evidence is missing from my application? How can I prepare for the interview?

Upload an English resume and choose a job from **Browse jobs** or paste a description. The app predicts a **High, Medium or Low** match, shows the skills it found in each text and suggests up to five roles from the Resume–JD dataset. The interface supports English and Arabic, with light and dark themes. The app and models run locally.

**Latest video · Dark mode · 2 min 12 sec · Arabic captions**

[Full HD MP4 (45 MB)](https://github.com/nlx9/Rolefit/raw/refs/heads/main/docs/Rolefit-Dark-1080p.mp4) · [Smaller MP4 (15.5 MB)](https://github.com/nlx9/Rolefit/raw/refs/heads/main/docs/Rolefit-Dark-720p.mp4) · [Follow the demo](#follow-the-demo)

[Open the training notebook](Resume_JD_Kaggle/finalCode_Jupyter.ipynb) · [Check test metrics](Resume_JD_Kaggle/cs39_matching_results/test_metrics.csv) · [Run on Windows](#run-on-windows)

![Rolefit analyzer with resume upload and target job inputs](docs/rolefit.png)

## A worked example

[Hana’s sample resume](examples/02_Coach/C01_Hana_Ali_Data_Analyst.pdf) mentions **SQL, Excel and Power BI**. The [Data Analyst job](examples/03_Job_Descriptions/J06_Data_Analyst.txt) also asks for **Python and Tableau**. The same input produces several measurements, each answering a different question.

| Result | Interpretation |
| --- | --- |
| Low match | The trained Extra Trees classifier considers text, skills and experience together. |
| 60% skill coverage | Three of the five recognized job skills appear in the resume. |
| 80% simulated coverage | Selecting Python in **What if?** adds one term to a temporary copy. The uploaded file stays intact. |
| 50 → 85 writing score | The first **Resume coach** edit improves the phrasing of an existing bullet. It adds no new skill. |

These measurements cannot predict whether an employer will make an offer. A missing term may indicate that a relevant experience needs a clearer description.

| Skill radar | Resume coach |
| --- | --- |
| [![Skills in the resume and job](docs/radar.png)](docs/radar.png) | [![Annotated draft and suggested edits](docs/coach.png)](docs/coach.png) |
| **Interview practice** | **Arabic dashboard in dark mode** |
| [![Practice questions for a data analyst](docs/interview.png)](docs/interview.png) | [![Overview in Arabic](docs/overview-ar.png)](docs/overview-ar.png) |

[Match report](docs/result.png) · [Job recommendations for a data scientist](docs/recommend-a01.png) · [Arabic analyzer](docs/ar.png) · [9 example resumes and 6 job descriptions](examples/)

## فكرة المشروع

يساعد **Rolefit** المتقدم للوظيفة على فهم مدى توافق سيرته مع إعلان محدد، ومعرفة المهارات التي ظهرت في النص والمهارات التي تحتاج إلى توضيح أو تعلّم. يمكنه مقارنة الوظائف، ومراجعة صياغة خبراته، ومتابعة خطة للتعلّم، والتدرّب على مقابلة مرتبطة بالوظيفة.

في [الفيديو الجديد بالوضع الداكن](https://github.com/nlx9/Rolefit/raw/refs/heads/main/docs/Rolefit-Dark-720p.mp4) نرفع سيرة مريم ونختار وظيفة **Senior Data Scientist** من «تصفّح الوظائف». يصنّف النموذج التوافق بأنه مرتفع، ويجد أربع مهارات من أصل خمس، فتكون التغطية ٨٠٪. وفي تجربة منفصلة على سيرة هنا، ترتفع درجة الكتابة من ٥٠ إلى ٨٥ بعد تعديل جملة واحدة.

تعمل الواجهة بالعربية والإنجليزية. يستخدم تحليل التوافق سيرة وإعلانًا بالإنجليزية، ويمكن الإجابة عن أسئلة المقابلة باللغتين.

## Career workspace

Upload an English resume and paste a target job once. The dashboard, comparison, skills, planning, interview and editing tools use that selection. The sidebar collapses on small screens. The theme and language switches work across all pages.

| Tool | What to try |
| --- | --- |
| Skill radar | Compare detected job terms. Switch to skill groups to inspect the names behind each axis. The graphic measures mentions, not competence. |
| What if? | Add hypothetical missing keywords to a temporary copy. The existing classifier runs again without changing the active resume. |
| Career roadmap | Follow the missing skills, suggested prerequisites, practice projects and learning links. Time estimates are planning aids. Progress is in memory. |
| Compare jobs | Paste 2–5 job descriptions or import recommendations. The table is ordered by detected skill coverage, independently of the model label. |
| AI interview | Answer five questions in English or Arabic. Review relevance, ownership, evidence and detail. Each check adds 25 points. Duplicate responses earn zero. This practice rubric has no hiring or technical correctness validation. |
| Resume builder | Reorder sections, prioritize existing skills for a job and export a single-column PDF, DOCX or TXT. Review the result before using it. |
| ATS check | Inspect text extraction, image counts, Word tables, possible PDF columns and job keywords. The checklist cannot reproduce a particular ATS. |
| Versions | Compare and restore up to 20 checked drafts. Text is held in memory unless the user explicitly enables device storage. Avoid enabling this on a shared machine. |

The interview engine uses [multilingual MiniLM in ONNX format](https://huggingface.co/Xenova/paraphrase-multilingual-MiniLM-L12-v2) to compare answer passages with bilingual question and reference text. Run the setup script below once to fetch the pinned files and verify their checksums. Without the encoder the interview uses character TF-IDF, which is less reliable across languages. All inference runs locally. Questions use structured prompts and examples, not a hosted chatbot.

## Follow the demo

The [synthetic examples](examples/) let you reproduce the walkthrough. They are separate from the evaluation dataset.

| Time | Try it in Rolefit |
| --- | --- |
| 00:03 | In Analyzer, upload [Mariam’s PDF](examples/01_Analyzer/A01_Mariam_Adel_Data_Scientist.pdf). Open **Browse jobs**, search for **Data Scientist**, choose **Senior Data Scientist** and run the analysis. |
| 00:19 | Check the **High** classification and **80%** coverage. Open Skill radar and switch to skill groups. Simulate adding **Artificial Intelligence** to a temporary copy. Coverage rises to **100%**. Open the roadmap and track the suggested task. |
| 00:47 | Answer the interview questions and inspect the feedback. The report summarizes five practice answers. |
| 01:10 | Check PDF readability, find suggested jobs, compare five roles by skill coverage and open the report history. |
| 01:31 | In a fresh tab, open Resume coach and upload [Hana’s PDF](examples/02_Coach/C01_Hana_Ali_Data_Analyst.pdf). Apply the first rewrite to see the writing score change from **50 to 85**. Compare both versions, choose the blue design, export a PDF and check the dashboard. |

### Alternative example

The [earlier 68-second demo](docs/Rolefit_Career.mp4) uses a pasted job description.

1. Upload [Hana’s resume](examples/02_Coach/C01_Hana_Ali_Data_Analyst.pdf) in Analyzer and paste the [Data Analyst posting](examples/03_Job_Descriptions/J06_Data_Analyst.txt). The radar shows three of five detected skills.
2. Simulate Python alone. Coverage changes from 60% to 80% in the simulation. The original resume stays unchanged. Inspect the roadmap for practice tasks.
3. Add the [Data Scientist posting](examples/03_Job_Descriptions/J01_Data_Scientist.txt) in Compare jobs. Review the skill gaps and experience requirements for each role.
4. Apply the first coach suggestion. This example's writing score changes from 50 to 85. Open Versions to compare the two texts. Try a different layout in Resume builder and export a PDF.
5. Practice an interview answer in Arabic or English and inspect the feedback. The Overview page summarizes the current session.

## How scoring works

The [resume coach](rolefit/coach.py) checks contact details, role, skills, headings and line length (up to 10 points each). Action verbs, use of skills in context and numeric evidence contribute up to 15 each. Direct phrasing adds 5. When a job is selected, the coach also runs each proposed edit through the classifier independently. The writing rubric is a teaching aid.

The [match classifier](rolefit/features.py) uses TF-IDF similarity at word and character level, job-title similarity, skill overlap and differences in experience. The report shows text excerpts for detected skills. Its dictionary covers more terms than the model's original training features.

## What we evaluated

We compared four classifiers using 9,664 distinct, cleaned resume–job pairs. We grouped by normalized resume text to keep the same resume out of different splits. The training split contains 5,815 pairs, validation 1,929 and test 1,920. We selected the classifier on validation accuracy and refit it on training plus validation.

| Classifier | Validation accuracy | Validation macro F1 |
| --- | ---: | ---: |
| Extra Trees | 89.63% | 89.79% |
| Gradient Boosting | 89.17% | 89.39% |
| Linear SVM | 88.75% | 88.92% |
| Logistic Regression | 88.02% | 88.17% |

**Extra Trees classified 1,732 of 1,920 test pairs correctly** (90.21% accuracy, 90.45% macro F1). In 967 test cases, the job description also appeared during development. These results measure three-class agreement with the dataset labels for held-out resumes. The separate recommendation ranking still needs evaluation on independently judged results.

[Validation comparison](Resume_JD_Kaggle/cs39_matching_results/validation_comparison.csv) · [Per-class metrics](Resume_JD_Kaggle/cs39_matching_results/test_classification_report.csv) · [Confusion matrix](Resume_JD_Kaggle/cs39_matching_results/test_confusion_matrix.png) · [Data distributions](Resume_JD_Kaggle/cs39_matching_results/data_analysis.png)

**Known ranking limitation.** In this [example recommendation](docs/recommended.png), the C01 analyst resume receives a DevOps suggestion with zero detected skill overlap. A job can enter the shortlist through related words in its title, and classifier votes can then lift it in the ranking. Review the actual requirements before acting on any suggestion.

## Run on Windows

Download and extract the repository ZIP, or clone it. Open PowerShell in the folder containing this README. Use Python 3.12.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r rolefit\requirements.txt
.\.venv\Scripts\python.exe rolefit\setup_interview.py
.\.venv\Scripts\python.exe rolefit\app.py --open
```

The first launch downloads and verifies the source CSV. Subsequent runs use the local file and the included trained model. The browser opens [Rolefit on this computer](http://127.0.0.1:8739/). Keep the terminal open while using the app and press Ctrl+C to stop it.

For a manual download, extract `resume_jd_paired_v2.csv` into `Resume_JD_Kaggle/`. The data source is [Arnab Nath's Resume–JD dataset on Kaggle](https://www.kaggle.com/datasets/arnabnath8201/resume-jd). The original CSV has 9,700 rows. The classifier uses `resume_text` and `job_description` to predict `match_label`. The provided numeric `match_score` is excluded.

## Verify the installation

Run `.\.venv\Scripts\python.exe -m unittest discover -s rolefit -v` from the repository root. The nine tests cover scoring, editing, job comparison, simulation, interview practice, version differences and export readback. The [examples](examples/) provide 54 possible resume–job combinations for manual checks.

## Reproduce the experiment

Open the saved notebook directly on GitHub to review the outputs. To run it locally, install the app dependencies first and run these commands from the repository root.

```powershell
.\.venv\Scripts\python.exe rolefit\fetch_data.py
.\.venv\Scripts\python.exe -m pip install jupyterlab matplotlib
.\.venv\Scripts\python.exe -m jupyterlab Resume_JD_Kaggle\finalCode_Jupyter.ipynb
```

Run `.\.venv\Scripts\python.exe rolefit\train.py` to rebuild the selected classifier and feature transformers. The training script checks the held-out result before replacing the saved model.

## Implementation and scope

| Component | Implementation |
| --- | --- |
| [Web app](rolefit/app.py) | Flask and Waitress serve the app on the loopback interface. Accepts text-based PDFs, DOCX, UTF-8 TXT and pasted text. |
| [Features](rolefit/features.py) | Word and character TF-IDF similarities, title similarity, skill overlap and experience differences. |
| [Training](rolefit/train.py) | Extra Trees with 280 trees. The saved artifact contains the classifier and fitted feature encoders. |
| [Matching and retrieval](rolefit/matching.py) | TF-IDF retrieval across 5,178 distinct descriptions, adjusted for skill coverage and experience, followed by classifier reranking and title deduplication. |
| [Interface](rolefit/static/) | English and Arabic views, printable reports and up to 12 reports in browser session storage. |

The parsing component uses rules and dictionaries for skills, job titles, degrees and explicit experience mentions. The report uses an expanded skill dictionary, so coverage may differ from the classifier's internal features. A missing keyword indicates that the parser did not find evidence in the supplied text. Recommendations come from the dataset and may include historical or illustrative roles.
