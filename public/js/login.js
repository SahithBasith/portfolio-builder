// ============================================
// LOGIN PAGE JAVASCRIPT
// Portfolio Builder Pro - Module 1
// ============================================

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Login page loaded successfully');
    
    // ============ DOM ELEMENTS ============
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const loginButton = document.getElementById('loginButton');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const rememberCheckbox = document.getElementById('remember');
    const forgotPasswordLink = document.getElementById('forgotPassword');
    const googleLoginBtn = document.getElementById('googleLogin');
    const githubLoginBtn = document.getElementById('githubLogin');
    
    // Error message elements
    const emailError = document.getElementById('emailError');
    const passwordError = document.getElementById('passwordError');
    
    // ============ VALIDATION FUNCTIONS ============
    
    /**
     * Validate email format
     * @param {string} email - Email to validate
     * @returns {boolean} - True if valid
     */
    function validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    /**
     * Validate password (minimum 8 characters)
     * @param {string} password - Password to validate
     * @returns {boolean} - True if valid
     */
    function validatePassword(password) {
        return password.length >= 8;
    }
    
    /**
     * Show error message for a field
     * @param {HTMLElement} errorElement - Error message element
     * @param {string} message - Error message
     */
    function showError(errorElement, message) {
        errorElement.textContent = message;
        errorElement.style.opacity = '1';
        errorElement.parentElement.classList.add('error');
    }
    
    /**
     * Clear error message for a field
     * @param {HTMLElement} errorElement - Error message element
     */
    function clearError(errorElement) {
        errorElement.textContent = '';
        errorElement.style.opacity = '0';
        errorElement.parentElement.classList.remove('error');
    }
    
    /**
     * Highlight input field as valid
     * @param {HTMLInputElement} input - Input element
     */
    function markValid(input) {
        input.style.borderColor = '#48bb78';
        input.style.backgroundColor = '#f0fff4';
    }
    
    /**
     * Reset input field styling
     * @param {HTMLInputElement} input - Input element
     */
    function resetField(input) {
        input.style.borderColor = '#e2e8f0';
        input.style.backgroundColor = '#f8fafc';
    }
    
    // ============ REAL-TIME VALIDATION ============
    
    // Email validation on input
    emailInput.addEventListener('input', function() {
        const email = this.value.trim();
        
        if (email === '') {
            clearError(emailError);
            resetField(this);
            return;
        }
        
        if (!validateEmail(email)) {
            showError(emailError, 'Please enter a valid email address');
            this.style.borderColor = '#e53e3e';
            this.style.backgroundColor = '#fff5f5';
        } else {
            clearError(emailError);
            markValid(this);
        }
    });
    
    // Password validation on input
    passwordInput.addEventListener('input', function() {
        const password = this.value;
        
        if (password === '') {
            clearError(passwordError);
            resetField(this);
            return;
        }
        
        if (!validatePassword(password)) {
            showError(passwordError, 'Password must be at least 8 characters');
            this.style.borderColor = '#e53e3e';
            this.style.backgroundColor = '#fff5f5';
        } else {
            clearError(passwordError);
            markValid(this);
        }
    });
    
    // ============ PASSWORD VISIBILITY TOGGLE ============
    
    togglePasswordBtn.addEventListener('click', function() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Toggle eye icon
        const icon = this.querySelector('i');
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
        
        // Add visual feedback
        this.style.transform = 'scale(1.1)';
        setTimeout(() => {
            this.style.transform = 'scale(1)';
        }, 150);
    });
    
    // ============ LOADING STATE MANAGEMENT ============
    
    /**
     * Show loading overlay
     */
    function showLoading() {
        loadingOverlay.style.display = 'flex';
        loginButton.disabled = true;
        loginButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        loginButton.style.opacity = '0.7';
    }
    
    /**
     * Hide loading overlay
     */
    function hideLoading() {
        loadingOverlay.style.display = 'none';
        loginButton.disabled = false;
        loginButton.innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign In';
        loginButton.style.opacity = '1';
    }
    
    // ============ FORM SUBMISSION ============
    
    loginForm.addEventListener('submit', async function(event) {
        event.preventDefault();
        
        // Get form values
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const remember = rememberCheckbox.checked;
        
        // Validate form
        let isValid = true;
        
        if (!validateEmail(email)) {
            showError(emailError, 'Please enter a valid email address');
            emailInput.style.borderColor = '#e53e3e';
            isValid = false;
        }
        
        if (!validatePassword(password)) {
            showError(passwordError, 'Password must be at least 8 characters');
            passwordInput.style.borderColor = '#e53e3e';
            isValid = false;
        }
        
        if (!isValid) {
            // Shake form for visual feedback
            loginForm.style.transform = 'translateX(10px)';
            setTimeout(() => {
                loginForm.style.transform = 'translateX(-10px)';
                setTimeout(() => {
                    loginForm.style.transform = 'translateX(0)';
                }, 100);
            }, 100);
            return;
        }
        
        // Show loading state
        showLoading();
        
        try {
            // Prepare form data
            const formData = {
                email: email,
                password: password,
                remember: remember
            };
            
            console.log('Attempting login with:', { email: email, remember: remember });
            
            // Send login request
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            
            const data = await response.json();
            
            // Hide loading
            hideLoading();
            
            if (response.ok && data.success) {
                // Login successful
                console.log('✅ Login successful:', data);
                
                // Show success message
                showNotification('Login successful! Redirecting...', 'success');
                
                // Store user data in localStorage if remember is checked
                if (remember) {
                    localStorage.setItem('user_email', email);
                }
                
                // Redirect after delay
                setTimeout(() => {
                    window.location.href = data.redirect || '/dashboard';
                }, 1500);
                
            } else {
                // Login failed
                console.error('❌ Login failed:', data);
                
                // Show error message
                const errorMsg = data.message || 'Invalid email or password. Please try again.';
                showNotification(errorMsg, 'error');
                
                // Highlight form fields
                emailInput.style.borderColor = '#e53e3e';
                passwordInput.style.borderColor = '#e53e3e';
                
                // Clear password field
                passwordInput.value = '';
            }
            
        } catch (error) {
            // Network or server error
            console.error('❌ Network error:', error);
            hideLoading();
            showNotification('Network error. Please check your connection.', 'error');
        }
    });
    
    // ============ NOTIFICATION SYSTEM ============
    
    /**
     * Show notification message
     * @param {string} message - Message to display
     * @param {string} type - Type of notification (success, error, info)
     */
    function showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button class="close-notification">&times;</button>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 30px;
            right: 30px;
            background: ${type === 'success' ? '#48bb78' : type === 'error' ? '#e53e3e' : '#4299e1'};
            color: white;
            padding: 18px 25px;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            gap: 15px;
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
            max-width: 400px;
            font-weight: 500;
        `;
        
        // Add close button styles
        const closeBtn = notification.querySelector('.close-notification');
        closeBtn.style.cssText = `
            background: none;
            border: none;
            color: white;
            font-size: 24px;
            cursor: pointer;
            margin-left: auto;
            padding: 0;
            width: 30px;
            height: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: background 0.2s;
        `;
        
        closeBtn.addEventListener('mouseover', function() {
            this.style.background = 'rgba(255,255,255,0.2)';
        });
        
        closeBtn.addEventListener('mouseout', function() {
            this.style.background = 'none';
        });
        
        // Close notification on click
        closeBtn.addEventListener('click', function() {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                notification.remove();
            }, 300);
        });
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (document.body.contains(notification)) {
                notification.style.animation = 'slideOut 0.3s ease-in';
                setTimeout(() => {
                    notification.remove();
                }, 300);
            }
        }, 5000);
        
        // Add to body
        document.body.appendChild(notification);
        
        // Add keyframes for animation
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }
    
    // ============ ADDITIONAL FEATURES ============
    
    // Forgot password handler
    forgotPasswordLink.addEventListener('click', function(event) {
        event.preventDefault();
        
        const email = emailInput.value.trim();
        let userEmail = email;
        
        if (!validateEmail(email)) {
            userEmail = prompt('Please enter your email address to reset password:', '');
            if (!userEmail || !validateEmail(userEmail)) {
                showNotification('Please enter a valid email address', 'error');
                return;
            }
        }
        
        showNotification(`Password reset link sent to ${userEmail}`, 'info');
        
        // Simulate API call
        setTimeout(() => {
            showNotification('Check your email for password reset instructions', 'success');
        }, 1000);
    });
    
    // Social login handlers
    googleLoginBtn.addEventListener('click', function() {
        showNotification('Google login will be available soon!', 'info');
    });
    
    githubLoginBtn.addEventListener('click', function() {
        showNotification('GitHub login will be available soon!', 'info');
    });
    
    // Enter key support
    document.addEventListener('keypress', function(event) {
        if (event.key === 'Enter' && !loginButton.disabled) {
            if (document.activeElement === emailInput || 
                document.activeElement === passwordInput) {
                loginForm.dispatchEvent(new Event('submit'));
            }
        }
    });
    
    // ============ AUTO-FILL REMEMBERED EMAIL ============
    
    // Check if there's a remembered email
    const rememberedEmail = localStorage.getItem('user_email');
    if (rememberedEmail && validateEmail(rememberedEmail)) {
        emailInput.value = rememberedEmail;
        rememberCheckbox.checked = true;
        
        // Trigger validation
        emailInput.dispatchEvent(new Event('input'));
    }
    
    // ============ FORM ANIMATIONS ============
    
    // Add subtle animation to form elements
    const formElements = document.querySelectorAll('.form-group, .form-options, .btn-primary, .divider, .social-login, .auth-link');
    formElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            element.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, 100 + (index * 50));
    });
    
    // ============ BROWSER COMPATIBILITY CHECK ============
    
    function checkBrowserCompatibility() {
        const issues = [];
        
        // Check for required features
        if (!window.fetch) {
            issues.push('Your browser does not support fetch API. Please update your browser.');
        }
        
        if (!window.localStorage) {
            issues.push('Your browser does not support localStorage. Some features may not work.');
        }
        
        if (issues.length > 0) {
            console.warn('Browser compatibility issues:', issues);
            showNotification(issues[0], 'error');
        }
    }
    
    // Run compatibility check
    checkBrowserCompatibility();
    
    // ============ DEBUG MODE ============
    
    // Double-click logo for debug info
    document.querySelector('.logo-header').addEventListener('dblclick', function() {
        console.group('🔧 Debug Information');
        console.log('Form State:', {
            email: emailInput.value,
            passwordLength: passwordInput.value.length,
            remember: rememberCheckbox.checked,
            formValid: loginForm.checkValidity()
        });
        console.log('Browser:', {
            userAgent: navigator.userAgent,
            localStorage: !!window.localStorage,
            fetch: !!window.fetch
        });
        console.groupEnd();
        
        showNotification('Debug information logged to console', 'info');
    });
    
    // ============ INITIAL FOCUS ============
    
    // Auto-focus email field
    if (emailInput.value === '') {
        emailInput.focus();
    } else {
        passwordInput.focus();
    }
    
    console.log('✅ Login page initialization complete');
});

// ============ GLOBAL ERROR HANDLER ============

window.addEventListener('error', function(event) {
    console.error('Global error:', event.error);
    
    // Don't show notification for minor errors
    if (event.error.message.includes('fetch') || 
        event.error.message.includes('network')) {
        showNotification('Network error detected. Please check your connection.', 'error');
    }
});

// ============ OFFLINE DETECTION ============

window.addEventListener('offline', function() {
    showNotification('You are offline. Please check your internet connection.', 'error');
});

window.addEventListener('online', function() {
    showNotification('You are back online!', 'success');
});