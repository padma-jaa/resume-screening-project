from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import ats_logic
import database
from flask_mail import Mail, Message
from werkzeug.utils import secure_filename
from dotenv import load_dotenv

load_dotenv() # Load variables from .env

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'uploads'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Initialize DB
database.init_db()

# Mail Configuration
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 465
app.config['MAIL_USE_SSL'] = True
app.config['MAIL_USE_TLS'] = False
app.config['MAIL_USERNAME'] = os.environ.get('MAIL_USERNAME', 'your-email@gmail.com')
app.config['MAIL_PASSWORD'] = os.environ.get('MAIL_PASSWORD', 'your-app-password')
app.config['MAIL_DEFAULT_SENDER'] = app.config['MAIL_USERNAME']

mail = Mail(app)

@app.route('/api/jobs', methods=['GET'])
def get_jobs():
    jobs = ats_logic.get_jobs()
    # Add index as ID for frontend
    for i, job in enumerate(jobs):
        job['id'] = i
    return jsonify(jobs)

@app.route('/api/apply', methods=['POST'])
def apply():
    if 'resume' not in request.files:
        return jsonify({"error": "No resume uploaded"}), 400
    
    file = request.files['resume']
    applicant_name = request.form.get('name', 'Anonymous')
    applicant_email = request.form.get('email', '')
    job_id = int(request.form.get('job_id', -1))
    
    if job_id == -1:
        return jsonify({"error": "No job selected"}), 400
    
    job = ats_logic.get_job_by_id(job_id)
    if not job:
        return jsonify({"error": "Job not found"}), 404

    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    filename = secure_filename(file.filename)
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(filepath)

    # Extract text from PDF
    with open(filepath, 'rb') as f:
        resume_text = ats_logic.read_pdf(f)

    # Score resume
    result = ats_logic.score_resume(resume_text, job['job'], job['required_skills'])
    
    # Save to database
    database.add_application(
        applicant_name, 
        applicant_email,
        job_id, 
        job['company'], 
        job['job'], 
        result['score'], 
        result['status'], 
        result['matched_skills'], 
        result['missing_skills'], 
        filepath
    )

    return jsonify({
        "message": "Application submitted successfully",
        "result": result
    })

@app.route('/api/hr/login', methods=['POST'])
def login():
    data = request.json
    if data.get('username') == 'admin' and data.get('password') == 'admin123':
        return jsonify({"success": True, "token": "dummy-token"})
    return jsonify({"success": False, "message": "Invalid credentials"}), 401

@app.route('/api/hr/applications', methods=['GET'])
def get_applications():
    # In a real app, check token here
    apps = database.get_applications()
    return jsonify(apps)

@app.route('/api/hr/forward', methods=['POST'])
def forward_to_company():
    data = request.json
    company = data.get('company')
    to_email = data.get('email')
    app_ids = data.get('application_ids', [])
    
    if not to_email:
        return jsonify({"success": False, "message": "No recipient email"}), 400
        
    all_apps = database.get_applications()
    selected_apps = [a for a in all_apps if a['id'] in app_ids]
    
    if not selected_apps:
        return jsonify({"success": False, "message": "No candidates to forward"}), 400

    msg = Message(f"Shortlisted Candidates for {company}", recipients=[to_email])
    msg.body = f"Hello,\n\nPlease find attached the shortlisted resumes for {company}.\n\nTotal Candidates: {len(selected_apps)}\n\nBest regards,\nResumeAI Team"
    
    for app_data in selected_apps:
        resume_path = app_data['resume_path']
        if os.path.exists(resume_path):
            with app.open_resource(resume_path) as fp:
                msg.attach(
                    os.path.basename(resume_path),
                    "application/pdf",
                    fp.read()
                )
    
    try:
        mail.send(msg)
        return jsonify({"success": True, "message": f"Shortlisted resumes forwarded to {to_email}"})
    except Exception as e:
        print(f"Mail Error: {e}")
        return jsonify({"success": False, "message": f"Failed to send email: {str(e)}"}), 500

@app.route('/api/resumes/<filename>', methods=['GET'])
def download_resume(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
