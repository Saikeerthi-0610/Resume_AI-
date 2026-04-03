# 🧠 AI-Powered Resume Analyzer

A full-stack NLP project that analyzes resumes and provides ATS scores, skill gap analysis, and job role matching.

## ✨ Features

- **Resume Parsing**: Extract text from PDF resumes
- **ATS Score System**: Get a score out of 100 based on resume quality
- **Skill Extraction**: Identify technical skills using NLP
- **Skill Gap Analysis**: Find missing skills compared to job descriptions
- **Job Role Matching**: Match your resume to 8+ job roles with percentage scores
- **Keyword Suggestions**: Get recommendations for skills to add
- **Beautiful UI**: Modern, responsive interface with animations

## 🛠 Tech Stack

### Frontend
- HTML5, CSS3, JavaScript
- Responsive design with modern UI/UX
- Real-time animations and progress indicators

### Backend
- Python 3.8+
- Flask (REST API)
- spaCy (NLP processing)
- PyPDF2 (PDF text extraction)

### NLP Features
- Named Entity Recognition
- Skill extraction from predefined database
- Text pattern matching
- Job role classification

## 🚀 Installation

### Prerequisites
- Python 3.8 or higher
- pip package manager

### Step 1: Install Python Dependencies

```bash
pip install -r requirements.txt
```

### Step 2: Download spaCy Model

```bash
python -m spacy download en_core_web_sm
```

### Step 3: Start the Backend Server

```bash
python app.py
```

The server will start on `http://localhost:5000`

### Step 4: Open the Frontend

Simply open `index.html` in your web browser, or use a local server:

```bash
# Using Python
python -m http.server 8000

# Then visit http://localhost:8000
```

## 📖 Usage

1. **Upload Resume**: Click the upload area or drag and drop your PDF resume
2. **Add Job Description** (Optional): Paste a job description to get targeted analysis
3. **Analyze**: Click "Analyze Resume" button
4. **View Results**: See your ATS score, skills, missing skills, and job matches
5. **Try Sample**: Click "Try with sample data" to see a demo without uploading

## 🎯 What Gets Analyzed

### ATS Score (0-100)
- Based on skills found
- Contact information presence
- Education details
- Resume length and structure

### Skills Detected
- Programming languages (Python, Java, JavaScript, etc.)
- Web technologies (React, Node.js, Django, etc.)
- Databases (SQL, MongoDB, PostgreSQL, etc.)
- Cloud platforms (AWS, Azure, GCP, Docker, Kubernetes)
- Data Science (ML, TensorFlow, PyTorch, Pandas, etc.)
- Tools (Git, JIRA, Linux, etc.)

### Job Roles Matched
- Software Engineer
- Data Analyst
- Data Scientist
- Full Stack Developer
- DevOps Engineer
- Frontend Developer
- Backend Developer
- ML Engineer

## 📊 API Endpoints

### POST /analyze
Analyze a resume file

**Request:**
- `resume`: PDF file (multipart/form-data)
- `jobDescription`: Optional job description text

**Response:**
```json
{
  "atsScore": 78,
  "skills": ["python", "javascript", "react"],
  "matchingSkills": ["python", "javascript"],
  "missingSkills": ["kubernetes", "docker"],
  "recommendations": ["typescript", "aws"],
  "jobMatches": [
    {
      "role": "Full Stack Developer",
      "score": 87.5,
      "matching": 7,
      "total": 8
    }
  ],
  "contact": {
    "email": "user@example.com",
    "phone": "+1-XXX-XXX-XXXX"
  },
  "education": ["Bachelor of Technology"],
  "totalSkills": 11,
  "resumeLength": 450
}
```

### GET /sample
Get sample analysis data for testing

## 🎨 Customization

### Adding More Skills
Edit the `SKILLS_DB` dictionary in `app.py`:

```python
SKILLS_DB = {
    'programming': ['python', 'java', 'your_skill'],
    # Add more categories
}
```

### Adding Job Roles
Edit the `JOB_ROLES` dictionary in `app.py`:

```python
JOB_ROLES = {
    'Your Role': ['skill1', 'skill2', 'skill3'],
}
```

### Changing Colors
Edit `styles.css` to customize the color scheme:

```css
/* Primary purple color */
--primary: #7C3AED;

/* Background gradient */
background: linear-gradient(180deg, #E9D5FF 0%, #F3E8FF 50%, #FAF5FF 100%);
```

## 🔧 Troubleshooting

### CORS Error
Make sure Flask-CORS is installed and the backend is running on port 5000.

### PDF Not Parsing
Ensure the PDF is text-based (not scanned images). Use PDFs with selectable text.

### spaCy Model Error
Run: `python -m spacy download en_core_web_sm`

### Port Already in Use
Change the port in `app.py`:
```python
app.run(debug=True, port=5001)
```

And update `API_URL` in `script.js`:
```javascript
const API_URL = 'http://localhost:5001';
```

## 📝 Project Structure

```
resume-analyzer/
├── index.html          # Main HTML file
├── styles.css          # Styling
├── script.js           # Frontend JavaScript
├── app.py              # Flask backend
├── requirements.txt    # Python dependencies
└── README.md          # Documentation
```

## 🌟 Why This Project Stands Out

1. **Real-world Application**: Solves actual job seeker problems
2. **NLP Integration**: Uses advanced text processing
3. **Full-stack**: Demonstrates both frontend and backend skills
4. **Modern UI**: Professional, polished interface
5. **Scalable**: Easy to extend with more features

## 🚀 Future Enhancements

- [ ] Add MongoDB for storing analysis history
- [ ] User authentication and profiles
- [ ] Resume builder with suggestions
- [ ] Export analysis as PDF report
- [ ] Compare multiple resumes
- [ ] Industry-specific analysis
- [ ] LinkedIn profile integration
- [ ] Real-time job matching from job boards

## 📄 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Feel free to fork, improve, and submit pull requests!

---

Built with ❤️ for job seekers everywhere
