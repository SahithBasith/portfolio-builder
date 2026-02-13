document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const categoryButtons = document.querySelectorAll('.category-btn');
    const templateCards = document.querySelectorAll('.template-card');
    const previewButtons = document.querySelectorAll('.btn-preview');
    const selectButtons = document.querySelectorAll('.btn-select');
    const previewModal = document.getElementById('previewModal');
    const closeModal = document.getElementById('closeModal');
    const cancelPreview = document.getElementById('cancelPreview');
    const confirmSelect = document.getElementById('confirmSelect');
    const modalBody = document.getElementById('modalBody');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const successNotification = document.getElementById('successNotification');
    
    let selectedTemplate = null;
    
    // Category Filtering
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.dataset.category;
            
            // Update active button
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Filter templates
            templateCards.forEach(card => {
                if (category === 'all' || card.dataset.category === category) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
    
    // Preview Template
    previewButtons.forEach(button => {
        button.addEventListener('click', function() {
            selectedTemplate = this.dataset.template;
            showTemplatePreview(selectedTemplate);
        });
    });
    
    // Select Template
    selectButtons.forEach(button => {
        button.addEventListener('click', function() {
            selectedTemplate = this.dataset.template;
            showLoading();
            selectTemplate(selectedTemplate);
        });
    });
    
    // Modal Controls
    closeModal.addEventListener('click', hideModal);
    cancelPreview.addEventListener('click', hideModal);
    
    confirmSelect.addEventListener('click', function() {
        if (selectedTemplate) {
            hideModal();
            showLoading();
            selectTemplate(selectedTemplate);
        }
    });
    
    // Close modal on overlay click
    previewModal.addEventListener('click', function(e) {
        if (e.target === previewModal) {
            hideModal();
        }
    });
    
    // Functions
    function showTemplatePreview(templateId) {
        const templateCard = document.querySelector(`[data-template="${templateId}"]`);
        const previewContent = templateCard.querySelector('.preview-design').cloneNode(true);
        
        // Scale up the preview
        previewContent.style.transform = 'scale(1.2)';
        previewContent.style.transformOrigin = 'top center';
        
        modalBody.innerHTML = '';
        modalBody.appendChild(previewContent);
        previewModal.style.display = 'flex';
    }
    
    function hideModal() {
        previewModal.style.display = 'none';
        selectedTemplate = null;
    }
    
    function showLoading() {
        loadingOverlay.style.display = 'flex';
    }
    
    function hideLoading() {
        loadingOverlay.style.display = 'none';
    }
    
    function showSuccess() {
        successNotification.style.display = 'flex';
        setTimeout(() => {
            successNotification.style.display = 'none';
        }, 3000);
    }
    
    async function selectTemplate(templateId) {
        try {
            const response = await fetch('/api/select-template', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ templateId: templateId })
            });
            
            const result = await response.json();
            
            if (result.success) {
                hideLoading();
                showSuccess();
                
                // Redirect after delay
                setTimeout(() => {
                    window.location.href = result.redirect || '/portfolio/builder';
                }, 1500);
            } else {
                hideLoading();
                alert('Failed to select template: ' + (result.error || 'Unknown error'));
            }
        } catch (error) {
            hideLoading();
            console.error('Error selecting template:', error);
            alert('Network error. Please try again.');
        }
    }
    
    // User dropdown toggle for mobile
    const userInfo = document.getElementById('userInfo');
    const dropdownMenu = document.querySelector('.dropdown-menu');
    
    userInfo.addEventListener('click', function(e) {
        if (window.innerWidth <= 768) {
            dropdownMenu.style.display = dropdownMenu.style.display === 'block' ? 'none' : 'block';
        }
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!userInfo.contains(e.target) && !dropdownMenu.contains(e.target)) {
            dropdownMenu.style.display = 'none';
        }
    });
});