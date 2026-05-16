# =========================
# 1. IMPORTS
# =========================
import os
import re
import pandas as pd
import PyPDF2
from sentence_transformers import SentenceTransformer, util
from sklearn.metrics import accuracy_score, classification_report


# =========================
# 2. LOAD DATA
# =========================
job_df = pd.read_csv("data/internshala_jobs_with_required_skills.csv").fillna("")
print("\nDataset Loaded Successfully")


# =========================
# 3. LOAD AI MODEL
# =========================
print("\nLoading AI Model...")
model = SentenceTransformer("all-MiniLM-L6-v2")


# =========================
# 4. SOFT SKILLS
# =========================
SOFT_SKILLS = {
    "teamwork", "communication", "problem solving"
}

skill_synonyms = {
    "teamwork": ["teamwork", "team player", "collaborative", "worked in team"],
    "communication": ["communication", "presentation", "speaking"],
    "problem solving": ["problem solving", "debugging", "troubleshooting"]
}


# =========================
# 5. PDF READER
# =========================
def read_pdf(path):
    text = ""
    try:
        with open(path, "rb") as f:
            reader = PyPDF2.PdfReader(f)
            for page in reader.pages:
                text += page.extract_text() or ""
    except:
        pass
    return text


# =========================
# 6. LOAD RESUMES
# =========================
def load_resumes(folder="resumes"):
    resumes = []

    if not os.path.exists(folder):
        return resumes

    for file in os.listdir(folder):
        if file.endswith(".pdf"):
            path = os.path.join(folder, file)
            text = read_pdf(path)
            resumes.append((file, text))

    return resumes


# =========================
# 7. CLEAN TEXT (FIXED)
# =========================
def clean_text(text):
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s]', ' ', text)

    # normalize spaces (IMPORTANT FIX)
    text = re.sub(r'\s+', ' ', text)

    return text.strip()


# =========================
# 8. ROBUST SKILL MATCH
# =========================
def skill_in_text(skill, text):
    # matches: embedded c, embedded   c, embedded\nc
    pattern = r'\b' + r'\s+'.join(skill.split()) + r'\b'
    return re.search(pattern, text) is not None


# =========================
# 9. EXTRACT SKILLS (FIXED)
# =========================
def extract_skills(text):
    text = clean_text(text)
    found = set()

    for skill_list in job_df["required_skills"]:
        for skill in str(skill_list).split(","):
            skill = skill.strip().lower()

            if skill_in_text(skill, text):
                found.add(skill)

    return found


# =========================
# 10. SEMANTIC MATCH
# =========================
def semantic_match(resume, skill):
    embeddings = model.encode([resume, skill], convert_to_tensor=True)
    score = util.pytorch_cos_sim(embeddings[0], embeddings[1]).item()
    return score > 0.55


# =========================
# 11. SCORING FUNCTION (FIXED)
# =========================
def score_resume(resume, job, job_skills):

    if len(resume.strip()) == 0:
        return 0.0, set(), set()

    resume_clean = clean_text(resume)

    # semantic similarity
    embeddings = model.encode([resume, job], convert_to_tensor=True)
    semantic_score = util.pytorch_cos_sim(embeddings[0], embeddings[1]).item()

    resume_skills = extract_skills(resume)
    job_skills_set = set([s.strip().lower() for s in job_skills.split(",")])

    matched = set()

    for skill in job_skills_set:

        # SOFT SKILLS
        if skill in SOFT_SKILLS:
            variations = skill_synonyms.get(skill, [])

            if any(v in resume_clean for v in variations):
                matched.add(skill)
            elif semantic_match(resume_clean, skill):
                matched.add(skill)

        # TECH / OTHER SKILLS
        else:
            if skill in resume_skills:
                matched.add(skill)

    missing = job_skills_set - matched

    # coverage score
    coverage = len(matched) / len(job_skills_set) if job_skills_set else 0

    strength = len(matched) / max(len(job_skills_set), 1)

    final_score = (
        0.6 * coverage +
        0.4 * semantic_score
    )

    return round(final_score, 3), matched, job_skills_set


# =========================
# 12. MAIN FLOW
# =========================
if __name__ == "__main__":

    print("\n===== ATS SYSTEM STARTED =====")

    company = input("Enter company name: ")

    job_row = job_df[job_df["company"].str.lower().str.contains(company.lower())]

    if len(job_row) == 0:
        print("\nCompany not found")
        print("Try these:", job_df["company"].head(10).to_list())
        exit()

    job_text = job_row.iloc[0]["job"]
    job_skills = job_row.iloc[0]["required_skills"]
    company_name = job_row.iloc[0]["company"]

    print(f"\nMatched Company: {company_name}")
    print("Actively hiring\n")

    resumes = load_resumes("resumes")

    if len(resumes) == 0:
        print("❌ No resumes found")
        exit()

    print("Processing resumes...\n")

    results = []

    for name, text in resumes:

        print("FILE:", name)

        score, matched, job_skills_set = score_resume(
            text, job_text, job_skills
        )

        missing = job_skills_set - matched

        # NEW DECISION LOGIC
        if score >= 0.45 and len(matched) >= 3:
            status = "FORWARDED"
            pred = 1
        else:
            status = "REJECTED"
            pred = 0

        print("Score:", score)
        print("Matched Skills:", matched)
        print("Missing Skills:", missing)
        print("Status:", status)
        print("-------------------")

        results.append((name, score, status, pred))

    # =========================
    # SORT RESULTS
    # =========================
    results.sort(key=lambda x: x[1], reverse=True)

    print("\n===== FINAL RANKING =====\n")

    for name, score, status, _ in results:
        print(name, "→", score, "|", status)

    # =========================
    # EVALUATION
    # =========================
    print("\n===== MODEL EVALUATION =====\n")

    ground_truth = {
    "Bharathraj_Ece_20260415_104159_0000 (1).pdf": 0,
    "logeshwaran M Resume.pdf": 0,
    "Padmajaa P updated resume (1).pdf": 1,
    "Rathinadevan E M SVCE.pdf": 0,
    "Shriram Kumar V new (3).pdf": 1
}
    y_true = []
    y_pred = []

    for name, _, _, pred in results:
        if name in ground_truth:
            y_true.append(ground_truth[name])
            y_pred.append(pred)

    if len(y_true) > 0:
        print("Accuracy:", accuracy_score(y_true, y_pred))
        print("\nClassification Report:\n")
        print(classification_report(y_true, y_pred))
    else:
        print("No ground truth provided for evaluation")