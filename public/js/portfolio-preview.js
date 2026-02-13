document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const downloadPdfBtn = document.getElementById('downloadPdf');
    const downloadPdfBtn2 = document.getElementById('downloadPdfBtn');
    const loadingModal = document.getElementById('loadingModal');
    const successModal = document.getElementById('successModal');
    const closeModalBtn = document.getElementById('closeModal');
    const downloadLink = document.getElementById('downloadLink');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const fileInfo = document.getElementById('fileInfo');
    
    // Event Listeners
    if (downloadPdfBtn) {
        downloadPdfBtn.addEventListener('click', generatePdf);
    }
    
    if (downloadPdfBtn2) {
        downloadPdfBtn2.addEventListener('click', generatePdf);
    }
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            successModal.style.display = 'none';
        });
    }
    
    // Close modal on outside click
    window.addEventListener('click', function(e) {
        if (e.target === loadingModal) {
            loadingModal.style.display = 'none';
        }
        if (e.target === successModal) {
            successModal.style.display = 'none';
        }
    });
    
    // Functions
    async function generatePdf() {
        showLoading();
        
        try {
            // Simulate progress
            simulateProgress();
            
            // Call API to generate PDF
            const response = await fetch('/api/generate-pdf', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            });
            
            const result = await response.json();
            
            if (result.success) {
                showSuccess(result);
            } else {
                hideLoading();
                alert('Failed to generate PDF: ' + (result.error || 'Unknown error'));
            }
        } catch (error) {
            hideLoading();
            console.error('Error generating PDF:', error);
            alert('Network error. Please try again.');
        }
    }
    
    function showLoading() {
        if (loadingModal) {
            loadingModal.style.display = 'flex';
        }
    }
    
    function hideLoading() {
        if (loadingModal) {
            loadingModal.style.display = 'none';
        }
    }
    
    function simulateProgress() {
        let progress = 0;
        const interval = setInterval(() => {
            progress += 5;
            if (progress <= 95) {
                if (progressFill) progressFill.style.width = `${progress}%`;
                if (progressText) progressText.textContent = `${progress}%`;
            } else {
                clearInterval(interval);
            }
        }, 100);
    }
    
    function showSuccess(result) {
        // Complete progress
        if (progressFill) progressFill.style.width = '100%';
        if (progressText) progressText.textContent = '100%';
        
        setTimeout(() => {
            hideLoading();
            
            // Set download link
            if (downloadLink) {
                downloadLink.href = result.downloadUrl || '#';
                downloadLink.download = result.fileName;
            }
            
            // Update file info
            if (fileInfo) {
                fileInfo.innerHTML = `
                    <div class="file-detail">
                        <strong><i class="fas fa-file-pdf"></i> File Name:</strong>
                        <span>${result.fileName}</span>
                    </div>
                    <div class="file-detail">
                        <strong><i class="fas fa-file-alt"></i> Format:</strong>
                        <span>PDF Document</span>
                    </div>
                    <div class="file-detail">
                        <strong><i class="fas fa-calendar"></i> Generated:</strong>
                        <span>${new Date().toLocaleString()}</span>
                    </div>
                `;
            }
            
            if (successModal) {
                successModal.style.display = 'flex';
            }
        }, 500);
    }
    
    // Initialize
    console.log('Portfolio Preview loaded');
});