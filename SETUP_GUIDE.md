# 🚀 Quick Setup Guide

Follow these steps to get your Resume Analyzer running in minutes!

## Step-by-Step Installation

### 1️⃣ Install Python (if not already installed)

Download Python 3.8+ from [python.org](https://www.python.org/downloads/)

Verify installation:
```bash
python --version
```

### 2️⃣ Install Dependencies

Open terminal in the project folder and run:

```bash
pip install Flask flask-cors PyPDF2 spacy
```

### 3️⃣ Download NLP Model

```bash
python -m spacy download en_core_web_sm
```

This downloads the English language model for spaCy (about 12MB).

### 4️⃣ Start the Backend

```bash
python app.py
```

You should see:
```
* Running on http://127.0.0.1:5000
```

✅ Backend is ready!

### 5️⃣ Open the Frontend

**Option A: Direct File**
- Simply double-click `index.html`

**Option B: Local Server (Recommended)**

Open a NEW terminal and run:
```bash
python -m http.server 8000
```

Then visit: `http://localhost:8000`

## 🎉 You're Ready!

1. Click the upload area
2. Select a PDF resume
3. (Optional) Paste a job description
4. Click "Analyze Resume"
5. See your results!

## 🧪 Test Without a Resume

Click "Try with sample data" to see the app in action without uploading anything.

## ❗ Common Issues

### Issue: "Module not found"
**Solution:** Make sure you installed all dependencies:
```bash
pip install -r requirements.txt
```

### Issue: "spaCy model not found"
**Solution:** Download the model:
```bash
python -m spacy download en_core_web_sm
```

### Issue: "CORS error" in browser console
**Solution:** 
1. Make sure backend is running on port 5000
2. Use a local server for frontend (Option B above)

### Issue: "Port 5000 already in use"
**Solution:** Change port in `app.py`:
```python
app.run(debug=True, port=5001)
```

And in `script.js`:
```javascript
const API_URL = 'http://localhost:5001';
```

## 📱 Testing the API Directly

You can test the backend using curl or Postman:

```bash
curl http://localhost:5000/sample
```

This should return sample JSON data.

## 🎯 Next Steps

- Try uploading different resumes
- Experiment with job descriptions
- Check the console for any errors
- Customize the skills database in `app.py`

## 💡 Tips

1. Use text-based PDFs (not scanned images)
2. The more skills in your resume, the higher the ATS score
3. Adding a job description gives more accurate results
4. Check browser console (F12) if something doesn't work

---

Need help? Check the main README.md for detailed documentation!
