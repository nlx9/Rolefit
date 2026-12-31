"""Run with python -m unittest discover -s rolefit."""
import unittest
from io import BytesIO

from app import app
from coach import coach, review


class ReviewTests(unittest.TestCase):
    resume = ("Data Analyst with 3 years of experience\nalex@example.com\n"
              "Experience\n• Responsible for building weekly dashboards in Power BI and SQL.\n"
              "• Supported the migration of reports to AWS.\nSkills: SQL, Python, Power BI, AWS")
    job = "Data Analyst with 4 years of experience in SQL, Python, Power BI, AWS and Tableau."

    def setUp(self):
        self.client = app.test_client()

    def test_points_and_real_measurements(self):
        data = review(self.resume)
        self.assertEqual(sum(item["points"] for item in data["checks"]), 100)
        self.assertEqual(sum(item["earned"] for item in data["checks"]), data["score"])
        self.assertEqual(data["score"], 80)
        self.assertEqual(data["counts"]["metrics"], 0)
        self.assertEqual(review(self.resume + "\nSaved 3 hours per week.")["score"], 95)
        self.assertEqual(review(self.resume.replace("Experience\n", ""))["score"], 75)

    def test_each_preview_matches_an_independent_run(self):
        data = coach(self.resume, self.job)
        self.assertIn("Tableau", data["missing"])
        self.assertEqual(data["edits"][0]["delta"], 5)
        for edit in data["edits"]:
            start = edit["offset"]
            end = start + len(edit["before"])
            self.assertEqual(self.resume[start:end], edit["before"])
            variant = self.resume[:start] + edit["after"] + self.resume[end:]
            result = self.client.post("/api/analyze", json={"resume": variant, "job": self.job})
            pair = result.json["results"][0]
            self.assertEqual(edit["match"], pair["label"])
            self.assertEqual(data["score"] + edit["delta"], pair["writing"]["score"])
            self.assertAlmostEqual(sum(pair["scores"].values()), 100, delta=0.2)
            self.assertEqual(pair["matched"], ["AWS", "Power BI", "Python", "SQL"])
            self.assertIsNone(pair["evidence"][-1]["cv"])
            self.assertEqual(pair["evidence"][-1]["job"]["term"], "Tableau")

    def test_upload_and_browser_offsets(self):
        raw = ("Analyst 🚀\r\n" + self.resume).encode()
        response = self.client.post("/api/parse", data={"file": (BytesIO(raw), "cv.txt")})
        self.assertEqual(response.status_code, 200)
        data = response.json
        self.assertNotIn("\r", data["text"])
        self.assertNotIn("match", data["feedback"])
        encoded = data["text"].encode("utf-16-le")
        for item in data["feedback"]["edits"] + data["feedback"]["notes"]:
            self.assertTrue(encoded[item["offset"] * 2:].decode("utf-16-le").startswith(item["before"]))

    def test_input_validation(self):
        for body in ({}, {"resume": "short"}, {"resume": "word " * 6100},
                     {"resume": self.resume, "job": "too short"}):
            self.assertEqual(self.client.post("/api/coach", json=body).status_code, 422)
