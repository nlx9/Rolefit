# Rolefit

**AI Resume Screening & Job Recommendation Platform** · Computer Science graduation project 39

Rolefit compares an English resume with a job description, highlights skills mentioned in both texts, and suggests up to five roles from the Resume–JD dataset. The web app runs locally, with English and Arabic interfaces.

[33-second demo · MP4](docs/Rolefit-Demo.mp4) · [Review the notebook](Resume_JD_Kaggle/finalCode_Jupyter.ipynb) · [Test results](Resume_JD_Kaggle/cs39_matching_results/test_metrics.csv) · [Arabic interface](docs/ar.png) · [Job recommendations](docs/recommended.png)

![Rolefit resume analyzer with resume upload and job description input](docs/rolefit.png)

## Review the current prototype

1. Click **Try a sample** and **Analyze match**. The sample compares a data scientist with two years of experience against a role requesting three.
2. Check the model's **High match** prediction and the **80% skill coverage**. Four of the five detected requirements appear in the resume. Artificial Intelligence is the missing keyword.
3. Open **Job matches**, then **Find matches** to compare recommendations for the same resume. Expand a role to see its description and skill gaps.
4. Use **History** to revisit reports in this tab. Use **Print / Save PDF** to export one.

![Example report with skill coverage, experience and missing skills](docs/result.png)

## What we evaluated

We compared four classifiers using 9,664 distinct, cleaned resume–job pairs. We grouped by normalized resume text to keep the same resume out of different splits. The training split contains 5,815 pairs, validation 1,929 and test 1,920. We selected the classifier on validation accuracy and refit it on training plus validation.

| Classifier | Validation accuracy | Validation macro F1 |
| --- | ---: | ---: |
| Extra Trees | 89.63% | 89.79% |
| Gradient Boosting | 89.17% | 89.39% |
| Linear SVM | 88.75% | 88.92% |
| Logistic Regression | 88.02% | 88.17% |

**Extra Trees classified 1,732 of 1,920 test pairs correctly** (90.21% accuracy, 90.45% macro F1). In 967 test cases, the job description also appeared during development. These results measure three-class agreement with the dataset labels for held-out resumes. Evaluating the quality of the top-five ranking on independently judged recommendations remains future work.

[Validation comparison](Resume_JD_Kaggle/cs39_matching_results/validation_comparison.csv) · [Per-class metrics](Resume_JD_Kaggle/cs39_matching_results/test_classification_report.csv) · [Confusion matrix](Resume_JD_Kaggle/cs39_matching_results/test_confusion_matrix.png) · [Data distributions](Resume_JD_Kaggle/cs39_matching_results/data_analysis.png)

## Run on Windows

Download and extract the repository ZIP, or clone it. Open PowerShell in the folder containing this README. Use Python 3.12.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r rolefit\requirements.txt
.\.venv\Scripts\python.exe rolefit\app.py --open
```

The first launch downloads and verifies the source CSV. Subsequent runs use the local file and the included trained model. The browser opens [Rolefit on this computer](http://127.0.0.1:8739/). Keep the terminal open while using the app and press Ctrl+C to stop it.

For a manual download, extract `resume_jd_paired_v2.csv` into `Resume_JD_Kaggle/`. The data source is [Arnab Nath's Resume–JD dataset on Kaggle](https://www.kaggle.com/datasets/arnabnath8201/resume-jd). The original CSV has 9,700 rows. The classifier uses `resume_text` and `job_description` to predict `match_label`. The provided numeric `match_score` is excluded.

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

## ملخص للمراجعة

يمكن الاطلاع على صور التطبيق ودفتر التجارب والنتائج من صفحة المشروع مباشرة. لتجربة النسخة المحلية اختر «العربية» ثم «جرّب مثال» و«تحليل التوافق». تعرض الصفحة تصنيف النموذج ونسبة تغطية المهارات وفرق الخبرة. ومن «ترشيحات الوظائف» يمكن استخدام السيرة نفسها لاستكشاف أقرب الأدوار داخل مجموعة البيانات. يدعم النموذج حاليًا السير والأوصاف الوظيفية المكتوبة بالإنجليزية.
