const API_URL = 'http://localhost:5000';
let selectedFile = null;

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const uploadSubtext = document.getElementById('uploadSubtext');
const analyzeBtn = document.getElementById('analyzeBtn');
const sampleBtn = document.getElementById('sampleBtn');
const jobDescription = document.getElementById('jobDescription');
const uploadCard = document.getElementById('uploadCard');
const resultsSection = document.getElementById('resultsSection');
const newAnalysisBtn = document.getElementById('newAnalysisBtn');

// Modal Elements
const howItWorksBtn = document.getElementById('howItWorksBtn');
const pricingBtn = document.getElementById('pricingBtn');
const howItWorksModal = document.getElementById('howItWorksModal');
const pricingModal = document.getElementById('pricingModal');

// Open Modals
howItWorksBtn.addEventListener('click', (e) => {
    e.preventDefault();
    howItWorksModal.classList.add('show');
    document.body.style.overflow = 'hidden';
});

pricingBtn.addEventListener('click', (e) => {
    e.preventDefault();
    pricingModal.classList.add('show');
    document.body.style.overflow = 'hidden';
});

// Close Modal Function
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('show');
    document.body.style.overflow = 'auto';
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('show');
        });
        document.body.style.overflow = 'auto';
    }
});

// Upload area click
uploadArea.addEventListener('click', () => {
    fileInput.click();
});

// File input change
fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
        selectedFile = file;
        uploadSubtext.textContent = `Selected: ${file.name}`;
        uploadArea.style.borderColor = '#7C3AED';
    } else {
        alert('Please select a PDF file');
    }
});

// Drag and drop
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#7C3AED';
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.borderColor = '#D1D5DB';
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#D1D5DB';
    
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
        selectedFile = file;
        fileInput.files = e.dataTransfer.files;
        uploadSubtext.textContent = `Selected: ${file.name}`;
        uploadArea.style.borderColor = '#7C3AED';
    } else {
        alert('Please drop a PDF file');
    }
});

// Analyze button
analyzeBtn.addEventListener('click', async () => {
    if (!selectedFile) {
        alert('Please upload a resume first');
        return;
    }
    
    await analyzeResume(selectedFile, jobDescription.value);
});

// Sample button
sampleBtn.addEventListener('click', async () => {
    try {
        const response = await fetch(`${API_URL}/sample`);
        const data = await response.json();
        displayResults(data);
    } catch (error) {
        console.error('Error:', error);
        alert('Error loading sample data. Make sure the backend server is running.');
    }
});

// New analysis button
newAnalysisBtn.addEventListener('click', () => {
    resultsSection.style.display = 'none';
    uploadCard.style.display = 'block';
    selectedFile = null;
    fileInput.value = '';
    uploadSubtext.textContent = 'Drag and drop your PDF here';
    uploadArea.style.borderColor = '#D1D5DB';
    jobDescription.value = '';
});

// Analyze resume function
async function analyzeResume(file, jobDesc) {
    const formData = new FormData();
    formData.append('resume', file);
    if (jobDesc) {
        formData.append('jobDescription', jobDesc);
    }
    
    // Show loading state
    const btnText = document.getElementById('btnText');
    const originalText = btnText.textContent;
    btnText.textContent = 'Analyzing...';
    analyzeBtn.disabled = true;
    
    try {
        const response = await fetch(`${API_URL}/analyze`, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error('Analysis failed');
        }
        
        const data = await response.json();
        displayResults(data);
    } catch (error) {
        console.error('Error:', error);
        alert('Error analyzing resume. Make sure the backend server is running on port 5000.');
    } finally {
        btnText.textContent = originalText;
        analyzeBtn.disabled = false;
    }
}

// Display results function
function displayResults(data) {
    // Hide upload card, show results
    uploadCard.style.display = 'none';
    resultsSection.style.display = 'block';
    
    // Animate score
    animateScore(data.atsScore);
    
    // Set score message
    const scoreMessage = document.getElementById('scoreMessage');
    if (data.atsScore >= 80) {
        scoreMessage.textContent = 'Excellent! Your resume is well-optimized for ATS.';
    } else if (data.atsScore >= 60) {
        scoreMessage.textContent = 'Good start, but there\'s room for improvement.';
    } else {
        scoreMessage.textContent = 'Your resume needs significant improvements for ATS.';
    }
    
    // Job match
    const topMatch = data.jobMatches[0];
    document.getElementById('jobMatchPercent').textContent = `${topMatch.score}%`;
    document.getElementById('jobMatchFill').style.width = `${topMatch.score}%`;
    document.getElementById('jobMatchDescription').textContent = 
        `Strong match for ${topMatch.role} with ${topMatch.matching}/${topMatch.total} required skills.`;
    
    // Job roles
    const jobRolesContainer = document.getElementById('jobRoles');
    jobRolesContainer.innerHTML = '';
    data.jobMatches.slice(0, 5).forEach(match => {
        const tag = document.createElement('span');
        tag.className = 'job-role-tag';
        tag.textContent = match.role;
        jobRolesContainer.appendChild(tag);
    });
    
    // Profile info
    document.getElementById('profileName').textContent = 'Sample User';
    document.getElementById('profileEmail').textContent = data.contact.email || '-';
    document.getElementById('profilePhone').textContent = data.contact.phone || '-';
    document.getElementById('educationContent').innerHTML = 
        data.education.map(edu => `<p>${edu}</p>`).join('');
    
    // Skills detected
    const skillsTagsContainer = document.getElementById('skillsTags');
    skillsTagsContainer.innerHTML = '';
    (data.matchingSkills || data.skills).slice(0, 15).forEach(skill => {
        const tag = document.createElement('span');
        tag.className = 'skill-tag';
        tag.textContent = skill;
        skillsTagsContainer.appendChild(tag);
    });
    
    // Strengths
    const strengthsList = document.getElementById('strengthsList');
    strengthsList.innerHTML = `
        <li>Strong technical skill set with ${data.totalSkills} skills identified.</li>
        <li>Resume contains relevant keywords for ${data.jobMatches[0].role} positions.</li>
        <li>Good match score of ${data.atsScore}% for ATS systems.</li>
    `;
    
    // Improvements
    const improvementsList = document.getElementById('improvementsList');
    if (data.missingSkills.length > 0) {
        improvementsList.innerHTML = `
            <li>Consider adding these missing skills: ${data.missingSkills.slice(0, 3).join(', ')}.</li>
            <li>Enhance your resume with more industry-specific keywords.</li>
            <li>Include quantifiable achievements and metrics.</li>
        `;
    } else {
        improvementsList.innerHTML = `
            <li>Enhance your resume with more industry-specific keywords.</li>
            <li>Include quantifiable achievements and metrics.</li>
            <li>Add more details about your project outcomes.</li>
        `;
    }
    
    // Missing skills
    const missingSkillsContainer = document.getElementById('missingSkillsTags');
    missingSkillsContainer.innerHTML = '';
    data.missingSkills.slice(0, 8).forEach(skill => {
        const tag = document.createElement('span');
        tag.className = 'skill-tag';
        tag.textContent = skill;
        missingSkillsContainer.appendChild(tag);
    });
    
    // Keyword suggestions
    const keywordSuggestionsContainer = document.getElementById('keywordSuggestionsTags');
    keywordSuggestionsContainer.innerHTML = '';
    data.recommendations.slice(0, 10).forEach(skill => {
        const tag = document.createElement('span');
        tag.className = 'skill-tag';
        tag.textContent = skill;
        keywordSuggestionsContainer.appendChild(tag);
    });
    
    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// Animate score circle
function animateScore(score) {
    const scoreNumber = document.getElementById('scoreNumber');
    const scoreCircle = document.getElementById('scoreCircle');
    const circumference = 2 * Math.PI * 85; // radius is 85
    const offset = circumference - (score / 100) * circumference;
    
    // Animate number
    let current = 0;
    const increment = score / 50;
    const timer = setInterval(() => {
        current += increment;
        if (current >= score) {
            current = score;
            clearInterval(timer);
        }
        scoreNumber.textContent = Math.round(current);
    }, 20);
    
    // Animate circle
    setTimeout(() => {
        scoreCircle.style.strokeDashoffset = offset;
        scoreCircle.style.transition = 'stroke-dashoffset 1.5s ease-in-out';
        
        // Change color based on score
        if (score >= 80) {
            scoreCircle.style.stroke = '#10B981';
        } else if (score >= 60) {
            scoreCircle.style.stroke = '#7C3AED';
        } else {
            scoreCircle.style.stroke = '#EF4444';
        }
    }, 100);
}



// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    if (!anchor.id || (anchor.id !== 'howItWorksBtn' && anchor.id !== 'pricingBtn')) {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    }
});
