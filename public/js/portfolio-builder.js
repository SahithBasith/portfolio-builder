document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const form = document.getElementById('portfolioForm');
    const formSections = document.querySelectorAll('.form-section');
    const nextButtons = document.querySelectorAll('.btn-next');
    const prevButtons = document.querySelectorAll('.btn-prev');
    const saveButton = document.getElementById('savePortfolio');
    const addExperienceBtn = document.getElementById('addExperience');
    const addEducationBtn = document.getElementById('addEducation');
    const experienceList = document.getElementById('experienceList');
    const educationList = document.getElementById('educationList');
    const summaryTextarea = document.getElementById('summary');
    const summaryChars = document.getElementById('summaryChars');
    const previewContainer = document.getElementById('previewContainer');
    const refreshPreviewBtn = document.getElementById('refreshPreview');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const successModal = document.getElementById('successModal');
    const continueEditingBtn = document.getElementById('continueEditing');
    const goToPreviewBtn = document.getElementById('goToPreview');
    
    let currentSection = 'personal';
    let experienceCount = 1;
    let educationCount = 1;
    
    // Initialize
    initializeForm();
    updatePreview();
    
    // Event Listeners
    nextButtons.forEach(button => {
        button.addEventListener('click', function() {
            const nextSection = this.dataset.next;
            navigateToSection(nextSection);
        });
    });
    
    prevButtons.forEach(button => {
        button.addEventListener('click', function() {
            const prevSection = this.dataset.prev;
            navigateToSection(prevSection);
        });
    });
    
    addExperienceBtn.addEventListener('click', addExperience);
    addEducationBtn.addEventListener('click', addEducation);
    
    saveButton.addEventListener('click', savePortfolio);
    refreshPreviewBtn.addEventListener('click', updatePreview);
    continueEditingBtn.addEventListener('click', () => successModal.style.display = 'none');
    goToPreviewBtn.addEventListener('click', () => window.location.href = '/portfolio/preview');
    
    // Character counter for summary
    summaryTextarea.addEventListener('input', function() {
        const length = this.value.length;
        summaryChars.textContent = length;
        
        if (length > 500) {
            this.value = this.value.substring(0, 500);
            summaryChars.textContent = 500;
        }
    });
    
    // Real-time preview updates
    form.addEventListener('input', function(e) {
        if (e.target.type !== 'file') {
            updatePreview();
        }
    });
    
    // Tags functionality
    initializeTagsInput('technicalSkills', ['JavaScript', 'React', 'Node.js', 'Python']);
    initializeTagsInput('languages', ['English', 'Spanish']);
    initializeTagsInput('certifications', ['AWS Certified', 'Google Analytics']);
    
    // Functions
    function initializeForm() {
        showSection('personal');
        updateProgress();
        
        // Set current year as max for education year
        const currentYear = new Date().getFullYear();
        document.querySelectorAll('input[type="number"]').forEach(input => {
            input.max = currentYear + 5;
        });
    }
    
    function showSection(sectionId) {
        formSections.forEach(section => {
            section.classList.remove('active');
        });
        
        const targetSection = document.getElementById(`${sectionId}Section`);
        if (targetSection) {
            targetSection.classList.add('active');
            currentSection = sectionId;
            updateProgress();
        }
    }
    
    function navigateToSection(sectionId) {
        if (validateCurrentSection()) {
            showSection(sectionId);
        }
    }
    
    function validateCurrentSection() {
        const currentForm = document.getElementById(`${currentSection}Section`);
        const requiredInputs = currentForm.querySelectorAll('[required]');
        
        for (let input of requiredInputs) {
            if (!input.value.trim()) {
                input.focus();
                input.style.borderColor = '#e53e3e';
                setTimeout(() => input.style.borderColor = '', 2000);
                
                // Scroll to input
                input.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return false;
            }
        }
        
        return true;
    }
    
    function updateProgress() {
        const progressSteps = document.querySelectorAll('.progress-step');
        const sections = ['personal', 'experience', 'education', 'skills', 'preview'];
        const currentIndex = sections.indexOf(currentSection);
        
        progressSteps.forEach((step, index) => {
            step.classList.remove('active', 'completed');
            
            if (index < currentIndex) {
                step.classList.add('completed');
            } else if (index === currentIndex) {
                step.classList.add('active');
            }
        });
    }
    
    function addExperience() {
        const template = `
            <div class="list-item" data-index="${experienceCount}">
                <div class="item-header">
                    <h4>Experience #${experienceCount + 1}</h4>
                    <button type="button" class="btn-remove">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="form-group">
                    <label>Job Title *</label>
                    <input type="text" name="experience[${experienceCount}][title]" required 
                           placeholder="Senior Developer">
                </div>
                <div class="form-group">
                    <label>Company *</label>
                    <input type="text" name="experience[${experienceCount}][company]" required 
                           placeholder="TechCorp Inc.">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Start Date *</label>
                        <input type="month" name="experience[${experienceCount}][start_date]" required>
                    </div>
                    <div class="form-group">
                        <label>End Date</label>
                        <input type="month" name="experience[${experienceCount}][end_date]">
                        <label class="checkbox-label">
                            <input type="checkbox" name="experience[${experienceCount}][current]"> 
                            Currently working here
                        </label>
                    </div>
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <textarea name="experience[${experienceCount}][description]" rows="3"
                              placeholder="Responsibilities and achievements..."></textarea>
                </div>
            </div>
        `;
        
        experienceList.insertAdjacentHTML('beforeend', template);
        experienceCount++;
        
        // Add remove functionality
        const newItem = experienceList.lastElementChild;
        const removeBtn = newItem.querySelector('.btn-remove');
        removeBtn.addEventListener('click', function() {
            newItem.remove();
        });
        
        // Add event listener for "currently working" checkbox
        const currentCheckbox = newItem.querySelector('input[type="checkbox"]');
        const endDateInput = newItem.querySelector('input[name$="[end_date]"]');
        
        currentCheckbox.addEventListener('change', function() {
            endDateInput.disabled = this.checked;
            if (this.checked) {
                endDateInput.value = '';
            }
        });
    }
    
    function addEducation() {
        const template = `
            <div class="list-item" data-index="${educationCount}">
                <div class="item-header">
                    <h4>Education #${educationCount + 1}</h4>
                    <button type="button" class="btn-remove">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="form-group">
                    <label>Degree *</label>
                    <input type="text" name="education[${educationCount}][degree]" required 
                           placeholder="Bachelor of Science in Computer Science">
                </div>
                <div class="form-group">
                    <label>Institution *</label>
                    <input type="text" name="education[${educationCount}][institution]" required 
                           placeholder="University of Technology">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Graduation Year *</label>
                        <input type="number" name="education[${educationCount}][year]" required 
                               min="1900" max="2030" placeholder="2020">
                    </div>
                    <div class="form-group">
                        <label>GPA</label>
                        <input type="text" name="education[${educationCount}][gpa]" 
                               placeholder="3.8/4.0">
                    </div>
                </div>
            </div>
        `;
        
        educationList.insertAdjacentHTML('beforeend', template);
        educationCount++;
        
        // Add remove functionality
        const newItem = educationList.lastElementChild;
        const removeBtn = newItem.querySelector('.btn-remove');
        removeBtn.addEventListener('click', function() {
            newItem.remove();
        });
    }
    
    function initializeTagsInput(containerId, initialTags = []) {
        const container = document.getElementById(containerId);
        const tagsContainer = container.querySelector('.tags-container');
        const input = container.querySelector('.tag-input');
        
        // Add initial tags
        initialTags.forEach(tag => addTag(tag, tagsContainer));
        
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && this.value.trim()) {
                e.preventDefault();
                addTag(this.value.trim(), tagsContainer);
                this.value = '';
            }
        });
        
        input.addEventListener('blur', function() {
            if (this.value.trim()) {
                addTag(this.value.trim(), tagsContainer);
                this.value = '';
            }
        });
    }
    
    function addTag(text, container) {
        if (!text.trim()) return;
        
        const tag = document.createElement('span');
        tag.className = 'tag';
        tag.innerHTML = `
            ${text}
            <button type="button" class="tag-remove">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        const removeBtn = tag.querySelector('.tag-remove');
        removeBtn.addEventListener('click', function() {
            tag.remove();
        });
        
        container.appendChild(tag);
    }
    
    function getFormData() {
        const formData = new FormData(form);
        const data = {};
        
        // Get regular form fields
        for (let [key, value] of formData.entries()) {
            if (value) {
                data[key] = value;
            }
        }
        
        // Get experience data
        data.experience = [];
        const experienceItems = experienceList.querySelectorAll('.list-item');
        experienceItems.forEach((item, index) => {
            const expData = {
                title: item.querySelector('input[name$="[title]"]').value,
                company: item.querySelector('input[name$="[company]"]').value,
                start_date: item.querySelector('input[name$="[start_date]"]').value,
                end_date: item.querySelector('input[name$="[end_date]"]').value,
                current: item.querySelector('input[type="checkbox"]').checked,
                description: item.querySelector('textarea').value
            };
            data.experience.push(expData);
        });
        
        // Get education data
        data.education = [];
        const educationItems = educationList.querySelectorAll('.list-item');
        educationItems.forEach((item, index) => {
            const eduData = {
                degree: item.querySelector('input[name$="[degree]"]').value,
                institution: item.querySelector('input[name$="[institution]"]').value,
                year: item.querySelector('input[name$="[year]"]').value,
                gpa: item.querySelector('input[name$="[gpa]"]').value
            };
            data.education.push(eduData);
        });
        
        // Get tags
        data.skills = getTagsFromContainer('technicalSkills');
        data.languages = getTagsFromContainer('languages');
        data.certifications = getTagsFromContainer('certifications');
        
        // Add template info
        data.template = document.querySelector('.template-name').textContent;
        
        return data;
    }
    
    function getTagsFromContainer(containerId) {
        const container = document.getElementById(containerId);
        const tags = container.querySelectorAll('.tag');
        return Array.from(tags).map(tag => 
            tag.textContent.replace('×', '').trim()
        );
    }
    
    function updatePreview() {
        const data = getFormData();
        
        // Generate preview HTML based on selected template
        const template = '<%= template %>';
        let previewHTML = '';
        
        switch(template) {
            case 'simple-pro':
                previewHTML = generateSimplePreview(data);
                break;
            case 'modern-designer':
                previewHTML = generateModernPreview(data);
                break;
            case 'corporate-resume':
                previewHTML = generateCorporatePreview(data);
                break;
            default:
                previewHTML = generateSimplePreview(data);
        }
        
        previewContainer.innerHTML = previewHTML;
    }
    
    function generateSimplePreview(data) {
        return `
            <div class="simple-preview">
                <div class="preview-header">
                    <h2>${data.full_name || 'Your Name'}</h2>
                    <h3>${data.job_title || 'Your Job Title'}</h3>
                    <div class="contact-info">
                        ${data.email ? `<div><i class="fas fa-envelope"></i> ${data.email}</div>` : ''}
                        ${data.phone ? `<div><i class="fas fa-phone"></i> ${data.phone}</div>` : ''}
                        ${data.location ? `<div><i class="fas fa-map-marker-alt"></i> ${data.location}</div>` : ''}
                    </div>
                </div>
                
                ${data.summary ? `
                <div class="section">
                    <h4><i class="fas fa-user"></i> Summary</h4>
                    <p>${data.summary}</p>
                </div>
                ` : ''}
                
                ${data.experience && data.experience.length > 0 ? `
                <div class="section">
                    <h4><i class="fas fa-briefcase"></i> Experience</h4>
                    ${data.experience.map(exp => `
                        <div class="item">
                            <h5>${exp.title} at ${exp.company}</h5>
                            <div class="date">${formatDate(exp.start_date)} - ${exp.current ? 'Present' : formatDate(exp.end_date)}</div>
                            ${exp.description ? `<p>${exp.description}</p>` : ''}
                        </div>
                    `).join('')}
                </div>
                ` : ''}
                
                ${data.education && data.education.length > 0 ? `
                <div class="section">
                    <h4><i class="fas fa-graduation-cap"></i> Education</h4>
                    ${data.education.map(edu => `
                        <div class="item">
                            <h5>${edu.degree}</h5>
                            <div class="institution">${edu.institution} - ${edu.year}</div>
                            ${edu.gpa ? `<div class="gpa">GPA: ${edu.gpa}</div>` : ''}
                        </div>
                    `).join('')}
                </div>
                ` : ''}
            </div>
        `;
    }
    
    function generateModernPreview(data) {
        // Similar structure but with modern styling
        return generateSimplePreview(data); // For now, use same preview
    }
    
    function generateCorporatePreview(data) {
        // Similar structure but with corporate styling
        return generateSimplePreview(data); // For now, use same preview
    }
    
    function formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString + '-01');
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
    
    async function savePortfolio() {
        if (!validateCurrentSection()) {
            alert('Please fill all required fields before saving.');
            return;
        }
        
        const data = getFormData();
        
        try {
            showLoading();
            
            const response = await fetch('/api/save-portfolio', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            hideLoading();
            
            if (result.success) {
                successModal.style.display = 'flex';
            } else {
                alert('Failed to save portfolio: ' + (result.error || 'Unknown error'));
            }
        } catch (error) {
            hideLoading();
            console.error('Error saving portfolio:', error);
            alert('Network error. Please try again.');
        }
    }
    
    function showLoading() {
        loadingOverlay.style.display = 'flex';
    }
    
    function hideLoading() {
        loadingOverlay.style.display = 'none';
    }
});