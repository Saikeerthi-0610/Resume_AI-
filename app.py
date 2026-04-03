from flask import Flask, request, jsonify
from flask_cors import CORS
import PyPDF2
import spacy
import re
from collections import Counter
import io

app = Flask(__name__)
CORS(app)

# Load spaCy model
try:
    nlp = spacy.load("en_core_web_sm")
except:
    print("Please install spaCy model: python -m spacy download en_core_web_sm")

# Skill database
SKILLS_DB = {
    'programming': ['python', 'java', 'javascript', 'c++', 'c#', 'ruby', 'php', 'swift', 'kotlin', 'go', 'rust', 'typescript', 'scala', 'r'],
    'web': ['html', 'css', 'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask', 'fastapi', 'spring', 'asp.net'],
    'database': ['sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'cassandra', 'oracle', 'sqlite', 'dynamodb'],
    'cloud': ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'terraform', 'ansible'],
    'data_science': ['machine learning', 'deep learning', 'nlp', 'computer vision', 'tensorflow', 'pytorch', 'scikit-learn', 'pandas', 'numpy', 'matplotlib'],
    'tools': ['git', 'github', 'jira', 'confluence', 'postman', 'swagger', 'linux', 'bash', 'powershell']
}

JOB_ROLES = {
    'Software Engineer': ['python', 'java', 'javascript', 'git', 'sql', 'react', 'node.js', 'docker'],
    'Data Analyst': ['python', 'sql', 'excel', 'tableau', 'power bi', 'pandas', 'numpy', 'statistics'],
    'Data Scientist': ['python', 'machine learning', 'deep learning', 'tensorflow', 'pandas', 'numpy', 'sql', 'statistics'],
    'Full Stack Developer': ['javascript', 'react', 'node.js', 'html', 'css', 'mongodb', 'sql', 'git'],
    'DevOps Engineer': ['docker', 'kubernetes', 'aws', 'jenkins', 'terraform', 'linux', 'python', 'bash'],
    'Frontend Developer': ['javascript', 'react', 'html', 'css', 'typescript', 'vue', 'angular', 'git'],
    'Backend Developer': ['python', 'java', 'node.js', 'sql', 'mongodb', 'rest api', 'docker', 'git'],
    'ML Engineer': ['python', 'machine learning', 'tensorflow', 'pytorch', 'docker', 'aws', 'sql', 'git']
}

def extract_text_from_pdf(pdf_file):
    """Extract text from PDF file"""
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(pdf_file.read()))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text()
        return text
    except Exception as e:
        return None

def extract_skills(text):
    """Extract skills from text"""
    text_lower = text.lower()
    found_skills = []
    
    for category, skills in SKILLS_DB.items():
        for skill in skills:
            if skill in text_lower:
                found_skills.append(skill)
    
    return list(set(found_skills))

def extract_email(text):
    """Extract email from text"""
    email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    emails = re.findall(email_pattern, text)
    return emails[0] if emails else None

def extract_phone(text):
    """Extract phone number from text"""
    phone_pattern = r'[\+\(]?[1-9][0-9 .\-\(\)]{8,}[0-9]'
    phones = re.findall(phone_pattern, text)
    return phones[0] if phones else None

def extract_education(text):
    """Extract education information"""
    education_keywords = ['bachelor', 'master', 'phd', 'b.tech', 'm.tech', 'bsc', 'msc', 'mba', 'degree', 'university', 'college']
    doc = nlp(text.lower())
    education = []
    
    for sent in doc.sents:
        if any(keyword in sent.text for keyword in education_keywords):
            education.append(sent.text.strip())
    
    return education[:3] if education else ['Not found']

def calculate_ats_score(resume_text, job_description=""):
    """Calculate ATS score"""
    resume_skills = set(extract_skills(resume_text))
    
    if job_description:
        job_skills = set(extract_skills(job_description))
        if job_skills:
            matching_skills = resume_skills.intersection(job_skills)
            score = (len(matching_skills) / len(job_skills)) * 100
            return min(round(score), 100), list(matching_skills), list(job_skills - matching_skills)
    
    # Base score calculation
    base_score = min(len(resume_skills) * 5, 70)
    
    # Bonus points
    has_email = 5 if extract_email(resume_text) else 0
    has_phone = 5 if extract_phone(resume_text) else 0
    has_education = 10 if any(keyword in resume_text.lower() for keyword in ['bachelor', 'master', 'degree']) else 0
    
    total_score = min(base_score + has_email + has_phone + has_education, 100)
    
    return round(total_score), list(resume_skills), []

def match_job_roles(skills):
    """Match skills to job roles"""
    role_scores = {}
    
    for role, required_skills in JOB_ROLES.items():
        matching = len(set(skills).intersection(set(required_skills)))
        total = len(required_skills)
        score = (matching / total) * 100 if total > 0 else 0
        role_scores[role] = {
            'score': round(score, 1),
            'matching_skills': matching,
            'total_skills': total
        }
    
    # Sort by score
    sorted_roles = sorted(role_scores.items(), key=lambda x: x[1]['score'], reverse=True)
    return sorted_roles[:5]

def get_skill_recommendations(current_skills, job_description=""):
    """Get skill recommendations"""
    all_skills = []
    for skills in SKILLS_DB.values():
        all_skills.extend(skills)
    
    current_skills_set = set(current_skills)
    
    if job_description:
        job_skills = set(extract_skills(job_description))
        missing = job_skills - current_skills_set
        return list(missing)[:10]
    
    # Recommend popular skills not in resume
    popular_skills = ['python', 'javascript', 'sql', 'git', 'docker', 'aws', 'react', 'machine learning']
    recommendations = [skill for skill in popular_skills if skill not in current_skills_set]
    
    return recommendations[:10]

@app.route('/analyze', methods=['POST'])
def analyze_resume():
    """Main endpoint to analyze resume"""
    try:
        if 'resume' not in request.files:
            return jsonify({'error': 'No resume file provided'}), 400
        
        resume_file = request.files['resume']
        job_description = request.form.get('jobDescription', '')
        
        # Extract text from PDF
        resume_text = extract_text_from_pdf(resume_file)
        if not resume_text:
            return jsonify({'error': 'Could not extract text from PDF'}), 400
        
        # Extract information
        skills = extract_skills(resume_text)
        email = extract_email(resume_text)
        phone = extract_phone(resume_text)
        education = extract_education(resume_text)
        
        # Calculate ATS score
        ats_score, matching_skills, missing_skills = calculate_ats_score(resume_text, job_description)
        
        # Match job roles
        job_matches = match_job_roles(skills)
        
        # Get recommendations
        recommendations = get_skill_recommendations(skills, job_description)
        
        # Prepare response
        response = {
            'atsScore': ats_score,
            'skills': skills,
            'matchingSkills': matching_skills if job_description else skills,
            'missingSkills': missing_skills if job_description else recommendations,
            'recommendations': recommendations,
            'jobMatches': [{'role': role, 'score': data['score'], 'matching': data['matching_skills'], 'total': data['total_skills']} for role, data in job_matches],
            'contact': {
                'email': email,
                'phone': phone
            },
            'education': education,
            'totalSkills': len(skills),
            'resumeLength': len(resume_text.split())
        }
        
        return jsonify(response)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/sample', methods=['GET'])
def get_sample_data():
    """Return sample analysis data"""
    sample_data = {
        'atsScore': 78,
        'skills': ['python', 'javascript', 'react', 'sql', 'git', 'docker', 'aws', 'node.js', 'mongodb', 'html', 'css'],
        'matchingSkills': ['python', 'javascript', 'react', 'sql', 'git'],
        'missingSkills': ['kubernetes', 'jenkins', 'terraform'],
        'recommendations': ['kubernetes', 'jenkins', 'terraform', 'typescript', 'redis'],
        'jobMatches': [
            {'role': 'Full Stack Developer', 'score': 87.5, 'matching': 7, 'total': 8},
            {'role': 'Frontend Developer', 'score': 75.0, 'matching': 6, 'total': 8},
            {'role': 'Software Engineer', 'score': 62.5, 'matching': 5, 'total': 8},
            {'role': 'Backend Developer', 'score': 57.1, 'matching': 4, 'total': 7},
            {'role': 'DevOps Engineer', 'score': 37.5, 'matching': 3, 'total': 8}
        ],
        'contact': {
            'email': '[email]@example.com',
            'phone': '+1-XXX-XXX-XXXX'
        },
        'education': ['Bachelor of Technology in Computer Science'],
        'totalSkills': 11,
        'resumeLength': 450
    }
    
    return jsonify(sample_data)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
