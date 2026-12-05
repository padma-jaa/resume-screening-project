# AI Resume Screening System using NLP and Sentence Transformers

## 📌 Overview

The **AI Resume Screening System** is an intelligent Applicant Tracking System (ATS) that automates the initial resume screening process. It compares uploaded resumes against job descriptions using **Natural Language Processing (NLP)** and **Sentence Transformers** to identify the most suitable candidates.

Instead of relying solely on keyword matching, the system performs **semantic similarity analysis**, allowing it to recognize related skills and concepts even when exact keywords are absent.

The application also provides an HR dashboard for viewing applications and forwarding shortlisted resumes via email.

---

## 🚀 Features

- 📄 Upload resumes in PDF format
- 🧠 AI-powered resume screening
- 🎯 ATS compatibility scoring
- 🔍 Semantic skill matching using Sentence Transformers
- ✅ Matched and missing skills analysis
- 📊 Resume ranking based on similarity score
- 👨‍💼 HR Dashboard
- 📬 Email shortlisted resumes to companies
- 💾 Store applications in a database
- 🌐 RESTful Flask APIs
- ⚡ Fast semantic matching with MiniLM embeddings

---

## 🏗️ System Architecture

```text
                 Candidate
                     │
                     ▼
           Upload Resume (PDF)
                     │
                     ▼
               Flask Backend
                     │
        ┌────────────┴────────────┐
        │                         │
        ▼                         ▼
 Resume Text Extraction     Job Dataset
     (PyPDF2)              (CSV File)
        │                         │
        └────────────┬────────────┘
                     ▼
         Sentence Transformer Model
          (all-MiniLM-L6-v2)
                     │
                     ▼
      Semantic Similarity + Skill Matching
                     │
                     ▼
            ATS Score Generation
                     │
         ┌───────────┴───────────┐
         ▼                       ▼
    Store in Database      HR Dashboard
                                    │
                                    ▼
                         Email Shortlisted Resumes
```

---

## 🛠️ Tech Stack

### Backend

- Python
- Flask
- Flask-CORS
- Flask-Mail

### Artificial Intelligence

- Sentence Transformers
- all-MiniLM-L6-v2
- PyTorch

### Data Processing

- Pandas
- PyPDF2
- Regular Expressions (Regex)

### Frontend

- HTML
- CSS
- JavaScript

### Database

- SQLite

---

## 📂 Project Structure

```text
resume-screening-project/
│
├── data/
│   └── internshala_jobs_with_required_skills.csv
│
├── frontend/
│
├── uploads/
│
├── resumes/
│
├── app.py
├── ats_logic.py
├── database.py
├── requirements.txt
├── .env
└── README.md
```

---

## ⚙️ Installation

### Clone the Repository

```bash
git clone https://github.com/padma-jaa/resume-screening-project.git

cd resume-screening-project
```

### Create a Virtual Environment

**Windows**

```bash
python -m venv venv

venv\Scripts\activate
```

**Linux / macOS**

```bash
python3 -m venv venv

source venv/bin/activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

### Configure Environment Variables

Create a `.env` file in the project root.

```env
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_gmail_app_password
```

> **Note:** Use a Gmail App Password instead of your Gmail password.

### Run the Application

```bash
python app.py
```

The application will run at:

```
http://localhost:5000
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/jobs` | Retrieve available job listings |
| POST | `/api/apply` | Upload resume and evaluate ATS score |
| POST | `/api/hr/login` | HR Login |
| GET | `/api/hr/applications` | View all applications |
| POST | `/api/hr/forward` | Email shortlisted resumes |
| GET | `/api/resumes/<filename>` | Download uploaded resume |

---

## 🧠 ATS Scoring Methodology

The system evaluates resumes using a hybrid AI-based approach.

### 1. Semantic Similarity

The application generates embeddings using:

```python
SentenceTransformer("all-MiniLM-L6-v2")
```

Cosine similarity is calculated between the resume and the selected job description.

---

### 2. Skill Matching

The required skills are extracted from the job dataset.

Each required skill is semantically compared against resume content to determine whether the candidate possesses that competency.

---

### 3. Final ATS Score

The final score is computed as:

```
Final Score =
0.7 × Skill Coverage
+
0.3 × Semantic Similarity
```

Candidates meeting the threshold are marked as:

- ✅ FORWARDED
- ❌ REJECTED

---

## 📸 Screenshots

You can add screenshots of your application here.

```
screenshots/

home.png
upload_resume.png
result.png
dashboard.png
```

Example:

```markdown
![Home Page](screenshots/home.png)

![ATS Result](screenshots/result.png)

![HR Dashboard](screenshots/dashboard.png)
```

---

## 🚀 Future Enhancements

- JWT Authentication
- Resume Ranking Dashboard
- Candidate Analytics
- Resume Parsing using spaCy
- DOCX Resume Support
- Resume Recommendation Engine
- AI-powered Resume Improvement Suggestions
- Cloud Deployment (AWS / Azure / Render)
- Docker Support
- Admin Panel with Analytics

---

## 📦 Requirements

```
Flask
Flask-CORS
Pandas
PyPDF2
Sentence-Transformers
Torch
Werkzeug
```

Install them using:

```bash
pip install -r requirements.txt
```

---

## 👩‍💻 Author

**Padmaja**

GitHub: https://github.com/padma-jaa

LinkedIn: *(Add your LinkedIn profile here)*

---

## 📚 Academic Project

This project was developed as part of an academic learning initiative to demonstrate the application of Artificial Intelligence, Natural Language Processing, and Flask in automating the resume screening process.

---

## ⭐ Support

If you found this project useful, please consider giving it a **⭐ Star** on GitHub.

It motivates future development and helps others discover the project.

---

## 📄 License

This project is intended for **educational and learning purposes**.

Feel free to use and modify it for academic or personal projects.
