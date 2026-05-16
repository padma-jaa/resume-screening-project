import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "applications.db")

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            applicant_name TEXT,
            job_index INTEGER,
            company TEXT,
            role TEXT,
            score REAL,
            status TEXT,
            matched_skills TEXT,
            missing_skills TEXT,
            resume_path TEXT,
            applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            applicant_email TEXT
        )
    ''')
    conn.commit()
    conn.close()

def add_application(name, email, job_index, company, role, score, status, matched, missing, resume_path):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO applications (applicant_name, applicant_email, job_index, company, role, score, status, matched_skills, missing_skills, resume_path)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (name, email, job_index, company, role, score, status, ",".join(matched), ",".join(missing), resume_path))
    conn.commit()
    conn.close()

def get_applications():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM applications ORDER BY score DESC')
    rows = cursor.fetchall()
    conn.close()
    
    apps = []
    for row in rows:
        apps.append({
            "id": row[0],
            "applicant_name": row[1],
            "job_index": row[2],
            "company": row[3],
            "role": row[4],
            "score": row[5],
            "status": row[6],
            "matched_skills": row[7].split(",") if row[7] else [],
            "missing_skills": row[8].split(",") if row[8] else [],
            "resume_path": row[9],
            "applied_at": row[10],
            "applicant_email": row[11] if len(row) > 11 else ""
        })
    return apps

if __name__ == "__main__":
    init_db()
    print("Database initialized.")
