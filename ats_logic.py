import os
import re
import pandas as pd
import PyPDF2
from sentence_transformers import SentenceTransformer, util

# Load data
DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "internshala_jobs_with_required_skills.csv")
job_df = pd.read_csv(DATA_PATH).fillna("")

# Load AI Model
print("\nLoading AI Model...")
model = SentenceTransformer("all-MiniLM-L6-v2")

SOFT_SKILLS = {"teamwork", "communication", "problem solving"}
skill_synonyms = {
    "teamwork": ["teamwork", "team player", "collaborative", "worked in team"],
    "communication": ["communication", "presentation", "speaking"],
    "problem solving": ["problem solving", "debugging", "troubleshooting"],
    "relational databases": ["sql", "mysql", "postgres", "postgresql", "oracle", "mariadb", "dbms", "relational", "rdbms"]
}

def read_pdf(file_stream):
    text = ""
    try:
        reader = PyPDF2.PdfReader(file_stream)
        for page in reader.pages:
            text += page.extract_text() or ""
    except Exception as e:
        print(f"Error reading PDF: {e}")
    return text

def clean_text(text):
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s]', ' ', text)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def skill_in_text(skill, text):
    pattern = r'\b' + r'\s+'.join(skill.split()) + r'\b'
    return re.search(pattern, text) is not None

def extract_skills(text):
    text = clean_text(text)
    found = set()
    for skill_list in job_df["required_skills"]:
        for skill in str(skill_list).split(","):
            skill = skill.strip().lower()
            if skill_in_text(skill, text):
                found.add(skill)
    return found

def semantic_match(resume, skill):
    embeddings = model.encode([resume, skill], convert_to_tensor=True)
    score = util.pytorch_cos_sim(embeddings[0], embeddings[1]).item()
    return score > 0.55

def score_resume(resume_text, job_text, job_skills):
    if not resume_text.strip():
        return 0.0, set(), set()

    resume_clean = clean_text(resume_text)
    
    # semantic similarity
    embeddings = model.encode([resume_text, job_text], convert_to_tensor=True)
    semantic_score = util.pytorch_cos_sim(embeddings[0], embeddings[1]).item()

    job_skills_set = set([s.strip().lower() for s in job_skills.split(",")])

    # Pre-encode all sentences in the resume for semantic matching
    # Splitting by newlines or multiple spaces to get individual segments/skills from resume
    resume_segments = [s.strip() for s in re.split(r'\n|,|;', resume_text) if len(s.strip()) > 2]
    segment_embeddings = model.encode(resume_segments, convert_to_tensor=True)

    matched = set()
    for skill in job_skills_set:
        # Use AI to check if any segment of the resume is semantically similar to this skill
        skill_emb = model.encode(skill, convert_to_tensor=True)
        # Calculate similarity between the skill and every segment of the resume
        similarities = util.pytorch_cos_sim(skill_emb, segment_embeddings)[0]
        
        # If any segment has a high similarity (> 0.5), we consider it a match
        max_sim = similarities.max().item()
        if max_sim > 0.5: 
            matched.add(skill)

    missing = job_skills_set - matched
    coverage = len(matched) / len(job_skills_set) if job_skills_set else 0
    final_score = (0.7 * coverage + 0.3 * semantic_score)

    # Threshold logic
    status = "FORWARDED" if (final_score >= 0.5 or (len(matched) >= len(job_skills_set) * 0.6)) else "REJECTED"
    
    return {
        "score": round(final_score, 3),
        "matched_skills": list(matched),
        "missing_skills": list(missing),
        "status": status
    }

def get_jobs():
    return job_df.to_dict(orient="records")

def get_job_by_id(job_id):
    # Since we don't have IDs, let's use the index
    if 0 <= job_id < len(job_df):
        return job_df.iloc[job_id].to_dict()
    return None
